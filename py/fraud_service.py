"""SOICA finOS — fraud detection engine, in Python.

Scores every transaction against a per-user behaviour profile using 9 statistical
signals, keeps alert state so alerts can be reviewed, and serves it over HTTP to
the TanStack server functions in src/lib/ml.functions.ts.

    python py/fraud_service.py              # serve on 127.0.0.1:8787
    python py/fraud_service.py --selftest   # run the asserts, exit
    python py/fraud_service.py --port 9000

Endpoints
    GET  /health  -> {ok, engine, users, alerts}
    POST /score   {userId, transactions:[{id,amount,merchant,category,hour,date}]}
                  -> {alerts, stats, engine, profile}
    POST /review  {userId, alertId, status: reviewed|dismissed|open}
                  -> {ok, alert}

ponytail: stdlib only (http.server + math), no FastAPI/numpy/sklearn. Loads fine
for a few thousand transactions per request; swap in numpy if batches get big.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import threading
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 8787
DAY = 86400.0
WEEK = 7 * DAY

# --------------------------------------------------------------------------
# parsing helpers
# --------------------------------------------------------------------------


def parse_dt(value) -> datetime:
    """Tolerant ISO / epoch-ms parse. Always returns a UTC-aware datetime."""
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value / 1000, timezone.utc)
    text = str(value).strip().replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        dt = None
        for fmt in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
            try:
                dt = datetime.strptime(text[: len(fmt) + 2], fmt)
                break
            except ValueError:
                continue
        if dt is None:
            dt = datetime.now(timezone.utc)
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def normalize(transactions: list[dict]) -> list[dict]:
    """One clean row shape for the engine: abs amount, parsed date, hour, day."""
    rows = []
    for i, t in enumerate(transactions):
        dt = parse_dt(t.get("date"))
        hour = t.get("hour")
        rows.append(
            {
                "id": str(t.get("id") or f"tx-{i}"),
                "amount": abs(float(t.get("amount") or 0.0)),
                "merchant": str(t.get("merchant") or "Unknown"),
                "key": str(t.get("merchant") or "Unknown").strip().lower(),
                "category": t.get("category") or "Other",
                "date": t.get("date"),
                "dt": dt,
                "ts": dt.timestamp(),
                "hour": int(hour) if isinstance(hour, (int, float)) else dt.hour,
                "dow": dt.weekday(),  # 0=Mon .. 6=Sun
            }
        )
    return rows


def is_weekend(dow: int) -> bool:
    return dow >= 5


# --------------------------------------------------------------------------
# behaviour profile
# --------------------------------------------------------------------------


def build_profile(user_id: str, rows: list[dict]) -> dict:
    n = len(rows)
    amounts = [r["amount"] for r in rows]
    hours = [r["hour"] for r in rows]
    total = sum(amounts)
    total_sq = sum(a * a for a in amounts)

    avg_amount = total / n if n else 0.0
    var_amount = max(0.0, total_sq / n - avg_amount**2) if n else 0.0
    avg_hour = sum(hours) / n if n else 0.0
    std_hour = math.sqrt(sum((h - avg_hour) ** 2 for h in hours) / n) if n else 0.0

    freq: dict[str, int] = {}
    category_split: dict[str, float] = {}
    for r in rows:
        freq[r["key"]] = freq.get(r["key"], 0) + 1
        category_split[r["category"]] = category_split.get(r["category"], 0.0) + r["amount"]

    # Weekly spend baseline: real 28-day average, not a per-transaction guess.
    # Falls back to typical-amount * 7 when the batch has no recent history.
    newest = max((r["ts"] for r in rows), default=0.0)
    recent = [r["amount"] for r in rows if newest - r["ts"] < 28 * DAY]
    weekly_avg_total = (sum(recent) / 4.0) if recent else avg_amount * 7

    days = {r["dt"].date() for r in rows}
    weekend_count = sum(1 for r in rows if is_weekend(r["dow"]))

    return {
        "userId": user_id,
        "avgAmount": avg_amount,
        "stdAmount": math.sqrt(var_amount),
        "avgHour": avg_hour,
        "stdHour": std_hour,
        "sumAmount": total,
        "sumSqAmount": total_sq,
        "knownMerchants": sorted(freq),
        "merchantFrequency": freq,
        "categorySplit": category_split,
        "weeklyAvgTotal": weekly_avg_total,
        "dailyCountAvg": n / max(1, len(days)),
        "weekendRatio": (weekend_count / n) if n else 0.0,
        "transactionCount": n,
        "lastUpdated": datetime.now(timezone.utc).isoformat(),
    }


def adaptive_threshold(count: int) -> float:
    """Alerting bar loosens as we learn more about the user."""
    if count < 10:
        return 0.25
    if count < 50:
        return 0.30
    if count < 200:
        return 0.35
    return 0.40


# --------------------------------------------------------------------------
# scoring
# --------------------------------------------------------------------------

# name -> (threshold, weight)
SIGNALS = {
    "amount_zscore": (2.5, 0.25),
    "new_merchant": (0.5, 0.20),
    "duplicate": (0.5, 0.22),  # an identical charge twice in an hour is worth review on its own
    "high_amount_ratio": (0.5, 0.15),
    "hour_anomaly": (2.0, 0.10),
    "rare_merchant": (0.5, 0.10),
    "velocity": (0.2, 0.10),
    "weekend_unusual": (0.5, 0.05),
    "category_deviation": (0.5, 0.05),
}


def score_row(row: dict, profile: dict, dup_count: int, leave_one_out: bool) -> dict:
    """Score one transaction. leave_one_out excludes `row` from its own baseline —
    without it a first-ever merchant looks familiar and the strongest signal
    (new_merchant, weight 0.20) can never fire on a batch."""
    n = profile["transactionCount"]
    amount = row["amount"]

    # amount mean/std with this row removed (O(1) via running sums)
    if leave_one_out and n > 1:
        m = n - 1
        s = profile["sumAmount"] - amount
        sq = profile["sumSqAmount"] - amount * amount
        mean = s / m
        std = math.sqrt(max(0.0, sq / m - mean * mean))
        merchant_count = profile["merchantFrequency"].get(row["key"], 0) - 1
    else:
        mean = profile["avgAmount"]
        std = profile["stdAmount"]
        merchant_count = profile["merchantFrequency"].get(row["key"], 0)

    # A standard deviation from 1-4 transactions is noise; a z-score off it can
    # read in the thousands. Below MIN_SAMPLE the ratio and velocity signals carry
    # the weight instead.
    MIN_SAMPLE = 5
    sample = (n - 1) if leave_one_out else n
    z = (amount - mean) / std if std > 0 and sample >= MIN_SAMPLE else 0.0
    ratio = amount / mean if mean > 0 else 1.0
    hour_z = abs(row["hour"] - profile["avgHour"]) / profile["stdHour"] if profile["stdHour"] > 0 else 0.0
    weekend_odd = is_weekend(row["dow"]) and profile["weekendRatio"] < 0.1 and amount > profile["avgAmount"] * 1.5
    weekly = profile["weeklyAvgTotal"]

    values = {
        "amount_zscore": abs(z),
        "new_merchant": 1.0 if merchant_count <= 0 else 0.0,
        "duplicate": 1.0 if dup_count > 0 else 0.0,
        "high_amount_ratio": max(0.0, ratio - 1.5),
        "hour_anomaly": hour_z,
        "rare_merchant": 1.0 if 0 < merchant_count < 3 else 0.0,
        "velocity": max(0.0, (amount / weekly) - 0.3) if weekly > 0 else 0.0,
        "weekend_unusual": 1.0 if weekend_odd else 0.0,
        "category_deviation": 0.0,
    }

    cat_total = profile["categorySplit"].get(row["category"], 0.0)
    if cat_total > 0:
        cat_avg = cat_total / max(1.0, n * 0.1)
        values["category_deviation"] = 1.0 if amount > cat_avg * 3 else 0.0

    signals, total = [], 0.0
    for name, (threshold, weight) in SIGNALS.items():
        value = values[name]
        signals.append({"name": name, "value": round(value, 4), "threshold": threshold, "weight": weight})
        if value > threshold:
            total += weight * min(1.0, value / threshold)
    total = min(1.0, total)

    reasons = []
    if abs(z) > 2.5:
        sigma = f"{abs(z):.1f}σ" if abs(z) < 100 else "far"
        reasons.append(f"Amount ${amount:,.2f} is {sigma} from your mean of ${mean:,.2f}")
    if values["new_merchant"]:
        reasons.append(f'First transaction with "{row["merchant"]}"')
    if dup_count > 0:
        reasons.append(f"{dup_count + 1} identical charges at {row['merchant']} within 60 minutes")
    if hour_z > 2:
        reasons.append(
            f"Transaction at {row['hour']}:00 is unusual for you (typically active around {round(profile['avgHour'])}:00)"
        )
    if ratio > 2:
        reasons.append(f"Amount is {ratio * 100:.0f}% of your typical transaction")
    if values["rare_merchant"]:
        reasons.append(f"Only {merchant_count} prior transaction(s) with this merchant")
    if weekend_odd:
        reasons.append("Large weekend transaction differs from your weekday pattern")
    if weekly > 0 and values["velocity"] > SIGNALS["velocity"][0]:
        reasons.append(f"This transaction is {(amount / weekly) * 100:.0f}% of your weekly average")

    return {
        "score": round(total, 4),
        "isAnomaly": total > adaptive_threshold(n),
        "reason": "; ".join(reasons) if reasons else "Normal transaction",
        "signals": signals,
    }


def duplicate_counts(rows: list[dict], window: float = 3600.0) -> dict[str, int]:
    """Siblings with the same merchant+amount inside `window` seconds — the
    classic double-charge / card-testing pattern."""
    buckets: dict[tuple, list[dict]] = {}
    for r in rows:
        buckets.setdefault((r["key"], round(r["amount"], 2)), []).append(r)
    counts = {r["id"]: 0 for r in rows}
    for group in buckets.values():
        if len(group) < 2:
            continue
        group.sort(key=lambda r: r["ts"])
        for i, r in enumerate(group):
            counts[r["id"]] = sum(1 for j, o in enumerate(group) if i != j and abs(o["ts"] - r["ts"]) <= window)
    return counts


def analyze_batch(user_id: str, transactions: list[dict]) -> tuple[list[dict], dict]:
    rows = normalize(transactions)
    profile = build_profile(user_id, rows)
    dups = duplicate_counts(rows)

    alerts = []
    for r in rows:
        result = score_row(r, profile, dups[r["id"]], leave_one_out=True)
        alerts.append(
            {
                "id": f"fraud-{r['id']}",
                "transactionId": r["id"],
                "amount": r["amount"],
                "merchant": r["merchant"],
                "category": r["category"],
                "date": r["date"],
                "score": result["score"],
                "reason": result["reason"],
                "signals": result["signals"],
                "status": "open" if result["score"] > 0.2 else "auto_dismissed",
                "reviewedAt": None,
                "reviewedBy": None,
                "profileSnapshot": {
                    "avgAmount": profile["avgAmount"],
                    "stdAmount": profile["stdAmount"],
                    "avgHour": profile["avgHour"],
                    "transactionCount": profile["transactionCount"],
                },
            }
        )
    return alerts, profile


# --------------------------------------------------------------------------
# stats
# --------------------------------------------------------------------------


def fraud_stats(alerts: list[dict]) -> dict:
    open_alerts = [a for a in alerts if a["status"] == "open"]
    now = datetime.now(timezone.utc)
    today = now.date()

    def when(a):
        return parse_dt(a["date"])

    daily = sum(1 for a in open_alerts if when(a).date() == today)
    age = [(now - when(a)).total_seconds() for a in open_alerts]
    recent = sum(1 for s in age if s < WEEK)
    older = sum(1 for s in age if WEEK <= s < 2 * WEEK)
    trend = "up" if recent > older * 1.2 else "down" if recent < older * 0.8 else "stable"

    tallies: dict[str, dict] = {}
    for a in open_alerts:
        for sig in a["signals"]:
            if sig["value"] > sig["threshold"]:
                slot = tallies.setdefault(sig["name"], {"name": sig["name"], "count": 0, "totalWeight": 0.0})
                slot["count"] += 1
                slot["totalWeight"] += sig["weight"]
    top_signals = sorted(tallies.values(), key=lambda s: (-s["count"], s["name"]))

    reasons: dict[str, int] = {}
    for a in open_alerts:
        head = a["reason"].split(";")[0].strip()
        reasons[head] = reasons.get(head, 0) + 1
    top_reason = max(reasons.items(), key=lambda kv: kv[1])[0] if reasons else "None"

    ages = [a["profileSnapshot"]["transactionCount"] for a in alerts if a.get("profileSnapshot")]

    return {
        "totalScored": len(alerts),
        "alerts": len(open_alerts),
        "highRisk": sum(1 for a in open_alerts if a["score"] > 0.7),
        "mediumRisk": sum(1 for a in open_alerts if 0.4 < a["score"] <= 0.7),
        "lowRisk": sum(1 for a in open_alerts if a["score"] <= 0.4),
        "avgScore": (sum(a["score"] for a in open_alerts) / len(open_alerts)) if open_alerts else 0.0,
        "topReason": top_reason,
        "dailyCount": daily,
        "weeklyTrend": trend,
        "profileAge": max(ages) if ages else 0,
        "topSignals": top_signals,
    }


# --------------------------------------------------------------------------
# state (so alerts survive between /score and /review)
# --------------------------------------------------------------------------

_lock = threading.Lock()
_alerts: dict[str, list[dict]] = {}
_profiles: dict[str, dict] = {}


def handle_score(body: dict) -> dict:
    user_id = str(body.get("userId") or "anonymous")
    alerts, profile = analyze_batch(user_id, body.get("transactions") or [])
    with _lock:
        # keep review decisions already made for these alert ids
        previous = {a["id"]: a for a in _alerts.get(user_id, []) if a["status"] in ("reviewed", "dismissed")}
        for a in alerts:
            old = previous.get(a["id"])
            if old:
                a.update(status=old["status"], reviewedAt=old["reviewedAt"], reviewedBy=old["reviewedBy"])
        _alerts[user_id] = alerts
        _profiles[user_id] = profile
    return {
        "alerts": alerts,
        "stats": fraud_stats(alerts),
        "engine": "python",
        "profile": {k: v for k, v in profile.items() if k not in ("merchantFrequency", "categorySplit", "knownMerchants")},
    }


def handle_review(body: dict) -> dict:
    user_id = str(body.get("userId") or "anonymous")
    alert_id = str(body.get("alertId") or "")
    status = body.get("status") or "reviewed"
    if status not in ("open", "reviewed", "dismissed"):
        raise ValueError(f"bad status: {status}")
    with _lock:
        for a in _alerts.get(user_id, []):
            if a["id"] == alert_id:
                a["status"] = status
                a["reviewedAt"] = None if status == "open" else datetime.now(timezone.utc).isoformat()
                a["reviewedBy"] = None if status == "open" else user_id
                return {"ok": True, "alert": a}
    return {"ok": False, "alert": None}


# --------------------------------------------------------------------------
# HTTP
# --------------------------------------------------------------------------


class Handler(BaseHTTPRequestHandler):
    server_version = "finos-fraud/1.0"

    def _send(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload, default=str).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/health"):
            with _lock:
                self._send(200, {"ok": True, "engine": "python", "users": len(_alerts),
                                 "alerts": sum(len(v) for v in _alerts.values())})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        try:
            length = int(self.headers.get("content-length") or 0)
            body = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError) as exc:
            return self._send(400, {"error": f"bad json: {exc}"})
        route = self.path.split("?")[0]
        try:
            if route == "/score":
                self._send(200, handle_score(body))
            elif route == "/review":
                self._send(200, handle_review(body))
            else:
                self._send(404, {"error": "not found"})
        except Exception as exc:  # keep the service up; the caller falls back
            self._send(500, {"error": f"{type(exc).__name__}: {exc}"})

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("[fraud] %s\n" % (fmt % args))


# --------------------------------------------------------------------------
# selftest
# --------------------------------------------------------------------------


def selftest() -> None:
    from datetime import timedelta

    base = datetime.now(timezone.utc) - timedelta(days=20)

    def tx(i, amount, merchant, hour=12, day_offset=None, category="groceries"):
        dt = base + timedelta(days=day_offset if day_offset is not None else i * 0.4, hours=hour - 12)
        return {"id": f"t{i}", "amount": amount, "merchant": merchant, "category": category,
                "hour": dt.hour, "date": dt.isoformat()}

    # 40 boring grocery runs, ~$50 each, midday, two familiar merchants
    txs = [tx(i, 48 + (i % 5) * 2, "Tesco" if i % 2 else "Sainsburys", hour=12 + (i % 3)) for i in range(40)]
    # one obvious fraud: huge, brand new merchant, 3am
    txs.append(tx(90, 4200.0, "LuxeCrypto Ltd", hour=3, day_offset=19, category="shopping"))
    # a double charge 10 minutes apart at a known merchant
    txs.append(tx(91, 61.0, "Tesco", hour=14, day_offset=19))
    txs.append({**tx(92, 61.0, "Tesco", hour=14, day_offset=19),
                "date": (base + timedelta(days=19, hours=2, minutes=10)).isoformat()})

    alerts, profile = analyze_batch("test-user", txs)
    by_tx = {a["transactionId"]: a for a in alerts}
    sig = lambda a, name: next(s for s in a["signals"] if s["name"] == name)  # noqa: E731

    assert profile["transactionCount"] == 43, profile["transactionCount"]

    fraud = by_tx["t90"]
    assert fraud["score"] > 0.7, f"obvious fraud scored only {fraud['score']}"
    assert fraud["status"] == "open"
    assert sig(fraud, "new_merchant")["value"] == 1.0, "leave-one-out broken: new merchant looked familiar"
    assert "LuxeCrypto" in fraud["reason"]

    dup = by_tx["t92"]
    assert sig(dup, "duplicate")["value"] == 1.0, "duplicate charge not detected"
    assert "identical charges" in dup["reason"]
    assert dup["status"] == "open", "duplicate charge was silently auto-dismissed"

    normal = [by_tx[f"t{i}"] for i in range(4, 40)]
    assert all(a["score"] < 0.5 for a in normal), "routine spending is scoring as risky"
    quiet = [a for a in normal if a["status"] == "auto_dismissed"]
    assert len(quiet) > len(normal) * 0.6, f"too noisy: only {len(quiet)}/{len(normal)} auto-dismissed"

    stats = fraud_stats(alerts)
    assert stats["totalScored"] == 43
    assert stats["alerts"] == sum(1 for a in alerts if a["status"] == "open")
    assert stats["highRisk"] >= 1
    assert stats["weeklyTrend"] in ("up", "down", "stable")
    assert stats["topSignals"], "no signals tallied"

    # state + review round-trip
    handle_score({"userId": "u1", "transactions": txs})
    target = "fraud-t90"
    assert handle_review({"userId": "u1", "alertId": target, "status": "dismissed"})["ok"]
    assert not handle_review({"userId": "u1", "alertId": "nope"})["ok"]
    again = handle_score({"userId": "u1", "transactions": txs})
    kept = next(a for a in again["alerts"] if a["id"] == target)
    assert kept["status"] == "dismissed", "review decision lost on rescore"
    assert kept["reviewedAt"]

    # empty input must not explode
    empty_alerts, _ = analyze_batch("u2", [])
    assert empty_alerts == [] and fraud_stats([])["alerts"] == 0

    # tiny batches must not produce absurd sigma from a 2-sample std
    tiny, _ = analyze_batch("u3", [
        {"id": "x", "amount": 50, "merchant": "Tesco", "hour": 12, "date": base.isoformat()},
        {"id": "y", "amount": 52, "merchant": "Tesco", "hour": 13, "date": base.isoformat()},
        {"id": "z", "amount": 9000, "merchant": "Shady", "hour": 3, "date": base.isoformat()},
    ])
    big = next(a for a in tiny if a["transactionId"] == "z")
    assert sig(big, "amount_zscore")["value"] == 0.0, "z-score fired on a 2-sample baseline"
    assert "σ" not in big["reason"], big["reason"]
    assert big["score"] > 0.2 and big["status"] == "open", "obvious outlier lost with a small sample"

    print(f"selftest ok — {len(alerts)} scored, "
          f"{stats['alerts']} open, {stats['highRisk']} high-risk, top signal "
          f"{stats['topSignals'][0]['name']}")


def main() -> None:
    ap = argparse.ArgumentParser(description="SOICA finOS fraud engine")
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--host", default=HOST)
    ap.add_argument("--port", type=int, default=PORT)
    args = ap.parse_args()

    if args.selftest:
        selftest()
        return

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"[fraud] python engine listening on http://{args.host}:{args.port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("[fraud] shutting down", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

# finos-backend

To install dependencies:

```bash
bun install
```

## Environment setup

Copy `.env.example` to `.env` and fill in every value. The server validates all
required vars at startup and refuses to start if any are missing.

- `DOMAIN`, `TENANT`, `CLIENT_ID`, `CLIENT_SECRET`, `BANFICO_USERNAME`, `BANFICO_PASSWORD` —
  the Banfico sandbox service account. Never entered by app users; only ever read from `.env`.
- `JWT_SECRET` — random signing secret for app-login JWTs, e.g. `openssl rand -hex 32`.

  ```bash
  bun run hash-password "your-chosen-password"
  ```

  Paste the printed line into `.env` exactly as shown — it's pre-quoted and pre-escaped
  (see the note below on why that matters). Never put the plaintext password in `.env`.
- `FRONTEND_ORIGIN` — the frontend dev server's origin, used for CORS (must match exactly,
  including port).
- `PORT` — port the server listens on (defaults to 5000).

## A `.env` gotcha that will bite you otherwise

Bun's `.env` parser expands unescaped `$word` sequences (shell-style variable
substitution) and treats an unquoted `#` as a comment start. Any value containing
`$` or `#` — argon2 hashes, passwords with symbols — **must** be wrapped in double
quotes, and any literal `$` inside it **must** be escaped as `\$`:

```
BANFICOJWT_SECRET="<secret>"
```

Without this, values get silently truncated or mangled with no error — this is
exactly what caused the sandbox account lockout earlier in this project's history
(`BANFICO_PASSWORD`'s `#` truncated it mid-string). `bun run hash-password` already
escapes its output; paste it as-is rather than retyping it.

## Run

```bash
bun run dev     # watch mode
bun run start   # one-off
```

## Auth model

- **App login** (`/auth/login`, `/auth/me`, `/auth/logout`): authenticate users via Banfico OAuth.
  The `/auth/login` endpoint expects `username` and `password`, which are sent directly to Banfico's Token endpoint. If successful, an HttpOnly cookie containing the Banfico Access Token is set. —
  never returned in the response body, never stored in browser JS-accessible storage.
- **Banfico sandbox auth** (`bankservice.ts`): a separate, server-only service account,
  also from `.env` only. Never collected from or exposed to app users. Tokens are cached
  in memory (refreshed 60s before expiry) and a circuit breaker opens after 3 consecutive
  failures for 5 minutes, to avoid tripping the sandbox's brute-force lockout.
- `GET /api/accounts`, `/api/balance/:id`, `/api/transactions/:id` require a valid app-login
  session (the httpOnly cookie); Banfico auth failures surface to the client as `503`,
  distinct from the app login's own `401`.

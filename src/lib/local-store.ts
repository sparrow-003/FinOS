// Local overlay for rows created or deleted while Supabase is unreachable.
//
// The server functions fall back to mock data when there's no DB, so a created
// workflow/rule would disappear on the next refetch. This keeps those rows in
// localStorage and merges them back in, so create/delete work either way.
//
// ponytail: only used for lists whose server fn reports persisted:false. Once a
// real DB is wired up the overlay stays empty and can be deleted.

type Overlay<T> = { created: T[]; deleted: string[] };

const KEY = (name: string) => `finos.overlay.${name}`;

function read<T>(name: string): Overlay<T> {
  try {
    const raw = localStorage.getItem(KEY(name));
    if (!raw) return { created: [], deleted: [] };
    const parsed = JSON.parse(raw) as Partial<Overlay<T>>;
    return { created: parsed.created ?? [], deleted: parsed.deleted ?? [] };
  } catch {
    return { created: [], deleted: [] };
  }
}

function write<T>(name: string, overlay: Overlay<T>): void {
  try {
    localStorage.setItem(KEY(name), JSON.stringify(overlay));
  } catch {
    /* quota / private mode — the row still shows until reload */
  }
}

export function rememberCreated<T extends { id: string }>(name: string, row: T): void {
  const overlay = read<T>(name);
  if (overlay.created.some((r) => r.id === row.id)) return;
  overlay.created.unshift(row);
  write(name, overlay);
}

export function rememberDeleted(name: string, id: string): void {
  const overlay = read<{ id: string }>(name);
  if (!overlay.deleted.includes(id)) overlay.deleted.push(id);
  overlay.created = overlay.created.filter((r) => r.id !== id);
  write(name, overlay);
}

/** Update fields on a locally-created row (goal contributions, edits). */
export function patchOverlayRow<T extends { id: string }>(name: string, id: string, patch: Partial<T>): void {
  const overlay = read<T>(name);
  const idx = overlay.created.findIndex((r) => r.id === id);
  if (idx === -1) return;
  overlay.created[idx] = { ...overlay.created[idx], ...patch };
  write(name, overlay);
}

/** Server rows + locally-created rows − locally-deleted ids. */
export function applyOverlay<T extends { id: string }>(name: string, rows: T[]): T[] {
  if (typeof localStorage === "undefined") return rows;
  const overlay = read<T>(name);
  if (overlay.created.length === 0 && overlay.deleted.length === 0) return rows;
  const serverIds = new Set(rows.map((r) => r.id));
  const merged = [...overlay.created.filter((r) => !serverIds.has(r.id)), ...rows];
  return overlay.deleted.length ? merged.filter((r) => !overlay.deleted.includes(r.id)) : merged;
}

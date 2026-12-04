/* Cross-device sync through one private GitHub Gist.

   - The token (classic, `gist` scope only) is pasted once per device and kept
     in localStorage. It is never in the code or the repo.
   - Each sync: read the gist, merge with local, write back if anything changed.
   - Merge: the practice log is combined from both sides (by `ts`, minus
     deleted entries); everything else comes from whichever copy was edited last.
   - When (one person, one device at a time): every change is in localStorage at once (store.ts); it goes to the
     gist on ⌘S, on Sync now, on leaving (the app hidden or closed, or on the Mac / iPad another app or window taking
     the focus), and at the latest 10 minutes after the first unsynced change. The gist is read on start, when the app
     comes back to the front and when the network returns. Leaving with a change sends it as one PATCH with
     `keepalive` (`quickPush`), which the browser finishes even when iOS suspends the app. */
import { useSyncExternalStore } from "react";
import { getState, normalize, onLocalChange, replaceState, type AppState, type LogEntry } from "./store";

const CFG_KEY = "pianoPath.gist";
const FILE = "piano-path.json";
const DESC = "Piano Path sync data (written by the app)";
const API = "https://api.github.com";

export const TOKEN_URL =
  "https://github.com/settings/tokens/new?scopes=gist&description=" + encodeURIComponent("Piano Path sync");

interface Cfg { token: string; gistId?: string }

export interface SyncStatus {
  kind: "off" | "busy" | "pending" | "ok" | "error" | "offline";
  text: string;
  last?: number;
  gistId?: string;
}

/* ---------- status store ---------- */
let cfg: Cfg | null = loadCfg();
let status: SyncStatus = cfg ? { kind: "busy", text: "Connecting…" } : { kind: "off", text: "On this device" };
const listeners = new Set<() => void>();

function setStatus(s: Partial<SyncStatus>) {
  status = { ...status, ...s, gistId: cfg?.gistId };
  listeners.forEach((l) => l());
}
export function useSyncStatus() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => status);
}

function loadCfg(): Cfg | null {
  try {
    const c = JSON.parse(localStorage.getItem(CFG_KEY) || "null");
    return c && typeof c.token === "string" ? c : null;
  } catch { return null; }
}
function saveCfg() {
  if (cfg) localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  else localStorage.removeItem(CFG_KEY);
}

/* ---------- GitHub API ---------- */
class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** One API call. A 304 (gist unchanged since our ETag) is returned, not thrown. */
async function ghFetch(path: string, init: RequestInit = {}, extra: Record<string, string> = {}): Promise<Response> {
  const res = await fetch(API + path, {
    ...init,
    cache: "no-store", // the API sends max-age=60; we always want the latest copy
    headers: {
      Authorization: `Bearer ${cfg!.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...extra,
    },
  });
  if (!res.ok && res.status !== 304) throw new HttpError(res.status, `GitHub ${res.status}`);
  return res;
}

async function gh<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await ghFetch(path, init)).json() as Promise<T>;
}

interface GistFile { content?: string; truncated?: boolean; raw_url?: string }
interface Gist { id: string; files: Record<string, GistFile | undefined> }

async function findOrCreateGist(): Promise<string> {
  for (let page = 1; page <= 10; page++) {
    const list = await gh<Gist[]>(`/gists?per_page=100&page=${page}`);
    const hit = list.find((g) => g.files[FILE]);
    if (hit) return hit.id;
    if (list.length < 100) break;
  }
  const g = await gh<Gist>("/gists", {
    method: "POST",
    body: JSON.stringify({ description: DESC, public: false, files: { [FILE]: { content: serialize(getState()) } } }),
  });
  return g.id;
}

/** The gist as last read or written: its ETag and our file's text. Reads send the ETag
    (If-None-Match); GitHub answers 304 when nothing changed, and a 304 doesn't count
    toward the hourly API limit, so polling an unchanged gist is free. */
let lastRead: { gistId: string; etag: string; text: string } | null = null;

async function readRemote(): Promise<AppState | null> {
  const gistId = cfg!.gistId!;
  const known = lastRead?.gistId === gistId ? lastRead : null;
  const res = await ghFetch(`/gists/${gistId}`, {}, known ? { "If-None-Match": known.etag } : {});
  let text: string;
  if (res.status === 304 && known) {
    text = known.text;
  } else {
    const g = (await res.json()) as Gist;
    const f = g.files[FILE];
    if (!f) { lastRead = null; return null; }
    text = f.content ?? "";
    if (f.truncated && f.raw_url) text = await (await fetch(f.raw_url, { cache: "no-store" })).text();
    const etag = res.headers.get("etag");
    lastRead = etag ? { gistId, etag, text } : null;
  }
  try { return normalize(JSON.parse(text)); } catch { return null; }
}

async function writeRemote(s: AppState) {
  const gistId = cfg!.gistId!;
  const text = serialize(s);
  const res = await ghFetch(`/gists/${gistId}`, { method: "PATCH", body: JSON.stringify({ files: { [FILE]: { content: text } } }) });
  // The reply carries the new version's ETag: the next read is a free 304 unless another device wrote since.
  const etag = res.headers.get("etag");
  lastRead = etag ? { gistId, etag, text } : null;
}

/* ---------- merge ---------- */
/** JSON with sorted keys, so equal states always compare (and diff) equal. */
function serialize(v: unknown): string {
  const sort = (x: unknown): unknown =>
    Array.isArray(x) ? x.map(sort)
      : x && typeof x === "object"
        ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sort((x as Record<string, unknown>)[k])]))
        : x;
  return JSON.stringify(sort(v), null, 1);
}

export function merge(a: AppState, b: AppState): AppState {
  const [newer, older] = a.updatedAt >= b.updatedAt ? [a, b] : [b, a];
  const deleted = new Set([...older.logDeleted, ...newer.logDeleted]);
  const byTs = new Map<number, LogEntry>();
  for (const e of [...older.log, ...newer.log]) if (!deleted.has(e.ts)) byTs.set(e.ts, e);
  return {
    ...structuredClone(newer),
    log: [...byTs.values()].sort((x, y) => x.ts - y.ts).slice(-1500),
    logDeleted: [...deleted].sort((x, y) => x - y).slice(-500),
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

/* ---------- sync loop ---------- */
let chain: Promise<void> = Promise.resolve();
let dirty = false;
let debounce: ReturnType<typeof setTimeout> | undefined;
let firstChange = 0;
/** At the latest this long after the first unsynced change, it goes out anyway (iOS may close the app before the
    push on leaving lands; then the change would wait for the next time the app opens). */
const SAFETY_MS = 10 * 60_000;
/** a sync or quick push in flight */
let running = false;
/** when the gist was last read or written; the quick push needs a copy read since the app came to the front */
let lastContact = 0;
let shownAt = Date.now();
/** keepalive bodies are limited to 64 KB in all; a bigger one goes as a plain request */
const KEEPALIVE_MAX = 60_000;

/** Run one sync after any sync already in progress. */
export function syncNow(): Promise<void> {
  clearTimeout(debounce);
  chain = chain.then(doSync, doSync);
  return chain;
}

/** Send what's unsynced now (⌘S, leaving on the Mac / iPad). */
export function uploadNow() {
  if (cfg && dirty) void syncNow();
}

async function doSync() {
  if (!cfg) return;
  if (!navigator.onLine) { setStatus({ kind: "offline", text: "Offline · saved here" }); return; }
  setStatus({ kind: "busy", text: "Syncing…" });
  const wasDirty = dirty;
  dirty = false;
  firstChange = 0;
  running = true;
  try {
    if (!cfg.gistId) { cfg.gistId = await findOrCreateGist(); saveCfg(); }
    let remote: AppState | null;
    try {
      remote = await readRemote();
    } catch (e) {
      if (e instanceof HttpError && e.status === 404) { // gist was deleted: start a new one
        cfg.gistId = undefined; saveCfg();
        cfg.gistId = await findOrCreateGist(); saveCfg();
        remote = await readRemote();
      } else throw e;
    }
    const local = getState();
    const merged = remote ? merge(local, remote) : local;
    if (serialize(merged) !== serialize(local)) replaceState(merged);
    if (!remote || serialize(merged) !== serialize(remote)) await writeRemote(merged);
    lastContact = Date.now();
    setStatus(dirty ? { kind: "pending", text: PENDING, last: Date.now() } : { kind: "ok", text: "Synced", last: Date.now() });
  } catch (e) {
    if (wasDirty) { // keep the change queued: it goes on leaving, ⌘S, or in 10 minutes
      dirty = true;
      if (!firstChange) { firstChange = Date.now(); schedule(SAFETY_MS); }
    }
    if (e instanceof HttpError && e.status === 401) {
      setStatus({ kind: "error", text: "Sync token rejected" });
    } else if (e instanceof HttpError && (e.status === 403 || e.status === 429)) {
      setStatus({ kind: "error", text: "GitHub limit hit · retrying later" });
    } else if (e instanceof HttpError) {
      setStatus({ kind: "error", text: `Sync failed (${e.status})` });
    } else {
      setStatus({ kind: "offline", text: "Can't reach GitHub · saved here" });
    }
  } finally {
    running = false;
  }
}

const PENDING = "Saved here · syncs when you leave";

/** Leaving with a change: merge it with the gist as last read and write that in one PATCH with `keepalive`, which
    the browser finishes even if the app is suspended (a whole sync is a read, then a write). Only when the gist was
    read or written since the app came to the front, so another device's changes since are already in. Returns
    false when it doesn't apply (then a normal sync is started). */
function quickPush(): boolean {
  if (!cfg?.gistId || running || !lastRead || lastRead.gistId !== cfg.gistId || lastContact < shownAt) return false;
  let remote: AppState;
  try { remote = normalize(JSON.parse(lastRead.text)); } catch { return false; }
  const merged = merge(getState(), remote);
  const text = serialize(merged);
  if (text === lastRead.text) { dirty = false; setStatus({ kind: "ok", text: "Synced" }); return true; }
  const body = JSON.stringify({ files: { [FILE]: { content: text } } });
  const gistId = cfg.gistId;
  const init: RequestInit = {
    method: "PATCH",
    body,
    cache: "no-store",
    keepalive: body.length <= KEEPALIVE_MAX,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
  };
  clearTimeout(debounce);
  firstChange = 0;
  dirty = false;
  running = true;
  setStatus({ kind: "busy", text: "Syncing…" });
  chain = chain.then(async () => {
    try {
      let res: Response;
      try { res = await fetch(`${API}/gists/${gistId}`, init); } catch (e) {
        if (!init.keepalive) throw e;
        res = await fetch(`${API}/gists/${gistId}`, { ...init, keepalive: false }); // a browser that won't keepalive this
      }
      if (!res.ok) throw new HttpError(res.status, `GitHub ${res.status}`);
      const etag = res.headers.get("etag");
      lastRead = etag ? { gistId, etag, text } : null;
      lastContact = Date.now();
      setStatus(dirty ? { kind: "pending", text: PENDING, last: Date.now() } : { kind: "ok", text: "Synced", last: Date.now() });
    } catch {
      dirty = true; // the next sync sends it (merging finds it if it landed after all)
      setStatus({ kind: "pending", text: PENDING });
    } finally {
      running = false;
    }
  });
  return true;
}

/** The app is going away (hidden, closed): send what's unsynced, the quick way when it can. */
function leave() {
  if (!cfg || !dirty) return;
  if (!quickPush()) void syncNow();
}

function schedule(ms: number) {
  clearTimeout(debounce);
  debounce = setTimeout(() => { void syncNow(); }, ms);
}

let started = false;
export function startSync() {
  if (started) return;
  started = true;

  onLocalChange(() => {
    if (!cfg) return;
    dirty = true;
    if (status.kind !== "busy") setStatus({ kind: "pending", text: PENDING });
    // goes out on leaving or ⌘S; at the latest 10 minutes after the first change
    if (!firstChange) { firstChange = Date.now(); schedule(SAFETY_MS); }
  });

  document.addEventListener("visibilitychange", () => {
    if (!cfg) return;
    if (document.visibilityState === "hidden") leave();
    else {
      shownAt = Date.now();
      if (dirty || !status.last || Date.now() - status.last > 10_000) void syncNow();
    }
  });
  window.addEventListener("pagehide", leave);
  // the Mac or iPad: another app or window took the focus while the page stays visible. A moment later, so that on
  // the iPhone, where going to the background blurs first, the hidden page's quick push goes instead.
  let blurTimer: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener("blur", () => {
    clearTimeout(blurTimer);
    blurTimer = setTimeout(() => { if (document.visibilityState === "visible" && !document.hasFocus()) uploadNow(); }, 400);
  });
  // ⌘S anywhere: everything is saved here already; send it to the gist
  window.addEventListener("keydown", (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "s") return;
    e.preventDefault();
    if (cfg) void syncNow();
  }, true);
  window.addEventListener("online", () => { if (cfg) void syncNow(); });

  if (cfg) void syncNow();
}

/** Connect this device with a token. Resolves when the first sync is done. */
export async function connect(token: string) {
  cfg = { token: token.trim() };
  saveCfg();
  await syncNow();
  if (status.kind === "error" && status.text === "Sync token rejected") {
    disconnect();
    throw new Error("GitHub didn't accept that token. Check it was copied in full and has the gist scope.");
  }
}

export function disconnect() {
  cfg = null;
  saveCfg();
  clearTimeout(debounce);
  dirty = false;
  firstChange = 0;
  setStatus({ kind: "off", text: "On this device", last: undefined });
}

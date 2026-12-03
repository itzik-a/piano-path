/* Ask Claude, the light part (always loaded): the Claude key and model kept on this device, a month's usage,
   and the exercise each Study drill reports as on screen. The SDK and the request are in ./claude.ts, loaded on demand. */
import { useEffect, useSyncExternalStore } from "react";

export type Model = "claude-opus-5-5" | "claude-sonnet-5-5" | "claude-haiku-5-5";
export const MODELS: { id: Model; label: string; d: string }[] = [
  { id: "claude-opus-5-5", label: "Opus", d: "Most careful (default)" },
  { id: "claude-sonnet-5-5", label: "Sonnet", d: "Faster, half the price" },
  { id: "claude-haiku-5-5", label: "Haiku", d: "Fastest, cheapest" },
];

const KEY = "pianoPath.claude";
const USAGE = "pianoPath.claudeUsage";

export interface ClaudePrefs { key?: string; model: Model }
export interface Usage { month: string; calls: number; usd: number; last: number }

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

function readJson<T>(k: string): Partial<T> {
  try { return JSON.parse(localStorage.getItem(k) ?? "{}") ?? {}; } catch { return {}; }
}

let prefs: ClaudePrefs = (() => {
  const x = readJson<ClaudePrefs>(KEY);
  return { key: typeof x.key === "string" && x.key ? x.key : undefined, model: MODELS.some((m) => m.id === x.model) ? x.model! : "claude-opus-5-5" };
})();

export const getClaudePrefs = () => prefs;
export function setClaudePrefs(p: Partial<ClaudePrefs>) {
  prefs = { ...prefs, ...p };
  if (!prefs.key) delete prefs.key;
  localStorage.setItem(KEY, JSON.stringify(prefs));
  emit();
}
export const useClaudePrefs = () => useSyncExternalStore(subscribe, getClaudePrefs);

/** "2026-12", local time */
const monthOf = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

let usage: Usage = (() => {
  const x = readJson<Usage>(USAGE);
  return { month: x.month ?? monthOf(Date.now()), calls: x.calls ?? 0, usd: x.usd ?? 0, last: x.last ?? 0 };
})();

/** This month's calls and estimated cost on this device (an estimate from token counts; the Claude Console has the bill). */
export const getUsage = (): Usage => (usage.month === monthOf(Date.now()) ? usage : { month: monthOf(Date.now()), calls: 0, usd: 0, last: usage.last });
export const useUsage = () => useSyncExternalStore(subscribe, getUsage);

/** US dollars per million tokens [input, output]; cache reads 0.1×, cache writes 1.25× input. A fallback model not listed is priced like Opus 5. */
const PRICE: Record<string, [number, number]> = {
  "claude-opus-5-5": [4, 20], "claude-sonnet-5-5": [2, 10], "claude-haiku-5-5": [0.1, 0.5],
  "claude-opus-5": [5, 25], "claude-opus-4-8": [5, 25], "claude-sonnet-5": [2, 10],
};
export interface TokenCounts { input_tokens?: number | null; output_tokens?: number | null; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }

export function recordUsage(model: string, u: TokenCounts) {
  const [inP, outP] = PRICE[model] ?? [5, 25];
  const usd = ((u.input_tokens ?? 0) * inP + (u.cache_read_input_tokens ?? 0) * inP * 0.1
    + (u.cache_creation_input_tokens ?? 0) * inP * 1.25 + (u.output_tokens ?? 0) * outP) / 1e6;
  const cur = getUsage(), now = Date.now();
  usage = { month: cur.month, calls: cur.calls + 1, usd: Math.round((cur.usd + usd) * 1e6) / 1e6, last: now };
  localStorage.setItem(USAGE, JSON.stringify(usage));
  emit();
}

/* ---------- What's on screen ---------- */

let onScreen = "";

/** A drill reports the exercise on screen (what's shown, the answer, and whether the answer is revealed yet) as plain
    text. The Ask Claude sheet sends it with each question when it has changed. Pass "" to report nothing. */
export function useAskContext(text: string) {
  useEffect(() => {
    if (!text) return;
    onScreen = text;
    return () => { if (onScreen === text) onScreen = ""; };
  }, [text]);
}
export const getAskContext = () => onScreen;

/** "C E G" bottom to top, for context lines */
export const notesUp = (notes: string[]) => notes.join(" ");

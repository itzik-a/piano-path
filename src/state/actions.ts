import { KEYS, LAST_STEP, chordItem, pretty } from "../data/curriculum";
import { todaysPlan } from "../lib/plan";
import { planFor } from "../data/lessons";
import { currentLesson, pieceStep } from "../lib/lessons";
import { ROTS, update, todayStr, type AnalysisRow, type AppState, type ArpStatus, type Rot, type ScaleForm } from "./store";

export const setStage = (n: number) => update((s) => { s.settings.stage = n; });

export function markBlock(id: string, done: boolean) {
  update((s) => {
    const d = todayStr();
    if (!s.today || s.today.date !== d) s.today = { date: d, done: {} };
    if (done) s.today.done[id] = true;
    else delete s.today.done[id];
    autoLog(s);
  });
}

export function toggleItem(id: string) {
  update((s) => {
    if (s.checks[id]) delete s.checks[id];
    else s.checks[id] = true;
  });
}

const ARP_CYCLE: ArpStatus[] = ["none", "learning", "solid"];
export function cycleArp(k: string) {
  update((s) => {
    s.arps[k] = ARP_CYCLE[(ARP_CYCLE.indexOf(s.arps[k]) + 1) % 3];
  });
}

export function setTempo(k: string, f: ScaleForm, v: number) {
  update((s) => { s.scales[k][f] = Math.max(0, Math.min(240, Math.round(v) || 0)); });
}

export function addLog(entry: { d: string; note: string; items: string }) {
  update((s) => {
    s.log.push({ ...entry, ts: Date.now() });
    if (s.log.length > 1500) s.log = s.log.slice(-1500);
  });
}

export function deleteLog(ts: number) {
  update((s) => {
    s.log = s.log.filter((e) => e.ts !== ts);
    s.logDeleted = [...s.logDeleted, ts].slice(-500);
  });
}

/** Set a piece's learning step; the last step marks it done, going back un-marks it. */
export function setPieceStep(id: string, step: number) {
  update((s) => applyStep(s, id, step));
}

function applyStep(s: AppState, id: string, step: number) {
  step = Math.max(0, Math.min(LAST_STEP, step));
  s.pieces[id] = { ...s.pieces[id], step };
  if (step === LAST_STEP) s.checks[id] = true;
  else delete s.checks[id];
}

/** Pass a lesson of a piece's plan, or take the pass back. Passing moves the piece on to the step of the next lesson
    (the last lesson reaches the final step, which finishes the piece). Taking a pass back leaves the step alone,
    except that a finished piece goes back to that lesson's step, so it returns to Today. */
export function setLessonDone(piece: string, lessonId: string, done: boolean) {
  const plan = planFor(piece);
  const lesson = plan?.lessons.find((l) => l.id === lessonId);
  if (!plan || !lesson) return;
  update((s) => {
    const step = pieceStep(s, piece);
    if (done) {
      s.lessons[lessonId] = todayStr();
      const next = currentLesson(s, plan);
      const to = next ? Math.max(step, next.phase) : LAST_STEP;
      if (to !== step) applyStep(s, piece, to);
    } else {
      delete s.lessons[lessonId];
      if (step === LAST_STEP) applyStep(s, piece, lesson.phase);
    }
  });
}

/** The Path checkbox for a piece: done means the last step, un-done goes back one step. */
export const togglePiece = (id: string, done: boolean) => setPieceStep(id, done ? LAST_STEP - 1 : LAST_STEP);

export function setPieceBars(id: string, bars: string) {
  update((s) => { s.pieces[id] = { step: s.pieces[id]?.step ?? 0, bars: bars.trim() }; });
}

/** Tick or untick keys in today's scale, arpeggio or chord rotation. The block is done when all of today's keys are ticked. */
/** The Today block each rotation belongs to. */
const ROT_BLOCK: Record<Rot, string> = { scale: "warm", arp: "arp", chord: "chord" };

export function setKeysDone(rot: Rot, keys: string[], done: boolean, todayKeys: string[]) {
  update((s) => {
    const d = todayStr();
    rollRotation(s, d);
    const day = s.rot.day!;
    day[rot] = done ? [...new Set([...day[rot], ...keys])] : day[rot].filter((k) => !keys.includes(k));
    if (!s.today || s.today.date !== d) s.today = { date: d, done: {} };
    const id = ROT_BLOCK[rot];
    if (todayKeys.every((k) => day[rot].includes(k))) s.today.done[id] = true;
    else delete s.today.done[id];
    autoLog(s);
  });
}

/** Fold an earlier day's ticks into the counts and start a fresh record for today. */
function rollRotation(s: AppState, d: string) {
  const day = s.rot.day;
  if (day && day.d === d) return;
  if (day && day.d < d) {
    ROTS.forEach((r) => day[r].forEach((k) => { s.rot.n[r][k] = (s.rot.n[r][k] || 0) + 1; }));
  }
  s.rot.day = { d, scale: [], arp: [], chord: [] };
}

/** Keep today's automatic log entry in step with what's ticked on Today: one entry per day,
    with a `ts` fixed by the date so every device updates the same entry when syncing. `n` counts the items ticked:
    each key in a rotation block, plus each other block. */
function autoLog(s: AppState) {
  const d = todayStr();
  const done = s.today?.date === d ? s.today.done : {};
  const day = s.rot.day?.d === d ? s.rot.day : null;
  const { blocks } = todaysPlan(s);
  const parts: string[] = [];
  let n = 0;
  for (const b of blocks) {
    if (b.rot && b.keys) {
      const keys = b.keys.filter((k) => day?.[b.rot!].includes(k));
      if (!keys.length) continue;
      n += keys.length;
      const names = keys.map((k) =>
        b.rot === "chord" ? chordItem(k).name : b.rot === "scale" ? `${pretty(k)} major / ${KEYS.find((o) => o.k === k)!.m} minor` : pretty(k));
      parts.push(`${b.cat}: ${names.join(", ")}`);
    } else if (done[b.id]) {
      n += 1;
      parts.push(`${b.cat}: ${b.ttl}${b.note ? ` (${b.note})` : ""}`);
    }
  }
  let ts = Date.parse(d + "T00:00:00Z");
  while (s.logDeleted.includes(ts)) ts++; // deleted earlier today: start a fresh entry
  const entry = { d, n, note: "", items: parts.join(" · "), ts, auto: true };
  const i = s.log.findIndex((e) => e.ts === ts);
  if (i >= 0) s.log[i] = { ...s.log[i], n, items: entry.items, min: undefined };
  else if (parts.length) s.log.push(entry);
}

/** One Study answer: `item` is "<drill>:<…>" (e.g. "keys:D"). A miss makes the item come back more often; a right answer pays one miss off. */
export function recordAnswer(item: string, ok: boolean) {
  update((s) => {
    const drill = item.split(":")[0];
    const m = (s.study.miss[item] || 0) + (ok ? -1 : 1);
    if (m > 0) s.study.miss[item] = Math.min(m, 3);
    else delete s.study.miss[item];
    const d = todayStr();
    const day = (s.study.days[d] ||= {});
    const [n, r] = day[drill] || [0, 0];
    day[drill] = [n + 1, r + (ok ? 1 : 0)];
    const old = new Date(Date.now() - 60 * 864e5).toLocaleDateString("en-CA");
    for (const k of Object.keys(s.study.days)) if (k < old) delete s.study.days[k];
  });
}

/* ---------- Analysis notes (Study) ---------- */

/** A new section after the last one ("9–" if the last covered bars 1–8). Returns its id. */
export function addAnalysisRow(piece: string): number {
  const id = Date.now();
  update((s) => {
    const rows = (s.analysis[piece] ||= []);
    const last = rows[rows.length - 1];
    const end = last && /(\d+)\D*$/.exec(last.bars);
    rows.push({ id, bars: end ? `${+end[1] + 1}–` : "1–", key: last?.key ?? "", harm: "", note: "" });
  });
  return id;
}

export function setAnalysisRow(piece: string, id: number, patch: Partial<Omit<AnalysisRow, "id">>) {
  update((s) => {
    const r = s.analysis[piece]?.find((x) => x.id === id);
    if (r) Object.assign(r, patch);
  });
}

export function deleteAnalysisRow(piece: string, id: number) {
  update((s) => {
    s.analysis[piece] = (s.analysis[piece] || []).filter((x) => x.id !== id);
    if (!s.analysis[piece].length) delete s.analysis[piece];
  });
}

/** Start a piece's analysis from its lesson plan's sections (only when it has none yet). */
export function addAnalysisRows(piece: string, rows: Omit<AnalysisRow, "id">[]) {
  update((s) => {
    if (s.analysis[piece]?.length) return;
    const t = Date.now();
    s.analysis[piece] = rows.map((r, i) => ({ id: t + i, ...r }));
  });
}

/** Undo a delete: put the row back where it was. */
export function restoreAnalysisRow(piece: string, row: AnalysisRow, at: number) {
  update((s) => {
    const rows = (s.analysis[piece] ||= []);
    if (!rows.some((x) => x.id === row.id)) rows.splice(Math.min(at, rows.length), 0, row);
  });
}

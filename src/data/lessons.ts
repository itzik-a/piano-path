/* Lesson plans: one per repertoire piece, written from the score I learn from (src/data/lessons/<piece>.ts).
   A lesson's `phase` is its learning step (index into PIECE_STEPS); lessons are worked through in array order.
   Lesson ids are saved in state `lessons`: NEVER rename or reuse one. To change a plan, add new ids. */
import { op69n2 } from "./lessons/op69n2";

export interface Lesson {
  id: string;
  /** learning step, index into PIECE_STEPS (0–3; passing the last lesson reaches the final step and finishes the piece) */
  phase: number;
  /** "0–8", "all", or a list of spots */
  bars: string;
  t: string;
  goal: string;
  how: string[];
  tempo?: string;
  /** the test: when to mark it passed */
  done: string;
}

/** A section of the piece; the same fields as an analysis row, plus a name. */
export interface Section { bars: string; name: string; key: string; harm: string; note: string }

export interface LessonPlan {
  /** repertoire item id */
  piece: string;
  /** which score the bar numbers follow */
  score: string;
  about: string;
  tempo: string;
  listen: string[];
  listenNote?: string;
  sections: Section[];
  lessons: Lesson[];
  /** tips for the Keep up block once the piece is finished, one per turn */
  keep: string[];
}

export const LESSON_PLANS: Record<string, LessonPlan> = {
  [op69n2.piece]: op69n2,
};

export const planFor = (piece?: string): LessonPlan | undefined => (piece ? LESSON_PLANS[piece] : undefined);

/** "bars 0–8", "the whole piece", "bars 8, 13–16" */
export const barsLabel = (bars: string) =>
  bars === "all" ? "whole piece" : bars === "seams" ? "the joins" : `bar${/[–,\s]/.test(bars) ? "s" : ""} ${bars}`;

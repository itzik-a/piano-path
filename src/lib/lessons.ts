/* Where a piece is in its lesson plan (src/data/lessons.ts). */
import { LAST_STEP } from "../data/curriculum";
import type { Lesson, LessonPlan } from "../data/lessons";
import type { AppState } from "../state/store";

/** The piece's learning step: the last one once it's checked. */
export const pieceStep = (s: Pick<AppState, "checks" | "pieces">, piece: string) =>
  s.checks[piece] ? LAST_STEP : s.pieces[piece]?.step ?? 0;

/** The lesson to work on: the first one not passed at or after the piece's step.
    Lessons of earlier steps count as covered; they stay open on the lessons page. */
export const currentLesson = (s: Pick<AppState, "checks" | "pieces" | "lessons">, plan: LessonPlan): Lesson | undefined => {
  const step = pieceStep(s, plan.piece);
  return plan.lessons.find((l) => l.phase >= step && !s.lessons[l.id]);
};

export const passedCount = (s: Pick<AppState, "lessons">, plan: LessonPlan) => plan.lessons.filter((l) => s.lessons[l.id]).length;

export const lessonNumber = (plan: LessonPlan, l: Lesson) => plan.lessons.indexOf(l) + 1;

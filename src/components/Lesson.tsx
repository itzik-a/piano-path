/* One lesson of a piece's plan: what to do, at what tempo, and when it counts as passed.
   LessonCard is Today's version, with the Passed button; LessonBody is shared with the lessons page. */
import { barsLabel, type Lesson, type LessonPlan } from "../data/lessons";
import { lessonNumber } from "../lib/lessons";
import { setLessonDone } from "../state/actions";

export function LessonBody({ lesson, goal = true }: { lesson: Lesson; goal?: boolean }) {
  return (
    <div className="lesson-body">
      {goal && <p className="lesson-goal">{lesson.goal}</p>}
      <ol className="lesson-how">
        {lesson.how.map((h) => <li key={h}>{h}</li>)}
      </ol>
      <dl className="lesson-meta">
        {lesson.tempo && <><dt>Tempo</dt><dd>{lesson.tempo}</dd></>}
        <dt>Passed when</dt><dd>{lesson.done}</dd>
      </dl>
    </div>
  );
}

export function LessonCard({ plan, lesson }: { plan: LessonPlan; lesson: Lesson }) {
  return (
    <div className="lesson">
      <div className="eyebrow">Lesson {lessonNumber(plan, lesson)} of {plan.lessons.length} · {barsLabel(lesson.bars)}</div>
      <div className="lesson-title">{lesson.t}</div>
      <LessonBody lesson={lesson} />
      <p className="muted small">A lesson can take several days: tick the block each day you practise it, and pass it once the test is met.</p>
      <div className="lesson-actions">
        <button type="button" className="btn primary sm" onClick={() => setLessonDone(plan.piece, lesson.id, true)}>Passed: next lesson</button>
        <a className="link" href={`#path/${plan.piece}`}>All lessons ›</a>
      </div>
    </div>
  );
}

/* A piece's lesson plan ("#path/<piece id>"): about the piece, its sections, and every lesson by learning step.
   Ticking a lesson passes it (setLessonDone), which moves the piece's step on; the current lesson is always open. */
import { PIECE_STEPS, STAGES, imslp } from "../data/curriculum";
import { barsLabel, type LessonPlan } from "../data/lessons";
import { currentLesson, lessonNumber, passedCount, pieceStep } from "../lib/lessons";
import { usePref } from "../lib/prefs";
import { useAppState } from "../state/store";
import { setLessonDone } from "../state/actions";
import { PieceProgress } from "../components/PieceProgress";
import { LessonBody } from "../components/Lesson";
import { Bar, Check } from "../components/ui";
import { IconBack, IconChevron, IconExternal } from "../components/Icons";

export function PieceLessons({ plan }: { plan: LessonPlan }) {
  const state = useAppState();
  const item = STAGES.flatMap((st) => st.items).find((i) => i.id === plan.piece)!;
  const title = item.keep ?? item.t;
  const cur = currentLesson(state, plan);
  const step = pieceStep(state, plan.piece);
  const passed = passedCount(state, plan);
  // lessons opened by tapping their title (the current one is always open)
  const [open, setOpen] = usePref<string[]>("pianoPath.lessonOpen", () => [], Array.isArray);
  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);
  const phases = [...new Set(plan.lessons.map((l) => l.phase))];

  return (
    <>
      <header className="page-head">
        <a className="back" href="#path"><IconBack /> Path</a>
        <h1 className="display">{title}</h1>
        <p className="muted">{passed} of {plan.lessons.length} lessons passed</p>
      </header>

      <section className="card">
        <Bar value={passed / plan.lessons.length} label={`${passed} of ${plan.lessons.length} lessons passed`} />
        <PieceProgress id={plan.piece} title={title} />
        {cur && (
          <p className="small">Now: <a href={`#path/${plan.piece}`} onClick={(e) => { e.preventDefault(); document.getElementById(cur.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            Lesson {lessonNumber(plan, cur)}, {cur.t}
          </a></p>
        )}
        {cur && cur.phase > step && <p className="muted small">Every lesson of this step is passed: passing this one moves the piece on.</p>}
      </section>

      <section className="card">
        <h2>About the piece</h2>
        <p className="small">{plan.about}</p>
        <p className="small">{plan.tempo}</p>
        <div className="criteria">
          <div className="eyebrow">Listen</div>
          <ul>{plan.listen.map((l) => <li key={l}>{l}</li>)}</ul>
          {plan.listenNote && <p className="muted small">{plan.listenNote}</p>}
        </div>
        <p className="muted small">{plan.score}</p>
        {item.q && <a className="link" href={imslp(item.q)} target="_blank" rel="noopener">Free score on IMSLP <IconExternal /></a>}
      </section>

      <section className="card">
        <h2>Sections</h2>
        <ul className="items">
          {plan.sections.map((sec) => (
            <li key={sec.bars} className="item plain">
              <div>
                <div className="item-title"><span className="sec-bars">{sec.bars}</span> {sec.name} <span className="dim">· {sec.key}</span></div>
                <p className="item-detail sec-harm">{sec.harm}</p>
                <p className="item-detail">{sec.note}</p>
              </div>
            </li>
          ))}
        </ul>
        <a className="link" href="#study/analysis">Your analysis notes ›</a>
      </section>

      {phases.map((p) => {
        const ls = plan.lessons.filter((l) => l.phase === p);
        const n = ls.filter((l) => state.lessons[l.id]).length;
        return (
          <section key={p} className="card">
            <div className="card-head">
              <h2>Step {p + 1}: {PIECE_STEPS[p].l}</h2>
              <span className="muted small">{n}/{ls.length}</span>
            </div>
            <ul className="items">
              {ls.map((l) => {
                const isCur = cur?.id === l.id;
                const isOpen = isCur || open.includes(l.id);
                const on = !!state.lessons[l.id];
                return (
                  <li key={l.id} id={l.id} className={`item lesson-item ${on ? "on" : ""} ${isCur ? "current" : ""}`}>
                    <Check checked={on} label={`Passed: ${l.t}`} onToggle={() => setLessonDone(plan.piece, l.id, !on)} />
                    <div>
                      <button type="button" className="lesson-toggle" aria-expanded={isOpen} disabled={isCur} onClick={() => toggle(l.id)}>
                        <span className="item-title">{lessonNumber(plan, l)}. {l.t}</span>
                        {!isCur && <IconChevron className="chev" width={18} height={18} aria-hidden="true" />}
                      </button>
                      <p className="item-detail">
                        {isCur && <span className="tag accent">Now</span>} {barsLabel(l.bars)}{on ? ` · passed ${state.lessons[l.id]}` : ""}
                      </p>
                      {isOpen && <><p className="item-detail">{l.goal}</p><LessonBody lesson={l} goal={false} /></>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="card">
        <h2>Once it's learned</h2>
        <p className="muted small">The piece joins Keep up, with one of these each time it comes round:</p>
        <ul className="items">
          {plan.keep.map((k) => <li key={k} className="item plain"><p className="small">{k}</p></li>)}
        </ul>
      </section>
    </>
  );
}

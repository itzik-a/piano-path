import { KEYS, NEW_ARP_ORDER, pretty } from "../data/curriculum";
import { ArpForms } from "../components/ArpForms";
import { ChordView } from "../components/ChordView";
import { useAppState, type ArpStatus } from "../state/store";
import { cycleArp } from "../state/actions";
import { chordRotation } from "../lib/plan";
import { useDayPref } from "../lib/prefs";

const LABEL: Record<ArpStatus, string> = { solid: "Solid", learning: "Learning", none: "Not yet" };

export function Technique() {
  const state = useAppState();
  // Picked keys last for the day; next day they start from the key you're learning / today's chord key
  const isKey = (v: unknown) => KEYS.some((o) => o.k === v);
  const [formKey, setFormKey] = useDayPref<string>("pianoPath.formKey",
    () => KEYS.find((o) => state.arps[o.k] === "learning")?.k ?? NEW_ARP_ORDER.find((k) => state.arps[k] === "none") ?? "C", isKey);
  const formInfo = KEYS.find((o) => o.k === formKey)!;
  const [chordKey, setChordKey] = useDayPref<string>("pianoPath.chordKey", () => chordRotation(state)[0].k, isKey);
  const chordInfo = KEYS.find((o) => o.k === chordKey)!;
  return (
    <>
      <header className="page-head">
        <h1 className="display">Technique</h1>
        <p className="muted">Arpeggio forms and chords in every key.</p>
      </header>

      <section className="card">
        <div className="card-head">
          <h2>The 11 forms in {pretty(formKey)}</h2>
          <button type="button" className={`status ${state.arps[formKey]}`} onClick={() => cycleArp(formKey)}>{LABEL[state.arps[formKey]]}</button>
        </div>
        <div className="key-picker" role="group" aria-label="Choose a key">
          {KEYS.map((o) => (
            <button
              type="button" key={o.k} className={`key-chip ${state.arps[o.k]}`} aria-pressed={o.k === formKey}
              aria-label={`${pretty(o.k)} major, ${LABEL[state.arps[o.k]]}`} onClick={() => setFormKey(o.k)}
            >
              {pretty(o.k)}
            </button>
          ))}
        </div>
        <p className="muted small">
          Each form starts on {pretty(formKey)} ({pretty(formKey)} major / {formInfo.m} minor). One octave up with the standard fingering;
          thumbs are highlighted. Over more octaves, keep the thumbs on the same notes.
        </p>
        <ArpForms k={formKey} />
      </section>

      <section className="card">
        <h2>Chords in {pretty(chordKey)} major / {chordInfo.m} minor</h2>
        <div className="key-picker" role="group" aria-label="Choose a key for chords">
          {KEYS.map((o) => (
            <button
              type="button" key={o.k} className="key-chip" aria-pressed={o.k === chordKey}
              aria-label={`${pretty(o.k)} major / ${o.m} minor`} onClick={() => setChordKey(o.k)}
            >
              {pretty(o.k)}
            </button>
          ))}
        </div>
        <p className="muted small">
          The chord on every step of the scale, in every inversion. Minor uses the harmonic minor&apos;s raised 7th in V and vii° (III stays major).
          Right hand plays the chord, left hand the bass note.
        </p>
        <ChordView k={chordKey} />
      </section>

    </>
  );
}

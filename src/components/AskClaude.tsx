/* Ask Claude inside a Study drill: a floating button opens a sheet where I can ask about the exercise on screen.
   Each drill reports what it shows (useAskContext); that text goes with a question whenever it changed since the
   last one, so Claude always talks about the chord or passage I'm looking at. One conversation per drill, kept
   while the app is open ("New chat" starts again). The SDK loads on the first question. */
import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { IconAsk, IconExternal, IconSend } from "./Icons";
import { Seg } from "./ui";
import { backdropClose } from "../lib/backdrop";
import { MODELS, getAskContext, setClaudePrefs, useClaudePrefs, useUsage, type Model } from "../lib/ask";
import type { Turn } from "../lib/claude";

const KEYS_URL = "https://console.anthropic.com/settings/keys";
const SUGGESTIONS = ["Give me a hint", "Explain the answer", "How do I spot this faster?", "Where does this show up in real music?"];

/** conversations by drill id, kept for the session */
const chats = new Map<string, Turn[]>();

export function AskButton({ drill, title }: { drill: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="ask-fab" onClick={() => setOpen(true)} aria-label="Ask Claude about this exercise">
        <IconAsk /> <span>Ask</span>
      </button>
      {open && <AskSheet drill={drill} title={title} onClose={() => setOpen(false)} />}
    </>
  );
}

function AskSheet({ drill, title, onClose }: { drill: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const prefs = useClaudePrefs();
  const [turns, setTurns] = useState<Turn[]>(() => chats.get(drill) ?? []);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [settings, setSettings] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.showModal();
    return () => stop.current?.(); // closing the sheet stops an answer in progress (what came so far is kept)
  }, []);
  useEffect(() => { chats.set(drill, turns); }, [drill, turns]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, busy]);

  const lastCtx = [...turns].reverse().find((t) => t.ctx)?.ctx;
  const ctx = getAskContext();

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const user: Turn = { role: "user", text: q, ...(ctx && ctx !== lastCtx ? { ctx } : {}) };
    const sent = [...turns, user];
    setTurns([...sent, { role: "assistant", text: "" }]);
    setDraft(""); setErr(""); setBusy(true);
    const put = (a: string) => setTurns([...sent, { role: "assistant", text: a }]);
    try {
      const { ask } = await import("../lib/claude");
      const run = ask(sent, put);
      stop.current = run.stop;
      const a = await run.done;
      if (a) put(a); else setTurns(turns); // stopped before any text: take the question back
      if (!a) setDraft(q);
    } catch (e) {
      setErr((e as Error).message);
      setTurns(turns);
      setDraft(q);
    } finally {
      stop.current = null;
      setBusy(false);
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void send(draft); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft); }
  };

  return (
    <dialog ref={ref} className="sheet ask-sheet" onClose={onClose} {...backdropClose(ref)}>
      <div className="sheet-body">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="card-head">
          <div>
            <h2>Ask Claude</h2>
            <p className="muted small">{title} · about what&apos;s on screen</p>
          </div>
          <div className="ask-head-actions">
            {turns.length > 0 && !busy && <button type="button" className="btn ghost sm" onClick={() => { setTurns([]); setErr(""); }}>New chat</button>}
            <button type="button" className="btn ghost sm" onClick={() => ref.current?.close()}>Done</button>
          </div>
        </div>

        {!prefs.key ? <KeySetup /> : (
          <>
            {turns.length > 0 && (
              <div className="ask-thread" aria-live="polite">
                {turns.map((t, i) => (
                  t.role === "user"
                    ? <p key={i} className="ask-q">{t.text}</p>
                    : <div key={i} className="ask-a">{t.text ? <Rich text={t.text} /> : <span className="muted">Thinking…</span>}</div>
                ))}
                <div ref={end} />
              </div>
            )}
            {!turns.length && (
              <div className="ask-suggest" role="group" aria-label="Suggested questions">
                {SUGGESTIONS.map((s) => <button key={s} type="button" className="ask-chip" disabled={!ctx} onClick={() => void send(s)}>{s}</button>)}
              </div>
            )}
            {!ctx && !turns.length && <p className="muted small">Nothing on screen to ask about yet: start the exercise first, or ask a general question.</p>}
            {err && <p className="form-error" role="alert">{err}</p>}
            <form className="ask-form" onSubmit={submit}>
              <textarea
                rows={1} placeholder={turns.length ? "Ask a follow-up…" : "Ask about this exercise…"} aria-label="Your question"
                value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey}
              />
              {busy
                ? <button type="button" className="btn ghost" onClick={() => stop.current?.()}>Stop</button>
                : <button type="submit" className="btn primary icon-only" disabled={!draft.trim()} aria-label="Send"><IconSend /></button>}
            </form>
            {ctx && (
              <details className="ask-ctx">
                <summary className="muted small">What Claude sees</summary>
                <pre>{ctx}</pre>
              </details>
            )}
            <button type="button" className="link-btn muted small" aria-expanded={settings} onClick={() => setSettings(!settings)}>
              {settings ? "Hide settings" : "Claude settings"}
            </button>
            {settings && <ClaudeSettings />}
          </>
        )}
      </div>
    </dialog>
  );
}

function KeySetup() {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault();
    const k = key.trim();
    if (!k) return;
    setBusy(true); setErr("");
    setClaudePrefs({ key: k });
    try {
      const { testKey } = await import("../lib/claude");
      await testKey();
      setKey("");
    } catch (x) {
      setClaudePrefs({ key: undefined });
      setErr((x as Error).message);
    } finally { setBusy(false); }
  }
  return (
    <>
      <p className="muted small">Claude answers with your own API key, sent straight from this device to Anthropic. Each question costs a cent or two with Opus.</p>
      <ol className="steps">
        <li>
          <b>Create a key</b>
          <span className="muted small">In the Claude Console, under API keys. Keep it in your password manager to use on your other devices.</span>
          <a className="link" href={KEYS_URL} target="_blank" rel="noopener">Open the Claude Console <IconExternal /></a>
        </li>
        <li>
          <b>Paste it here</b>
          <form className="token-form" onSubmit={save}>
            <input type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="sk-ant-…"
              aria-label="Claude API key" value={key} onChange={(e) => setKey(e.target.value)} />
            <button className="btn primary" type="submit" disabled={busy || !key.trim()}>{busy ? "Checking…" : "Save"}</button>
          </form>
          {err && <p className="form-error" role="alert">{err}</p>}
        </li>
      </ol>
      <p className="muted small">The key stays on this device only; it isn't synced.</p>
    </>
  );
}

const ago = (t: number) => {
  if (!t) return "never";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

/** Model, this month's usage and the key, for this device. Also in the settings sheet. */
export function ClaudeSettings() {
  const prefs = useClaudePrefs();
  const u = useUsage();
  return (
    <div className="ask-settings">
      <Seg label="Claude model" options={MODELS.map((m) => m.id)} value={prefs.model} onChange={(m: Model) => setClaudePrefs({ model: m })}
        format={(id) => MODELS.find((m) => m.id === id)!.label} />
      <p className="muted small">{MODELS.find((m) => m.id === prefs.model)!.d}.</p>
      <p className="muted small">
        Last question {ago(u.last)} · this month {u.calls} {u.calls === 1 ? "call" : "calls"}, about ${u.usd < 0.01 && u.usd > 0 ? "<0.01" : u.usd.toFixed(2)} on this device
      </p>
      {prefs.key && (
        <button type="button" className="btn ghost danger sm"
          onClick={() => { if (confirm("Remove the Claude key from this device?")) setClaudePrefs({ key: undefined }); }}>
          Remove the key from this device
        </button>
      )}
    </div>
  );
}

/* ---------- A little Markdown: paragraphs, "- " / "1. " lists, **bold**, *italic*, `code` ---------- */

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).filter(Boolean).map((p, i) =>
    p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b>
      : p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code>
        : p.startsWith("*") && p.length > 2 ? <i key={i}>{p.slice(1, -1)}</i>
          : <Fragment key={i}>{p}</Fragment>);
}

function Rich({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];
  const flushPara = () => { if (para.length) blocks.push(<p key={blocks.length}>{inline(para.join(" "))}</p>); para = []; };
  const flushList = () => {
    if (!list) return;
    const items = list.items.map((it, i) => <li key={i}>{inline(it)}</li>);
    blocks.push(list.ordered ? <ol key={blocks.length}>{items}</ol> : <ul key={blocks.length}>{items}</ul>);
    list = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim().replace(/^#+\s*/, "");
    const m = /^([-•*]|\d+[.)])\s+(.*)$/.exec(line);
    if (m) {
      flushPara();
      const ordered = /\d/.test(m[1]);
      if (!list || list.ordered !== ordered) { flushList(); list = { ordered, items: [] }; }
      list.items.push(m[2]);
    } else if (!line) { flushPara(); flushList(); }
    else { flushList(); para.push(line); }
  }
  flushPara(); flushList();
  return <>{blocks}</>;
}

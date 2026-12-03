/* Claude, called straight from the browser with my own key (kept on this device only, src/lib/ask.ts).
   Loaded on demand (import("./claude")): the SDK is a large chunk, fetched the first time I ask.
   Opus 5.5 by default (Sonnet 5.5 or Haiku 5.5 in the sheet's settings); server-side refusal fallback is on
   for the models that have it. Nothing is sent except the exercise on screen and the conversation. */
import Anthropic from "@anthropic-ai/sdk";
import { getClaudePrefs, recordUsage } from "./ask";

let cached: { key: string; client: Anthropic } | null = null;

function client(): Anthropic {
  const key = getClaudePrefs().key;
  if (!key) throw new ClaudeError("Add your Claude API key first.");
  if (cached?.key !== key) cached = { key, client: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 }) };
  return cached.client;
}

export class ClaudeError extends Error {}

function explain(e: unknown): ClaudeError {
  if (e instanceof ClaudeError) return e;
  if (e instanceof Anthropic.AuthenticationError) return new ClaudeError("Claude didn't accept the API key. Check it in the settings below.");
  if (e instanceof Anthropic.PermissionDeniedError) return new ClaudeError("This API key isn't allowed to use that model.");
  if (e instanceof Anthropic.RateLimitError) return new ClaudeError("Claude is busy right now (rate limit). Try again in a minute.");
  if (e instanceof Anthropic.BadRequestError) return new ClaudeError(`Claude couldn't do this request: ${e.message}`);
  if (e instanceof Anthropic.APIConnectionError) return new ClaudeError("Couldn't reach Claude. Check the connection.");
  if (e instanceof Anthropic.APIError) {
    const said = (e.error as { error?: { message?: string } } | undefined)?.error?.message;
    return new ClaudeError(`Claude had a problem (${e.status ?? "?"}${said ? `: ${said}` : ""}). Try again.`);
  }
  return new ClaudeError((e as Error)?.message || "Something went wrong.");
}

const SYSTEM = `You are a piano teacher helping one pianist with a drill in Piano Path, their practice app. Each question comes with the exercise on their screen, described by the app (what is shown, the correct answer, and whether the answer has been revealed yet).

About the pianist: late beginner / early intermediate. Plays all major scales and their relative natural minors hands together; harmonic and melodic minor not learned yet. Is learning the diatonic triads and 7th chords of every major key and its relative minor in all inversions, plus cadences. Loves Chopin and Romantic repertoire, plays Bach for finger independence; currently learning Chopin's Waltz in B minor, Op. 69 No. 2.

Conventions in the app (use the same): Roman numerals with figured-bass inversions (I⁶, ii⁶₅, V⁴₃, vii°⁴₂, I⁶₄), secondary chords as V⁷/V and vii°⁷/V, chord names like G7, Bdim, F♯m/A. Minor keys use the harmonic minor's raised 7th in V and vii° only, so III stays major. Write accidentals as ♯ ♭ ♮ and figures with superscript/subscript digits as above.

How to answer:
- Answer the question asked, about this exercise. Be concrete: name the actual notes, the scale degrees, what to look for on the staff, and how it sounds or feels under the hands.
- If the answer is not revealed yet, guide with a hint first and don't give the answer away, unless they ask for it outright.
- If they got something wrong, explain the reasoning that leads to the right answer and a quick way to tell next time.
- Short: a few sentences or a short list; they read on a phone at the piano. Plain text; **bold** and lists starting "- " are fine; no headings, no tables.
- Be correct above all: check every spelling, numeral and figure against the exercise before you write it. If the exercise text is ambiguous, say what you assume.`;

export interface Turn { role: "user" | "assistant"; text: string; ctx?: string }

/** The user's text as sent: the exercise first when it's new for this turn. */
const asSent = (t: Turn) => (t.ctx ? `<exercise>\n${t.ctx}\n</exercise>\n\n${t.text}` : t.text);

/** One streamed answer to the conversation so far (the last turn is the question). `onText` gets the answer as it grows.
    Returns a stop function and a promise of the full text. */
export function ask(turns: Turn[], onText: (soFar: string) => void): { stop: () => void; done: Promise<string> } {
  const model = getClaudePrefs().model;
  const withFallback = model !== "claude-haiku-5-5";
  let stream: ReturnType<Anthropic["beta"]["messages"]["stream"]> | null = null;
  let stopped = false;
  const done = (async () => {
    let text = "";
    try {
      stream = client().beta.messages.stream({
        model,
        max_tokens: 16000,
        ...(withFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
        cache_control: { type: "ephemeral" },
        system: SYSTEM,
        messages: turns.map((t) => ({ role: t.role, content: t.role === "user" ? asSent(t) : t.text })),
        output_config: { effort: "medium" },
      });
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") { text += ev.delta.text; onText(text); }
      }
      const res = await stream.finalMessage();
      try { recordUsage(res.model || model, res.usage); } catch (e) { console.warn("[claude] usage not recorded", e); }
      if (res.stop_reason === "refusal") throw new ClaudeError("Claude declined this one. Try different wording.");
      if (res.stop_reason === "max_tokens") text += "\n\n(cut off)";
      return text;
    } catch (e) {
      if (stopped) return text;
      throw explain(e);
    }
  })();
  return { stop: () => { stopped = true; stream?.abort(); }, done };
}

/** A tiny request to check a pasted key. */
export async function testKey(): Promise<void> {
  try {
    const res = await client().messages.create({ model: "claude-haiku-5-5", max_tokens: 16, messages: [{ role: "user", content: "Say OK." }] });
    try { recordUsage(res.model, res.usage); } catch { /* counting must never break the check */ }
  } catch (e) { throw explain(e); }
}

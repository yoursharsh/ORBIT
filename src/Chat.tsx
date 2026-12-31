import { useState, useRef, useEffect } from "react";
import { projects } from "./content";
import { answer } from "./recruiter";
type Message = { role: "user" | "assistant"; content: string };
const starters = [
  "Which project best shows Harsh’s full-stack skills?",
  "What did Harsh personally build on EchoCount?",
];
export default function Chat({ quick }: { quick: () => void }) {
  const [history, update] = useState<Message[]>([]);
  const [input, set] = useState("");

  const [status, report] = useState("");
  const [source, showSource] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const pending = useRef<AbortController | null>(null);
  const topic = useRef<number | undefined>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history, status]);
  function cancel() {
    pending.current?.abort();
    pending.current = null;
    set(history.at(-1)?.content || "");
    update(history.slice(0, -1));
    report("");
  }
  function reset() {
    update([]);
    showSource("");
    set("");
    topic.current = undefined;
  }
  async function ask(raw: string) {
    const text = raw.trim();
    if (!text || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    const turns: Message[] = [...history, { role: "user", content: text }];
    const notes = answer(text, topic.current);
    set("");
    update(turns);
    report("Thinking…");
    const timeout = setTimeout(() => controller.abort(), 18000);
    let content = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: turns.slice(-5) }),
        signal: controller.signal,
      });
      if (response.ok) {
        const payload = await response.json();
        if (typeof payload.text === "string")
          content = payload.text.trim().replaceAll("**", "");
      }
    } catch {
    } finally {
      clearTimeout(timeout);
    }
    if (controller !== pending.current) return;
    pending.current = null;
    topic.current = notes.topic;
    showSource(content && notes.ids.length ? notes.text : "");
    update([
      ...turns,
      {
        role: "assistant",
        content: content || "AI unavailable · Quick search\n" + notes.text,
      },
    ]);
    report("");
  }
  return (
    <div className="chat">
      <small className="local">
        Cloudflare AI receives your question and recent chat. Leave out private
        details. Check answers against the project notes.
      </small>
      {!!history.length && (
        <div className="transcript" ref={log} role="log">
          {history.map((m, i) => (
            <p key={i}>
              <strong>{m.role === "user" ? "You" : "ORBIT"}</strong>
              {m.content}
            </p>
          ))}
        </div>
      )}
      {history.length > 0 && !status && source && (
        <details className="evidence">
          <summary>Portfolio evidence</summary>
          <div>{source}</div>
        </details>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <textarea
          aria-label="Message ORBIT"
          rows={2}
          maxLength={650}
          placeholder={
            history.length ? "Ask a follow-up…" : "Ask about Harsh’s work…"
          }
          value={input}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              ask(input);
            }
          }}
        />
        {status ? (
          <button type="button" className="black" onClick={cancel}>
            Cancel
          </button>
        ) : (
          <button className="black" disabled={!input.trim()}>
            Send
          </button>
        )}
      </form>
      <small role="status" className="local">
        {status}
      </small>
      {!history.length && (
        <div className="suggestions">
          {starters.map((s) => (
            <button key={s} onClick={() => ask(s)}>
              {s}
              <span>↗</span>
            </button>
          ))}
        </div>
      )}
      {!!history.length && !status && (
        <div className="references">
          {projects
            .filter((p) =>
              history
                .at(-1)
                ?.content.toLowerCase()
                .includes(p.name.toLowerCase()),
            )
            .map((p) => (
              <a key={p.name} href={"#" + p.name}>
                {p.name} ↗
              </a>
            ))}
        </div>
      )}
      <div className="actions">
        <button onClick={quick}>Quick search · on device</button>
        {!!history.length && !status && (
          <button onClick={reset}>Clear chat ×</button>
        )}
        <a href="/Harsh-Naik-Resume.pdf">Résumé ↗</a>
      </div>
    </div>
  );
}

import Chat from "./Chat";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { person, projects } from "./content";
import { answer, compare, type Result } from "./recruiter";
import "./guide.css";

export function Welcome({ children }: { children: ReactNode }) {
  const [show, set] = useState(() => {
    try {
      return (
        (!location.hash || location.hash === "#home") &&
        !localStorage.getItem("orbit-welcome")
      );
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (!show) return;
    try {
      localStorage.setItem("orbit-welcome", "seen");
    } catch {}
    function leave() {
      if (window.scrollY > window.innerHeight * 0.85) set(false);
    }
    window.addEventListener("scroll", leave);
    return () => window.removeEventListener("scroll", leave);
  }, [show]);
  // Keep the introduction on screen until the visitor starts exploring.
  return show ? (
    <div className="welcome">
      <span className="byline">Harsh Naik　/　Creative engineer</span>
      <h1>
        Welcome
        <br />
        to ORBIT<span className="red">.</span>
      </h1>
      <p>
        I’m Harsh. Ask my AI guide what I built,
        <br />
        or paste a job description to see
        <br />
        where my work fits.
      </p>
      <a className="black" href="#ask">
        Ask ORBIT ↗
      </a>
      <a className="browse" href="#work">
        Explore work ↓
      </a>
    </div>
  ) : (
    children
  );
}

const prompts = [
  "Why shortlist Harsh?",
  "What did he build on EchoCount?",
  "Suggest interview questions",
];
export function Guide() {
  const [tab, mode] = useState(0);
  const job = tab === 2;
  const [q, set] = useState("");
  const [res, reply] = useState<Result>();
  const [copied, copy] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const topic = useRef<number | undefined>(undefined);
  function clear() {
    reply(undefined);
    set("");
    copy("");
    topic.current = undefined;
  }
  function send(raw: string) {
    if (!raw.trim()) return;
    const response = job ? compare(raw) : answer(raw, topic.current);
    topic.current = response.topic;
    reply(response);
    copy("");
    set("");
  }
  async function save() {
    if (!res) return;
    const brief = [
      person.name + " · Hyderabad · B.E. CSE 2029",
      res.text,
      res.probe && "Interview question — " + res.probe,
      ...res.ids.map((i) => projects[i].name + " " + projects[i].repo),
      person.email,
      person.linkedin,
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(brief);
      copy("Copied ✓");
    } catch {
      copy("Select the text to copy manually.");
    }
  }
  return (
    <div className="copy guide">
      <span className="dot">Harsh Naik　/　AI guide</span>
      <h2>
        Ask ORBIT<span className="red">.</span>
      </h2>
      <div className="modes">
        {["AI chat", "Quick search", "Match a job description"].map(
          (label, i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              onClick={() => {
                if (tab !== i) {
                  clear();
                  mode(i);
                }
                field.current?.focus();
              }}
            >
              {label}
            </button>
          ),
        )}
      </div>
      {tab === 0 ? (
        <Chat quick={() => mode(1)} />
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(q);
            }}
          >
            <textarea
              ref={field}
              rows={job && !res ? 4 : 2}
              value={q}
              maxLength={job ? 16000 : 500}
              aria-label={
                job ? "Job description" : "Question about the portfolio"
              }
              placeholder={
                job
                  ? "Paste the role or required skills…"
                  : res
                    ? "Ask a follow-up…"
                    : "What would you like to know?"
              }
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !job &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  send(q);
                }
              }}
            />
            <button
              className="black"
              aria-label={job ? "Match skills" : "Submit question"}
            >
              {job ? "Match" : "↑"}
            </button>
          </form>
          <small className="local">
            {job
              ? "Checks recognized skills only. Your text stays in this tab."
              : "Searches project notes without generative AI."}
          </small>
          <div aria-live="polite">
            {res ? (
              <div className="response">
                <p>{res.text}</p>
                {res.probe && (
                  <p className="probe">
                    <b>Interview question</b>
                    <br />
                    {res.probe}
                  </p>
                )}
                {res.ids.map((i) => (
                  <div className="references" key={i}>
                    <a href={"#" + projects[i].name}>{projects[i].name} ↗</a>
                    <a href={projects[i].repo} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                    {projects[i].live && (
                      <a
                        href={projects[i].live}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Demo ↗
                      </a>
                    )}
                  </div>
                ))}
                <div className="actions">
                  <button onClick={save}>{copied || "Copy brief"}</button>
                  <a href="/Harsh-Naik-Resume.pdf" download>
                    Résumé ↓
                  </a>
                  <a href={"mailto:" + person.email}>Email ↗</a>
                  <a href={person.linkedin}>LinkedIn ↗</a>
                  <button
                    onClick={() => {
                      clear();
                      field.current?.focus();
                    }}
                  >
                    Clear ×
                  </button>
                </div>
              </div>
            ) : (
              <div className="suggestions">
                {(job
                  ? [
                      "React, TypeScript, PostgreSQL, AWS",
                      "Python, speech, FastAPI",
                    ]
                  : prompts
                ).map((v) => (
                  <button key={v} onClick={() => send(v)}>
                    {v}
                    <span>↗</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

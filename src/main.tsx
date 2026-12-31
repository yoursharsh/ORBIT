import Resume from "./Resume";
import { SoundSwitch } from "./SoundSwitch";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "./style.css";
import { projects, person, skills } from "./content";

import { Guide, Welcome } from "./Guide";
function Art({ type }: { type: string }) {
  return (
    <div className={"art " + type}>
      <canvas data-art={type} aria-hidden="true" />
      <div className="paperFallback" />
    </div>
  );
}
function Header() {
  const [menu, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <a href="#home" className="brand" onClick={() => set(false)}>
        <img alt="" src="/orbit.svg" />
        ORBIT
      </a>
      <nav className={menu ? "open" : ""} onClick={() => set(false)}>
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a
          href={person.resume || "#resume"}
          target={person.resume ? "_blank" : undefined}
        >
          Résumé ↗
        </a>
      </nav>
      <SoundSwitch />
      <a className="askLink" href="#ask" onClick={() => set(false)}>
        ✧ Ask ORBIT
      </a>
      <button
        className="toggle"
        onClick={() => set(!menu)}
        aria-label="Menu"
        aria-expanded={menu}
      >
        {menu ? "×" : "☰"}
      </button>
    </header>
  );
}
function Links({ active = -1 }) {
  return (
    <div className="strip">
      <b>Selected work</b>
      {projects.map((p, i) => (
        <a
          key={p.name}
          href={"#" + p.name}
          className={active === i ? "red" : ""}
        >
          <small>0{i + 1}</small>
          {p.name} ↗
          <span className="preview">
            <img src={"/cover" + i + ".svg"} alt="" />
          </span>
        </a>
      ))}
    </div>
  );
}
function Info({ i }: { i: number }) {
  const p = projects[i];
  return (
    <>
      <span className="tag">
        0{i + 1} / 04　 {p.tag}
      </span>
      <h2>{p.name}</h2>
      <p>{p.intro}</p>
    </>
  );
}
function App() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [idx, view] = useState(-1);
  useEffect(() => {
    let disposed = false;
    import("./sculpture")
      .then((m) => {
        if (!disposed) m.start();
      })
      .catch(() => document.body.classList.add("fallback"));
    function hash() {
      if (location.hash === "#resume") {
        view(-1);
        dialog.current?.showModal();
      }
    }
    hash();
    addEventListener("hashchange", hash);
    return () => {
      disposed = true;
      removeEventListener("hashchange", hash);
    };
  }, []);
  const project = projects[idx];
  return (
    <>
      <Header />
      <main>
        <div id="home" className="intro">
          <div className="stage">
            <Art type="hero" />
            <div className="heroText">
              <Welcome>
                <span className="byline">{person.name}</span>
                <h1>
                  CREATIVE
                  <br />
                  ENGINEER.
                </h1>
                <p>
                  I build software at the
                  <br />
                  intersection of design and AI.
                </p>
                <a className="black" href="#work">
                  Explore work ↓
                </a>
              </Welcome>
            </div>
            <div className="shelfTitle">Selected work</div>
            <div className="coverLinks">
              {projects.map((p) => (
                <a
                  key={p.name}
                  href={"#" + p.name}
                  aria-label={"Open " + p.name}
                >
                  <span>{p.name} ↗</span>
                </a>
              ))}
            </div>
            <Links />
          </div>
          <div id="work" />
        </div>
        {projects.map((p, i) => (
          <section
            key={p.name}
            id={p.name}
            className={"split project " + (i % 2 ? "flip" : "")}
          >
            <Art type={"book" + i} />
            <div className="copy">
              <Info i={i} />
              {p.detail || p.repo || p.live ? (
                <button
                  className="black"
                  onClick={() => {
                    view(i);
                    dialog.current?.showModal();
                  }}
                >
                  View project ↗
                </button>
              ) : (
                <a className="black" href="#contact">
                  Ask me about it ↗
                </a>
              )}
            </div>
            <Links active={i} />
          </section>
        ))}
        <section id="about" className="split">
          <Art type="head" />
          <div className="copy">
            <span className="dot">{person.name || "About me"}</span>
            <h2>
              Curious by
              <br />
              nature.
              <br />
              An engineer
              <br />
              by choice.
            </h2>
            <p>
              Full-stack development　/　Applied AI
              <br />
              Research
            </p>
          </div>
        </section>
        <section id="engineering" className="split">
          <div className="copy">
            <h2>
              Engineering
              <br />
              index.
            </h2>
            <Art type="fold" />
          </div>
          <div className="skills">
            {skills.map(([name, desc, id], i) => (
              <details key={name} name="engineering">
                <summary>
                  <small>0{i + 1}</small>
                  {name}
                </summary>
                <p>{desc}</p>
                <a href={"#" + projects[id].name}>{projects[id].name} ↗</a>
              </details>
            ))}
          </div>
        </section>
        <section id="ask" className="split flip">
          <Art type="orb" />
          <Guide />
        </section>
        <section className="split" id="contact">
          <div className="copy">
            <h2>
              Let’s build
              <br />
              something
              <br />
              useful<span className="red">.</span>
            </h2>
          </div>
          <div className="outro">
            <Art type="end" />
            <a href={person.email ? "mailto:" + person.email : person.github}>
              Get in touch ↗
            </a>
            <p>{person.email}</p>
          </div>
          <footer>
            <b>O R B I T</b>
            <a href={person.github}>GitHub ↗</a>
            {person.linkedin && <a href={person.linkedin}>LinkedIn ↗</a>}
            <a href={person.resume || "#resume"}>Résumé ↗</a>
            <a href="#home">Back to top ↑</a>
          </footer>
        </section>
      </main>
      <dialog
        ref={dialog}
        aria-label={project?.name || "Project résumé"}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onClose={() => {
          if (location.hash === "#resume")
            history.replaceState(null, "", location.pathname + location.search);
        }}
      >
        <article>
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          {project ? (
            <>
              <Info i={idx} />
              <p>{project.detail}</p>
              <p className="stack">{project.stack}</p>
              {project.live && (
                <a
                  className="black"
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                >
                  Live demo ↗
                </a>
              )}{" "}
              {project.repo && (
                <a href={project.repo} target="_blank" rel="noreferrer">
                  Repository ↗
                </a>
              )}
            </>
          ) : (
            <Resume />
          )}
        </article>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

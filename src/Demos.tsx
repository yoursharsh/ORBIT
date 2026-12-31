import { useState, useEffect, useRef } from "react";

export const demo = {
  checked: [true, false, false],
  progress: 0,
  signal: false,
  levels: [0.66, 0.88, 0.78],
  playing: [false, false, false],
  solo: -1,
};
function Checklist() {
  const [checked, change] = useState(demo.checked);
  const [tel, setTel] = useState(false);
  return (
    <>
      <p>{tel ? "50 మార్గదర్శకాలు · ఆఫ్‌లైన్" : "50 guides · Offline access"}</p>
      <div className="languages">
        {["EN", "తెలుగు"].map((s, i) => (
          <button
            key={s}
            aria-pressed={tel === !!i}
            onClick={() => setTel(!!i)}
          >
            {s}
          </button>
        ))}
      </div>
      {(tel
        ? ["పత్రాలు", "అధికారిక రుసుములు", "తిరస్కరణ కారణాలు"]
        : ["Documents", "Official fees", "Rejection risks"]
      ).map((s, i) => (
        <button
          className="checkrow"
          key={i}
          aria-pressed={checked[i]}
          onClick={() => {
            demo.checked = checked.map((c, j) => (i === j ? !c : c));
            change(demo.checked);
          }}
        >
          <span>{checked[i] ? "✓" : ""}</span>
          {s}
        </button>
      ))}
    </>
  );
}
function Network() {
  const [online, set] = useState(demo.signal);
  return (
    <>
      <p>Emergency request demo</p>
      <div aria-live="polite" className="network">
        {online
          ? "Signal restored · Simulation complete"
          : "Offline · Request saved locally"}
      </div>
      <button
        className="restore"
        onClick={() => {
          demo.signal = !online;
          set(!online);
        }}
      >
        {online ? "Reset simulation ↺" : "Restore signal →"}
      </button>
      <small>Simulation only. No request is sent.</small>
    </>
  );
}
function AudioLab({ mix }: { mix: boolean }) {
  const group = useRef<HTMLDivElement>(null);
  const [solo, select] = useState(-1),
    [values, volume] = useState([...demo.levels]),
    [playing, play] = useState([false, false, false]),
    [progress, seek] = useState(0);
  const [error, fail] = useState(false);
  useEffect(() => {
    const el = group.current!;
    const pause = () => el.querySelectorAll("audio").forEach((a) => a.pause());
    const observer = new MutationObserver(() => {
      if (el.closest("[inert]")) pause();
    });
    observer.observe(el.closest(".chapter")!, {
      attributes: true,
      attributeFilter: ["inert"],
    });
    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    view.observe(el);
    document.addEventListener("visibilitychange", pause);
    return () => {
      observer.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", pause);
      pause();
    };
  }, []);
  function change(i: number, val: boolean) {
    play((old) => old.map((v, j) => (i === j ? val : v)));
    if (mix) demo.playing[i] = val;
  }
  useEffect(() => {
    group.current?.querySelectorAll("audio").forEach((a, i) => {
      a.volume = mix ? values[i] : 0.8;
      a.muted = solo >= 0 && i !== solo;
    });
  }, [solo, values, mix]);
  return (
    <div ref={group}>
      <p>
        {mix ? "Sample mix · Team of five" : "“I spent ₹250 on groceries.”"}
      </p>
      {(mix ? ["Voice", "Traffic", "Birds"] : ["Expense"]).map((s, i) => (
        <div className="track" key={s}>
          <audio
            preload="none"
            loop={mix}
            src={
              mix
                ? ["/expense.mp3", "/traffic.mp3", "/birds.mp3"][i]
                : "/expense.mp3"
            }
            onPlaying={() => change(i, true)}
            onPause={() => change(i, false)}
            onTimeUpdate={(e) => {
              if (!mix) {
                const a = e.currentTarget;
                demo.progress = a.currentTime / a.duration || 0;
                seek(demo.progress);
              }
            }}
          />
          <button
            className="play"
            aria-label={(playing[i] ? "Pause " : "Play ") + s}
            onClick={(e) => {
              const a = e.currentTarget.parentElement!.querySelector("audio")!;
              if (a.paused) {
                fail(false);
                a.play().catch(() => fail(true));
              } else a.pause();
            }}
          >
            {playing[i] ? "Ⅱ" : "▶"}
          </button>
          {mix ? (
            <>
              <b>{s}</b>
              <button
                aria-pressed={solo === i}
                aria-label={"Solo " + s}
                className="solo"
                onClick={() => {
                  demo.solo = solo === i ? -1 : i;
                  select(demo.solo);
                }}
              >
                S
              </button>
              <input
                type="range"
                aria-label={s + " volume"}
                min={0}
                max={1}
                step={0.01}
                value={values[i]}
                onChange={(e) => {
                  demo.levels[i] = Number(e.target.value);
                  volume([...demo.levels]);
                }}
              />
            </>
          ) : (
            <>
              <progress max={1} value={progress} />
              <b>{Math.round(progress * 100)}%</b>
            </>
          )}
        </div>
      ))}
      {!mix && (
        <div className="ledger">
          <span>Groceries</span>
          <strong>{progress > 0.74 ? "₹250" : "—"}</strong>
        </div>
      )}
      {error && <small>Couldn’t play the sample. Try again.</small>}
    </div>
  );
}
export function ProjectDemo({ i }: { i: number }) {
  return (
    <div className="demo">
      {i === 0 ? (
        <Checklist />
      ) : i === 2 ? (
        <Network />
      ) : (
        <AudioLab mix={i === 3} />
      )}
    </div>
  );
}

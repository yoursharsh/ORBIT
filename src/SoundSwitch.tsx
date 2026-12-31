import { useEffect, useState, useRef } from "react";

export function SoundSwitch() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem("orbit-sound") === "on";
    } catch {
      return false;
    }
  });

  const voice = useRef<HTMLAudioElement | null>(null);
  const [speaking, speak] = useState(false);
  useEffect(() => {
    const key = "orbit-greeting-v1";
    const seen = () => {
      try {
        return (
          !!localStorage.getItem(key) ||
          localStorage.getItem("orbit-sound") === "off"
        );
      } catch {
        return true;
      }
    };
    if (seen()) return;
    const audio = new Audio("/welcome.wav");
    voice.current = audio;
    audio.volume = 0.76;
    const stopWaiting = () => {
      window.removeEventListener("click", attempt, true);
      window.removeEventListener("keydown", attempt, true);
      document.removeEventListener("visibilitychange", attempt);
    };
    function attempt(e?: Event) {
      if (document.hidden) return;
      if (seen()) {
        stopWaiting();
        return;
      }
      if (e?.target instanceof Element && e.target.closest(".sound")) return;
      void audio.play().catch(() => {});
    }
    audio.onplaying = () => {
      stopWaiting();
      try {
        localStorage.setItem(key, "played");
      } catch {}
      speak(true);
    };
    audio.onpause = audio.onended = () => speak(false);
    window.addEventListener("click", attempt, true);
    window.addEventListener("keydown", attempt, true);
    document.addEventListener("visibilitychange", attempt);
    attempt();
    return () => {
      stopWaiting();
      audio.pause();
      voice.current = null;
    };
  }, []);
  function click(slow = false) {
    const a = new Audio("/drop.wav");
    a.volume = slow ? 0.15 : 0.13;
    a.preservesPitch = false;
    a.playbackRate = slow ? 0.86 : 1;
    void a.play().catch(() => {});
  }
  useEffect(() => {
    if (!enabled) return;
    const play = (e: MouseEvent) => {
      const el =
        e.target instanceof Element && e.target.closest("a,button,summary");
      if (el && !el.closest(".sound"))
        click(el.matches("summary,.strip a,.coverLinks a"));
    };
    document.addEventListener("click", play, true);
    return () => document.removeEventListener("click", play, true);
  }, [enabled]);
  return (
    <button
      className="sound"
      aria-label="Interface sounds"
      title={enabled || speaking ? "Mute sounds" : "Enable sounds"}
      aria-pressed={enabled || speaking}
      onClick={() => {
        const next = !(enabled || speaking);
        if (!next) voice.current?.pause();
        if (next) {
          const audio = voice.current;
          if (audio && !audio.currentTime) void audio.play().catch(() => {});
          else click();
        }
        try {
          localStorage.setItem("orbit-sound", next ? "on" : "off");
        } catch {}
        setEnabled(next);
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="none"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2 9H6L11 5V19L6 15H2Z" />
        {enabled || speaking ? (
          <path d="M15 9Q18 12 15 15M18 6Q24 12 18 18" />
        ) : (
          <path d="M16 10L21 15M21 10L16 15" />
        )}
      </svg>
    </button>
  );
}

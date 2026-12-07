"use client";

import { useEffect, useSyncExternalStore } from "react";

// Background music from /public/audio.mp3. One shared <audio> across screens.
// Browsers block sound until the first tap, so it starts on the first
// interaction if the player hasn't turned it off. The choice is remembered.
const SRC = "/audio.mp3";
const KEY = "newspin:music";
const VOLUME = 0.25;

let audio: HTMLAudioElement | null = null;
function getAudio() {
  if (!audio) {
    audio = new Audio(SRC);
    audio.loop = true;
    audio.volume = VOLUME;
    audio.preload = "auto";
  }
  return audio;
}

const EVENTS = ["play", "pause", "error"] as const;
function subscribe(onChange: () => void) {
  const a = getAudio();
  EVENTS.forEach((e) => a.addEventListener(e, onChange));
  return () => EVENTS.forEach((e) => a.removeEventListener(e, onChange));
}
const snapshot = () => {
  const a = getAudio();
  return a.error ? "missing" : a.paused ? "off" : "on";
};

export function MusicToggle() {
  const state = useSyncExternalStore(subscribe, snapshot, () => "off" as const);
  const on = state === "on";

  // Start on the first tap anywhere (autoplay rules), unless turned off before.
  useEffect(() => {
    const start = () => {
      const a = getAudio();
      if (localStorage.getItem(KEY) !== "off" && a.paused && !a.error) a.play().catch(() => {});
    };
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, []);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    const a = getAudio();
    if (a.paused) {
      localStorage.setItem(KEY, "on");
      a.play().catch(() => {});
    } else {
      localStorage.setItem(KEY, "off");
      a.pause();
    }
  }

  if (state === "missing") return null;
  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={toggle}
      aria-label={on ? "Mute music" : "Play music"}
      title={on ? "Mute music" : "Play music"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-g-line bg-g-panel text-base transition hover:bg-g-raise"
    >
      {on ? "🔊" : "🔇"}
    </button>
  );
}

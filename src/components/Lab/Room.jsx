import { useCallback, useEffect, useMemo, useState } from "react";
import { RoomContext } from "./useRoom";

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

/** Everything an experiment shares with the page around it. `restart` begins again from the start. */
export default function Room({ restart, children }) {
  const [controls] = useState(() => new Map()); // name -> { value, show, set, options }
  const [speed, setSpeed] = useState(1);
  const [timed, setTimed] = useState(false);
  const [big, setBig] = useState(false);
  const needsTime = useCallback(() => setTimed(true), []);

  /** Sets sliders and choices by their names. Choices go first, because some sliders belong to one of them. */
  const apply = useCallback(async (setup) => {
    for (const kind of [true, false]) {
      for (const [name, wanted] of Object.entries(setup)) {
        const control = controls.get(name);
        if (!control || Boolean(control.options) !== kind) continue;
        const value = kind ? control.options.find((option) => String(option) === String(wanted)) : Number(wanted);
        if (value === undefined || Number.isNaN(value) || value === control.value) continue;
        control.set(value);
        await frame(); // The next one needs the new state
        await frame();
      }
    }
  }, [controls]);

  // The whole screen where the browser can do it, otherwise the whole window
  const enlarge = useCallback((on) => {
    setBig(on);
    if (on) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  }, []);
  useEffect(() => {
    if (!big) return undefined;
    const left = () => !document.fullscreenElement && setBig(false);
    const onKey = (e) => e.key === "Escape" && setBig(false);
    document.addEventListener("fullscreenchange", left);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", left);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      if (document.fullscreenElement) document.exitFullscreen();
    };
  }, [big]);

  const room = useMemo(() => ({ controls, speed, setSpeed, timed, needsTime, big, enlarge, apply, restart }), [controls, speed, timed, needsTime, big, enlarge, apply, restart]);
  return <RoomContext.Provider value={room}>{children}</RoomContext.Provider>;
}

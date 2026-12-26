import { useEffect, useRef, useState } from "react";

/**
 * Goes from 0 to 1 in `ms` milliseconds while `running`, then calls `onDone`.
 * It jumps to 1 for people who asked their system for less motion.
 */
export default function useProgress(running, ms, onDone) {
  const [progress, setProgress] = useState(0);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (!running) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const next = still ? 1 : Math.min(1, (now - start) / ms);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
      else done.current?.();
    });
    return () => cancelAnimationFrame(frame);
  }, [running, ms]);

  return progress;
}

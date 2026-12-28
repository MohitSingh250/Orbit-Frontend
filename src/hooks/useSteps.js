import { useEffect, useRef } from "react";

/** Calls `step(seconds)` for every frame while `running`, with the time since the frame before. */
export default function useSteps(running, step) {
  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });
  useEffect(() => {
    if (!running) return undefined;
    let last;
    let frame = requestAnimationFrame(function next(now) {
      const passed = Math.min(0.04, (now - (last ?? now)) / 1000);
      last = now;
      if (passed) latest.current(passed);
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

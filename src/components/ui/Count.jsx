import { useEffect, useRef, useState } from "react";
import { lessMotion } from "../../utils/motion";

const DURATION = 800;

/** A number that counts on when it changes. With `from` it also counts up to its first value. */
export default function Count({ value, from }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(from ?? target);
  const latest = useRef(shown);

  useEffect(() => {
    const start = latest.current;
    if (start === target) return undefined;
    const still = lessMotion();
    let begin;
    let frame = requestAnimationFrame(function step(now) {
      begin ??= now;
      const t = still ? 1 : Math.min(1, (now - begin) / DURATION);
      latest.current = t < 1 ? Math.round(start + (target - start) * (1 - (1 - t) ** 3)) : target;
      setShown(latest.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown.toLocaleString("en-IN");
}

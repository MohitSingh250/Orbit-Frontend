import { useEffect, useState } from "react";
import { lessMotion } from "../utils/motion";

/** Goes from 0 to 1 when the element of `ref` is seen for the first time. With less motion it is 1 from the start. */
export default function useGrow(ref, seconds = 1.4) {
  const [grown, setGrown] = useState(() => (lessMotion() ? 1 : 0));

  useEffect(() => {
    if (lessMotion()) return undefined;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let begin;
      frame = requestAnimationFrame(function step(now) {
        begin ??= now;
        const t = Math.min(1, (now - begin) / (seconds * 1000));
        setGrown(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(step);
      });
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, seconds]);

  return grown;
}

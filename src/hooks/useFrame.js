import { useEffect, useRef } from "react";
import { lessMotion } from "../utils/motion";

/**
 * Calls `draw({ time, passed, still })` for every frame while the element of `ref` is on the screen. Times are in seconds.
 * With less motion it is called once after each render with `still`, and everything should then be at its end.
 */
export default function useFrame(ref, draw) {
  const latest = useRef(draw);
  useEffect(() => {
    latest.current = draw;
    if (lessMotion()) draw({ time: 0, passed: 0, still: true });
  });

  useEffect(() => {
    if (lessMotion()) return undefined;
    let time = 0;
    let last;
    let frame;
    const step = (now) => {
      if (!ref.current) return; // The page is just being left
      const passed = last === undefined ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      time += passed;
      latest.current({ time, passed, still: false });
      frame = requestAnimationFrame(step);
    };
    latest.current({ time: 0, passed: 0, still: false }); // So nothing is out of place when it comes into view
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = undefined;
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

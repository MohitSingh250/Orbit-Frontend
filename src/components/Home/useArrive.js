import { useEffect } from "react";
import { lessMotion } from "../../utils/motion";

/** Sets `--in` on an element: 0 while it is below the window, 1 once it has come up by `distance` pixels. */
export default function useArrive(ref, distance = 460) {
  useEffect(() => {
    if (lessMotion()) return undefined;
    const box = ref.current;
    let frame = 0;
    const place = () => {
      frame = 0;
      const share = Math.min(1, Math.max(0, (window.innerHeight - box.getBoundingClientRect().top) / distance));
      box.style.setProperty("--in", (1 - (1 - share) ** 3).toFixed(4));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [ref, distance]);
}

import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const positions = new Map();
const WAIT = 3000;

/** A new page starts at the top; Back and Forward return to where the reader was, also when the page still has to load. */
export default function useScrollMemory() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const entry = useRef(key);
  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);
  // A filter changes the address but not the page, so the newest key belongs to this page too.
  useLayoutEffect(() => {
    entry.current = key;
  }, [key]);

  useLayoutEffect(() => {
    const target = (type === "POP" && positions.get(entry.current)) || 0;
    const giveUp = Date.now() + WAIT;
    let restoring = true;
    let frame;
    const restore = () => {
      window.scrollTo({ top: target, behavior: "instant" });
      restoring = Math.abs(window.scrollY - target) > 2 && Date.now() < giveUp;
      if (restoring) frame = requestAnimationFrame(restore);
    };
    const stop = () => {
      restoring = false;
      cancelAnimationFrame(frame);
    };
    const save = () => !restoring && positions.set(entry.current, window.scrollY);
    restore();
    window.addEventListener("scroll", save, { passive: true });
    const byReader = ["wheel", "touchstart", "keydown", "pointerdown"];
    byReader.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    return () => {
      stop();
      window.removeEventListener("scroll", save);
      byReader.forEach((name) => window.removeEventListener(name, stop));
    };
    // `type` belongs to the same navigation as `pathname`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
}

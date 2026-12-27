import { useLayoutEffect, useState } from "react";

/** The width of an element in pixels, kept up to date. It is 0 before the first measurement. */
export default function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

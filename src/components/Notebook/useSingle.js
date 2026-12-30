import { useLayoutEffect, useState } from "react";

const SINGLE = 720; // the same width as in notebook.css

/** True while the element is so narrow that only one page of the book has room. */
export default function useSingle(ref) {
  const [single, setSingle] = useState(false);
  useLayoutEffect(() => {
    const read = () => setSingle(ref.current.clientWidth < SINGLE);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return single;
}

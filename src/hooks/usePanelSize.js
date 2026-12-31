import { useLayoutEffect, useState } from "react";

const SIZE = "orbit-panel";

/** The side panel is big on every page until somebody makes it small: [small, resize]. */
export default function usePanelSize() {
  const [small, setSmall] = useState(() => localStorage.getItem(SIZE) === "small");

  // The pages choose their columns by it, see `desk` in index.css.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.panel = small ? "small" : "big";
    return () => delete dataset.panel;
  }, [small]);

  const resize = () => {
    localStorage.setItem(SIZE, small ? "big" : "small");
    setSmall(!small);
  };
  return [small, resize];
}

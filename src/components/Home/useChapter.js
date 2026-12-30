import { useRef, useState } from "react";

/**
 * The chapter whose drawing is on show: [id, on], where `on(id)` are the props of its link. The mouse and the keyboard choose a chapter
 * on the way to it. With a finger the first touch chooses it, and the second one opens it.
 */
export default function useChapter(first) {
  const [id, choose] = useState(first);
  const chosenOnly = useRef(false);
  const on = (next) => ({
    "data-on": next === id || undefined,
    onPointerEnter: (e) => e.pointerType !== "touch" && choose(next),
    onPointerDown: (e) => {
      chosenOnly.current = e.pointerType === "touch" && next !== id;
    },
    onFocus: () => choose(next),
    onClick: (e) => {
      if (chosenOnly.current) e.preventDefault();
      chosenOnly.current = false;
      choose(next);
    },
  });
  return [id, on, choose];
}

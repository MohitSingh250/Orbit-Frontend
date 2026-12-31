import { useRef } from "react";

const FAR = 90; // px: from here on the sheet closes when the finger lets go
const FAST = 0.6; // px per ms

/** A sheet at the bottom of a phone that follows a finger down and closes. Returns the handlers for the part to pull at; a list that is scrolled down keeps its own movement. */
export default function useSheet(sheet, onClose) {
  const start = useRef(null);

  const move = (y, ease) => {
    const { style } = sheet.current;
    style.transition = ease ? "translate 0.22s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    style.translate = y ? `0 ${y}px` : "";
  };
  const end = (e) => {
    const from = start.current;
    start.current = null;
    if (!from?.pulls || !sheet.current) return;
    const way = e.changedTouches[0].clientY - from.y;
    if (e.type !== "touchcancel" && (way > FAR || (way > 24 && way / (Date.now() - from.at) > FAST))) onClose();
    else move(0, true);
  };
  return {
    onTouchStart: (e) => {
      if (e.touches.length > 1 || window.innerWidth >= 768) return;
      let box = e.target;
      while (box && box !== sheet.current && box.scrollTop === 0) box = box.parentElement;
      start.current = box && box !== sheet.current ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Date.now() };
    },
    onTouchMove: (e) => {
      const from = start.current;
      if (!from) return;
      const way = e.touches[0].clientY - from.y;
      if (!from.pulls && Math.abs(e.touches[0].clientX - from.x) > Math.abs(way)) start.current = null; // A row that moves to the side
      else if (way > 6 || from.pulls) {
        from.pulls = true;
        move(Math.max(0, way), false);
      } else if (way < -6) start.current = null; // The finger scrolls
    },
    onTouchEnd: end,
    onTouchCancel: end,
  };
}

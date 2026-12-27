import { useEffect, useState } from "react";

const read = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

/**
 * The pen strokes on the sheet of one question, as [colour, points]. They stay in this browser tab until it is closed.
 * Every change can be undone, a cleared sheet too.
 */
export default function useRoughWork(id) {
  const key = `orbit-rough-${id}`;
  const [{ lines, past }, setSheet] = useState(() => ({ lines: read(key), past: [] }));

  useEffect(() => {
    try {
      if (lines.length) sessionStorage.setItem(key, JSON.stringify(lines));
      else sessionStorage.removeItem(key);
    } catch {
      // Without storage the strokes last as long as the page is open.
    }
  }, [key, lines]);

  /** `quiet` belongs to the change before it, so one undo takes both back. */
  const change = (next, quiet) => setSheet((s) => ({ lines: next(s.lines), past: quiet ? s.past : [...s.past.slice(-60), s.lines] }));
  const undo = () => setSheet((s) => (s.past.length ? { lines: s.past.at(-1), past: s.past.slice(0, -1) } : s));
  return { lines, change, undo, canUndo: past.length > 0 };
}

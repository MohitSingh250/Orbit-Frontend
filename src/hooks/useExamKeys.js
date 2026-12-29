import { useEffect, useRef } from "react";

const TYPING = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"]';

/** The keys of the exam room: `keys` holds a function for each key in lower case. Nothing happens while the student types or a dialog is open. */
export default function useExamKeys(keys) {
  const latest = useRef(keys);
  useEffect(() => {
    latest.current = keys;
  });
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.(`${TYPING}, [role="tablist"]`) || document.querySelector('dialog[open], [role="dialog"]')) return;
      const act = latest.current[e.key.toLowerCase()];
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

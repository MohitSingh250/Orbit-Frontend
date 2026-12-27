import { useEffect, useRef } from "react";

const TYPING = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"]';

/** Letters or numbers choose an option and Enter submits, unless the student is typing or a dialog is open. `list` holds the options. */
export default function useAnswerKeys(list, options, choose, send) {
  const latest = useRef({});
  useEffect(() => {
    latest.current = { options, choose, send };
  });
  useEffect(() => {
    const onKey = (e) => {
      const { options, choose, send } = latest.current;
      if (!options.length || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.(TYPING) || document.querySelector('dialog[open], [role="dialog"]')) return;
      if (e.key === "Enter") {
        if (send && !e.target.closest?.("a, button, summary")) send();
        return;
      }
      const index = /^[1-9]$/.test(e.key) ? e.key - 1 : options.findIndex((o) => String(o.id).toLowerCase() === e.key.toLowerCase());
      if (!options[index]) return;
      choose(options[index].id);
      list.current?.querySelectorAll("input")[index]?.focus({ preventScroll: true }); // So Enter does not press an old button
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [list]);
}

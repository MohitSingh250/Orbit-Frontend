import { useLayoutEffect, useRef } from "react";
import { LINE } from "./paper";

/** The note as a text that can be changed, on the same lines. It grows with the text up to `most` lines. */
export default function Editor({ edit, most }) {
  const { draft, write, stop, save } = edit;
  const field = useRef(null);
  const fresh = useRef(draft.fresh);

  useLayoutEffect(() => {
    if (!fresh.current) return;
    field.current.focus({ preventScroll: true });
    field.current.setSelectionRange(field.current.value.length, field.current.value.length);
  }, []);
  useLayoutEffect(() => {
    const { style } = field.current;
    style.height = "0";
    const lines = Math.ceil((field.current.scrollHeight - 6) / LINE);
    style.height = `${Math.min(most, Math.max(3, lines)) * LINE}px`;
    // The page moves up when there is no room for the buttons below the text.
    const box = field.current.closest(".nb-notes");
    const end = field.current.parentElement.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTop = Math.max(0, Math.ceil((end - box.clientHeight) / LINE) * LINE);
  }, [draft.text, most]);

  return (
    <form className="nb-editor" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <textarea ref={field} value={draft.text} onChange={(e) => write(e.target.value)} readOnly={draft.saving} aria-label="Your note" />
      <div>
        <p>Formulas go between $ signs.</p>
        <button type="button" onClick={stop} disabled={draft.saving} className="btn btn-ghost btn-sm">Cancel</button>
        <button type="submit" disabled={draft.saving || !draft.text.trim()} className="btn btn-primary btn-sm">{draft.saving ? "Saving…" : "Save note"}</button>
      </div>
    </form>
  );
}

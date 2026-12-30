import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import Level from "../ui/Level";
import Editor from "./Editor";
import Marked from "./Marked";
import NoteText from "./NoteText";
import { LINE } from "./paper";

const day = (date) => {
  const value = new Date(date);
  const year = value.getFullYear() === new Date().getFullYear() ? undefined : "2-digit";
  return value.toLocaleDateString("en-IN", { day: "numeric", month: "short", year });
};

/**
 * One note, or the piece of it that stands on this page. `edit` is what can be done with it; a copy on a turning page has none.
 * `room` is the number of lines on a page.
 */
export default function Note({ piece, words, chosen, edit, room }) {
  const { note, from, rows, title, ends } = piece;
  const { problemId, problemTitle, createdAt, problemLevel, problemDifficulty } = note;
  const gone = problemTitle === "Deleted problem" && !problemDifficulty;
  const name = <Marked text={problemTitle} words={words} />;
  const open = edit?.draft?.id === problemId;
  const text = <NoteText note={note} words={words} />;

  // Back to the button when the text field is gone
  const pen = useRef(null);
  const was = useRef(open);
  useEffect(() => {
    if (was.current && !open && document.activeElement === document.body) pen.current?.focus({ preventScroll: true });
    was.current = open;
  }, [open]);

  return (
    <article className="nb-note" data-note={problemId} data-chosen={chosen || undefined}>
      <p className="nb-margin">
        {from > 0 ? <span>Continued</span> : <time dateTime={createdAt}>{day(createdAt)}</time>}
        <Level problem={{ level: problemLevel, difficulty: problemDifficulty }} />
      </p>
      <header className="nb-title">
        <h3>{gone ? <span>{name}</span> : <Link to={`/problems/${problemId}`}>{name}</Link>}</h3>
        {edit && !open && (
          <span className="nb-tools">
            <button type="button" onClick={() => edit.start(note, from)} ref={pen} title="Edit note" aria-label={`Edit the note on ${problemTitle}`}><Pencil size={15} /></button>
            <button type="button" onClick={() => edit.remove(note)} title="Delete note" aria-label={`Delete the note on ${problemTitle}`} data-danger=""><Trash2 size={15} /></button>
          </span>
        )}
      </header>
      {open && <Editor edit={edit} most={Math.max(3, room - title - 2)} />}
      {!open && (from > 0 || !ends ? (
        <div className="nb-part" style={{ height: (from ? rows : rows - title) * LINE }}>
          <div style={{ marginTop: from ? (title - from) * LINE : 0 }}>{text}</div>
        </div>
      ) : text)}
    </article>
  );
}

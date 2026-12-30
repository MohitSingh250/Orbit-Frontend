import { Link } from "react-router-dom";
import { NotebookPen, RotateCcw } from "lucide-react";
import Blank from "../components/Notebook/Blank";
import Book from "../components/Notebook/Book";
import NoteText from "../components/Notebook/NoteText";
import useNotes from "../components/Notebook/notes";
import "../components/Notebook/notebook.css";

const FORMULA = { note: "| You write | You see |\n|---|---|\n| `$\\sqrt{2gh}$` | $\\sqrt{2gh}$ |" };

export default function Notebook() {
  const { notes, error, reload, ...rest } = useNotes();

  if (error) {
    return (
      <Blank title="Your notes did not load">
        <p className="nb-say">{error}</p>
        <button type="button" onClick={reload} className="btn btn-secondary"><RotateCcw size={16} aria-hidden="true" /> Try again</button>
      </Blank>
    );
  }
  if (notes?.length === 0) {
    return (
      <Blank title="Your first note" status="No notes yet">
        <p className="nb-say">What you write down while you solve is kept here, one page after the other.</p>
        <ol className="nb-say">
          <li>Open any problem.</li>
          <li>Press <b><NotebookPen size={15} aria-hidden="true" /> Add note</b> at the top.</li>
          <li>Write the idea you want to remember.</li>
        </ol>
        <NoteText note={FORMULA} />
        <Link to="/problems" className="btn btn-primary">Browse problems</Link>
      </Blank>
    );
  }
  return <Book notes={notes} {...rest} />;
}

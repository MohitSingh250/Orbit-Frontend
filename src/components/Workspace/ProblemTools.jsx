import { useContext, useState } from "react";
import { NotebookPen, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { CollectionContext } from "../../context/CollectionContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";

/** Rating, favorite button and personal note for one problem. */
export default function ProblemTools({ problem, onChange }) {
  const { fetchBookmarks } = useContext(CollectionContext);
  const requireLogin = useLoginGuard();
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(problem.userNote || "");
  const [busy, setBusy] = useState(false);

  const toggleBookmark = async () => {
    if (!requireLogin("Sign in to save favorites")) return;
    try {
      const res = await api.post("/users/me/bookmarks", { problemId: problem._id });
      onChange({ bookmarked: res.data.bookmarked });
      fetchBookmarks();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update favorites"));
    }
  };

  const react = async (value) => {
    if (!requireLogin("Sign in to rate problems")) return;
    try {
      const { data } = await api.put(`/problems/${problem._id}/reaction`, { value: problem.myReaction === value ? 0 : value });
      onChange(data);
    } catch (err) {
      toast.error(errorMessage(err, "Could not save your rating"));
    }
  };

  const saveNote = async () => {
    const text = note.trim();
    setBusy(true);
    try {
      if (text) await api.put("/users/me/notes", { problemId: problem._id, note: text });
      else if (problem.userNote) await api.delete(`/users/me/notes/${problem._id}`);
      onChange({ userNote: text });
      setNoteOpen(false);
      toast.success(text ? "Note saved" : "Note removed");
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the note"));
    } finally {
      setBusy(false);
    }
  };

  const mark = (on) => (on ? "fill-current text-brand-text" : "");

  return (
    <div>
      <div className="flex flex-wrap gap-1 -ml-3">
        <button type="button" onClick={() => react(1)} aria-pressed={problem.myReaction === 1} aria-label={`Like, ${problem.likes || 0}`} className="btn btn-ghost btn-sm tabular-nums">
          <ThumbsUp size={15} className={mark(problem.myReaction === 1)} /> {problem.likes || 0}
        </button>
        <button type="button" onClick={() => react(-1)} aria-pressed={problem.myReaction === -1} aria-label="Dislike" className="btn btn-ghost btn-sm">
          <ThumbsDown size={15} className={mark(problem.myReaction === -1)} />
        </button>
        <button type="button" onClick={toggleBookmark} aria-pressed={Boolean(problem.bookmarked)} className="btn btn-ghost btn-sm">
          <Star size={15} className={mark(problem.bookmarked)} /> {problem.bookmarked ? "In favorites" : "Add to favorites"}
        </button>
        <button type="button" onClick={() => requireLogin("Sign in to write notes") && setNoteOpen(!noteOpen)} aria-expanded={noteOpen} className="btn btn-ghost btn-sm">
          <NotebookPen size={15} className={problem.userNote ? "text-brand-text" : ""} /> {problem.userNote ? "My note" : "Add note"}
        </button>
      </div>
      {noteOpen && (
        <div className="animate-pop mt-3">
          <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} aria-label="Your note" placeholder="Only you can see this note" className="input min-h-[110px] resize-y" />
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setNoteOpen(false)} className="btn btn-ghost btn-sm">Cancel</button>
            <button type="button" onClick={saveNote} disabled={busy} className="btn btn-primary btn-sm">Save note</button>
          </div>
        </div>
      )}
    </div>
  );
}

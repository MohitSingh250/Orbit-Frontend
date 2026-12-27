import { useContext, useState } from "react";
import { NotebookPen, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";
import Modal from "../ui/Modal";

/** The favorite button and the personal note of one problem, for the bar above it. */
export default function ProblemTools({ problem, onChange }) {
  const { user } = useContext(AuthContext);
  const { fetchBookmarks } = useContext(CollectionContext);
  const requireLogin = useLoginGuard();
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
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

  const openNote = () => {
    if (!requireLogin("Sign in to write notes")) return;
    setNote(problem.userNote || "");
    setNoteOpen(true);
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

  const favorite = problem.bookmarked ? "In favorites" : "Add to favorites";
  const noteLabel = problem.userNote ? "My note" : "Add note";
  const look = `icon-btn ${user ? "" : "max-sm:hidden"}`; // A small screen has no room for them next to "Sign in"
  return (
    <>
      <button type="button" onClick={toggleBookmark} aria-pressed={Boolean(problem.bookmarked)} aria-label={favorite} title={favorite} className={look}><Star size={17} className={problem.bookmarked ? "fill-current text-brand-text" : ""} /></button>
      <button type="button" onClick={openNote} aria-label={noteLabel} title={noteLabel} className={look}><NotebookPen size={17} className={problem.userNote ? "text-brand-text" : ""} /></button>
      <Modal
        open={noteOpen} onClose={() => setNoteOpen(false)} title="My note" description="Only you can see it. It is in your notebook too."
        footer={(
          <>
            <button type="button" onClick={() => setNoteOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="button" onClick={saveNote} disabled={busy} className="btn btn-primary">Save note</button>
          </>
        )}
      >
        <textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Your note" placeholder="The idea you want to remember" className="input min-h-[140px] resize-y" />
      </Modal>
    </>
  );
}

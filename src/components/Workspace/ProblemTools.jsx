import React, { useContext, useState } from "react";
import { NotebookPen, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { CollectionContext } from "../../context/CollectionContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";

/** Favorite button and personal note for one problem. */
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

  const button = "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors";

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => react(1)} aria-pressed={problem.myReaction === 1} aria-label={`Like, ${problem.likes || 0}`} className={button}>
          <ThumbsUp size={14} className={problem.myReaction === 1 ? "fill-current text-[var(--brand-orange)]" : ""} /> {problem.likes || 0}
        </button>
        <button onClick={() => react(-1)} aria-pressed={problem.myReaction === -1} aria-label="Dislike" className={button}>
          <ThumbsDown size={14} className={problem.myReaction === -1 ? "fill-current text-[var(--brand-orange)]" : ""} />
        </button>
        <button onClick={toggleBookmark} aria-pressed={Boolean(problem.bookmarked)} className={button}>
          <Star size={14} className={problem.bookmarked ? "fill-current text-[var(--brand-orange)]" : ""} />
          {problem.bookmarked ? "In favorites" : "Add to favorites"}
        </button>
        <button onClick={() => requireLogin("Sign in to write notes") && setNoteOpen(!noteOpen)} className={button}>
          <NotebookPen size={14} className={problem.userNote ? "text-[var(--brand-orange)]" : ""} />
          {problem.userNote ? "My note" : "Add note"}
        </button>
      </div>
      {noteOpen && (
        <div className="mt-3 space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Your note"
            placeholder="Only you can see this note"
            className="w-full min-h-[100px] p-3 rounded-lg text-sm bg-[var(--bg-tertiary)] border border-[var(--border-secondary)] focus:outline-none focus:border-[var(--brand-orange)]"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setNoteOpen(false)} className="px-3 py-1.5 text-xs text-[var(--text-secondary)]">Cancel</button>
            <button onClick={saveNote} disabled={busy} className="px-3 py-1.5 rounded-md text-xs font-bold bg-[var(--brand-orange)] text-white disabled:opacity-50">
              Save note
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

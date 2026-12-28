import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Markdown from "../components/Markdown";
import Difficulty from "../components/ui/Difficulty";
import Page from "../components/ui/Page";
import SearchBox from "../components/ui/SearchBox";
import { CardsSkeleton } from "../components/ui/Skeleton";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";

export default function Notebook() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingNote, setEditingNote] = useState(null); // { problemId, note }
  const [editText, setEditText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get("/users/me/dashboard");
      setNotes(res.data.notes || []);
    } catch (err) {
      toast.error(errorMessage(err, "Could not load your notes"));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setEditText(note.note);
  };

  const handleSave = async () => {
    if (!editingNote) return;
    setIsSaving(true);
    try {
      await api.put("/users/me/notes", {
        problemId: editingNote.problemId,
        note: editText
      });
      toast.success("Note saved");
      setEditingNote(null);
      fetchNotes();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update note"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (problemId) => {
    if (!(await confirmAction({ title: "Delete this note?", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/users/me/notes/${problemId}`);
      toast.success("Note deleted");
      fetchNotes();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete note"));
    }
  };

  const words = search.trim().toLowerCase();
  const found = words ? notes.filter((note) => `${note.problemTitle} ${note.note}`.toLowerCase().includes(words)) : notes;

  return (
    <Page
      title="Notebook" width="medium" description="The notes you wrote while solving, all in one place."
      actions={notes.length > 3 && <div className="w-full sm:w-64"><SearchBox value={search} onChange={setSearch} label="Search your notes" /></div>}
    >
      {loading && <CardsSkeleton cards={3} className="grid gap-4" height="h-28" />}
      {!loading && notes.length === 0 && (
        <EmptyState compact title="No notes yet" text='Open any problem and choose "Add note". Your notes are private.'>
          <Link to="/problems" className="btn btn-primary">Browse problems</Link>
        </EmptyState>
      )}
      {words && notes.length > 0 && found.length === 0 && <EmptyState compact title="No note found" text={`None of your notes has "${search.trim()}" in it.`} />}
      {found.length > 0 && (
        <ul className="notebook card animate-fade">
          {found.map((note) => {
            const isEditing = editingNote?.problemId === note.problemId;
            return (
              <li key={note.problemId} className="group">
                <p className="notebook-margin flex sm:flex-col sm:items-end gap-x-4 gap-y-1 text-[13px] text-faint">
                  <time dateTime={note.createdAt}>{shortDate(note.createdAt)}</time>
                  <Difficulty level={note.problemDifficulty} />
                </p>
                <div className="min-w-0">
                  <div className="flex items-start gap-2">
                    <h2 className="flex-1 min-w-0 text-base leading-snug"><Link to={`/problems/${note.problemId}`} className="hover:text-brand-text transition-colors">{note.problemTitle}</Link></h2>
                    {!isEditing && (
                      <div className="flex -mr-2 -my-2">
                        <button onClick={() => handleEdit(note)} title="Edit note" aria-label={`Edit the note on ${note.problemTitle}`} className="icon-btn"><Pencil size={16} /></button>
                        <button onClick={() => handleDelete(note.problemId)} title="Delete note" aria-label={`Delete the note on ${note.problemTitle}`} className="icon-btn hover:!text-danger"><Trash2 size={16} /></button>
                      </div>
                    )}
                  </div>
                  {isEditing ? (
                    <div className="animate-pop mt-3">
                      <textarea autoFocus value={editText} onChange={(e) => setEditText(e.target.value)} aria-label="Your note" className="input min-h-[120px] resize-y" />
                      <div className="mt-2 flex justify-end gap-2">
                        <button onClick={() => setEditingNote(null)} className="btn btn-ghost btn-sm">Cancel</button>
                        <button onClick={handleSave} disabled={isSaving || !editText.trim()} className="btn btn-primary btn-sm">{isSaving ? "Saving…" : "Save note"}</button>
                      </div>
                    </div>
                  ) : (
                    <Markdown className="mt-1.5 text-[15px] break-words">{note.note}</Markdown>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

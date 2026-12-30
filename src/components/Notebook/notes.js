import { useCallback, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import useLoaded from "../../hooks/useLoaded";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { subjectName } from "../../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const dressed = new WeakMap();
const place = (list, name) => (list.includes(name) ? list.indexOf(name) : list.length);

/**
 * The notes in the order of the book: by subject in the order of the exam, then by topic, newest first.
 * A server that does not send subjects gives one group without a name.
 */
function inOrder(notes) {
  const known = notes.some((note) => note.problemSubject);
  const list = notes
    .map((note) => {
      // The same note stays the same object, so that it is read and measured only once.
      if (!dressed.has(note)) dressed.set(note, { ...note, subject: known ? subjectName(note.problemSubject || "Unknown") : "", topic: (known && note.problemTopic) || "" });
      return dressed.get(note);
    })
    .sort((a, b) => new Date(b.orderedBy || b.createdAt) - new Date(a.orderedBy || a.createdAt));
  const subjects = [...new Set(list.map((note) => note.subject))];
  const topics = [...new Set(list.map((note) => `${note.subject} ${note.topic}`))];
  return list.sort((a, b) => place(SUBJECTS, a.subject) - place(SUBJECTS, b.subject)
    || subjects.indexOf(a.subject) - subjects.indexOf(b.subject)
    || topics.indexOf(`${a.subject} ${a.topic}`) - topics.indexOf(`${b.subject} ${b.topic}`));
}

/** Asks, and gives the focus back when the answer is no. */
const ask = async (question) => {
  const before = document.activeElement;
  const yes = await confirmAction({ ...question, danger: true });
  if (!yes) before?.focus({ preventScroll: true });
  return yes;
};

/** The notes of the student and what can be done with them. */
export default function useNotes() {
  const { data, error, setData, reload } = useLoaded("/users/me/dashboard");
  const [draft, setDraft] = useState(null); // { id, text, saving }
  const [search, setSearch] = useState("");
  const busy = useRef(false);

  const sent = data?.notes;
  const notes = useMemo(() => (data ? inOrder(sent || []) : null), [data, sent]);
  const words = search.trim().toLowerCase();
  const found = useMemo(() => (words && notes ? notes.filter((note) => `${note.problemTitle} ${note.topic} ${note.note}`.toLowerCase().includes(words)) : notes), [notes, words]);

  const change = useCallback((edit) => setData((old) => ({ ...old, notes: edit(old.notes) })), [setData]);

  const start = async (note) => {
    const old = draft && notes.find((one) => one.problemId === draft.id);
    if (draft?.saving) return;
    if (old && old.note !== draft.text && !(await ask({ title: "Leave the other note unsaved?", text: `Your changes in the note on "${old.problemTitle}" will be lost.`, action: "Leave it" }))) return;
    setDraft({ id: note.problemId, text: note.note, fresh: true });
  };

  const save = async () => {
    if (busy.current || !draft.text.trim()) return;
    busy.current = true;
    setDraft({ ...draft, saving: true });
    try {
      await api.put("/users/me/notes", { problemId: draft.id, note: draft.text });
      // The server writes the new day on it too. It keeps its place in the book until the notes are loaded again.
      change((all) => all.map((note) => (note.problemId === draft.id
        ? { ...note, note: draft.text.trim(), createdAt: new Date().toISOString(), orderedBy: note.orderedBy || note.createdAt } : note)));
      setDraft(null);
      toast.success("Note saved");
    } catch (err) {
      setDraft((now) => now && { ...now, saving: false });
      toast.error(errorMessage(err, "Failed to update note"));
    } finally {
      busy.current = false;
    }
  };

  const remove = async (note, after) => {
    if (busy.current || !(await ask({ title: "Delete this note?", action: "Delete" }))) return;
    busy.current = true;
    try {
      await api.delete(`/users/me/notes/${note.problemId}`);
      after();
      change((all) => all.filter((one) => one.problemId !== note.problemId));
      setDraft((now) => (now?.id === note.problemId ? null : now));
      toast.success("Note deleted");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete note"));
    } finally {
      busy.current = false;
    }
  };

  const edit = { draft, start, write: (text) => setDraft((now) => now && { ...now, text, fresh: false }), stop: () => setDraft(null), save, remove };
  return { notes, error, reload, found, words, search, setSearch, edit };
}

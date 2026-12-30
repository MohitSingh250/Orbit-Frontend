import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import { plural } from "../utils/format";
import { errorMessage } from "../utils/errors";
import { AuthContext } from "./AuthContext";

export const CollectionContext = createContext();

const NOTHING = { data: [], status: "loading" };

/**
 * Something that is saved for the student: { data, status, load, refresh, change, edit }.
 * `status` is "loading", "ready", "failed", or "again" while it is asked for once more after a failure.
 * Changes are sent one after the other, because each one saves the whole thing.
 */
function useSaved(address, userId) {
  const [state, setState] = useState(NOTHING);
  const turn = useRef(0); // only the answer to the latest question counts
  const waiting = useRef(0);
  const line = useRef(Promise.resolve());
  const cameFor = useRef(null);

  const load = useCallback(async () => {
    if (!userId || waiting.current) return;
    turn.current += 1;
    const mine = turn.current;
    setState((old) => {
      if (old.userId !== userId) return { ...NOTHING, userId };
      return old.status === "failed" ? { ...old, status: "again" } : old;
    });
    try {
      const { data } = await api.get(address);
      if (mine === turn.current) setState({ userId, data, status: "ready" });
    } catch (err) {
      console.error(`Could not load ${address}`, err);
      if (mine === turn.current) setState((old) => (old.status === "ready" ? old : { ...old, status: "failed" }));
    }
    cameFor.current = userId;
  }, [address, userId]);
  // An answer for somebody who has signed out is not used.
  useEffect(() => () => { turn.current += 1; }, [userId]);

  const refresh = useCallback(() => {
    if (cameFor.current === userId) load();
  }, [load, userId]);

  const change = useCallback((draft) => setState((old) => ({ ...old, data: draft(old.data) })), []);

  /** `draft` is how the data looks at once, `send` the request. After the last change the server is asked how it is now. */
  const edit = useCallback(async (send, draft) => {
    waiting.current += 1;
    turn.current += 1; // an answer that is still on its way is older than this change
    if (draft) change(draft);
    const mine = line.current.then(send);
    line.current = mine.catch(() => {});
    try {
      return await mine;
    } finally {
      waiting.current -= 1;
      load();
    }
  }, [change, load]);

  const { data, status } = state.userId === userId ? state : NOTHING;
  return { data, status, load, refresh, change, edit };
}

/** The server can only turn a star over, so its answer says whether it went the right way. */
const setStar = async (problemId, starred) => {
  const turnOver = () => api.post("/users/me/bookmarks", { problemId });
  const { data } = await turnOver();
  if (data.bookmarked !== starred) await turnOver();
};

export const CollectionProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const lists = useSaved("/collections", user?._id);
  const stars = useSaved("/users/me/bookmarks", user?._id);
  const solved = useSaved("/users/me/solved", user?._id);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingList, setEditingList] = useState(null);

  // The side panel shows the lists on every page. The rest is only loaded where it is needed.
  const { load: loadLists } = lists;
  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const update = (id, data) => lists.edit(
    () => api.put(`/collections/${id}`, data),
    (all) => all.map((list) => (list._id === id ? { ...list, ...data } : list))
  );
  /** Puts a new list on the shelf before the page turns to it. */
  const make = (address, data, problems = []) => lists.edit(async () => {
    const { data: made } = await api.post(address, data);
    lists.change((all) => [{ ...made, problems }, ...all]);
    return made;
  });

  const createCollection = async (data) => {
    try {
      if (editingList) {
        await update(editingList._id, data);
        toast.success("List updated");
      } else {
        const made = await make("/collections", data);
        toast.success("List created");
        if (window.location.pathname.startsWith("/list/")) navigate(`/list/${made._id}`);
      }
      closeCreateModal();
    } catch (err) {
      toast.error(errorMessage(err, editingList ? "Could not save the list" : "Could not create the list"));
      throw err;
    }
  };

  const deleteCollection = async (id) => {
    try {
      await lists.edit(() => api.delete(`/collections/${id}`));
      toast.success("List deleted");
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the list"));
    }
  };

  /** `listId` is the id of a list, or "favorites". */
  const addProblems = async (listId, problemIds) => {
    try {
      if (listId === "favorites") {
        await stars.edit(async () => {
          for (const problemId of problemIds) await setStar(problemId, true);
        });
      } else {
        await lists.edit(async () => {
          for (const problemId of problemIds) await api.post(`/collections/${listId}/problems`, { problemId });
        });
      }
      toast.success(`${plural(problemIds.length, "question")} added`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not add the questions"));
      throw err;
    }
  };

  const removeProblem = async (listId, problemId) => {
    const without = (problems) => problems.filter((p) => p?._id !== problemId);
    try {
      if (listId === "favorites") await stars.edit(() => setStar(problemId, false), without);
      else {
        await lists.edit(
          () => api.delete(`/collections/${listId}/problems/${problemId}`),
          (all) => all.map((list) => (list._id === listId ? { ...list, problems: without(list.problems) } : list))
        );
      }
      toast.success("Removed from the list");
    } catch (err) {
      toast.error(errorMessage(err, "Could not remove the question"));
    }
  };

  const toggleCollectionPrivacy = async ({ _id, isPrivate }) => {
    try {
      await update(_id, { isPrivate: !isPrivate });
      toast.success(`List is now ${isPrivate ? "public" : "private"}`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not change who sees the list"));
    }
  };

  /** Answers with the copy, or with nothing when it did not work. */
  const forkCollection = async ({ _id, problems }) => {
    try {
      const copy = await make(`/collections/${_id}/fork`, undefined, problems);
      toast.success("Copied to your lists");
      return copy;
    } catch (err) {
      toast.error(errorMessage(err, "Could not copy the list"));
      return null;
    }
  };

  const openCreateModal = (list = null) => {
    setEditingList(list);
    setIsCreateModalOpen(true);
  };
  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setEditingList(null);
  };

  return (
    <CollectionContext.Provider value={{
      collections: lists.data, lists, stars, solved, fetchBookmarks: stars.load,
      createCollection, deleteCollection, addProblems, removeProblem, toggleCollectionPrivacy, forkCollection,
      isCreateModalOpen, openCreateModal, closeCreateModal, editingList,
    }}>
      {children}
    </CollectionContext.Provider>
  );
};

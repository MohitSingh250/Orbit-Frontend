import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Globe, Lock, MoreHorizontal, Plus, Search, Share2, Shuffle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { CollectionContext } from "../context/CollectionContext";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import EmptyState from "../components/EmptyState";
import ProblemTable from "../components/ProblemTable";
import Difficulty from "../components/ui/Difficulty";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import AddQuestionsModal from "../components/ProblemList/AddQuestionsModal";
import ListContextMenu from "../components/ProblemList/ListContextMenu";

export default function MyLists() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const userId = user?._id;
  const { listId = "favorites" } = useParams();
  const navigate = useNavigate();
  const {
    collections, bookmarks, fetchCollections, fetchBookmarks, openCreateModal,
    deleteCollection, addProblemsToCollection, toggleCollectionPrivacy, forkCollection,
  } = useContext(CollectionContext);
  const isFavorites = listId === "favorites";
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);
  const [solvedIds, setSolvedIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setList(null);
    setSearch("");
    setDifficulty("");
  }, [listId]);

  // `collections` changes after every edit to one of the user's lists, which reloads this one.
  useEffect(() => {
    if (!userId || isFavorites) return;
    let current = true;
    setError(null);
    api.get(`/collections/${listId}`)
      .then((res) => current && setList(res.data))
      .catch((err) => current && setError(errorMessage(err, "Could not load this list")));
    return () => {
      current = false;
    };
  }, [userId, listId, isFavorites, collections]);

  useEffect(() => {
    if (isFavorites) {
      setError(null);
      fetchBookmarks();
    }
  }, [isFavorites, fetchBookmarks]);

  useEffect(() => {
    if (!userId) return;
    api.get("/users/me/solved")
      .then((res) => setSolvedIds(new Set(res.data.map(String))))
      .catch((err) => console.error("Failed to fetch solved problems", err));
  }, [userId]);

  if (authLoading) return <PageSkeleton />;
  if (!user) {
    return (
      <EmptyState title="Sign in to see this list">
        <Link to="/login" state={{ from: `/list/${listId}` }} className="btn btn-primary">Sign in</Link>
      </EmptyState>
    );
  }
  if (error) {
    return (
      <EmptyState title="List unavailable" text={error}>
        <Link to="/list/favorites" className="btn btn-secondary">My lists</Link>
      </EmptyState>
    );
  }

  const activeList = isFavorites
    ? { _id: "favorites", name: "Favorites", description: "Problems you marked with a star", isPrivate: true, owner: userId, problems: bookmarks }
    : list;
  if (!activeList) return <PageSkeleton />;

  const isOwner = String(activeList.owner) === String(userId);
  const problems = activeList.problems.filter(Boolean);
  const shown = problems.filter(
    (p) => (!difficulty || p.difficulty === difficulty) && p.title.toLowerCase().includes(search.trim().toLowerCase())
  );
  const solvedCount = problems.filter((p) => solvedIds.has(String(p._id))).length;
  const totalCount = problems.length;
  const countOf = (level) => problems.filter((p) => p.difficulty === level).length;
  const practice = () => navigate(`/problems/${(problems.find((p) => !solvedIds.has(String(p._id))) || problems[0])._id}`);
  const openRandom = () => navigate(`/problems/${shown[Math.floor(Math.random() * shown.length)]._id}`);

  const handleAddQuestions = async (problemIds) => {
    try {
      if (isFavorites) {
        for (const problemId of problemIds) await api.post("/users/me/bookmarks", { problemId });
        toast.success("Questions added");
        fetchBookmarks();
      } else {
        await addProblemsToCollection(listId, problemIds);
      }
      setIsAddModalOpen(false);
    } catch (err) {
      if (isFavorites) toast.error(errorMessage(err, "Failed to add questions"));
    }
  };

  const handleRemove = async (problem) => {
    try {
      if (isFavorites) {
        await api.post("/users/me/bookmarks", { problemId: problem._id });
        fetchBookmarks();
      } else {
        await api.delete(`/collections/${listId}/problems/${problem._id}`);
        fetchCollections();
      }
      toast.success("Removed from the list");
    } catch (err) {
      toast.error(errorMessage(err, "Could not remove the question"));
    }
  };

  const handleShare = async () => {
    if (activeList.isPrivate) return toast("Make this list public first, from the menu next to this button");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/list/${listId}`);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const handleMenuAction = async (action) => {
    if (action === "edit") openCreateModal(activeList);
    if (action === "privacy") toggleCollectionPrivacy(listId, activeList.isPrivate);
    if (action === "fork") forkCollection(listId);
    if (action === "delete" && (await confirmAction({ title: `Delete "${activeList.name}"?`, text: "The problems themselves stay in the library.", action: "Delete list", danger: true }))) {
      navigate("/list/favorites");
      await deleteCollection(listId);
    }
  };

  const isPrivate = activeList.isPrivate;

  return (
    <Page
      title={activeList.name} description={activeList.description}
      actions={(
        <>
          {!isFavorites && (
            <>
              <button onClick={handleShare} aria-label="Copy link" title="Copy link" className="icon-btn icon-btn-outline"><Share2 size={17} /></button>
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} aria-label="List actions" aria-expanded={menuOpen} className="icon-btn icon-btn-outline"><MoreHorizontal size={18} /></button>
                <ListContextMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} onAction={handleMenuAction} list={activeList} isOwner={isOwner} />
              </div>
            </>
          )}
          {isOwner && <button onClick={() => setIsAddModalOpen(true)} aria-label="Add questions" className="btn btn-secondary"><Plus size={16} /> Add</button>}
          <button onClick={practice} disabled={totalCount === 0} className="btn btn-primary">Practise <ArrowRight size={16} /></button>
        </>
      )}
    >
      <div className="mb-6 flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex items-center gap-3">
          <OrbitRing value={totalCount ? solvedCount / totalCount : 0} size={48} color="var(--color-success)" label={`${solvedCount} of ${totalCount} solved`} />
          <p className="text-sm leading-tight text-muted"><b className="block text-lg leading-tight text-ink tabular-nums">{solvedCount}</b> of {totalCount} solved</p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {["easy", "medium", "hard"].map((level) => <li key={level} className="flex items-center gap-1.5 text-sm"><Difficulty level={level} /> <span className="text-muted tabular-nums">{countOf(level)}</span></li>)}
        </ul>
        <p className="flex items-center gap-1.5 text-sm text-faint">
          {isPrivate ? <Lock size={14} /> : <Globe size={14} />} {isPrivate ? "Private" : "Public"} · {isOwner ? plural(totalCount, "question") : "Shared list"}
        </p>
      </div>

      {totalCount > 0 && (
        <div className="mb-4 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={16} />
            <input type="search" placeholder="Search questions" aria-label="Search questions" value={search} onChange={(e) => setSearch(e.target.value)} className="input !pl-9" />
          </div>
          <select aria-label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input !w-auto">
            <option value="">All levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <button onClick={openRandom} disabled={shown.length === 0} aria-label="Open a random question" title="Open a random question" className="icon-btn icon-btn-outline !w-10 !h-10"><Shuffle size={17} /></button>
        </div>
      )}

      {shown.length > 0 ? (
        <ProblemTable problems={shown} loading={false} onRemove={isOwner ? handleRemove : undefined} />
      ) : (
        <div className="card">
          {totalCount > 0 ? (
            <EmptyState compact title="No questions match" text="Try another word or level." />
          ) : (
            <EmptyState compact title="No questions in this list yet" text={isOwner ? "Add the problems you want to come back to." : "The owner has not added anything yet."}>
              {isOwner && <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">Add questions</button>}
            </EmptyState>
          )}
        </div>
      )}

      {isAddModalOpen && <AddQuestionsModal onClose={() => setIsAddModalOpen(false)} onAdd={handleAddQuestions} existingProblemIds={problems.map((p) => p._id)} />}
    </Page>
  );
}

import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Globe, Lock, MoreHorizontal, Play, Plus, Search, Share2, Shuffle } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { CollectionContext } from "../context/CollectionContext";
import { errorMessage } from "../utils/errors";
import EmptyState from "../components/EmptyState";
import ProblemTable from "../components/ProblemTable";
import Spinner from "../components/Spinner";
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
  const [menuPos, setMenuPos] = useState(null);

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

  if (authLoading) return <Spinner />;
  if (!user) {
    return (
      <EmptyState title="Sign in to see this list">
        <Link to="/login" state={{ from: `/list/${listId}` }} className="text-[var(--brand-orange)] font-semibold">Sign in</Link>
      </EmptyState>
    );
  }
  if (error) {
    return (
      <EmptyState title="List unavailable" text={error}>
        <Link to="/list/favorites" className="text-[var(--brand-orange)] font-semibold">My lists</Link>
      </EmptyState>
    );
  }

  const activeList = isFavorites
    ? { _id: "favorites", name: "Favorite", description: "Your bookmarked problems", isPrivate: true, owner: userId, problems: bookmarks }
    : list;
  if (!activeList) return <Spinner />;

  const isOwner = String(activeList.owner) === String(userId);
  const problems = activeList.problems.filter(Boolean);
  const shown = problems.filter(
    (p) => (!difficulty || p.difficulty === difficulty) && p.title.toLowerCase().includes(search.trim().toLowerCase())
  );
  const solvedCount = problems.filter((p) => solvedIds.has(String(p._id))).length;
  const totalCount = problems.length;
  const countOf = (level) => problems.filter((p) => p.difficulty === level).length;
  const chartData = [
    { name: "Solved", value: solvedCount, color: "var(--brand-orange)" },
    { name: "Remaining", value: totalCount ? totalCount - solvedCount : 1, color: "var(--bg-tertiary)" },
  ];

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
    if (action === "delete" && window.confirm("Are you sure you want to delete this list?")) {
      navigate("/list/favorites");
      await deleteCollection(listId);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {/* Main Content */}
        <main className="flex-1 flex flex-col gap-8 min-w-0 p-4 lg:pt-12 lg:pr-6">
          
          <div className="flex flex-col lg:flex-row gap-8">
            {/* List Info Card */}
            <div className="lg:w-[380px] flex flex-col gap-6 p-6 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl shadow-sm">
              <div className="flex flex-col gap-4">
                <div className="w-20 h-20 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] flex items-center justify-center text-4xl shadow-inner">
                  {isFavorites ? '⭐' : '📝'}
                </div>
                
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-bold flex items-center gap-2">
                    {activeList?.name}
                    {activeList?.isPrivate ? <Lock size={16} className="text-[var(--text-tertiary)]" /> : <Globe size={16} className="text-[var(--text-tertiary)]" />}
                  </h1>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {isOwner ? user.username : "Shared list"} • {totalCount} questions
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={practice} disabled={totalCount === 0} className="disabled:opacity-50 flex-1 flex items-center justify-center gap-2 bg-[var(--text-primary)] text-[var(--bg-primary)] py-2.5 rounded-xl font-bold hover:opacity-90 transition-all">
                    <Play size={18} fill="currentColor" />
                    Practice
                  </button>
                  {isOwner && <button 
                    onClick={() => setIsAddModalOpen(true)}
                    aria-label="Add questions"
                    className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-xl hover:bg-[var(--bg-secondary)] transition-all text-[var(--text-primary)]"
                  >
                    <Plus size={20} />
                  </button>}
                  {!isFavorites && <>
                  <button onClick={handleShare} aria-label="Copy link" className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-xl hover:bg-[var(--bg-secondary)] transition-all text-[var(--text-primary)]">
                    <Share2 size={20} />
                  </button>
                  <button 
                    onClick={(e) => setMenuPos({ x: e.clientX, y: e.clientY })}
                    aria-label="List actions"
                    className="p-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-xl hover:bg-[var(--bg-secondary)] transition-all text-[var(--text-primary)]"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                  </>}
                </div>

                {activeList?.description && (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {activeList.description}
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-[var(--border-primary)]">
                <h3 className="font-bold text-sm mb-4">Progress</h3>

                <div className="flex items-center gap-6">
                  <div className="w-32 h-32 relative">
                    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 100, height: 100 }}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={35}
                          outerRadius={50}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold leading-none">{solvedCount}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-bold">/{totalCount}</span>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-easy)] font-bold">Easy</span>
                      <span className="text-[var(--text-secondary)]">{countOf("easy")}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-medium)] font-bold">Med.</span>
                      <span className="text-[var(--text-secondary)]">{countOf("medium")}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-hard)] font-bold">Hard</span>
                      <span className="text-[var(--text-secondary)]">{countOf("hard")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Problem Table Area */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
              <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search questions" 
                    aria-label="Search questions"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--brand-orange)]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="p-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-secondary)]"
                  >
                    <option value="">All levels</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                  <button onClick={openRandom} disabled={shown.length === 0} aria-label="Open a random question" className="disabled:opacity-50 p-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                    <Shuffle size={18} />
                  </button>
                </div>
              </div>

              <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-sm">
                {shown.length > 0 ? (
                  <ProblemTable problems={shown} loading={false} onRemove={isOwner ? handleRemove : undefined} />
                ) : totalCount > 0 ? (
                  <p className="py-20 text-center text-sm text-[var(--text-secondary)]">No questions match your search.</p>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                    <div className="w-24 h-24 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 text-4xl">
                      📭
                    </div>
                    <h3 className="text-lg font-bold mb-2">No questions in this list yet</h3>
                    <p className="text-sm text-[var(--text-secondary)] max-w-xs mb-6">
                      {isOwner ? "Start building your collection by adding some problems to this list." : "The owner has not added anything yet."}
                    </p>
                    {isOwner && <button 
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-6 py-2.5 bg-[var(--brand-orange)] text-white rounded-xl font-bold hover:opacity-90 transition-all shadow-lg shadow-[var(--brand-orange)]/20"
                    >
                      Add Questions
                    </button>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>


      {/* Modals */}
      {isAddModalOpen && <AddQuestionsModal
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddQuestions}
        existingProblemIds={problems.map((p) => p._id)}
      />}

      <ListContextMenu 
        isOpen={menuPos !== null}
        onClose={() => setMenuPos(null)}
        position={menuPos}
        onAction={handleMenuAction}
        list={activeList}
        isOwner={isOwner}
      />
    </div>
  );
}

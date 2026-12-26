import { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import api from "../../api";
import useLoginGuard from "../../hooks/useLoginGuard";
import EmptyState from "../EmptyState";
import { RowsSkeleton } from "../ui/Skeleton";
import CreateDiscussion from "./CreateDiscussion";
import DiscussionDetail from "./DiscussionDetail";
import PostRow from "./PostRow";

/** The discussions about one problem, inside the workspace panel. */
export default function DiscussionList({ problemId }) {
  const requireLogin = useLoginGuard();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchDiscussions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/discussions/problem/${problemId}`);
      setDiscussions(res.data);
    } catch (err) {
      console.error("Error fetching discussions:", err);
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  const backToList = () => {
    setOpenId(null);
    setCreating(false);
    fetchDiscussions();
  };

  if (openId) return <div className="px-4 sm:px-6 lg:px-8 py-5"><DiscussionDetail discussionId={openId} onBack={backToList} /></div>;
  if (creating) return <CreateDiscussion problemId={problemId} onBack={() => setCreating(false)} onCreated={backToList} />;

  const wanted = searchQuery.toLowerCase();
  const visible = discussions.filter((d) => d.title.toLowerCase().includes(wanted) || d.tags?.some((t) => t.toLowerCase().includes(wanted)));

  return (
    <>
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={16} />
          <input type="search" aria-label="Search discussions" placeholder="Search discussions" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input !pl-9" />
        </div>
        <button type="button" onClick={() => requireLogin("Sign in to start a discussion") && setCreating(true)} className="btn btn-primary"><Plus size={16} /> New post</button>
      </div>
      {loading ? (
        <RowsSkeleton rows={4} className="px-4" />
      ) : visible.length > 0 ? (
        <ul className="border-t border-line-soft divide-y divide-line-soft">
          {visible.map((d) => (
            <li key={d._id}>
              <button type="button" onClick={() => setOpenId(d._id)} className="group w-full flex items-start gap-3.5 px-4 sm:px-6 lg:px-8 py-4 text-left hover:bg-fill/60 transition-colors"><PostRow post={d} /></button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact title={wanted ? "Nothing matches" : "No discussions yet"} text={wanted ? "Try another word." : "Ask how others solved it, or explain your trick."} />
      )}
    </>
  );
}

import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import CreateDiscussion from "../components/Discussion/CreateDiscussion";
import DiscussionDetail from "../components/Discussion/DiscussionDetail";
import PostRow from "../components/Discussion/PostRow";
import VoteButton from "../components/Discussion/VoteButton";
import EmptyState from "../components/EmptyState";
import Page from "../components/ui/Page";
import { RowsSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";

const CATEGORIES = [["", "All"], ...["Physics", "Chemistry", "Mathematics", "Strategy", "Updates", "General"].map((name) => [name, name])];
const SHORTCUTS = [
  { title: "Quests", text: "Solve level by level and collect stars", to: "/quest" },
  { title: "Study plans", text: "Follow a set list at your own pace", to: "/study-plan" },
  { title: "Contests", text: "See where you stand among other aspirants", to: "/contests" },
];

export default function Discuss() {
  const { user } = useContext(AuthContext);
  const { discussionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requireLogin = useLoginGuard();
  const openId = discussionId || searchParams.get("id");
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState({ q: "", tags: "", category: "", sort: "newest" });
  const [trendingTopics, setTrendingTopics] = useState([]);
  const change = (values) => setQuery((prev) => ({ ...prev, ...values }));

  const load = useCallback(() => {
    let current = true;
    setLoading(true);
    setError(null);
    const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value));
    api.get("/discussions", { params })
      .then((res) => current && setDiscussions(res.data))
      .catch((err) => current && setError(errorMessage(err, "Could not load discussions")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [query]);

  // Coming back from a discussion reloads the list, so counts are up to date.
  useEffect(() => (openId ? undefined : load()), [load, openId]);

  useEffect(() => {
    api.get("/discussions/trending")
      .then((res) => setTrendingTopics(res.data))
      .catch((err) => console.error("Error fetching trending:", err));
  }, []);

  if (openId) return <Page width="narrow"><DiscussionDetail discussionId={openId} onBack={() => navigate("/discuss")} /></Page>;

  const start = () => requireLogin("Sign in to start a discussion") && setCreating(true);

  if (creating && user) {
    return (
      <Page width="narrow">
        <CreateDiscussion
          onBack={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            load();
          }}
        />
      </Page>
    );
  }

  return (
    <Page title="Discuss" description="Ask a doubt, share a method, or talk about how you prepare." actions={<button onClick={start} className="btn btn-primary"><Plus size={16} /> New post</button>}>
      <div className="grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="min-w-0">
          <Tabs tabs={CATEGORIES} active={query.category} onChange={(category) => change({ category })} label="Category" className="-mx-3 border-b border-line" />
          <div className="flex flex-wrap items-center gap-3 py-4">
            <form
              className="relative flex-1 min-w-[200px]"
              onSubmit={(e) => {
                e.preventDefault();
                change({ q: searchText.trim() });
              }}
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={16} />
              <input
                type="search" aria-label="Search discussions" placeholder="Search titles, then press Enter" value={searchText} className="input !pl-9"
                onChange={(e) => {
                  setSearchText(e.target.value);
                  if (!e.target.value) change({ q: "" });
                }}
              />
            </form>
            {query.tags && <button onClick={() => change({ tags: "" })} aria-pressed="true" className="chip">#{query.tags} <X size={13} aria-label="Remove tag filter" /></button>}
            <select value={query.sort} onChange={(e) => change({ sort: e.target.value })} aria-label="Order" className="input !w-auto"><option value="newest">Newest</option><option value="top">Most votes</option></select>
          </div>

          {loading ? (
            <RowsSkeleton rows={6} />
          ) : discussions.length > 0 && !error ? (
            <ul className="stagger divide-y divide-line-soft border-y border-line-soft">
              {discussions.map((d) => (
                <li key={d._id} className="flex items-start gap-4 py-5">
                  <VoteButton post={d} />
                  <Link to={`/discuss/${d._id}`} className="group flex-1 min-w-0 flex items-start gap-3.5"><PostRow post={d} preview votes={false} /></Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState compact title={error ? "Could not load discussions" : "No discussions found"} text={error || "Try another filter, or start the first post here."}>
              {!error && <button onClick={start} className="btn btn-secondary">New post</button>}
            </EmptyState>
          )}
        </section>

        <aside className="space-y-8 lg:pt-3">
          <section>
            <h2 className="mb-3 text-base">Popular tags</h2>
            <div className="flex flex-wrap gap-2">
              {trendingTopics.map(({ tag, count }) => (
                <button key={tag} onClick={() => change({ tags: tag, category: "" })} aria-pressed={query.tags === tag} className="chip"><span className="truncate max-w-[180px]">#{tag}</span> <span className="opacity-60 tabular-nums">{count}</span></button>
              ))}
              {trendingTopics.length === 0 && <p className="text-sm text-muted">No tags yet</p>}
            </div>
          </section>
          <section>
            <h2 className="mb-1 text-base">Back to practice</h2>
            <ul className="divide-y divide-line-soft">
              {SHORTCUTS.map((item) => (
                <li key={item.to}><Link to={item.to} className="group block py-3"><span className="font-semibold group-hover:text-brand-text transition-colors">{item.title}</span><span className="block text-sm text-muted">{item.text}</span></Link></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Page>
  );
}

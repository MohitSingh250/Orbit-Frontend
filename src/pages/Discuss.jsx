import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Clock, Eye, MessageSquare, Plus, Search, ThumbsUp, TrendingUp, X } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import Avatar from "../components/Avatar";
import DiscussionDetail from "../components/Discussion/DiscussionDetail";
import CreateDiscussion from "../components/Discussion/CreateDiscussion";

const CATEGORIES = [
  { id: "", label: "All" },
  ...["Physics", "Chemistry", "Mathematics", "Strategy", "Updates", "General"].map((id) => ({ id, label: id })),
];

const SHORTCUTS = [
  { title: "Quests", text: "Solve level by level and collect stars", button: "Open quests", to: "/quest", color: "from-purple-600 to-blue-600" },
  { title: "Study plans", text: "Follow a set list of problems at your own pace", button: "See plans", to: "/study-plan", color: "from-emerald-600 to-teal-600" },
  { title: "Contests", text: "Test yourself against other aspirants", button: "See contests", to: "/contests", color: "from-orange-600 to-red-600" },
];

const SkeletonCard = () => (
  <div className="py-6 border-b border-[var(--border-primary)] animate-pulse space-y-4">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)]"></div>
      <div className="w-32 h-4 bg-[var(--bg-tertiary)]"></div>
    </div>
    <div className="h-6 bg-[var(--bg-tertiary)] w-3/4"></div>
    <div className="h-4 bg-[var(--bg-tertiary)] w-full"></div>
    <div className="flex gap-4 pt-2">
      <div className="w-16 h-4 bg-[var(--bg-tertiary)]"></div>
      <div className="w-16 h-4 bg-[var(--bg-tertiary)]"></div>
    </div>
  </div>
);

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

  if (openId) {
    return (
      <div className="min-h-[calc(100vh-50px)] bg-[var(--bg-primary)] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <DiscussionDetail discussionId={openId} onBack={() => navigate("/discuss")} />
        </div>
      </div>
    );
  }

  if (creating && user) {
    return (
      <div className="min-h-[calc(100vh-50px)] bg-[var(--bg-primary)] p-4 md:p-8">
        <div className="max-w-5xl mx-auto min-h-[800px] bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-2xl">
          <CreateDiscussion
            onBack={() => setCreating(false)}
            onCreated={() => {
              setCreating(false);
              load();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-50px)] bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[var(--brand-orange)] selection:text-black">
      <div className="max-w-[1400px] mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        <main className="flex-1 min-w-0">
          <div className="flex gap-4 overflow-x-auto pb-8 no-scrollbar snap-x">
            {SHORTCUTS.map((item) => (
              <Link key={item.to} to={item.to} className={`min-w-[280px] flex-1 h-[160px] rounded-xl p-6 snap-start flex flex-col justify-between bg-gradient-to-br text-white ${item.color}`}>
                <div>
                  <h2 className="text-xl font-black leading-tight text-white">{item.title}</h2>
                  <p className="text-xs font-medium opacity-90 mt-1">{item.text}</p>
                </div>
                <span className="w-fit px-4 py-2 bg-white text-black text-[11px] font-black rounded-lg">{item.button}</span>
              </Link>
            ))}
          </div>

          <div className="space-y-6 mb-8">
            <div className="flex items-end justify-between gap-4 border-b border-[var(--border-primary)]">
              <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => change({ category: cat.id })}
                    className={`pb-4 text-sm font-medium border-b-2 whitespace-nowrap ${
                      query.category === cat.id
                        ? "text-[var(--text-primary)] border-[var(--text-primary)]"
                        : "text-[var(--text-tertiary)] border-transparent hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => requireLogin("Sign in to start a discussion") && setCreating(true)}
                className="mb-3 shrink-0 flex items-center gap-2 px-5 py-2 bg-[#2DB55D] hover:bg-[#269a4f] text-white text-sm font-bold rounded-lg"
              >
                <Plus size={18} strokeWidth={3} /> Create
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[var(--text-tertiary)]">
              {[["top", "Most votes", TrendingUp], ["newest", "Newest", Clock]].map(([value, label, Icon]) => (
                <button key={value} onClick={() => change({ sort: value })} className={`flex items-center gap-1.5 hover:text-[var(--text-primary)] ${query.sort === value ? "text-[var(--text-primary)]" : ""}`}>
                  <Icon size={14} /> {label}
                </button>
              ))}
              {query.tags && (
                <button onClick={() => change({ tags: "" })} className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--text-primary)]">
                  #{query.tags} <X size={12} aria-label="Remove tag filter" />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            [1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)
          ) : discussions.length > 0 && !error ? (
            discussions.map((d) => (
              <Link key={d._id} to={`/discuss/${d._id}`} className="group flex items-start gap-4 py-6 px-2 -mx-2 border-b border-[var(--border-primary)] hover:bg-[var(--bg-tertiary)]/50 rounded-lg">
                <Avatar src={d.author?.avatar} className="w-8 h-8 rounded-full object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-[13px] mb-1 text-[var(--text-tertiary)]">
                    <span className="font-medium text-[var(--text-primary)]">{d.author?.username || "Deleted user"}</span>
                    <span>•</span>
                    <span>{new Date(d.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
                  </div>
                  <h3 className="text-lg font-bold group-hover:text-[#2DB55D] mb-2 line-clamp-1">{d.title}</h3>
                  <p className="text-[14px] text-[var(--text-secondary)] line-clamp-2 mb-4 leading-relaxed">{d.content?.replace(/!\[[^\]]*\]\([^)]*\)|[#*`]/g, "").slice(0, 200)}</p>
                  <div className="flex items-center gap-6 text-[13px] text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1.5"><ThumbsUp size={14} aria-label="Upvotes" /> {d.upvotes?.length || 0}</span>
                    <span className="flex items-center gap-1.5"><MessageSquare size={14} aria-label="Comments" /> {d.commentCount || 0}</span>
                    <span className="flex items-center gap-1.5"><Eye size={14} aria-label="Views" /> {d.views || 0}</span>
                  </div>
                </div>
                {d.category && <span className="hidden sm:block px-2 py-1 bg-[var(--bg-tertiary)] text-[10px] font-bold rounded uppercase tracking-wider">{d.category}</span>}
              </Link>
            ))
          ) : (
            <div className="py-20 text-center text-[var(--text-tertiary)]">
              <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
              <p>{error || "No discussions found."}</p>
            </div>
          )}
        </main>

        <aside className="w-full lg:w-[320px] shrink-0 space-y-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              change({ q: searchText.trim() });
            }}
            className="relative"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={18} />
            <input
              type="search"
              aria-label="Search discussions"
              placeholder="Search titles, then press Enter"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                if (!e.target.value) change({ q: "" });
              }}
              className="w-full pl-12 pr-4 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-sm focus:outline-none focus:border-[var(--brand-orange)] placeholder:text-[var(--text-tertiary)]"
            />
          </form>

          <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden">
            <h2 className="p-5 border-b border-[var(--border-primary)] flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
              <TrendingUp size={18} className="text-[var(--brand-orange)]" /> Popular tags
            </h2>
            <div className="p-2">
              {trendingTopics.map(({ tag, count }) => (
                <button key={tag} onClick={() => change({ tags: tag, category: "" })} className="w-full p-3 flex justify-between hover:bg-[var(--bg-tertiary)] rounded-lg text-[13px]">
                  <span className="font-bold truncate">#{tag}</span>
                  <span className="text-[var(--text-tertiary)]">{count}</span>
                </button>
              ))}
              {trendingTopics.length === 0 && <p className="p-4 text-center text-xs text-[var(--text-tertiary)]">No tags yet</p>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

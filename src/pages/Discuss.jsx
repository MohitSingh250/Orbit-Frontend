import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Compass, Megaphone, MessageCircle, Plus, Search, X } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import { subjectStyle } from "../utils/subjects";
import CreateDiscussion from "../components/Discussion/CreateDiscussion";
import DiscussionDetail from "../components/Discussion/DiscussionDetail";
import PostRow from "../components/Discussion/PostRow";
import EmptyState from "../components/EmptyState";
import Page from "../components/ui/Page";
import { RowsSkeleton } from "../components/ui/Skeleton";

const CATEGORIES = [
  ["", "All"],
  ...["Physics", "Chemistry", "Mathematics"].map((name) => [name, name, subjectStyle(name).Icon]),
  ["Strategy", "Strategy", Compass], ["Updates", "Updates", Megaphone], ["General", "General", MessageCircle],
];
const ADVICE = [
  ["Say what you tried", "Others can then see the step where it goes wrong."],
  ["Write maths clearly", "Put it between dollar signs, like $x^2$."],
  ["Wait for running contests", "Ask about their questions after the end."],
];

/** What helps a question to get a good answer. */
function Advice() {
  return (
    <section>
      <h2 className="mb-4 text-lg">Before you post</h2>
      <ol className="space-y-4">
        {ADVICE.map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span aria-hidden="true" className="bubble !w-6 !h-6 !text-xs">{i + 1}</span>
            <span className="text-sm"><span className="block font-semibold leading-6">{title}</span><span className="text-muted">{text}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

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

  // Going to a discussion and coming back reloads the list, so counts are up to date.
  useEffect(() => load(), [load, openId]);

  useEffect(() => {
    api.get("/discussions/trending")
      .then((res) => setTrendingTopics(res.data))
      .catch((err) => console.error("Error fetching trending:", err));
  }, []);

  if (openId) {
    const others = discussions.filter((d) => d._id !== openId).slice(0, 7);
    return (
      <Page width="full">
        <div className="split">
          <DiscussionDetail discussionId={openId} onBack={() => navigate("/discuss")} />
          {others.length > 0 && (
            <aside className="desk:pt-11">
              <h2 className="mb-3 text-lg">More discussions</h2>
              <ul className="rows">
                {others.map((d) => (
                  <li key={d._id}><Link to={`/discuss/${d._id}`} className="group block px-3.5 py-2.5"><span className="block text-[14.5px] font-medium leading-snug group-hover:text-brand-text transition-colors">{d.title}</span><span className="mt-0.5 block text-[13px] text-faint">{d.commentCount ? plural(d.commentCount, "comment") : "No answer yet"}</span></Link></li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </Page>
    );
  }

  const start = () => requireLogin("Sign in to start a discussion") && setCreating(true);

  if (creating && user) {
    return (
      <Page width="full">
        <div className="split">
          <CreateDiscussion
            onBack={() => setCreating(false)}
            onCreated={() => {
              setCreating(false);
              load();
            }}
          />
          <div className="desk:pt-14"><Advice /></div>
        </div>
      </Page>
    );
  }

  return (
    <Page title="Discuss" description="Ask a doubt, share a method, or talk about how you prepare." width="full" actions={<button type="button" onClick={start} className="btn btn-primary"><Plus size={16} /> New post</button>}>
      <div className="split">
        <section>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4 border-b border-line">
            <div role="group" aria-label="Category" className="flex gap-1.5 overflow-x-auto no-scrollbar max-sm:-mx-4 max-sm:px-4 max-w-[100vw]">
              {CATEGORIES.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={query.category === id} onClick={() => change({ category: id })} className="pill !px-3.5">{Icon && <Icon size={15} aria-hidden="true" />}{label}</button>)}
            </div>
            <div className="flex flex-1 items-center gap-2 min-w-[260px]">
              <form
                className="relative flex-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  change({ q: searchText.trim() });
                }}
              >
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" size={16} />
                <input
                  type="search" aria-label="Search discussions" placeholder="Search titles" value={searchText} className="input round-field !pl-10"
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    if (!e.target.value) change({ q: "" });
                  }}
                />
              </form>
              <select value={query.sort} onChange={(e) => change({ sort: e.target.value })} aria-label="Order" className="input round-field !w-auto"><option value="newest">Newest</option><option value="top">Most votes</option></select>
            </div>
            {query.tags && <button type="button" onClick={() => change({ tags: "" })} aria-pressed="true" className="chip">#{query.tags} <X size={13} aria-label="Remove tag filter" /></button>}
          </div>

          {loading ? (
            <RowsSkeleton rows={6} />
          ) : discussions.length > 0 && !error ? (
            <ul className="post-rows stagger">{discussions.map((d) => <li key={d._id}><PostRow post={d} /></li>)}</ul>
          ) : (
            <EmptyState compact title={error ? "Could not load discussions" : "No discussions found"} text={error || "Try another filter, or start the first post here."} />
          )}
        </section>

        <aside className="space-y-8 desk:pt-1.5">
          <section>
            <h2 className="mb-3 text-lg">Popular tags</h2>
            <div className="flex flex-wrap gap-2">
              {trendingTopics.map(({ tag, count }) => (
                <button key={tag} type="button" onClick={() => change({ tags: tag, category: "" })} aria-pressed={query.tags === tag} className="chip"><span className="truncate max-w-[180px]">#{tag}</span> <span className="opacity-80 tabular-nums">{count}</span></button>
              ))}
              {trendingTopics.length === 0 && <p className="text-sm text-muted">No tags yet</p>}
            </div>
          </section>
          <Advice />
        </aside>
      </div>
    </Page>
  );
}

import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronDown, Lock, PenLine, ThumbsUp, Trash2 } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural, timeAgo } from "../../utils/format";
import Avatar from "../Avatar";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import { RowsSkeleton } from "../ui/Skeleton";

const TITLE_MAX = 150;
const CONTENT_MIN = 20;

function SolutionForm({ problemId, onDone, onCancel }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`/problems/${problemId}/solutions`, { title: title.trim(), content: content.trim() });
      toast.success("Solution shared");
      onDone(data);
    } catch (err) {
      toast.error(errorMessage(err, "Could not share the solution"));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card animate-pop p-4 mb-4 space-y-3">
      <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={TITLE_MAX} aria-label="Title" placeholder="Title, for example: Energy conservation in two lines" className="input" />
      {preview ? (
        <div className="min-h-[180px] p-3 rounded-[10px] bg-fill"><Markdown className="text-[15px]">{content || "Nothing to show yet"}</Markdown></div>
      ) : (
        <textarea value={content} onChange={(e) => setContent(e.target.value)} required minLength={CONTENT_MIN} aria-label="Solution" placeholder={"Explain your method step by step.\nWrite formulas between dollar signs: $v^2 = u^2 + 2as$"} className="input min-h-[180px] resize-y" />
      )}
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setPreview(!preview)} className="btn btn-ghost btn-sm">{preview ? "Edit" : "Preview"}</button>
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm ml-auto">Cancel</button>
        <button disabled={busy} className="btn btn-primary btn-sm">Share</button>
      </div>
    </form>
  );
}

/** Methods shared by students who solved the problem. Hidden until the reader solves or reveals it. */
export default function ProblemSolutions({ problemId, unlocked, canReveal, onReveal, onCount }) {
  const { user } = useContext(AuthContext);
  const [sort, setSort] = useState("top");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    if (!user?._id) return undefined;
    let current = true;
    setError(null);
    api.get(`/problems/${problemId}/solutions`, { params: { sort } })
      .then((res) => current && setData(res.data))
      .catch((err) => current && setError(errorMessage(err, "Could not load the solutions")));
    return () => {
      current = false;
    };
  }, [problemId, sort, unlocked, user?._id]);

  if (!user) return <EmptyState compact title="Solutions from other students" text="Sign in to read and share solutions."><Link to="/login" className="btn btn-primary">Sign in</Link></EmptyState>;
  if (error) return <EmptyState compact title="Could not load the solutions" text={error} />;
  if (!data) return <RowsSkeleton rows={5} />;
  if (data.locked) {
    return (
      <EmptyState
        compact title={data.total === 0 ? "Solutions open after you solve this" : `${plural(data.total, "solution")} ${data.total === 1 ? "opens" : "open"} after you solve this`}
        text={canReveal ? "Stuck? You can also reveal the answer." : "Try it at least once to reveal the answer."}
      >
        {canReveal ? <button onClick={onReveal} className="btn btn-secondary">Show the answer</button> : <Lock size={18} className="text-faint" />}
      </EmptyState>
    );
  }

  const update = (solutions) => {
    setData({ ...data, solutions, total: solutions.length });
    onCount?.(solutions.length);
  };

  const upvote = async (solution) => {
    try {
      const res = await api.post(`/problems/${problemId}/solutions/${solution._id}/upvote`);
      update(data.solutions.map((s) => (s._id === solution._id ? { ...s, ...res.data } : s)));
    } catch (err) {
      toast.error(errorMessage(err, "Could not save your vote"));
    }
  };

  const remove = async (solution) => {
    if (!(await confirmAction({ title: "Delete this solution?", text: "Other students will no longer see it.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/problems/${problemId}/solutions/${solution._id}`);
      update(data.solutions.filter((s) => s._id !== solution._id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the solution"));
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Order" className="input !w-auto"><option value="top">Most helpful</option><option value="newest">Newest</option></select>
        {data.canPost && !writing && <button onClick={() => setWriting(true)} className="btn btn-primary"><PenLine size={15} /> Share yours</button>}
      </div>
      {writing && (
        <SolutionForm
          problemId={problemId}
          onCancel={() => setWriting(false)}
          onDone={(solution) => {
            setWriting(false);
            update([solution, ...data.solutions]);
          }}
        />
      )}
      {data.solutions.length === 0 && !writing && <EmptyState compact title="No solutions yet" text={data.canPost ? "Be the first to share your method." : ""} />}
      <div className="space-y-2">
        {data.solutions.map((s) => {
          const mine = s.author._id === user._id;
          return (
            <details key={s._id} className="group rounded-xl border border-line open:bg-canvas transition-colors">
              <summary className="flex items-center gap-3 p-4 list-none [&::-webkit-details-marker]:hidden">
                <Avatar src={s.author.avatar} name={s.author.username} className="w-9 h-9 rounded-full object-cover shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-semibold truncate">{s.title}</span>
                  <span className="block text-[13px] text-faint truncate">{s.author.username} · {timeAgo(s.createdAt)}</span>
                </span>
                <span className="flex items-center gap-1.5 text-[13px] text-muted tabular-nums"><ThumbsUp size={14} /> {s.upvotes}</span>
                <ChevronDown size={17} className="text-faint transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-4">
                <Markdown className="text-[15px]">{s.content}</Markdown>
                <div className="mt-4 -ml-3 flex flex-wrap items-center gap-1">
                  {!mine && <button onClick={() => upvote(s)} aria-pressed={s.upvoted} className={`btn btn-ghost btn-sm ${s.upvoted ? "!text-brand-text" : ""}`}><ThumbsUp size={15} className={s.upvoted ? "fill-current" : ""} /> Helpful</button>}
                  <Link to={`/profile/${s.author._id}`} className="btn btn-ghost btn-sm">View profile</Link>
                  {(mine || user.roles?.includes("admin")) && <button onClick={() => remove(s)} className="btn btn-ghost btn-sm ml-auto hover:!text-danger"><Trash2 size={15} /> Delete</button>}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

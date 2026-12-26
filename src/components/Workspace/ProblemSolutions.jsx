import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { ChevronDown, Lock, PenLine, ThumbsUp, Trash2 } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { errorMessage } from "../../utils/errors";
import Avatar from "../Avatar";
import Markdown from "../Markdown";

const TITLE_MAX = 150;
const CONTENT_MIN = 20;
const FIELD = "w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-tertiary)] border border-transparent outline-none focus:border-[var(--brand-orange)]";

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
    <form onSubmit={submit} className="p-4 mb-4 rounded-xl border border-[var(--border-primary)] space-y-3">
      <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={TITLE_MAX} aria-label="Title" placeholder="Title, for example: Energy conservation in two lines" className={FIELD} />
      {preview ? (
        <div className="min-h-[160px] p-3 rounded-lg bg-[var(--bg-tertiary)]"><Markdown className="text-sm">{content || "Nothing to show yet"}</Markdown></div>
      ) : (
        <textarea value={content} onChange={(e) => setContent(e.target.value)} required minLength={CONTENT_MIN} aria-label="Solution" placeholder={"Explain your method step by step.\nWrite formulas between dollar signs: $v^2 = u^2 + 2as$"} className={`${FIELD} min-h-[160px] resize-y`} />
      )}
      <div className="flex items-center gap-3 text-sm">
        <button type="button" onClick={() => setPreview(!preview)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{preview ? "Edit" : "Preview"}</button>
        <button type="button" onClick={onCancel} className="ml-auto text-[var(--text-secondary)]">Cancel</button>
        <button disabled={busy} className="px-4 py-1.5 rounded-lg font-semibold bg-[var(--brand-orange)] text-[#1a1a1a] disabled:opacity-50">Share</button>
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

  const center = "h-full flex flex-col items-center justify-center gap-3 p-8 text-center text-sm text-[var(--text-secondary)]";
  if (!user) return <div className={center}><p>Sign in to read and share solutions.</p><Link to="/login" className="font-semibold text-[var(--brand-orange)]">Sign in</Link></div>;
  if (error) return <div className={center}>{error}</div>;
  if (!data) return <div className={center}>Loading…</div>;
  if (data.locked) {
    return (
      <div className={center}>
        <Lock size={26} className="text-[var(--text-tertiary)]" />
        <p className="font-semibold text-[var(--text-primary)]">{data.total === 0 ? "Solutions open after you solve this" : `${data.total} ${data.total === 1 ? "solution opens" : "solutions open"} after you solve this`}</p>
        <p className="max-w-xs">{canReveal ? "Stuck? You can also reveal the answer." : "Try it at least once to reveal the answer."}</p>
        {canReveal && <button onClick={onReveal} className="px-4 py-2 rounded-lg font-semibold bg-[var(--bg-tertiary)] text-[var(--text-primary)]">Show the answer</button>}
      </div>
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
    if (!window.confirm("Delete this solution?")) return;
    try {
      await api.delete(`/problems/${problemId}/solutions/${solution._id}`);
      update(data.solutions.filter((s) => s._id !== solution._id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the solution"));
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-5">
      <div className="flex items-center gap-3 mb-4">
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Order" className="px-2.5 py-1.5 rounded-lg text-sm bg-[var(--bg-tertiary)] outline-none"><option value="top">Most helpful</option><option value="newest">Newest</option></select>
        {data.canPost && !writing && <button onClick={() => setWriting(true)} className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] text-[#1a1a1a]"><PenLine size={14} /> Share yours</button>}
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
      {data.solutions.length === 0 && !writing && <p className="py-16 text-center text-sm text-[var(--text-tertiary)]">No solutions yet.{data.canPost ? " Be the first to share your method." : ""}</p>}
      <div className="space-y-2">
        {data.solutions.map((s) => {
          const mine = s.author._id === user._id;
          return (
            <details key={s._id} className="group rounded-xl bg-[var(--bg-tertiary)]/50 open:bg-transparent open:border open:border-[var(--border-primary)]">
              <summary className="flex items-center gap-3 p-4 cursor-pointer list-none">
                <Avatar src={s.author.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium truncate">{s.title}</span>
                  <span className="block text-xs text-[var(--text-tertiary)] truncate">{s.author.username} · {formatDistanceToNow(new Date(s.createdAt), { addSuffix: true })}</span>
                </span>
                <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]"><ThumbsUp size={13} /> {s.upvotes}</span>
                <ChevronDown size={16} className="text-[var(--text-tertiary)] group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-4">
                <Markdown className="text-sm">{s.content}</Markdown>
                <div className="mt-4 flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                  {!mine && <button onClick={() => upvote(s)} aria-pressed={s.upvoted} className={`flex items-center gap-1.5 ${s.upvoted ? "text-[var(--brand-orange)] font-semibold" : "hover:text-[var(--text-primary)]"}`}><ThumbsUp size={15} className={s.upvoted ? "fill-current" : ""} /> Helpful</button>}
                  <Link to={`/profile/${s.author._id}`} className="hover:text-[var(--text-primary)]">View profile</Link>
                  {(mine || user.roles?.includes("admin")) && <button onClick={() => remove(s)} className="ml-auto flex items-center gap-1.5 hover:text-[var(--color-error)]"><Trash2 size={15} /> Delete</button>}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

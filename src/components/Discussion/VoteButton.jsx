import { useContext, useState } from "react";
import { ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";

/** Votes for a post straight from the list. The number changes at once and goes back when the server says no. */
export default function VoteButton({ post }) {
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const isMine = Boolean(user) && user._id === (post.author?._id || post.author);
  const [vote, setVote] = useState(null); // { on, count } after the first click
  const [sending, setSending] = useState(false);
  const { on, count } = vote || { on: Boolean(user && post.upvotes?.includes(user._id)), count: post.upvotes?.length || 0 };

  const toggle = async () => {
    if (sending || !requireLogin("Sign in to vote")) return;
    setSending(true);
    setVote({ on: !on, count: count + (on ? -1 : 1) });
    try {
      const { data } = await api.post(`/discussions/${post._id}/upvote`);
      setVote({ on: !on, count: data.upvotes });
    } catch (err) {
      setVote({ on, count });
      toast.error(errorMessage(err, "Your vote was not saved"));
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      type="button" onClick={toggle} disabled={isMine} title={isMine ? "Upvotes come from other students" : undefined} aria-pressed={on} aria-label={`Upvote ${post.title}, ${count} so far`}
      className={`shrink-0 h-8 px-3 inline-flex items-center gap-2 rounded-full border text-[13px] font-semibold tabular-nums transition enabled:active:scale-95 disabled:cursor-default ${on ? "border-brand bg-brand/10 text-brand-text" : "border-line text-muted enabled:hover:border-faint enabled:hover:text-ink"}`}
    >
      <ThumbsUp key={on} size={14} className={vote && on ? "flame-jump" : ""} /> {count}
    </button>
  );
}

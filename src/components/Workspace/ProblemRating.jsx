import { ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";

/** Was this a good question? A second click takes the vote back. */
export default function ProblemRating({ problem, onChange }) {
  const requireLogin = useLoginGuard();
  const react = async (value) => {
    if (!requireLogin("Sign in to rate problems")) return;
    try {
      const { data } = await api.put(`/problems/${problem._id}/reaction`, { value: problem.myReaction === value ? 0 : value });
      onChange(data);
    } catch (err) {
      toast.error(errorMessage(err, "Could not save your rating"));
    }
  };
  const [liked, disliked] = [problem.myReaction === 1, problem.myReaction === -1];
  return (
    <div role="group" aria-label="Rate this question" className="flex shrink-0 -mx-3">
      <button type="button" onClick={() => react(1)} aria-pressed={liked} aria-label={`Like, ${problem.likes || 0}`} title="A good question" className="btn btn-ghost btn-sm tabular-nums"><ThumbsUp size={15} className={liked ? "fill-current text-brand-text" : ""} /> {problem.likes || 0}</button>
      <button type="button" onClick={() => react(-1)} aria-pressed={disliked} aria-label="Dislike" title="Not a good question" className="btn btn-ghost btn-sm"><ThumbsDown size={15} className={disliked ? "fill-current text-brand-text" : ""} /></button>
    </div>
  );
}

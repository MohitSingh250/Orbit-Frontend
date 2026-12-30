import { Link } from "react-router-dom";
import { ThumbsUp, Trash2 } from "lucide-react";
import Avatar from "../Avatar";
import Markdown from "../Markdown";
import { timeAgo } from "../../utils/format";

/** One comment or reply. `children` holds the reply box and the replies. */
export default function Comment({ comment, user, onUpvote, onReply, onDelete, children }) {
  const { author } = comment;
  const isMine = Boolean(user) && user._id === author?._id;
  const upvoted = comment.upvotes?.includes(user?._id);
  const canDelete = user && (isMine || user.roles?.includes("admin"));

  return (
    <div className="flex gap-3">
      <Avatar src={author?.avatar} className="w-8 h-8 shrink-0 rounded-full object-cover" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 text-[13px]">
          {author ? <Link to={`/profile/${author._id}`} className="font-semibold hover:text-brand-text">{author.username}</Link> : <span className="font-semibold">Deleted user</span>}
          <span className="text-faint">{timeAgo(comment.createdAt)}</span>
        </div>
        <Markdown className="mt-1 text-[15px] break-words">{comment.content}</Markdown>
        <div className="flex items-center gap-1 mt-1 -ml-3">
          <button type="button" onClick={() => onUpvote(comment._id)} disabled={isMine} title={isMine ? "Upvotes come from other students" : undefined} aria-label="Upvote" aria-pressed={Boolean(upvoted)} className={`btn btn-ghost btn-sm tabular-nums ${upvoted ? "!text-brand-text" : ""}`}>
            <ThumbsUp size={14} className={upvoted ? "fill-current" : ""} /> {comment.upvotes?.length || 0}
          </button>
          {onReply && <button type="button" onClick={onReply} className="btn btn-ghost btn-sm">Reply</button>}
          {canDelete && <button type="button" onClick={() => onDelete(comment)} aria-label="Delete comment" className="btn btn-ghost btn-sm hover:!text-danger"><Trash2 size={14} /></button>}
        </div>
        {children}
      </div>
    </div>
  );
}

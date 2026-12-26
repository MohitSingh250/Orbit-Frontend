import { Link } from "react-router-dom";
import { ThumbsUp, Trash2 } from "lucide-react";
import Avatar from "../Avatar";
import Markdown from "../Markdown";

/** One comment or reply. `children` holds the reply box and the replies. */
export default function Comment({ comment, user, onUpvote, onReply, onDelete, children }) {
  const { author } = comment;
  const upvoted = comment.upvotes?.includes(user?._id);
  const canDelete = user && (user._id === author?._id || user.roles?.includes("admin"));

  return (
    <div className="flex gap-3">
      <Avatar src={author?.avatar} className="w-8 h-8 shrink-0 rounded-full object-cover" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-[13px] mb-1">
          {author ? (
            <Link to={`/profile/${author._id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--brand-orange)]">{author.username}</Link>
          ) : (
            <span className="font-medium text-[var(--text-primary)]">Deleted user</span>
          )}
          <span className="text-[var(--text-tertiary)]">{new Date(comment.createdAt).toLocaleDateString()}</span>
        </div>
        <Markdown className="text-[14px]">{comment.content}</Markdown>
        <div className="flex items-center gap-4 mt-2 text-[12px] text-[var(--text-tertiary)]">
          <button
            type="button"
            onClick={() => onUpvote(comment._id)}
            aria-label="Upvote"
            aria-pressed={Boolean(upvoted)}
            className={`flex items-center gap-1 ${upvoted ? "text-[var(--brand-orange)]" : "hover:text-[var(--text-primary)]"}`}
          >
            <ThumbsUp size={12} className={upvoted ? "fill-current" : ""} /> {comment.upvotes?.length || 0}
          </button>
          {onReply && <button type="button" onClick={onReply} className="hover:text-[var(--text-primary)]">Reply</button>}
          {canDelete && (
            <button type="button" onClick={() => onDelete(comment)} aria-label="Delete comment" className="hover:text-[var(--color-hard)]">
              <Trash2 size={13} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

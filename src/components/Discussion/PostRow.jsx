import { Eye, MessageSquare, ThumbsUp } from "lucide-react";
import Avatar from "../Avatar";
import { timeAgo } from "../../utils/format";

const plain = (text = "") => text.replace(/!\[[^\]]*\]\([^)]*\)|[#*`]/g, "").slice(0, 200);

/** The inside of one discussion in a list. The parent makes it a link or a button. `votes` is false next to a VoteButton. */
export default function PostRow({ post, preview = false, votes = true }) {
  return (
    <>
      <Avatar src={post.author?.avatar} alt="" className={`w-9 h-9 rounded-full object-cover shrink-0 ${votes ? "" : "max-sm:hidden"}`} />
      <span className="block flex-1 min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="min-w-0 text-base font-semibold leading-snug line-clamp-2 break-words group-hover:text-brand-text transition-colors">{post.title}</span>
          {post.category && <span className="tag">{post.category}</span>}
        </span>
        <span className="block mt-0.5 text-[13px] text-faint">{post.author?.username || "Deleted user"} · {timeAgo(post.createdAt)}</span>
        {preview && post.content && <span className="mt-2 text-sm text-muted line-clamp-2 break-words">{plain(post.content)}</span>}
        <span className="mt-2.5 flex items-center gap-5 text-[13px] text-faint tabular-nums">
          {votes && <span className="flex items-center gap-1.5"><ThumbsUp size={14} aria-label="Upvotes" /> {post.upvotes?.length || 0}</span>}
          <span className="flex items-center gap-1.5"><MessageSquare size={14} aria-label="Comments" /> {post.commentCount || 0}</span>
          <span className="flex items-center gap-1.5"><Eye size={14} aria-label="Views" /> {post.views || 0}</span>
        </span>
      </span>
    </>
  );
}

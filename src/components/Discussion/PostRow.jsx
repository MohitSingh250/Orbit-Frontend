import { Eye, MessageSquare, ThumbsUp } from "lucide-react";
import Avatar from "../Avatar";
import Markdown from "../Markdown";
import { timeAgo } from "../../utils/format";

/** The start of a post in one paragraph: no headings, lists or pictures, but its formulas stay formulas. */
const opening = (text = "") => {
  const start = text.replace(/!\[[^\]]*\]\([^)]*\)|[#*`>]/g, "").replace(/\$\$/g, "$").replace(/\s+/g, " ").trim().slice(0, 220);
  const dollars = start.split("$").length - 1;
  return dollars % 2 ? start.slice(0, start.lastIndexOf("$")) : start; // Never cut a formula in half
};

/** The inside of one discussion in a list. The parent makes it a link or a button. */
export default function PostRow({ post, preview = false }) {
  return (
    <>
      <Avatar src={post.author?.avatar} name={post.author?.username} className="w-9 h-9 rounded-full object-cover shrink-0" />
      <span className="block flex-1 min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="min-w-0 text-base font-semibold leading-snug line-clamp-2 break-words group-hover:text-brand-text transition-colors">{post.title}</span>
          {post.category && <span className="tag">{post.category}</span>}
        </span>
        <span className="block mt-0.5 text-[13px] text-faint">{post.author?.username || "Deleted user"} · {timeAgo(post.createdAt)}</span>
        {preview && post.content && <span className="mt-2 text-sm text-muted line-clamp-2 break-words"><Markdown inline>{opening(post.content)}</Markdown></span>}
        <span className="mt-2.5 flex items-center gap-5 text-[13px] text-faint tabular-nums">
          <span className="flex items-center gap-1.5"><ThumbsUp size={14} aria-label="Upvotes" /> {post.upvotes?.length || 0}</span>
          <span className="flex items-center gap-1.5"><MessageSquare size={14} aria-label="Comments" /> {post.commentCount || 0}</span>
          <span className="flex items-center gap-1.5"><Eye size={14} aria-label="Views" /> {post.views || 0}</span>
        </span>
      </span>
    </>
  );
}

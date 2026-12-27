import { Link } from "react-router-dom";
import { Eye, MessageSquare } from "lucide-react";
import { plural, timeAgo } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import Avatar from "../Avatar";
import VoteButton from "./VoteButton";

const SUBJECTS = ["Physics", "Chemistry", "Mathematics"];
const plain = (text = "") => text.replace(/!\[[^\]]*\]\([^)]*\)|[#*`]/g, "").slice(0, 240);

/** One post on the Discuss page. The whole card opens it, except for the vote. */
export default function PostCard({ post }) {
  const { author, category, commentCount = 0, views = 0 } = post;
  const subject = SUBJECTS.includes(category) && subjectStyle(category);

  return (
    <article className="group card card-link relative p-5 sm:p-6">
      <div className="flex items-center gap-2.5 text-[13px] text-faint">
        <Avatar src={author?.avatar} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
        <span className="min-w-0 truncate"><b className="font-semibold text-muted">{author?.username || "Deleted user"}</b> · {timeAgo(post.createdAt)}</span>
        {category && <span className="ml-auto shrink-0 inline-flex items-center gap-1.5 font-medium text-muted">{subject && <subject.Icon size={14} style={{ color: subject.color }} aria-hidden="true" />} {category}</span>}
      </div>
      <h2 className="mt-3 text-[18px] leading-snug break-words">
        <Link to={`/discuss/${post._id}`} className="after:absolute after:inset-0 after:rounded-card group-hover:text-brand-text transition-colors">{post.title}</Link>
      </h2>
      {post.content && <p className="mt-1.5 text-[15px] text-muted line-clamp-2 break-words">{plain(post.content)}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted tabular-nums">
        <span className="relative z-10"><VoteButton post={post} /></span>
        <span className={`inline-flex items-center gap-1.5 ${commentCount ? "" : "font-semibold text-brand-text"}`}><MessageSquare size={14} aria-hidden="true" /> {commentCount ? plural(commentCount, "comment") : "Write the first answer"}</span>
        <span className="inline-flex items-center gap-1.5 text-faint"><Eye size={14} aria-hidden="true" /> {plural(views, "view")}</span>
        {post.tags?.length > 0 && <span className="ml-auto truncate max-sm:hidden text-faint">{post.tags.slice(0, 2).map((tag) => `#${tag}`).join("  ")}</span>}
      </div>
    </article>
  );
}

import { Link } from "react-router-dom";
import { Eye, MessageSquare } from "lucide-react";
import { plural, timeAgo } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import Avatar from "../Avatar";
import Markdown from "../Markdown";
import VoteButton from "./VoteButton";

const SUBJECTS = ["Physics", "Chemistry", "Mathematics"];

/** The first words of a post: no pictures, links or list signs, and no formula that is cut in half. */
const excerpt = (text) => {
  const all = (text || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:[-+>]|\d+[.)])\s+/gm, "").replace(/[#*`]/g, "").replace(/\${2,}/g, "$").replace(/\s+/g, " ").trim();
  const words = all.slice(0, 240);
  const half = all.length > words.length && words.split("$").length % 2 === 0;
  return half ? words.slice(0, words.lastIndexOf("$")) : words;
};

/** One post on the Discuss page. The whole row opens it, except for the vote. */
export default function PostRow({ post }) {
  const { author, category, commentCount = 0, views = 0 } = post;
  const text = excerpt(post.content);
  const subject = SUBJECTS.includes(category) && subjectStyle(category);

  return (
    <article className="post-row group">
      <Avatar src={author?.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
      <div className="min-w-0">
        <h2 className="text-[16.5px] leading-snug break-words">
          <Link to={`/discuss/${post._id}`} className="after:absolute after:inset-0 after:rounded-[14px] group-hover:text-brand-text transition-colors">{post.title}</Link>
        </h2>
        {text && <p className="mt-1 text-[14.5px] text-muted line-clamp-1 max-sm:line-clamp-2 break-words">{text.includes("$") ? <Markdown inline>{text}</Markdown> : text}</p>}
        <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-faint">
          <span><b className="font-semibold text-muted">{author?.username || "Deleted user"}</b>, {timeAgo(post.createdAt)}</span>
          {category && <span className="inline-flex items-center gap-1.5">{subject && <subject.Icon size={13} style={{ color: subject.color }} aria-hidden="true" />}{category}</span>}
          {post.tags?.slice(0, 2).map((tag) => <span key={tag} className="max-sm:hidden">#{tag}</span>)}
        </p>
      </div>
      <div className="post-row-numbers">
        <span className={`inline-flex items-center gap-1.5 ${commentCount ? "text-muted" : "font-semibold text-brand-text"}`}><MessageSquare size={15} aria-hidden="true" />{commentCount ? <>{commentCount}<span className="sr-only"> comments</span></> : "Answer first"}</span>
        <span className="inline-flex items-center gap-1.5 text-faint" title={plural(views, "view")}><Eye size={15} aria-hidden="true" />{views}<span className="sr-only"> views</span></span>
        <span className="relative z-10"><VoteButton post={post} /></span>
      </div>
    </article>
  );
}

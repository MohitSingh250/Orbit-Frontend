import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, Share2, ThumbsUp, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { uploadImage } from "../../api";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useTitle from "../../hooks/useTitle";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural, shortDate } from "../../utils/format";
import Avatar from "../Avatar";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import Skeleton from "../ui/Skeleton";
import Comment from "./Comment";

const toggleId = (ids = [], id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

/** One post with its comments. `inPage` is true below the title of a question. */
export default function DiscussionDetail({ discussionId, onBack, inPage = false }) {
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const [discussion, setDiscussion] = useState(null);
  useTitle(!inPage && discussion?.title);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentSort, setCommentSort] = useState("best");
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let current = true;
    setDiscussion(null);
    setError(null);
    api.get(`/discussions/${discussionId}`)
      .then((res) => current && setDiscussion(res.data))
      .catch((err) => current && setError(errorMessage(err, "Could not load this discussion")));
    return () => {
      current = false;
    };
  }, [discussionId]);

  useEffect(() => {
    let current = true;
    api.get(`/discussions/${discussionId}/comments`, { params: { sort: commentSort } })
      .then((res) => current && setComments(res.data))
      .catch((err) => current && toast.error(errorMessage(err, "Could not load the comments")));
    return () => {
      current = false;
    };
  }, [discussionId, commentSort]);

  const changeCount = (by) => setDiscussion((prev) => ({ ...prev, commentCount: Math.max(0, (prev.commentCount || 0) + by) }));

  const handleUpvote = async () => {
    if (!requireLogin("Sign in to upvote")) return;
    try {
      await api.post(`/discussions/${discussionId}/upvote`);
      setDiscussion((prev) => ({ ...prev, upvotes: toggleId(prev.upvotes, user._id) }));
    } catch (err) {
      toast.error(errorMessage(err, "Could not upvote"));
    }
  };

  const handleCommentUpvote = async (commentId) => {
    if (!requireLogin("Sign in to upvote")) return;
    const toggle = (c) => (c._id === commentId ? { ...c, upvotes: toggleId(c.upvotes, user._id) } : c);
    try {
      await api.post(`/discussions/comments/${commentId}/upvote`);
      setComments((prev) => prev.map((c) => ({ ...toggle(c), replies: c.replies?.map(toggle) })));
    } catch (err) {
      toast.error(errorMessage(err, "Could not upvote"));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const url = await uploadImage(file);
      setNewComment((prev) => `${prev}\n![Image](${url})\n`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to upload image"));
    }
  };

  const addComment = async (e, parentId = null) => {
    e.preventDefault();
    if (!requireLogin("Sign in to comment")) return;
    const content = (parentId ? replyContent : newComment).trim();
    if (!content) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/discussions/comments", { content, discussionId, parentId });
      if (parentId) {
        setComments((prev) => prev.map((c) => (c._id === parentId ? { ...c, replies: [...(c.replies || []), data] } : c)));
        setReplyContent("");
        setReplyingTo(null);
      } else {
        setComments((prev) => [{ ...data, replies: [] }, ...prev]);
        setNewComment("");
      }
      changeCount(1);
    } catch (err) {
      toast.error(errorMessage(err, "Could not post your comment"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async ({ _id, replies }) => {
    if (!(await confirmAction({ title: replies?.length ? "Delete this comment and its replies?" : "Delete this comment?", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/discussions/comments/${_id}`);
      setComments((prev) => prev.filter((c) => c._id !== _id).map((c) => ({ ...c, replies: c.replies?.filter((r) => r._id !== _id) })));
      changeCount(-1 - (replies?.length || 0));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the comment"));
    }
  };

  const handleDelete = async () => {
    if (!(await confirmAction({ title: "Delete this discussion?", text: "All its comments are deleted too.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/discussions/${discussionId}`);
      toast.success("Discussion deleted");
      onBack();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the discussion"));
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/discuss/${discussionId}`);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (error) {
    return (
      <EmptyState title="Discussion unavailable" text={error}>
        <button onClick={onBack} className="btn btn-secondary">Go back</button>
      </EmptyState>
    );
  }
  if (!discussion) {
    return (
      <div role="status" aria-label="Loading" className="space-y-4 py-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const { author } = discussion;
  const isMine = Boolean(user) && user._id === author?._id;
  const isUpvoted = discussion.upvotes?.includes(user?._id);
  const canDelete = user && (isMine || user.roles?.includes("admin"));

  return (
    <div className="animate-fade">
      <button onClick={onBack} aria-label="Back to discussions" className="btn btn-ghost btn-sm -ml-3 mb-4"><ArrowLeft size={16} /> Discussions</button>

      <article className={inPage ? "" : "card p-5 sm:p-8"}>
        {inPage ? <h2 className="text-xl leading-tight break-words">{discussion.title}</h2> : <h1 className="text-2xl md:text-[30px] leading-tight break-words">{discussion.title}</h1>}
        <div className="flex items-center gap-3 mt-4 mb-6 text-[13px] text-faint">
          <Avatar src={author?.avatar} className="w-9 h-9 rounded-full object-cover" />
          <div>
            <p className="text-sm font-semibold text-ink">
              {author ? <Link to={`/profile/${author._id}`} className="hover:text-brand-text">{author.username}</Link> : "Deleted user"}
              {author?.roles?.includes("admin") && <span className="tag ml-2 !text-success">Admin</span>}
            </p>
            <p>{shortDate(discussion.createdAt)} · {plural(discussion.views, "view")}</p>
          </div>
        </div>

        <Markdown className="text-base leading-relaxed break-words">{discussion.content}</Markdown>
        {discussion.tags?.length > 0 && <div className="flex flex-wrap gap-2 mt-6">{discussion.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}</div>}

        <div className={`flex items-center gap-2 mt-7 ${inPage ? "pb-6 border-b border-line" : "pt-5 border-t border-line-soft"}`}>
          <button onClick={handleUpvote} disabled={isMine} title={isMine ? "Upvotes come from other students" : undefined} aria-label="Upvote" aria-pressed={Boolean(isUpvoted)} className={`btn btn-secondary btn-sm tabular-nums ${isUpvoted ? "!text-brand-text !border-brand" : ""}`}>
            <ThumbsUp size={15} className={isUpvoted ? "fill-current" : ""} /> {discussion.upvotes?.length || 0}
          </button>
          <button onClick={handleShare} className="btn btn-ghost btn-sm"><Share2 size={15} /> Share</button>
          {canDelete && <button onClick={handleDelete} aria-label="Delete discussion" className="btn btn-ghost btn-sm ml-auto hover:!text-danger"><Trash2 size={15} /> Delete</button>}
        </div>
      </article>

      <section className={inPage ? "mt-6" : "mt-8"}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg">{discussion.commentCount ? plural(discussion.commentCount, "comment") : "Comments"}</h2>
          <div className="flex gap-1">
            {[["best", "Best"], ["newest", "Newest"]].map(([value, label]) => (
              <button key={value} onClick={() => setCommentSort(value)} aria-pressed={commentSort === value} className="btn btn-ghost btn-sm aria-pressed:text-ink aria-pressed:bg-fill">{label}</button>
            ))}
          </div>
        </div>

        <form onSubmit={addComment} className="mb-8">
          <textarea
            aria-label="Your comment" maxLength={10000} value={newComment} disabled={!user || submitting} onChange={(e) => setNewComment(e.target.value)}
            placeholder={user ? "Write a comment. Markdown and $LaTeX$ work here." : "Sign in to comment"} className="input min-h-[96px] resize-y"
          />
          <div className="flex items-center justify-between mt-2">
            {user ? (
              <label title="Add an image" className="btn btn-ghost btn-sm -ml-3"><ImageIcon size={16} /> Image<input type="file" aria-label="Add an image" className="sr-only" accept="image/*" onChange={handleImageUpload} /></label>
            ) : (
              <Link to="/login" className="link text-sm">Sign in</Link>
            )}
            <button type="submit" disabled={!user || submitting || !newComment.trim()} className="btn btn-primary btn-sm">{submitting ? "Posting…" : "Comment"}</button>
          </div>
        </form>

        <div className="space-y-6">
          {comments.map((comment) => (
            <Comment
              key={comment._id}
              comment={comment}
              user={user}
              onUpvote={handleCommentUpvote}
              onDelete={handleDeleteComment}
              onReply={() => {
                if (!requireLogin("Sign in to reply")) return;
                setReplyContent("");
                setReplyingTo(replyingTo === comment._id ? null : comment._id);
              }}
            >
              {replyingTo === comment._id && (
                <form onSubmit={(e) => addComment(e, comment._id)} className="animate-pop mt-3">
                  <textarea aria-label="Your reply" placeholder="Write a reply" autoFocus maxLength={10000} value={replyContent} onChange={(e) => setReplyContent(e.target.value)} className="input min-h-[80px] resize-y" />
                  <div className="flex justify-end gap-2 mt-2">
                    <button type="button" onClick={() => setReplyingTo(null)} className="btn btn-ghost btn-sm">Cancel</button>
                    <button type="submit" disabled={submitting || !replyContent.trim()} className="btn btn-primary btn-sm">Reply</button>
                  </div>
                </form>
              )}
              {comment.replies?.length > 0 && (
                <div className="mt-4 space-y-5 pl-4 border-l border-line">
                  {comment.replies.map((reply) => <Comment key={reply._id} comment={reply} user={user} onUpvote={handleCommentUpvote} onDelete={handleDeleteComment} />)}
                </div>
              )}
            </Comment>
          ))}
          {comments.length === 0 && <p className="text-sm text-muted">No comments yet. Yours can be the first.</p>}
        </div>
      </section>
    </div>
  );
}

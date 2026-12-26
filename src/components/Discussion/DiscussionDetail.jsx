import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, MessageSquare, Share2, ThumbsUp, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { uploadImage } from "../../api";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";
import Avatar from "../Avatar";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import Spinner from "../Spinner";
import Comment from "./Comment";

const toggleId = (ids = [], id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

export default function DiscussionDetail({ discussionId, onBack }) {
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const [discussion, setDiscussion] = useState(null);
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
    if (!window.confirm(replies?.length ? "Delete this comment and its replies?" : "Delete this comment?")) return;
    try {
      await api.delete(`/discussions/comments/${_id}`);
      setComments((prev) => prev.filter((c) => c._id !== _id).map((c) => ({ ...c, replies: c.replies?.filter((r) => r._id !== _id) })));
      changeCount(-1 - (replies?.length || 0));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the comment"));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this discussion and all its comments?")) return;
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
        <button onClick={onBack} className="text-[var(--brand-orange)] font-semibold">Go back</button>
      </EmptyState>
    );
  }
  if (!discussion) return <Spinner />;

  const { author } = discussion;
  const isUpvoted = discussion.upvotes?.includes(user?._id);
  const canDelete = user && (user._id === author?._id || user.roles?.includes("admin"));

  return (
    <div className="h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      <div className="px-6 py-4 flex items-center justify-between">
        <button onClick={onBack} aria-label="Back to discussions" className="p-2 hover:bg-[var(--bg-secondary)] rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
          <ArrowLeft size={20} />
        </button>
        {canDelete && (
          <button onClick={handleDelete} aria-label="Delete discussion" className="p-2 hover:bg-[var(--bg-secondary)] rounded-lg text-[var(--text-tertiary)] hover:text-[var(--color-hard)]">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-20 custom-scrollbar">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6 leading-tight">{discussion.title}</h1>

          <div className="flex items-center gap-3 mb-8">
            <Avatar src={author?.avatar} className="w-10 h-10 rounded-full object-cover" />
            <div>
              {author ? (
                <Link to={`/profile/${author._id}`} className="text-sm font-medium hover:text-[var(--brand-orange)]">{author.username}</Link>
              ) : (
                <span className="text-sm font-medium">Deleted user</span>
              )}
              {author?.roles?.includes("admin") && <span className="ml-2 text-[11px] font-bold text-[var(--color-success)]">Admin</span>}
              <p className="text-[12px] text-[var(--text-tertiary)]">
                {new Date(discussion.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} • {discussion.views || 0} views
              </p>
            </div>
          </div>

          <Markdown className="text-[15px] mb-8">{discussion.content}</Markdown>

          {discussion.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {discussion.tags.map((tag) => <span key={tag} className="px-2 py-1 rounded bg-[var(--bg-tertiary)] text-xs text-[var(--text-secondary)]">#{tag}</span>)}
            </div>
          )}

          <div className="flex items-center gap-6 mb-12 pb-8 border-b border-[var(--border-primary)] text-sm font-medium text-[var(--text-tertiary)]">
            <button
              onClick={handleUpvote}
              aria-label="Upvote"
              aria-pressed={Boolean(isUpvoted)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] ${isUpvoted ? "text-[var(--brand-orange)]" : "hover:text-[var(--text-primary)]"}`}
            >
              <ThumbsUp size={16} className={isUpvoted ? "fill-current" : ""} /> {discussion.upvotes?.length || 0}
            </button>
            <span className="flex items-center gap-1.5"><MessageSquare size={16} /> {discussion.commentCount || 0}</span>
            <button onClick={handleShare} className="flex items-center gap-1.5 hover:text-[var(--text-primary)]"><Share2 size={16} /> Share</button>
          </div>

          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Comments ({discussion.commentCount || 0})</h2>
              <div className="flex items-center gap-3 text-sm text-[var(--text-tertiary)]">
                {[["best", "Best"], ["newest", "Newest"]].map(([value, label]) => (
                  <button key={value} onClick={() => setCommentSort(value)} className={`font-medium ${commentSort === value ? "text-[var(--text-primary)]" : "hover:text-[var(--text-primary)]"}`}>{label}</button>
                ))}
              </div>
            </div>

            <form onSubmit={addComment} className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden">
              <textarea
                aria-label="Your comment"
                placeholder={user ? "Write a comment. Markdown and $LaTeX$ work here." : "Sign in to comment"}
                disabled={!user || submitting}
                maxLength={10000}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-4 bg-transparent text-[14px] focus:outline-none resize-none min-h-[120px] placeholder:text-[var(--text-tertiary)]"
              />
              <div className="px-4 py-3 bg-[var(--bg-tertiary)] flex items-center justify-between border-t border-[var(--border-primary)]">
                {user ? (
                  <label title="Add an image" className="cursor-pointer text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                    <ImageIcon size={18} />
                    <input type="file" aria-label="Add an image" className="sr-only" accept="image/*" onChange={handleImageUpload} />
                  </label>
                ) : (
                  <Link to="/login" className="text-sm font-semibold text-[var(--brand-orange)]">Sign in</Link>
                )}
                <button type="submit" disabled={!user || submitting || !newComment.trim()} className="px-4 py-1.5 bg-[#2DB55D] hover:bg-[#269a4f] text-white text-sm font-bold rounded-lg disabled:opacity-50">
                  {submitting ? "Posting..." : "Comment"}
                </button>
              </div>
            </form>

            <div className="space-y-6 pt-4">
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
                    <form onSubmit={(e) => addComment(e, comment._id)} className="mt-4 space-y-3">
                      <textarea
                        aria-label="Your reply"
                        placeholder="Write a reply..."
                        autoFocus
                        maxLength={10000}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="w-full p-3 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg text-sm focus:outline-none focus:border-[var(--brand-orange)] resize-none min-h-[80px]"
                      />
                      <div className="flex justify-end gap-2 text-xs font-bold">
                        <button type="button" onClick={() => setReplyingTo(null)} className="px-3 py-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">Cancel</button>
                        <button type="submit" disabled={submitting || !replyContent.trim()} className="px-3 py-1 bg-[#2DB55D] hover:bg-[#269a4f] text-white rounded disabled:opacity-50">Reply</button>
                      </div>
                    </form>
                  )}
                  {comment.replies?.length > 0 && (
                    <div className="mt-4 space-y-4 pl-4 border-l border-[var(--border-primary)]">
                      {comment.replies.map((reply) => (
                        <Comment key={reply._id} comment={reply} user={user} onUpvote={handleCommentUpvote} onDelete={handleDeleteComment} />
                      ))}
                    </div>
                  )}
                </Comment>
              ))}
              {comments.length === 0 && <p className="text-sm text-[var(--text-tertiary)]">No comments yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

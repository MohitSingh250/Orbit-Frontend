import { useState } from "react";
import { ArrowLeft, Image as ImageIcon, X } from "lucide-react";
import toast from "react-hot-toast";
import api, { uploadImage } from "../../api";
import { errorMessage } from "../../utils/errors";
import Markdown from "../Markdown";

const CATEGORIES = ["Physics", "Chemistry", "Mathematics", "Strategy", "Updates", "General"];
const TITLE_MIN = 10;
const TAGS_MAX = 5;

export default function CreateDiscussion({ problemId, onBack, onCreated }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleAddTag = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,/g, "");
      if (tag && !tags.includes(tag) && tags.length < TAGS_MAX) {
        setTags([...tags, tag]);
        setTagInput("");
      }
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const url = await uploadImage(file);
      setContent((prev) => prev + `\n![Image](${url})\n`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to upload image"));
    }
  };

  const ready = title.trim().length >= TITLE_MIN && content.trim();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    try {
      setSubmitting(true);
      await api.post("/discussions", { title: title.trim(), content, category, tags, problemId: problemId || null });
      onCreated();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to create discussion"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${problemId ? "px-4 sm:px-6 lg:px-8 py-5" : ""}`}>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label="Close" className="icon-btn -ml-2"><ArrowLeft size={18} /></button>
        <h1 className={problemId ? "text-lg" : "text-[26px] leading-tight"}>New post</h1>
      </div>

      <div>
        <label htmlFor="post-title" className="label">Title</label>
        <input id="post-title" type="text" maxLength={100} placeholder="What do you want to ask or share?" value={title} onChange={(e) => setTitle(e.target.value)} className="input" />
        <p className="hint mt-1.5 tabular-nums">{title.trim().length < TITLE_MIN ? `At least ${TITLE_MIN} characters` : `${title.length} of 100`}</p>
      </div>

      <div>
        <span className="label">Category</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className="chip">{name}</button>)}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="post-content" className="label !mb-0">Post</label>
          <div className="flex items-center">
            <label title="Add an image" className="btn btn-ghost btn-sm"><ImageIcon size={15} /> Image<input type="file" aria-label="Add an image" className="sr-only" accept="image/*" onChange={handleImageUpload} /></label>
            <button type="button" onClick={() => setPreview(!preview)} className="btn btn-ghost btn-sm">{preview ? "Edit" : "Preview"}</button>
          </div>
        </div>
        {preview ? (
          <div className="card min-h-[280px] p-4"><Markdown className="text-[15px]">{content || "*Nothing to preview yet*"}</Markdown></div>
        ) : (
          <textarea id="post-content" placeholder={"Say which chapter or question this is about.\nMarkdown works, and formulas go between dollar signs: $E = mc^2$"} value={content} onChange={(e) => setContent(e.target.value)} className="input min-h-[280px] resize-y" />
        )}
      </div>

      <div>
        <label htmlFor="post-tags" className="label">Tags <span className="font-normal text-faint">(up to {TAGS_MAX}, press Enter after each)</span></label>
        <div className="input flex flex-wrap items-center gap-2 focus-within:border-brand">
          {tags.map((tag) => (
            <span key={tag} className="tag">
              {tag} <button type="button" aria-label={`Remove ${tag}`} onClick={() => setTags(tags.filter((t) => t !== tag))} className="hover:text-danger"><X size={13} /></button>
            </span>
          ))}
          <input id="post-tags" type="text" placeholder={tags.length ? "" : "For example: thermodynamics"} value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleAddTag} disabled={tags.length >= TAGS_MAX} className="flex-1 min-w-[140px] bg-transparent outline-none" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-line">
        <p className="hint max-w-[46ch]">Stay on topic and be kind. Spam and promotion are removed.</p>
        <div className="flex gap-2 ml-auto">
          <button type="button" onClick={onBack} className="btn btn-ghost">Cancel</button>
          <button type="submit" disabled={submitting || !ready} className="btn btn-primary">{submitting ? "Posting…" : "Post"}</button>
        </div>
      </div>
    </form>
  );
}

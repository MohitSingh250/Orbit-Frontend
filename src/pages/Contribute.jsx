import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import Markdown from "../components/Markdown";
import { errorMessage } from "../utils/errors";

const TYPES = {
  question: { label: "JEE question", reward: 1000, hint: "Write the full question, the options if any, the correct answer and a short solution." },
  solution: { label: "Solution", reward: 100, hint: "Explain the solution step by step, and link the problem it belongs to." },
  issue: { label: "Content issue", reward: 100, hint: "Say what is wrong and what it should be, and link the page." },
  violation: { label: "Contest violation", reward: 100, hint: "Say which contest it was, who was involved and what you saw." },
};
const STATUS_CLASS = {
  pending: "text-[var(--color-medium)]",
  approved: "text-[var(--color-success)]",
  rejected: "text-[var(--color-hard)]",
};
const inputClass =
  "w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-primary)] text-sm placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--brand-orange)]";

export default function Contribute() {
  const [params, setParams] = useSearchParams();
  const type = TYPES[params.get("type")] ? params.get("type") : "question";
  const [form, setForm] = useState({ title: "", content: "", link: params.get("link") || "" });
  const [preview, setPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [mine, setMine] = useState(null);

  const load = useCallback(() => {
    api
      .get("/contributions/me")
      .then((res) => setMine(res.data))
      .catch((err) => {
        setMine([]);
        toast.error(errorMessage(err, "Could not load your contributions"));
      });
  }, []);
  useEffect(load, [load]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/contributions", { type, title: form.title.trim(), content: form.content.trim(), link: form.link.trim() || undefined });
      toast.success("Sent for review");
      setForm({ title: "", content: "", link: "" });
      setPreview(false);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not send this"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl w-full mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">Contribute</h1>
      <p className="text-[var(--text-secondary)] mb-8">An admin reviews what you send. You get the coins if it is approved.</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {Object.entries(TYPES).map(([id, item]) => (
          <button
            key={id}
            type="button"
            aria-pressed={type === id}
            onClick={() => setParams({ type: id }, { replace: true })}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
              type === id ? "bg-[var(--brand-orange)] border-[var(--brand-orange)] text-black" : "border-[var(--border-primary)] text-[var(--text-secondary)]"
            }`}
          >
            {item.label} (+{item.reward.toLocaleString()})
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4 p-6 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
        <p className="text-sm text-[var(--text-secondary)]">{TYPES[type].hint} Use $...$ for maths.</p>
        <input name="title" required maxLength={200} aria-label="Title" placeholder="Title" value={form.title} onChange={set} className={inputClass} />
        {preview ? (
          <div className="prose prose-theme max-w-none min-h-[200px] p-4 rounded-xl border border-[var(--border-primary)]">
            <Markdown>{form.content || "Nothing to preview yet."}</Markdown>
          </div>
        ) : (
          <textarea name="content" required maxLength={10000} rows={10} aria-label="Details" placeholder="Details" value={form.content} onChange={set} className={inputClass} />
        )}
        <input name="link" maxLength={500} aria-label="Link" placeholder="Link (optional), starting with https://" value={form.link} onChange={set} className={inputClass} />
        <div className="flex gap-3">
          <button disabled={sending || !form.content.trim()} className="px-6 py-2.5 rounded-xl bg-[var(--brand-orange)] text-black font-bold disabled:opacity-60">
            {sending ? "Sending..." : "Send for review"}
          </button>
          <button type="button" onClick={() => setPreview(!preview)} className="px-6 py-2.5 rounded-xl border border-[var(--border-primary)] font-semibold">
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
      </form>

      {mine?.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">Your contributions</h2>
          <ul className="space-y-3">
            {mine.map((item) => (
              <li key={item._id} className="p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                <div className="flex justify-between gap-4">
                  <span className="font-semibold">{item.title}</span>
                  <span className={`text-sm capitalize ${STATUS_CLASS[item.status]}`}>{item.status}</span>
                </div>
                <p className="text-xs text-[var(--text-tertiary)] mt-1">{TYPES[item.type]?.label}, {new Date(item.createdAt).toLocaleDateString()}</p>
                {item.reviewNote && <p className="text-sm text-[var(--text-secondary)] mt-2">{item.reviewNote}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

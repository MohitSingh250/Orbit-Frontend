import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import Markdown from "../components/Markdown";
import Coins from "../components/ui/Coins";
import Field from "../components/ui/Field";
import Page from "../components/ui/Page";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";

const TYPES = {
  question: { label: "JEE question", reward: 1000, hint: "Write the full question, the options if any, the correct answer and a short solution." },
  solution: { label: "Solution", reward: 100, hint: "Explain the solution step by step, and link the problem it belongs to." },
  issue: { label: "Content issue", reward: 100, hint: "Say what is wrong and what it should be, and link the page." },
  violation: { label: "Contest violation", reward: 100, hint: "Say which contest it was, who was involved and what you saw." },
};
const STATUS = { pending: ["In review", "text-medium"], approved: ["Approved", "text-success"], rejected: ["Not accepted", "text-danger"] };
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
    <Page title="Contribute" description="Send a question, a solution or a report. An admin reads it, and you get the coins if it is approved." width="narrow">
      <form onSubmit={submit} className="space-y-6">
        <fieldset>
          <legend className="label">What are you sending?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(TYPES).map(([id, item]) => (
              <label key={id} className="option !py-3" data-state={type === id ? "chosen" : undefined}>
                <input type="radio" name="type" checked={type === id} onChange={() => setParams({ type: id }, { replace: true })} className="sr-only" />
                <span className="bubble !w-5 !h-5" />
                <span className="flex-1 text-sm font-semibold">{item.label}</span>
                <Coins amount={item.reward} sign="+" size={15} className="text-sm" />
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Title" name="title" required maxLength={200} value={form.title} onChange={set} />
        <div>
          <div className="flex items-end justify-between gap-4 mb-1.5">
            <span className="label !mb-0">Details</span>
            <button type="button" onClick={() => setPreview(!preview)} className="btn btn-ghost btn-sm -mr-3">{preview ? "Edit" : "Preview"}</button>
          </div>
          {preview ? (
            <div className="card min-h-[240px] p-4"><Markdown className="text-[15px]">{form.content || "Nothing to preview yet."}</Markdown></div>
          ) : (
            <textarea name="content" required maxLength={10000} rows={10} aria-label="Details" value={form.content} onChange={set} className="input resize-y" />
          )}
          <p className="hint mt-1.5">{TYPES[type].hint} Write maths between dollar signs: $x^2$.</p>
        </div>
        <Field label="Link (optional)" name="link" maxLength={500} placeholder="https://" value={form.link} onChange={set} />
        <button disabled={sending || !form.content.trim()} className="btn btn-primary">{sending ? "Sending…" : "Send for review"}</button>
      </form>

      {mine?.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg">Your contributions</h2>
          <ul className="card divide-y divide-line-soft">
            {mine.map((item) => {
              const [label, color] = STATUS[item.status] || [item.status, "text-muted"];
              return (
                <li key={item._id} className="p-5">
                  <div className="flex justify-between gap-4"><span className="min-w-0 font-semibold break-words">{item.title}</span><span className={`text-sm font-medium whitespace-nowrap ${color}`}>{label}</span></div>
                  <p className="mt-0.5 text-[13px] text-faint">{TYPES[item.type]?.label} · {shortDate(item.createdAt)}</p>
                  {item.reviewNote && <p className="mt-2 text-sm text-muted break-words">{item.reviewNote}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}

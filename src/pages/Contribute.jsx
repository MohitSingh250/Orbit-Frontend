import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CircleHelp, Flag, Lightbulb, Link2, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import Markdown from "../components/Markdown";
import Coins from "../components/ui/Coins";
import Field from "../components/ui/Field";
import Page from "../components/ui/Page";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";

const TYPES = {
  question: { Icon: CircleHelp, label: "JEE question", reward: 1000, hint: "Write the full question, the options if any, the correct answer and a short solution." },
  solution: { Icon: Lightbulb, label: "Solution", reward: 100, hint: "Explain the solution step by step, and link the problem it belongs to." },
  issue: { Icon: Flag, label: "Content issue", reward: 100, hint: "Say what is wrong and what it should be, and link the page." },
  violation: { Icon: ShieldAlert, label: "Contest violation", reward: 100, hint: "Say which contest it was, who was involved and what you saw." },
};
const STATUS = { pending: ["In review", "text-medium"], approved: ["Approved", "text-success"], rejected: ["Not accepted", "text-danger"] };

export default function Contribute() {
  const [params, setParams] = useSearchParams();
  const type = TYPES[params.get("type")] ? params.get("type") : "question";
  const [form, setForm] = useState({ title: "", content: "", link: params.get("link") || "" });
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
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not send this"));
    } finally {
      setSending(false);
    }
  };

  const written = Boolean(form.title.trim() || form.content.trim());
  return (
    <Page title="Contribute" description="Send a question, a solution or a report. An admin reads it, and you get the coins if it is approved." width="full">
      <form onSubmit={submit} className="split" data-side="left">
        <fieldset>
          <legend className="mb-2.5 text-base font-semibold">What are you sending?</legend>
          <div className="side-menu -mx-3 max-desk:mx-0">
            {Object.entries(TYPES).map(([id, { Icon, label, reward }]) => (
              <label key={id} className="side-link cursor-pointer desk:!min-h-[56px]" data-state={type === id ? "chosen" : undefined}>
                <input type="radio" name="type" checked={type === id} onChange={() => setParams({ type: id }, { replace: true })} className="sr-only" />
                <Icon size={19} className={`shrink-0 ${type === id ? "text-brand-text" : "text-faint"}`} aria-hidden="true" />
                <span className="flex-1 min-w-0 whitespace-nowrap">{label}</span>
                <Coins amount={reward} sign="+" size={14} className="text-[13px] text-muted !font-medium" />
              </label>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted text-pretty desk:border-t desk:border-line desk:pt-5 desk:mt-5">{TYPES[type].hint}</p>
        </fieldset>

        <div className="card grid grid-cols-1 desk:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="p-5 sm:p-6 space-y-5">
            <Field label="Title" name="title" required maxLength={200} value={form.title} onChange={set} />
            <Field label="Details" as="textarea" name="content" required maxLength={10000} rows={12} hint="Write maths between dollar signs: $x^2$." value={form.content} onChange={set} />
            <Field label="Link (optional)" name="link" maxLength={500} placeholder="https://" value={form.link} onChange={set} />
          </div>
          <section aria-label="Preview" className={`p-5 sm:p-6 border-line-soft max-desk:border-t desk:border-l flex flex-col min-w-0 ${written ? "" : "max-desk:hidden"}`}>
            <p className="text-[13px] text-faint">This is what the admin reads</p>
            {written ? (
              <div className="mt-3 min-w-0 break-words">
                <h2 className="text-xl leading-snug">{form.title || "No title yet"}</h2>
                <Markdown className="mt-2 text-[15px]">{form.content}</Markdown>
                {form.link.trim() && <p className="mt-3 flex items-center gap-2 text-sm text-muted break-all"><Link2 size={15} className="shrink-0" /> {form.link.trim()}</p>}
              </div>
            ) : (
              <div aria-hidden="true" className="mt-4 flex-1 flex flex-col gap-3 opacity-70">
                <span className="h-5 w-3/5 rounded-md bg-fill" />
                {["w-full", "w-11/12", "w-4/5", "w-2/3"].map((width) => <span key={width} className={`h-3 rounded-md bg-fill ${width}`} />)}
              </div>
            )}
          </section>
          <div className="col-span-full px-5 sm:px-6 py-4 border-t border-line-soft flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted flex items-center gap-2"><Coins amount={TYPES[type].reward} size={16} className="text-ink" /> if it is approved</p>
            <button disabled={sending || !form.title.trim() || !form.content.trim()} className="btn btn-primary">{sending ? "Sending…" : "Send for review"}</button>
          </div>
        </div>
      </form>

      {mine?.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 text-lg">Your contributions</h2>
          <ul className="rows stagger">
            {mine.map((item) => {
              const [label, color] = STATUS[item.status] || [item.status, "text-muted"];
              const { Icon, label: kind } = TYPES[item.type] || { Icon: CircleHelp };
              return (
                <li key={item._id} className="flex items-center gap-4 px-4 sm:px-5 py-3">
                  <Icon size={18} aria-hidden="true" className="shrink-0 text-faint" />
                  <span className="flex-1 min-w-0"><span className="block font-medium break-words">{item.title}</span>{item.reviewNote && <span className="block text-[13px] text-muted break-words">{item.reviewNote}</span>}<span className="block text-[13px] text-faint sm:hidden">{kind}, {shortDate(item.createdAt)}</span></span>
                  <span className="w-[140px] text-[13.5px] text-muted max-sm:hidden">{kind}</span>
                  <span className="w-[100px] text-[13.5px] text-faint max-sm:hidden">{shortDate(item.createdAt)}</span>
                  <span className={`sm:w-[104px] text-right text-sm font-medium whitespace-nowrap ${color}`}>{label}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}

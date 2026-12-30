import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Link2, Send } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import MathKeys from "../components/Contribute/MathKeys";
import Track from "../components/Contribute/Track";
import Markdown from "../components/Markdown";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { AuthContext } from "../context/AuthContext";
import { lightOf, STATUS, TYPES, typeOf } from "../utils/contributions";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";
import { lessMotion } from "../utils/motion";
import "../components/Contribute/idea.css";

const EMPTY = { title: "", content: "", link: "" };
const FLASH = 750; // How long the lamp flashes when something was sent

export default function Contribute() {
  const { user } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const type = typeOf(params.get("type")) || TYPES[0];
  const [form, setForm] = useState({ ...EMPTY, link: params.get("link") || "" });
  const [state, setState] = useState(""); // "sending", then "sent" while the lamp flashes
  const [mine, setMine] = useState(null);
  const field = useRef(null);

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
    setState("sending");
    try {
      await api.post("/contributions", { type: type.id, title: form.title.trim(), content: form.content.trim(), link: form.link.trim() || undefined });
      toast.success("Sent for review");
      load();
      setState("sent");
      setTimeout(() => {
        setForm(EMPTY);
        setState("");
      }, lessMotion() ? 0 : FLASH);
    } catch (err) {
      toast.error(errorMessage(err, "Could not send this"));
      setState("");
    }
  };

  const written = Boolean(form.title.trim() || form.content.trim());
  return (
    <Page title="Share a bright idea" description="Send a question, a solution or a mistake you found. An admin reads it, and you get the coins if it is approved." width="full" className="idea-frame">
      <div className="idea" style={{ "--light": lightOf(form) }} data-state={state || undefined}>
        <form onSubmit={submit} className="card idea-form">
          <fieldset className="idea-kinds">
            <legend className="sr-only">Kind of contribution</legend>
            {TYPES.map((one) => (
              <label key={one.id}>
                <input type="radio" name="type" checked={type === one} onChange={() => setParams({ type: one.id }, { replace: true })} className="sr-only" />
                <one.Icon size={20} aria-hidden="true" /><span>{one.label}</span><Coins amount={one.reward} sign="+" size={15} className="text-[13.5px]" />
              </label>
            ))}
          </fieldset>
          <input name="title" required maxLength={200} aria-label="Title" placeholder={type.title} value={form.title} onChange={set} className="idea-title" />
          <textarea ref={field} name="content" required maxLength={10000} aria-label="Details" placeholder={type.hint} value={form.content} onChange={set} className="idea-text" />
          <MathKeys field={field} onWrite={(content) => setForm((old) => ({ ...old, content }))} />
          <div className="idea-end">
            <label className="idea-link"><Link2 size={18} aria-hidden="true" /><input name="link" maxLength={500} aria-label="Link (optional)" placeholder="A link, if there is one" value={form.link} onChange={set} /></label>
            <button disabled={Boolean(state) || !form.title.trim() || !form.content.trim()} className="btn btn-primary btn-lg"><Send size={17} /> {state === "sending" ? "Sending…" : "Send for review"}</button>
          </div>
        </form>

        <div aria-hidden="true" className="idea-lamp">
          <span className="idea-bulb"><img src="/space/bulb-off.webp" alt="" width="432" height="900" /><img src="/space/bulb-on.webp" alt="" width="432" height="900" /></span>
        </div>
        <section aria-label="Preview" className="idea-read" data-empty={!written || undefined}>
          {written ? (
            <>
              <h2>{form.title || "No title yet"}</h2>
              <Markdown className="mt-2 text-[15.5px]">{form.content}</Markdown>
              {form.link.trim() && <p className="mt-3 text-sm break-all text-brand-text">{form.link.trim()}</p>}
              <p className="idea-from">{type.label} from {user?.username}</p>
            </>
          ) : <p>Start to write, and the light goes on.<br />What the admin will read shows up here.</p>}
        </section>
      </div>

      {mine?.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 text-lg">What you have sent</h2>
          <ul className="rows stagger">
            {mine.map((item) => {
              const [label, color] = STATUS[item.status] || [item.status, "text-muted"];
              const { Icon, ...kind } = typeOf(item.type) || TYPES[0];
              return (
                <li key={item._id} className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 sm:px-5 py-3">
                  <Icon size={20} aria-hidden="true" className="shrink-0 text-brand-text" />
                  <span className="flex-1 min-w-0 max-sm:basis-[calc(100%-40px)]"><span className="block font-medium break-words">{item.title}</span>{item.reviewNote && <span className="block text-sm text-muted break-words">{item.reviewNote}</span>}<span className="block text-[13px] text-faint">{kind.label}, {shortDate(item.createdAt)}</span></span>
                  <Track status={item.status} />
                  <span className={`max-sm:flex-1 sm:w-[104px] text-right text-sm font-medium whitespace-nowrap ${color}`}>{label}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}

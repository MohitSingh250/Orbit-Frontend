import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Bell, Send, Undo2 } from "lucide-react";
import api from "../../api";
import Field from "../../components/ui/Field";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural, timeAgo } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import RowMenu from "./RowMenu";

const AUDIENCES = { all: "Everybody", active: "Active in the last 30 days", premium: "Premium members", contest: "Students of one contest" };
const EMPTY = { message: "", link: "", audience: "all", contestId: "" };
const LONGEST = 300;

/** Writes a message, shows how it will look and says how many students get it before it goes out. */
function Composer({ onSent }) {
  const [form, setForm] = useState(EMPTY);
  const [reach, setReach] = useState(null); // { key, count }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const { data: contests } = useLoaded("/admin/contests");
  const { message, link, audience, contestId } = form;
  const waiting = audience === "contest" && !contestId; // for the choice of a contest
  const key = `${audience} ${audience === "contest" ? contestId : ""}`;
  const count = reach?.key === key ? reach.count : null;

  useEffect(() => {
    if (waiting) return undefined;
    let current = true;
    api.get("/admin/announcements/audience", { params: { audience, ...(audience === "contest" && { contestId }) } })
      .then(({ data }) => current && setReach({ key, count: data.count }))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [audience, contestId, key, waiting]);

  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const send = async (e) => {
    e.preventDefault();
    if (!(await confirmAction({ title: count === null ? "Send this message?" : `Send it to ${plural(count, "student")}?`, text: "It comes to the bell of everybody at once. You can take it back later.", action: "Send" }))) return;
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.post("/admin/announcements", { message: message.trim(), link: link.trim() || undefined, audience, ...(audience === "contest" && { contestId }) });
      toast.success(data.message || "Sent");
      setForm(EMPTY);
      onSent();
    } catch (err) {
      setError(errorMessage(err, "Could not send the message"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={send} className="adm-card mb-7 grid gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-5 min-w-0">
        <Field label="Message" as="textarea" rows={3} maxLength={LONGEST} required placeholder="The JEE Main contest on Sunday starts at 9 in the morning." hint={`${message.length} of ${LONGEST} letters`} {...bind("message")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Who gets it" as="select" {...bind("audience")}>{Object.entries(AUDIENCES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</Field>
          {audience === "contest"
            ? <Field label="Contest" as="select" required {...bind("contestId")}><option value="">Choose a contest</option>{contests?.contests?.map(({ _id, title }) => <option key={_id} value={_id}>{title}</option>)}</Field>
            : <Field label="Opens (optional)" placeholder="/contests" {...bind("link")} />}
        </div>
        {audience === "contest" && <Field label="Opens (optional)" placeholder="/contests" {...bind("link")} />}
      </div>
      <div className="flex flex-col min-w-0">
        <p className="label">How it looks in the bell</p>
        <div className="flex-1 flex items-start gap-3 p-4 rounded-xl bg-canvas border border-line-soft">
          <Bell size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-text" />
          <p className="min-w-0 break-words"><span className={`block text-sm leading-snug ${message ? "font-medium" : "text-faint"}`}>{message || "Your message"}</span><span className="block mt-0.5 text-xs text-faint">now</span></p>
        </div>
        {error && <p role="alert" className="notice notice-error mt-4">{error}</p>}
        <div className="mt-4 flex items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm text-muted">{waiting ? "Choose a contest" : count === null ? "Counting…" : <><b className="font-semibold text-ink">{amount(count)}</b> {count === 1 ? "student gets" : "students get"} it</>}</p>
          <button disabled={busy || waiting || !message.trim() || count === 0} className="btn btn-primary"><Send size={15} /> {busy ? "Sending…" : "Send"}</button>
        </div>
      </div>
    </form>
  );
}

export default function Announcements() {
  const list = useAdminList("/admin/announcements", "announcements");
  const takeBack = async ({ _id }) => {
    if (!(await confirmAction({ title: "Take this message back?", text: "It disappears from the bell of everybody, also of those who have read it.", action: "Take back", danger: true }))) return;
    try {
      const { data } = await api.delete(`/admin/announcements/${_id}`);
      toast.success(data?.message || "Taken back");
      list.reload();
    } catch (err) {
      toast.error(errorMessage(err, "Could not take it back"));
    }
  };
  const columns = [
    { name: "Message", main: true, cell: ({ message }) => <span title={message} className="adm-name">{message}</span> },
    { name: "For", from: "lg", width: 210, cell: ({ audience, contest }) => contest?.title || AUDIENCES[audience] || audience },
    { name: "Read", right: true, width: 130, cell: ({ sent, read }) => <span title={`${amount(read)} of ${plural(sent, "student")} have read it`}>{amount(read)} <span className="text-faint">of {amount(sent)}</span></span> },
    { name: "Sent by", from: "xl", width: 140, cell: ({ sentBy }) => sentBy?.username || sentBy || "–" },
    { name: "When", from: "md", width: 134, cell: ({ createdAt }) => timeAgo(createdAt) },
    { name: "Actions", tools: true, width: 56, cell: (item) => <RowMenu label="Actions for this message" items={[["Take back", Undo2, () => takeBack(item), true]]} /> },
  ];
  return (
    <Page width="full" title="Announcements" description="A message to many students at once. It comes to the bell at the top of the site.">
      <Composer onSent={list.reload} />
      <h2 className="mb-2 px-1 text-[17px]">Sent</h2>
      <AdminTable list={list} columns={columns} empty="Nothing sent yet" label="Sent messages" />
      <AdminPager list={list} />
    </Page>
  );
}

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Markdown from "../../components/Markdown";
import Coins from "../../components/ui/Coins";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import { TYPES, typeOf } from "../../utils/contributions";
import { errorMessage } from "../../utils/errors";
import { dateTime, timeAgo } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { Parts } from "./ListTools";
import Who from "./Who";

const DEFAULTS = { status: "pending" };
const STATUS = [["pending", "To review"], ["approved", "Approved"], ["rejected", "Not accepted"], ["", "All"]];
const LOOK = { pending: ["To review", "text-medium"], approved: ["Approved", "text-success"], rejected: ["Not accepted", "text-danger"] };
const PICKS = [["type", "Kind", [["", "Every kind"], ...TYPES.map(({ id, label }) => [id, label])]]];

/** One contribution in full, with the decision below it. */
function Review({ item, onClose, onDone }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const open = item.status === "pending";

  const review = async (status) => {
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.put(`/admin/contributions/${item._id}`, { status, reviewNote: note.trim() });
      toast.success(data?.message || (status === "approved" ? "Approved. The coins were sent." : "Not accepted"));
      onDone();
    } catch (err) {
      setError(errorMessage(err, "Could not save the review"));
      setBusy(false);
    }
  };
  return (
    <Modal
      open calm size="lg" title={item.title} description={`${typeOf(item.type)?.label || item.type} from ${item.userId?.username || "a deleted account"}, ${dateTime(item.createdAt)}`} onClose={onClose}
      footer={open && (
        <>
          <button type="button" disabled={busy} onClick={() => review("rejected")} className="btn btn-secondary">Do not accept</button>
          <button type="button" disabled={busy} onClick={() => review("approved")} className="btn btn-primary">Approve{item.coins > 0 && <> and pay {item.coins.toLocaleString("en-IN")} coins</>}</button>
        </>
      )}
    >
      <Markdown className="text-[15px]">{item.content}</Markdown>
      {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="link mt-4 inline-block text-sm break-all">{item.link}</a>}
      {open
        ? <Field label="Note for the student (optional)" as="textarea" rows={2} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} className="mt-6 pt-5 border-t border-line-soft" />
        : <p className="notice mt-5"><b className={`font-semibold ${LOOK[item.status][1]}`}>{LOOK[item.status][0]}</b>{item.reviewNote && `. ${item.reviewNote}`}</p>}
      {error && <p role="alert" className="notice notice-error mt-4">{error}</p>}
    </Modal>
  );
}

export default function ContributionReview() {
  const { refresh } = useOutletContext();
  const list = useAdminList("/admin/contributions", "contributions", { defaults: DEFAULTS });
  const [chosen, setChosen] = useState(null);
  const columns = [
    { name: "Contribution", main: true, cell: (item) => <button type="button" onClick={() => setChosen(item)} className="adm-name block max-w-full truncate text-left hover:text-brand-text">{item.title}</button> },
    { name: "Kind", from: "md", width: 150, cell: ({ type }) => typeOf(type)?.label || type },
    { name: "From", from: "sm", width: 190, cell: ({ userId }) => <Who user={userId} /> },
    { name: "Pays", from: "lg", right: true, width: 96, cell: ({ coins }) => (coins > 0 ? <Coins amount={coins} size={15} className="!font-medium" /> : "–") },
    { name: "Sent", from: "lg", width: 134, cell: ({ createdAt }) => timeAgo(createdAt) },
    { name: "Decision", right: true, width: 122, cell: (item) => (item.status === "pending" ? <button type="button" onClick={() => setChosen(item)} className="btn btn-sm btn-secondary">Review</button> : <span className={`font-medium ${LOOK[item.status][1]}`}>{LOOK[item.status][0]}</span>) },
  ];
  return (
    <Page width="full" title="Contributions" description="Approving pays the coins but publishes nothing. Add an accepted question yourself under Problems.">
      <ListTools list={list} search="Title or student" picks={PICKS}><Parts list={list} name="status" options={STATUS} counts={list.data?.counts} label="Status" /></ListTools>
      <AdminTable list={list} columns={columns} empty={list.filters.status === "pending" ? "Nothing to review" : "No contributions found"} emptyText={list.filters.status === "pending" ? "New contributions of students come here." : undefined} label="Contributions" />
      <AdminPager list={list} />
      {chosen && <Review item={chosen} onClose={() => setChosen(null)} onDone={() => { setChosen(null); list.reload(); refresh(); }} />}
    </Page>
  );
}

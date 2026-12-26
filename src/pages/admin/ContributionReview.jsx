import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import Markdown from "../../components/Markdown";
import Field from "../../components/ui/Field";
import { errorMessage } from "../../utils/errors";
import { dateTime } from "../../utils/format";
import AdminQueue from "./AdminQueue";

const STATUS_COLOR = { pending: "text-medium", approved: "text-success", rejected: "text-danger" };

function ContributionCard({ item, onDone }) {
  const [reviewNote, setReviewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const review = async (status) => {
    setSaving(true);
    try {
      await api.put(`/admin/contributions/${item._id}`, { status, reviewNote: reviewNote.trim() });
      toast.success(status === "approved" ? "Approved. The coins were sent." : "Rejected");
      onDone();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the review"));
      setSaving(false);
    }
  };

  return (
    <article className="card p-5 sm:p-6">
      <div className="flex justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-base break-words">{item.title}</h2>
          <p className="text-sm text-muted">
            <span className="capitalize">{item.type}</span> from {item.userId?.username || "Deleted user"}, {dateTime(item.createdAt)}
          </p>
        </div>
        <span className={`capitalize text-sm font-medium ${STATUS_COLOR[item.status] || ""}`}>{item.status}</span>
      </div>
      <div className="max-h-96 overflow-y-auto"><Markdown>{item.content}</Markdown></div>
      {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="link mt-3 inline-block text-sm break-all">{item.link}</a>}
      {item.reviewNote && <p className="mt-3 text-sm"><span className="text-faint">Review note:</span> {item.reviewNote}</p>}
      {item.status === "pending" && (
        <div className="mt-5 pt-5 border-t border-line-soft">
          <Field label="Note for the student (optional)" value={reviewNote} maxLength={1000} onChange={(e) => setReviewNote(e.target.value)} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button disabled={saving} onClick={() => review("approved")} className="btn btn-primary">Approve and pay coins</button>
            <button disabled={saving} onClick={() => review("rejected")} className="btn btn-secondary">Reject</button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function ContributionReview() {
  return (
    <AdminQueue
      title="Contributions" description="Approving pays the coins but does not publish anything. Add an accepted question yourself under Problems."
      url="/admin/contributions" name="contributions" statuses={["pending", "approved", "rejected"]} Card={ContributionCard}
    />
  );
}

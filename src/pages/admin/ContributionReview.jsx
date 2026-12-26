import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import Markdown from "../../components/Markdown";
import useAdminQueue from "../../hooks/useAdminQueue";
import { errorMessage } from "../../utils/errors";
import QueueHeader from "./QueueHeader";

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
    <div className="bg-[#282828] border border-[#3E3E3E] rounded-2xl p-6">
      <div className="flex flex-wrap justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-white">{item.title}</h2>
          <p className="text-sm text-[#8A8A8A]">
            <span className="capitalize">{item.type}</span> from {item.userId?.username || "Deleted user"}, {new Date(item.createdAt).toLocaleString()}
          </p>
        </div>
        <span className="capitalize text-sm text-[#8A8A8A]">{item.status}</span>
      </div>
      <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
        <Markdown>{item.content}</Markdown>
      </div>
      {item.link && (
        <a href={item.link} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-[#FFA217] break-all">{item.link}</a>
      )}
      {item.reviewNote && <p className="mt-3 text-sm">Review note: {item.reviewNote}</p>}
      {item.status === "pending" && (
        <div className="mt-5 flex flex-wrap gap-3">
          <input
            aria-label="Note for the contributor"
            value={reviewNote}
            maxLength={1000}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Note for the contributor (optional)"
            className="flex-1 min-w-[240px] px-4 py-2 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white text-sm focus:border-[#FFA217] outline-none"
          />
          <button disabled={saving} onClick={() => review("approved")} className="px-5 py-2 rounded-xl bg-[#FFA217] text-black font-bold text-sm disabled:opacity-50">Approve and pay coins</button>
          <button disabled={saving} onClick={() => review("rejected")} className="px-5 py-2 rounded-xl bg-red-500/10 text-red-500 font-bold text-sm disabled:opacity-50">Reject</button>
        </div>
      )}
    </div>
  );
}

export default function ContributionReview() {
  const { status, setStatus, items, error, reload } = useAdminQueue("/admin/contributions", "contributions");

  return (
    <div>
      <QueueHeader title="Contributions" status={status} onStatus={setStatus} statuses={["pending", "approved", "rejected"]} />
      <p className="mb-6 text-sm text-[#8A8A8A]">Approving pays the coins but does not publish anything. Add an accepted question yourself under Problems.</p>
      {error && <p role="alert" className="text-red-500">{error}</p>}
      {!items && !error && <p className="text-[#8A8A8A]">Loading contributions...</p>}
      {items?.length === 0 && <p className="text-[#8A8A8A]">No contributions here.</p>}
      <div className="space-y-4">
        {items?.map((item) => <ContributionCard key={item._id} item={item} onDone={reload} />)}
      </div>
    </div>
  );
}

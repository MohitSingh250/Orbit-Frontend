import { useState } from "react";
import toast from "react-hot-toast";
import { Ban, RotateCcw } from "lucide-react";
import api from "../../api";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import ActionModal from "./ActionModal";

const nameOf = ({ user }) => user?.username || "this student";

/** Taking a paper out of a contest and bringing it back. `item` is the action for a row, and `dialog` belongs on the page. */
export default function useJudge(contest, onDone) {
  const [asked, setAsked] = useState(null);
  const send = async (entry, body) => (await api.put(`/admin/contests/${contest._id}/entries/${entry._id}`, body)).data.message;
  const final = Boolean(contest.finalizedAt);

  const restore = async (entry) => {
    if (!(await confirmAction({ title: `Restore the paper of ${nameOf(entry)}?`, text: "It counts again for the ranks and the rating.", action: "Restore" }))) return;
    try {
      await send(entry, { disqualified: false });
      toast.success(`The paper of ${nameOf(entry)} counts again`);
      onDone();
    } catch (err) {
      toast.error(errorMessage(err, "Could not restore the paper"));
    }
  };
  const item = (entry) => {
    if (!entry.disqualified) return ["Disqualify", Ban, () => setAsked(entry), true];
    return !final && ["Restore the paper", RotateCcw, () => restore(entry)];
  };
  const dialog = asked && (
    <ActionModal
      title={`Disqualify ${nameOf(asked)}?`} description={final ? "The rating and the coins of this contest are taken back. This cannot be undone." : "The paper does not count for the ranks and the rating. You can restore it until the ratings are out."}
      fields={[{ name: "reason", label: "Reason", hint: "The student will see this.", as: "textarea", rows: 3, required: true, maxLength: 500 }]}
      action="Disqualify" danger onClose={() => setAsked(null)}
      onSubmit={async ({ reason }) => {
        await send(asked, { disqualified: true, reason });
        onDone();
        return `${nameOf(asked)} is disqualified`;
      }}
    />
  );
  return { item, dialog };
}

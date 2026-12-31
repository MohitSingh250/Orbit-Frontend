import toast from "react-hot-toast";
import api from "../../api";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

/** What can be done with several questions at once, and what the admin is asked before. */
export const CHANGES = {
  archive: { label: "Retire", ask: (many) => [`Retire ${many}?`, "New students do not get to see it any more. Everybody who answered it keeps it. You can bring it back."] },
  restore: { label: "Bring back" },
  premium: { label: "Make Premium", ask: (many) => [`Make ${many} Premium?`, "Only Premium members can open it then."] },
  free: { label: "Make free" },
  "to-contest": { label: "Keep for contests", ask: (many) => [`Keep ${many} for contests?`, "Students cannot find it in the practice list until a contest has used it."] },
  "to-practice": { label: "Move to practice", ask: (many) => [`Move ${many} to practice?`, "Everybody can see and solve it at once, so no contest can use it as a new one."] },
};

async function change(ids, action) {
  try {
    const { data } = await api.post("/admin/problems/bulk", { ids, action });
    (data.changed ? toast.success : toast)(data.message);
    return true;
  } catch (err) {
    toast.error(errorMessage(err, "Could not change the questions"));
    return false;
  }
}

/** Changes questions together and says what happened. Resolves to true when it was done. */
export async function bulkChange(ids, action) {
  const { ask, label } = CHANGES[action];
  const [title, text] = ask?.(ids.length === 1 ? "this question" : plural(ids.length, "question")) || [];
  if (title && !(await confirmAction({ title, text, action: label }))) return false;
  return change(ids, action);
}

/** Deletes a question. When students have answered it, retiring is offered instead. Resolves to true when it is gone from the lists. */
export async function removeProblem({ _id, title }) {
  if (!(await confirmAction({ title: `Delete "${title}"?`, text: "This cannot be undone. A question that students have answered can only be retired.", action: "Delete", danger: true }))) return false;
  try {
    const { data } = await api.delete(`/admin/problems/${_id}`);
    toast.success(data?.message || "Question deleted");
    return true;
  } catch (err) {
    const { reason, message } = err.response?.data || {};
    if (reason !== "answered") {
      toast.error(errorMessage(err, "Could not delete the question"));
      return false;
    }
    return (await confirmAction({ title: "Retire it instead?", text: message, action: "Retire" })) && change([_id], "archive");
  }
}

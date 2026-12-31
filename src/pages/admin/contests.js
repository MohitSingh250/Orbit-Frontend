import toast from "react-hot-toast";
import api from "../../api";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";

/** Ratings can go out when the last paper is in, and only once. */
export const canFinalize = (contest) => !contest.finalizedAt && new Date(contest.endTime).getTime() + 60000 < Date.now();

/** Asks first. Resolves to true when it was done. */
async function run(question, send, failed) {
  if (!(await confirmAction(question))) return false;
  try {
    const { data } = await send();
    toast.success(data.message);
    return true;
  } catch (err) {
    toast.error(errorMessage(err, failed));
    return false;
  }
}

export const finalizeContest = ({ _id, title }) => run(
  { title: `Give out the ratings of "${title}"?`, text: "Every student gets the new rating and the coins at once. This cannot be undone.", action: "Give out" },
  () => api.post(`/admin/contests/${_id}/finalize`, null, { timeout: 60000 }), "Could not give out the ratings"
);

export const deleteContest = ({ _id, title }) => run(
  { title: `Delete "${title}"?`, text: "Its questions and all papers of students are deleted too. This cannot be undone.", action: "Delete contest", danger: true },
  () => api.delete(`/admin/contests/${_id}`), "Could not delete the contest"
);

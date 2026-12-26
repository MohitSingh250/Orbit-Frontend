import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import Page from "../../components/ui/Page";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import AdminTable, { LastCell } from "./AdminTable";

const isUnusual = (e) => e.disqualified || e.similar.length > 0 || e.awayCount >= 5 || e.awaySeconds >= 300 || e.devices >= 3;
const nameOf = (entry) => entry.user?.username || "this student";

/** Asks for the reason, because the student will read it. */
function DisqualifyModal({ entry, finalized, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  return (
    <Modal open onClose={onClose} size="sm" title={`Disqualify ${nameOf(entry)}?`} description={finalized ? "Rating and coins of this contest are taken back. This cannot be undone." : undefined}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(entry, reason.trim());
        }}
      >
        <Field label="Reason" hint="The student will see this." as="textarea" rows={3} required value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button disabled={!reason.trim()} className="btn btn-danger">Disqualify</button>
        </div>
      </form>
    </Modal>
  );
}

/** What a human should look at before ratings go out. None of these signs proves cheating. */
export default function ContestIntegrity() {
  const { contestId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [all, setAll] = useState(false);
  const [judged, setJudged] = useState(null);

  const load = useCallback(
    () => api.get(`/admin/contests/${contestId}/integrity`).then((res) => setData(res.data)).catch((err) => setError(errorMessage(err, "Could not load the papers"))),
    [contestId]
  );
  useEffect(() => {
    load();
  }, [load]);

  const judge = async (entry, reason) => {
    setJudged(null);
    try {
      const res = await api.put(`/admin/contests/${contestId}/entries/${entry._id}`, { disqualified: !entry.disqualified, reason });
      toast.success(`${nameOf(entry)}: ${res.data.message.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save this"));
    }
  };

  // Similar papers say the most, so they come first
  const entries = data?.entries || [];
  const shown = (all ? [...entries] : entries.filter(isUnusual)).sort((a, b) => b.similar.length - a.similar.length);
  const finalizedAt = data?.contest.finalizedAt;
  return (
    <Page
      back={["Contests", "/admin/contests"]} title={data ? `Fair play: ${data.contest.title}` : "Fair play"}
      description="Similar means two papers have the same wrong answer on most questions that both got wrong, including at least four that few others gave. Leaving the page can also be a phone call. Look at the papers and talk to the student before you decide."
    >
      {data && (
        <label className="mb-4 inline-flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="w-[18px] h-[18px] accent-brand" /> Show all {entries.length} papers
        </label>
      )}
      <AdminTable
        columns={["Rank", "Student", "Score", "Similar to", "Left the page", "Devices", "Decision"]} minWidth="min-w-[860px]"
        loading={!data && !error} error={error} empty={shown.length === 0 && (entries.length ? "Nothing unusual" : "Nobody has started this contest")}
      >
        {shown.map((e) => (
          <tr key={e._id}>
            <td className="text-muted">{e.rank ?? "–"}</td>
            <td>
              <span className="block font-semibold">{e.user?.username || "Deleted user"}</span>
              <span className="text-[13px] text-faint">{e.user?.email}</span>
            </td>
            <td>{e.score}</td>
            <td>{e.similar.length ? e.similar.map((s) => <span key={s.username} className="block text-danger">{s.username} ({s.shared} of {s.both} wrong answers)</span>) : <span className="text-faint">–</span>}</td>
            <td className="text-muted">{e.awayCount ? `${plural(e.awayCount, "time")}, ${formatDuration(e.awaySeconds * 1000)}` : "–"}</td>
            <td className="text-muted">{e.devices}</td>
            <LastCell className="text-right">
              {e.disqualified && <span title={e.disqualifiedReason} className="block mb-1 text-[13px] font-medium text-danger">Disqualified</span>}
              {!(e.disqualified && finalizedAt) && (
                <button onClick={() => (e.disqualified ? judge(e, null) : setJudged(e))} className={`btn btn-sm btn-secondary ${e.disqualified ? "" : "hover:!text-danger"}`}>{e.disqualified ? "Restore" : "Disqualify"}</button>
              )}
            </LastCell>
          </tr>
        ))}
      </AdminTable>
      {judged && <DisqualifyModal entry={judged} finalized={Boolean(finalizedAt)} onClose={() => setJudged(null)} onConfirm={judge} />}
    </Page>
  );
}

import { useOutletContext } from "react-router-dom";
import { User } from "lucide-react";
import useAdminList from "../../hooks/useAdminList";
import { amount } from "../../utils/admin";
import { percentileOf, signed } from "../../utils/contest";
import { dateTime } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import Figures from "./Figures";
import ListTools, { CsvButton } from "./ListTools";
import RowMenu from "./RowMenu";
import useJudge from "./useJudge";
import Who from "./Who";

const share = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}% of all registered` : null);

/** Everybody who registered for one contest, with what became of the paper. */
export default function ContestEntries() {
  const { contest } = useOutletContext();
  const list = useAdminList(`/admin/contests/${contest._id}/entries`, "entries");
  const { item, dialog } = useJudge(contest, list.reload);
  const summary = list.data?.summary;
  const now = Date.now();
  const absent = now < new Date(contest.startTime) ? "Registered" : now < new Date(contest.endTime) ? "Not started yet" : "Did not come";
  const columns = [
    { name: "Rank", width: 70, cell: ({ rank }) => rank ?? "–" },
    { name: "Student", main: true, cell: ({ user, disqualified, disqualifiedReason }) => <Who user={user}>{disqualified && <span title={disqualifiedReason} className="tag bg-danger/12 text-danger">Disqualified</span>}</Who> },
    { name: "Marks", right: true, width: 76, cell: ({ startedAt, score }) => ((startedAt ? score : null) ?? "–") },
    { name: "Percentile", from: "md", right: true, width: 98, cell: ({ percentile }) => percentileOf(percentile, summary?.started) ?? "–" },
    { name: "Rating", from: "sm", right: true, width: 82, cell: ({ ratingChange }) => (Number.isFinite(ratingChange) ? <span className={ratingChange > 0 ? "text-success" : ratingChange < 0 ? "text-danger" : ""}>{signed(ratingChange)}</span> : "–") },
    { name: "Registered", from: "xl", width: 190, cell: ({ registeredAt }) => dateTime(registeredAt) },
    { name: "Paper", from: "lg", width: 160, cell: ({ startedAt, submittedAt }) => (submittedAt ? "Handed in" : startedAt ? "Started" : <span className="text-faint">{absent}</span>) },
    { name: "Actions", tools: true, width: 56, cell: (entry) => <RowMenu label={`Actions for ${entry.user?.username || "this paper"}`} items={[entry.user && ["Open the account", User, `/admin/users/${entry.user._id}`], entry.startedAt && item(entry)]} /> },
  ];
  return (
    <>
      <Figures
        className="mb-5"
        items={[
          ["Registered", summary && amount(summary.registered)],
          ["Started", summary && amount(summary.started), summary && share(summary.started, summary.registered)],
          ["Handed in", summary && amount(summary.submitted), summary && share(summary.submitted, summary.registered)],
        ]}
      />
      <ListTools list={list} search="Name or email"><span className="ml-auto"><CsvButton list={list} name="contest-students" /></span></ListTools>
      <AdminTable list={list} columns={columns} empty={list.filters.q ? "No student found" : "Nobody has registered yet"} label="Students of the contest" />
      <AdminPager list={list} />
      {dialog}
    </>
  );
}

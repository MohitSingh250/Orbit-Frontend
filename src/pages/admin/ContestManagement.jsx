import { Link } from "react-router-dom";
import { ArrowUpRight, Award, ListChecks, Plus, Settings, ShieldCheck, Trash2, Users } from "lucide-react";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import { amount } from "../../utils/admin";
import { FORMATS } from "../../utils/contest";
import { dateTime, plural, shortDate } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import { canFinalize, deleteContest, finalizeContest } from "./contests";
import ContestStock from "./ContestStock";
import ListTools, { Parts } from "./ListTools";
import RowMenu from "./RowMenu";

const STATUS = [["", "All"], ["upcoming", "Planned"], ["live", "Live"], ["ended", "Waiting for ratings"], ["final", "Finished"]];

function progress({ status, missing, questionCount, resultsAt }) {
  if (status === "final") return ["Finished", "text-faint"];
  if (status === "live") return ["Live now", "text-success"];
  if (status === "ended") return resultsAt ? ["Ratings are open", "text-medium"] : ["Being graded", "text-muted"];
  if (missing) return [`${plural(missing, "place")} empty`, "text-medium"];
  return questionCount ? ["Paper is ready", "text-success"] : ["No questions", "text-medium"];
}

export default function ContestManagement() {
  const list = useAdminList("/admin/contests", "contests");
  const then = (work) => async (contest) => (await work(contest)) && list.reload();
  const remove = then(deleteContest);
  const finalize = then(finalizeContest);
  const columns = [
    { name: "Contest", main: true, cell: ({ _id, title }) => <Link to={`/admin/contests/${_id}/problems`} className="adm-name adm-title">{title}</Link> },
    { name: "Paper", from: "lg", width: 130, cell: ({ format }) => FORMATS[format]?.label || "Own questions" },
    { name: "Start", from: "md", width: 190, cell: ({ startTime }) => dateTime(startTime) },
    { name: "Questions", from: "xl", right: true, width: 96, cell: ({ questionCount }) => amount(questionCount) },
    { name: "Registered", from: "sm", right: true, width: 100, cell: ({ participantCount }) => amount(participantCount) },
    { name: "State", width: 150, cell: (contest) => { const [text, color] = progress(contest); return <><span className={`font-medium ${color}`}>{text}</span><span data-until="sm" className="block text-[13px] text-faint">{shortDate(contest.startTime)}</span></>; } },
    {
      name: "Actions", tools: true, width: 56,
      cell: (contest) => (
        <RowMenu
          label={`Actions for ${contest.title}`}
          items={[
            canFinalize(contest) && ["Give out ratings", Award, () => finalize(contest)],
            ["Questions", ListChecks, `/admin/contests/${contest._id}/problems`],
            ["Students", Users, `/admin/contests/${contest._id}/entries`],
            contest.status !== "upcoming" && ["Fair play", ShieldCheck, `/admin/contests/${contest._id}/integrity`],
            ["Settings", Settings, `/admin/contests/edit/${contest._id}`],
            ["Open on the site", ArrowUpRight, `/contest/${contest._id}`],
            contest.status !== "final" && ["Delete", Trash2, () => remove(contest), true],
          ]}
        />
      ),
    },
  ];
  return (
    <Page width="full" title="Contests" actions={<Link to="/admin/contests/create" className="btn btn-primary"><Plus size={17} /> New contest</Link>}>
      <div className="flex flex-col min-w-0">
        <ContestStock />
        <div className="min-w-0">
          <ListTools list={list} search="Name of a contest"><Parts list={list} name="status" options={STATUS} label="State" /></ListTools>
          <AdminTable list={list} columns={columns} open={({ _id }) => `/admin/contests/${_id}/problems`} empty="No contests found" label="Contests" />
          <AdminPager list={list} />
        </div>
      </div>
    </Page>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, RotateCcw, XCircle } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Difficulty from "../components/ui/Difficulty";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import { istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";

const TABS = [["due", "Due now", RotateCcw], ["upcoming", "Coming up", CalendarClock], ["mistakes", "Unsolved mistakes", XCircle]];
const EMPTY = {
  due: ["Nothing to revise right now", "Problems you get wrong come back here the next day."],
  upcoming: ["No revision is planned yet", "Get one wrong and it is planned for you."],
  mistakes: ["No unsolved mistakes", "Every problem you tried is solved. Well done!"],
};

const inDays = (date) => {
  const days = Math.round((new Date(istDay(date)) - new Date(istDay())) / 86400000);
  return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
};

/** Filled bubbles are the rounds already passed. */
function Rounds({ stage, stages }) {
  return (
    <span role="img" className="flex items-center gap-1" title={`${stage} of ${stages} rounds done`} aria-label={`${stage} of ${stages} rounds done`}>
      {Array.from({ length: stages }, (_, i) => <i key={i} className={`w-2.5 h-2.5 rounded-full border-[1.5px] ${i < stage ? "bg-success border-success" : "border-faint"}`} />)}
    </span>
  );
}

export default function Revision() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("due");

  useEffect(() => {
    api.get("/users/me/reviews").then((res) => setData(res.data)).catch((err) => setError(errorMessage(err, "Could not load your revision list")));
  }, []);

  if (error) return <EmptyState title="Revision unavailable" text={error} />;
  if (!data) return <PageSkeleton />;
  const rows = data[tab];

  return (
    <Page
      title="Revision" width="narrow"
      description="A problem you get wrong comes back after 1, 3, 7, 15 and 30 days. Answer it correctly each time and it leaves the list."
      actions={data.due.length > 0 && <Link to={`/problems/${data.due[0].problem._id}`} className="btn btn-primary">Start revision <ArrowRight size={16} /></Link>}
    >
      <Tabs tabs={TABS.map(([id, label, Icon]) => [id, label, Icon, data[id].length])} active={tab} onChange={setTab} label="Revision" className="-mx-3 mb-4" />
      <div key={tab} className="card animate-fade overflow-hidden">
        {rows.length === 0 && <EmptyState compact title={EMPTY[tab][0]} text={EMPTY[tab][1]} />}
        <ul className="divide-y divide-line-soft">
          {rows.map((row) => (
            <li key={row.problem._id}>
              <Link to={`/problems/${row.problem._id}`} className="flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-2 px-4 sm:px-5 py-3.5 hover:bg-fill/60 transition-colors">
                <span className="w-full sm:w-auto sm:flex-1 min-w-0">
                  <span className="block font-medium truncate">{row.problem.title}</span>
                  <span className="block text-[13px] text-faint truncate">{[row.problem.subject, row.problem.topics?.[0]].filter(Boolean).join(" · ")}</span>
                </span>
                <Difficulty level={row.problem.difficulty} className="sm:w-20" />
                {tab === "mistakes" ? (
                  <span className="ml-auto text-right text-[13px] text-faint tabular-nums">{plural(row.attempts, "try", "tries")}</span>
                ) : (
                  <>
                    <Rounds stage={row.stage} stages={row.stages} />
                    {tab === "upcoming" && <span className="ml-auto sm:w-20 text-right text-[13px] text-muted">{inDays(row.dueAt)}</span>}
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}

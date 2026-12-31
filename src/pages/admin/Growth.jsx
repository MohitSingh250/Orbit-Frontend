import EmptyState from "../../components/EmptyState";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { amount, rupees } from "../../utils/admin";
import { plural } from "../../utils/format";
import AdminTable from "./AdminTable";
import Figures from "./Figures";

const STEPS = { joined: "Made an account", started: "Answered a question", ten: "Answered ten questions", contest: "Sat a contest paper" };
const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const week = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const Share = ({ part, whole }) => (whole ? <>{share(part, whole)}% <span className="text-faint">({part} of {whole})</span></> : <span className="text-faint">–</span>);
const COLUMNS = [
  { name: "Week of", main: true, cell: (c) => week(c.week) },
  { name: "Joined", right: true, width: 68, cell: ({ joined }) => amount(joined) },
  { name: "Started in 7 days", from: "sm", right: true, width: 170, cell: ({ started, joined }) => <Share part={started} whole={joined} /> },
  { name: "Back next week", right: true, width: 130, cell: ({ returned, joined, measured }) => (returned === null ? <span className="text-faint">{joined ? "Too early" : "–"}</span> : <Share part={returned} whole={measured} />) },
];

/** Do students start, come back and pay? The three questions that decide how Orbit does. */
export default function Growth() {
  const { data, error, reload } = useLoaded("/admin/growth");
  if (error) return <EmptyState title="The growth numbers did not load" text={error}><button type="button" onClick={reload} className="btn btn-secondary">Try again</button></EmptyState>;
  if (!data) return <PageSkeleton />;
  const { active, cohorts, funnel, premium, revenue, invites } = data;
  const joined = funnel[0].count;

  return (
    <Page width="full" title="Growth" description="Whether new students start, come back and stay. Someone is active when they answer a question or open a contest paper.">
      <Figures
        items={[
          ["Active today", amount(active.day), "In the last 24 hours"], ["Active this week", amount(active.week), "In the last 7 days"], ["Active this month", amount(active.month), "In the last 30 days"],
          ["Premium members", amount(premium), `${rupees(revenue.last30)} in 30 days`, "/admin/payments"],
        ]}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <section className="adm-card">
          <header><h2>First steps</h2><p>Joined in the last 30 days</p></header>
          <ol className="space-y-4">
            {funnel.map(({ id, count }) => (
              <li key={id}>
                <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[14.5px]"><span className="font-medium">{STEPS[id]}</span><span className="text-muted">{amount(count)}{id !== "joined" && joined > 0 && `, ${share(count, joined)}%`}</span></span>
                <Bar value={joined ? count / joined : 0} label={`${count} of ${joined}`} />
              </li>
            ))}
          </ol>
          <p className="mt-6 pt-4 border-t border-line-soft text-sm text-muted">{plural(invites.joined, "student")} joined through a friend&apos;s invite. {invites.rewarded} of them solved enough problems for the reward.</p>
        </section>
        <section className="adm-card adm-flush">
          <header><h2>Do they come back?</h2><p>By the week they joined</p></header>
          <AdminTable list={{ rows: [...cohorts].reverse().map((c) => ({ ...c, _id: c.week })) }} columns={COLUMNS} empty="Nobody has joined yet" label="Students by the week they joined" />
        </section>
      </div>
    </Page>
  );
}

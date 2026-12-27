import EmptyState from "../../components/EmptyState";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { plural } from "../../utils/format";

const STEPS = { joined: "Made an account", started: "Answered a question", ten: "Answered ten questions", contest: "Sat a contest paper" };
const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const week = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const Share = ({ part, whole }) => (whole ? <>{share(part, whole)}% <span className="text-faint">({part} of {whole})</span></> : <span className="text-faint">–</span>);

/** Do students start, come back and pay? The three questions that decide how Orbit does. */
export default function Growth() {
  const { data, error } = useLoaded("/admin/growth");
  if (error) return <EmptyState title="The growth numbers did not load" text={error} />;
  if (!data) return <PageSkeleton />;
  const { active, cohorts, funnel, premium, revenue, invites } = data;
  const joined = funnel[0].count;
  const figures = [
    ["Active today", active.day, "In the last 24 hours"], ["Active this week", active.week, "In the last 7 days"], ["Active this month", active.month, "In the last 30 days"],
    ["Premium members", premium, `₹${revenue.last30.toLocaleString("en-IN")} in 30 days, ₹${revenue.total.toLocaleString("en-IN")} in all`],
  ];

  return (
    <Page title="Growth" description="Whether new students start, come back and stay. Someone is active when they answer a question or open a contest paper.">
      <dl className="card grid grid-cols-2 lg:grid-cols-4 gap-px bg-line overflow-hidden">
        {figures.map(([label, value, note]) => (
          <div key={label} className="p-5 sm:p-6 bg-surface"><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 text-[32px] leading-tight font-bold tracking-[-0.02em]">{value.toLocaleString("en-IN")}</dd><dd className="mt-1 text-[13px] text-faint">{note}</dd></div>
        ))}
      </dl>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg">First steps</h2>
          <p className="mb-5 text-sm text-muted">Students who joined in the last 30 days</p>
          <ol className="space-y-4">
            {funnel.map(({ id, count }) => (
              <li key={id}>
                <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm"><span className="font-medium">{STEPS[id]}</span><span className="text-muted">{count}{id !== "joined" && joined > 0 && `, ${share(count, joined)}%`}</span></span>
                <Bar value={joined ? count / joined : 0} label={`${count} of ${joined}`} />
              </li>
            ))}
          </ol>
          <p className="mt-6 pt-4 border-t border-line-soft text-sm text-muted">{plural(invites.joined, "student")} joined through a friend&apos;s invite. {invites.rewarded} of them solved enough problems for the reward.</p>
        </section>

        <section className="card pt-5 sm:pt-6 overflow-hidden">
          <h2 className="px-5 sm:px-6 text-lg">Do they come back?</h2>
          <p className="px-5 sm:px-6 mb-2 text-sm text-muted">Students by the week they joined</p>
          <div className="overflow-x-auto px-1.5 sm:px-2.5 pb-2">
            <table className="table min-w-[520px]">
              <thead><tr><th>Week from</th><th className="text-right">Joined</th><th className="text-right">Started in 7 days</th><th className="text-right">Back the week after</th></tr></thead>
              <tbody>
                {[...cohorts].reverse().map((c) => (
                  <tr key={c.week}><td>{week(c.week)}</td><td className="text-right">{c.joined}</td><td className="text-right !normal-nums"><Share part={c.started} whole={c.joined} /></td><td className="text-right !normal-nums">{c.returned === null ? <span className="text-faint">{c.joined ? "Too early" : "–"}</span> : <Share part={c.returned} whole={c.measured} />}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Page>
  );
}

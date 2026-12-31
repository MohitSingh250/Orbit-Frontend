import { Link } from "react-router-dom";
import { History } from "lucide-react";
import Bar from "../../components/ui/Bar";
import Coins from "../../components/ui/Coins";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import { plural } from "../../utils/format";
import ActivityChart from "./ActivityChart";
import AdminTable from "./AdminTable";
import Figures from "./Figures";
import Who from "./Who";

const sum = (rows, key) => rows.reduce((all, row) => all + row[key], 0);

/** What coins were given or spent for, the biggest part first. */
function Kinds({ title, rows, color }) {
  const most = Math.max(1, ...rows.map((row) => row.amount));
  return (
    <section className="adm-card">
      <header><h2>{title}</h2><p>The last 30 days</p></header>
      {rows.length === 0 && <p className="text-muted">Nothing yet.</p>}
      <ul className="space-y-3.5">
        {rows.map(({ category, amount: coins, count }) => (
          <li key={category}>
            <Link to={`/admin/coins/history?category=${encodeURIComponent(category)}`} className="group mb-1.5 flex items-baseline justify-between gap-3 text-[14.5px]">
              <span className="font-medium transition-colors group-hover:text-brand-text">{category}</span><span title={plural(count, "time")} className="text-muted">{amount(coins)}</span>
            </Link>
            <Bar value={coins / most} color={color} label={amount(coins)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const TOP = [
  { name: "Student", main: true, cell: (user) => <Who user={user} /> },
  { name: "Coins", right: true, width: 120, cell: ({ orbitCoins }) => <Coins amount={orbitCoins} size={15} className="!font-medium" /> },
];

/** Whether more coins come in than go out, and where they go. */
export default function CoinsOverview() {
  const { data, error, reload } = useLoaded("/admin/coins");
  const earned = data && sum(data.days, "earned");
  const spent = data && sum(data.days, "spent");
  return (
    <Page width="full" title="OrbitCoins" description="Coins that students earn and spend." actions={<Link to="/admin/coins/history" className="btn btn-secondary"><History size={16} /> History</Link>}>
      {error && <p role="alert" className="notice notice-error flex flex-wrap items-center justify-between gap-3">{error} <button type="button" onClick={reload} className="btn btn-sm btn-secondary">Try again</button></p>}
      {!data && !error && <CardsSkeleton cards={3} height="h-52" className="space-y-4" />}
      {data && (
        <>
          <Figures
            items={[
              ["In all accounts", <Coins key="coins" amount={data.balance} size={22} />, `${plural(data.holders, "student")} ${data.holders === 1 ? "has" : "have"} coins`],
              ["Earned in 30 days", amount(earned)],
              ["Spent in 30 days", amount(spent), earned ? `${Math.round((spent / earned) * 100)}% of what was earned` : null],
            ]}
          />
          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] items-start">
            <div className="grid gap-4 sm:grid-cols-2 min-w-0">
              <ActivityChart className="sm:col-span-2" title="Coins per day" data={data.days} series={[["earned", "Earned"], ["spent", "Spent"]]} />
              <Kinds title="Earned with" rows={data.kinds.filter(({ type }) => type === "earn")} />
              <Kinds title="Spent on" rows={data.kinds.filter(({ type }) => type === "spend")} color="var(--text-tertiary)" />
            </div>
            <section className="adm-card adm-flush">
              <header><h2>Most coins</h2></header>
              <AdminTable list={{ rows: data.top }} columns={TOP} empty="Nobody has coins yet" label="Students with the most coins" />
            </section>
          </div>
        </>
      )}
    </Page>
  );
}

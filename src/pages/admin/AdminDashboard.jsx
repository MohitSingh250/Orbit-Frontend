import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import Skeleton, { CardsSkeleton } from "../../components/ui/Skeleton";
import { errorMessage } from "../../utils/errors";
import { shortDate } from "../../utils/format";
import ActivityChart from "./ActivityChart";
import ContestReadiness from "./ContestReadiness";

const FIGURES = [["Users", "users", "/admin/users"], ["Problems", "problems", "/admin/problems"], ["Contests", "contests", "/admin/contests"], ["Discussions", "discussions", "/admin/discussions"]];
const QUEUES = [["Store orders to send", "pendingOrders", "/admin/orders"], ["Contributions to review", "pendingContributions", "/admin/contributions"]];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load the statistics")));
  }, []);

  return (
    <Page title="Overview">
      {error && <p role="alert" className="notice notice-error mb-5">{error}</p>}

      <div className="card grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        {FIGURES.map(([label, key, to], i) => (
          <Link key={key} to={to} className={`p-5 sm:p-6 border-line hover:bg-fill/50 transition-colors ${i % 2 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
            <span className="block text-sm text-muted">{label}</span>
            {stats ? <span className="block mt-1 text-[32px] leading-tight font-bold tracking-[-0.02em]">{Number(stats[key] || 0).toLocaleString("en-IN")}</span> : <Skeleton className="mt-2 h-8 w-20" />}
          </Link>
        ))}
      </div>

      {!stats && !error && <CardsSkeleton cards={2} height="h-72" className="mt-5 grid gap-5 lg:grid-cols-2" />}

      {stats && (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {QUEUES.map(([label, key, to]) => (
              <Link key={key} to={to} className="card card-link flex items-center gap-4 px-5 sm:px-6 py-4 group">
                <span className={`text-2xl font-bold ${stats[key] ? "text-brand-text" : "text-faint"}`}>{stats[key] || 0}</span>
                <span className="font-medium">{label}</span>
                <ArrowRight size={17} className="ml-auto text-faint group-hover:text-ink transition-colors" />
              </Link>
            ))}
          </div>

          <ContestReadiness />

          {stats.activity && (
            <>
              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <ActivityChart title="Submissions" data={stats.activity} dataKey="submissions" />
                <ActivityChart title="New users" data={stats.activity} dataKey="users" />
              </div>
              <details className="mt-4">
                <summary className="inline-block text-sm font-medium text-muted hover:text-ink">Show as a table</summary>
                <div className="card mt-3 max-w-lg max-h-96 overflow-y-auto">
                  <table className="table">
                    <thead><tr><th>Day</th><th className="text-right">Submissions</th><th className="text-right">New users</th></tr></thead>
                    <tbody>
                      {[...stats.activity].reverse().map((day) => (
                        <tr key={day.date}><td>{shortDate(`${day.date}T00:00:00`)}</td><td className="text-right">{day.submissions}</td><td className="text-right">{day.users}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}
        </>
      )}
    </Page>
  );
}

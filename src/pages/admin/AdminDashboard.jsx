import { useEffect, useState } from "react";
import api from "../../api";
import { Link } from "react-router-dom";
import { Users, FileCode, MessageSquare, Trophy } from "lucide-react";
import { errorMessage } from "../../utils/errors";
import ActivityChart from "./ActivityChart";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, problems: 0, discussions: 0, contests: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load the statistics")))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Problems", value: stats.problems, icon: FileCode, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Discussions", value: stats.discussions, icon: MessageSquare, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Contests", value: stats.contests, icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Dashboard Overview</h1>

      {error && <p role="alert" className="mb-6 text-red-500">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-[#282828] border border-[#3E3E3E] p-6 rounded-2xl flex items-center gap-4">
            <div className={`p-4 rounded-xl ${card.bg} ${card.color}`}>
              <card.icon size={24} />
            </div>
            <div>
              <p className="text-[#8A8A8A] text-sm font-medium">{card.label}</p>
              {loading ? (
                <div className="h-8 w-16 bg-[#3E3E3E] rounded animate-pulse mt-1" />
              ) : (
                <h3 className="text-3xl font-bold text-white">{card.value}</h3>
              )}
            </div>
          </div>
        ))}
      </div>

      {!loading && !error && (
        <>
          <div className="grid gap-6 md:grid-cols-2 mb-6">
            {[
              ["/admin/orders", stats.pendingOrders, "store orders waiting"],
              ["/admin/contributions", stats.pendingContributions, "contributions to review"],
            ].map(([to, count, text]) => (
              <Link key={to} to={to} className="bg-[#282828] border border-[#3E3E3E] hover:border-[#FFA217] rounded-2xl p-6 text-[#DAE0DE]">
                <span className="text-2xl font-bold text-white mr-2">{count || 0}</span> {text}
              </Link>
            ))}
          </div>

          {stats.activity && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <ActivityChart title="Submissions" data={stats.activity} dataKey="submissions" />
                <ActivityChart title="New users" data={stats.activity} dataKey="users" />
              </div>
              <details className="mt-4 text-sm text-[#8A8A8A]">
                <summary className="cursor-pointer">Show as a table</summary>
                <table className="mt-3 w-full max-w-md text-left">
                  <thead><tr><th className="py-1">Day</th><th>Submissions</th><th>New users</th></tr></thead>
                  <tbody>
                    {[...stats.activity].reverse().map((day) => (
                      <tr key={day.date} className="border-t border-[#3E3E3E] tabular-nums"><td className="py-1">{day.date}</td><td>{day.submissions}</td><td>{day.users}</td></tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          )}
        </>
      )}
    </div>
  );
}

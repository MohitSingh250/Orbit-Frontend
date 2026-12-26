import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Coins from "../components/ui/Coins";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import { istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { plural, shortDate } from "../utils/format";

const VIEWS = [["all", "All"], ["earn", "Earned"], ["spend", "Spent"]];

export default function Points() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const { user, refreshUser } = useContext(AuthContext);
  const [missedDay, setMissedDay] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [view, setView] = useState("all");
  const tickets = user?.timeTravelTickets || 0;
  const yesterday = istDay(Date.now() - 24 * 60 * 60 * 1000);

  useEffect(() => {
    api.get("/users/me/points").then((res) => setData(res.data)).catch((err) => setError(errorMessage(err, "Could not load your coins")));
  }, []);

  const redeemTicket = async (e) => {
    e.preventDefault();
    setRecovering(true);
    try {
      const res = await api.post("/users/me/time-travel", { date: missedDay });
      toast.success(res.data.message);
      setMissedDay("");
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not use the ticket"));
    } finally {
      setRecovering(false);
    }
  };

  if (error) return <EmptyState title="OrbitCoins unavailable" text={error} />;
  if (!data) return <PageSkeleton />;
  const history = data.history || [];
  const rows = history.filter((tx) => view === "all" || (tx.type === "earn") === (view === "earn"));

  return (
    <Page title="OrbitCoins" description="Coins come from solving problems, daily missions and contests." width="narrow">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <OrbitArt color="var(--color-medium)" className="scale-150 origin-top-right" />
        <p className="text-sm text-muted">Your balance</p>
        <Coins amount={data.balance} from={0} spin size={34} className="mt-1 gap-3 text-[40px] leading-tight !font-bold tracking-tight" />
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link to="/store" className="btn btn-primary">Spend coins</Link>
          <Link to="/earn" className="btn btn-secondary">Earn more</Link>
        </div>
      </section>

      <section className="card mt-4 p-6 sm:p-8">
        <h2 className="text-lg">Time travel <span className="ml-1 text-sm font-medium text-faint">{plural(tickets, "ticket")}</span></h2>
        <p className="mt-1 text-sm text-muted max-w-[60ch]">Missed a daily problem? Solve that day&apos;s problem, then use a ticket to mark the day as completed.</p>
        {tickets > 0 ? (
          <form onSubmit={redeemTicket} className="mt-4 flex flex-wrap items-center gap-3">
            <input type="date" required aria-label="Missed day" max={yesterday} value={missedDay} onChange={(e) => setMissedDay(e.target.value)} className="input !w-auto" />
            <button disabled={recovering} className="btn btn-secondary">{recovering ? "Using…" : "Use ticket"}</button>
            {missedDay && <Link to={`/daily?date=${missedDay}`} className="link text-sm">Open that day&apos;s problem</Link>}
          </form>
        ) : (
          <Link to="/store" className="link inline-block mt-3 text-sm">Get a ticket in the store</Link>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg">History</h2>
          {history.length > 0 && (
            <div role="group" aria-label="Show" className="flex gap-2">
              {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="chip">{label}</button>)}
            </div>
          )}
        </div>
        <div className="card overflow-hidden">
          {history.length === 0 && <EmptyState compact title="No coins yet" text="Solve today's problem to earn your first ones." />}
          {history.length > 0 && rows.length === 0 && <p className="px-5 py-6 text-sm text-muted">{view === "earn" ? "No coins earned yet." : "You have not spent any coins yet."}</p>}
          <ul key={view} className="stagger divide-y divide-line-soft">
            {rows.map((tx, index) => (
              <li key={tx._id || index} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <span className="min-w-0"><span className="block font-medium break-words">{tx.description}</span><span className="block text-[13px] text-faint">{tx.category} · {shortDate(tx.createdAt)}</span></span>
                <Coins amount={tx.amount} sign={tx.type === "earn" ? "+" : "−"} className={tx.type === "earn" ? "text-success" : ""} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}

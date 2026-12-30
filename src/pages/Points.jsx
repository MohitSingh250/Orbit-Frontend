import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import CoinPath from "../components/CoinPath";
import EmptyState from "../components/EmptyState";
import MissedDays from "../components/MissedDays";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import { announceSolved } from "../utils/coins";
import { istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { plural, shortDate } from "../utils/format";

const VIEWS = [["all", "All"], ["earn", "Earned"], ["spend", "Spent"]];

export default function Points() {
  const [data, setData] = useState(null); // With `at`, the moment of the balance
  const [error, setError] = useState(null);
  const { user, refreshUser } = useContext(AuthContext);
  const [missedDay, setMissedDay] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [view, setView] = useState("all");
  const tickets = user?.timeTravelTickets || 0;
  const yesterday = istDay(Date.now() - 24 * 60 * 60 * 1000);

  const load = useCallback(() => api.get("/users/me/points").then((res) => setData({ ...res.data, at: Date.now() })), []);
  useEffect(() => {
    load().catch((err) => setError(errorMessage(err, "Could not load your coins")));
  }, [load]);

  const redeemTicket = async (e) => {
    e.preventDefault();
    setRecovering(true);
    try {
      const res = await api.post("/users/me/time-travel", { date: missedDay });
      toast.success(res.data.message);
      setMissedDay("");
      announceSolved(res.data);
      refreshUser();
      load().catch(() => {}); // the longer streak can bring coins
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
    <Page title="OrbitCoins" description="What you earned with problems, streaks, contests and contributions, and what you spent." width="full">
      <div className="split" data-side="left">
        <div className="space-y-7 [&>*+*]:pt-7 [&>*+*]:border-t [&>*+*]:border-line">
          <section>
            <p className="text-sm text-muted">Your balance</p>
            <Coins amount={data.balance} from={0} spin size={38} className="mt-1.5 gap-3.5 text-[46px] leading-tight !font-bold tracking-tight" />
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link to="/store" className="btn btn-primary">Spend coins</Link>
              <Link to="/earn" className="btn btn-secondary">Earn more</Link>
            </div>
          </section>
          <section>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg">Time travel</h2>
              <p className="text-sm text-muted">{plural(tickets, "ticket")}</p>
            </div>
            <p className="mt-1 mb-4 text-sm text-muted text-pretty">Missed a day? Choose it, solve its problem, then use a ticket. The day counts as done, and a streak that broke on it goes on.</p>
            <MissedDays key={tickets} value={missedDay} onChange={setMissedDay} />
            <form onSubmit={redeemTicket} className="mt-4 grid gap-2">
              <input type="date" required aria-label="Missed day" max={yesterday} value={missedDay} onChange={(e) => setMissedDay(e.target.value)} className="input" />
              {missedDay && <Link to={`/daily?date=${missedDay}`} className="btn btn-secondary animate-fade">Open that day&apos;s problem</Link>}
              {tickets > 0 ? <button disabled={recovering || !missedDay} className="btn btn-primary">{recovering ? "Using…" : "Use ticket"}</button> : <p className="mt-1 text-sm"><Link to="/store" className="link">Get a ticket in the store</Link></p>}
            </form>
          </section>
        </div>

        <div className="space-y-7">
          {history.length > 1 && <section aria-label="Your balance over time" className="card p-5 sm:p-6"><CoinPath balance={data.balance} history={history} now={data.at} /></section>}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg">History</h2>
              {history.length > 0 && (
                <div role="group" aria-label="Show" className="flex gap-2">
                  {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="pill">{label}</button>)}
                </div>
              )}
            </div>
            {history.length === 0 && <EmptyState compact title="No coins yet" text="Solve a problem to earn your first ones." />}
            {history.length > 0 && rows.length === 0 && <p className="py-6 text-sm text-muted">{view === "earn" ? "No coins earned yet." : "You have not spent any coins yet."}</p>}
            <ul key={view} className="rows stagger">
              {rows.map((tx, index) => (
                <li key={tx._id || index} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_minmax(0,150px)_110px_110px] items-center gap-x-5 px-4 sm:px-5 py-2.5 min-h-[46px]">
                  <span className="min-w-0 font-medium break-words">{tx.description}<span className="block text-[13px] font-normal text-faint sm:hidden">{shortDate(tx.createdAt)}</span></span>
                  <span className="text-[13.5px] text-muted truncate max-sm:hidden">{tx.category}</span>
                  <span className="text-[13.5px] text-faint max-sm:hidden">{shortDate(tx.createdAt)}</span>
                  <Coins amount={tx.amount} sign={tx.type === "earn" ? "+" : "−"} className={`justify-self-end ${tx.type === "earn" ? "text-success" : ""}`} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Page>
  );
}

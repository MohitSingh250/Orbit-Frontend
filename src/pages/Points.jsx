import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Zap, History, ArrowUpRight, ArrowDownRight, Loader2, Trophy } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { AuthContext } from "../context/AuthContext";
import { istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";

export default function Points() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, refreshUser } = useContext(AuthContext);
  const [missedDay, setMissedDay] = useState("");
  const [recovering, setRecovering] = useState(false);
  const tickets = user?.timeTravelTickets || 0;
  const yesterday = istDay(Date.now() - 24 * 60 * 60 * 1000);

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const res = await api.get("/users/me/points");
        setData(res.data);
      } catch (err) {
        setError(errorMessage(err, "Could not load your coins"));
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--text-secondary)]">
        <Loader2 className="animate-spin mr-2" /> Loading points...
      </div>
    );
  }

  if (error) return <EmptyState title="OrbitCoins unavailable" text={error} />;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-yellow-500/10 text-yellow-500">
            <Zap size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">OrbitCoins</h1>
            <p className="text-[var(--text-secondary)] text-sm">
              Earn coins by solving problems and participating in contests
            </p>
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-primary)] rounded-3xl border border-[var(--border-primary)] p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--brand-orange)]/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <span className="text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-widest">Available Balance</span>
              <div className="flex items-center gap-4 mt-2">
                <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[var(--brand-orange)] to-[var(--brand-orange-hover)] border border-[var(--brand-orange-hover)] flex items-center justify-center shadow-lg">
                  <div className="w-6 h-6 rounded-full bg-white/20"></div>
                </div>
                <span className="text-5xl font-black tracking-tighter">{(data.balance || 0).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-4">
              <Link to="/store" className="px-8 py-3 bg-[var(--brand-orange)] text-white rounded-2xl font-bold text-sm hover:scale-105 transition-transform shadow-xl shadow-[var(--brand-orange)]/20">
                Redeem Coins
              </Link>
              <Link to="/earn" className="px-8 py-3 bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-2xl font-bold text-sm border border-[var(--border-primary)] hover:bg-[var(--bg-secondary)] transition-colors">
                Earn More
              </Link>
            </div>
          </div>
        </div>

        {/* Time travel */}
        <div className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-primary)] p-6 mb-8">
          <h3 className="text-lg font-bold">Time Travel Tickets: {tickets}</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Missed a daily problem? Solve that day's problem, then use a ticket to mark the day as completed.
          </p>
          {tickets > 0 ? (
            <form onSubmit={redeemTicket} className="mt-4 flex flex-wrap items-center gap-3">
              <input
                type="date"
                required
                aria-label="Missed day"
                max={yesterday}
                value={missedDay}
                onChange={(e) => setMissedDay(e.target.value)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-sm"
              />
              {missedDay && <Link to={`/daily?date=${missedDay}`} className="text-sm font-semibold text-[var(--brand-orange)]">Open that day's problem</Link>}
              <button disabled={recovering} className="px-6 py-2 rounded-xl bg-[var(--brand-orange)] text-white text-sm font-bold disabled:opacity-60">
                {recovering ? "Using..." : "Use ticket"}
              </button>
            </form>
          ) : (
            <Link to="/store" className="inline-block mt-3 text-sm font-semibold text-[var(--brand-orange)]">Get a ticket in the store</Link>
          )}
        </div>

        {/* History Section */}
        <div className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-primary)] overflow-hidden">
          <div className="p-6 border-b border-[var(--border-primary)] flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <History size={18} className="text-[var(--text-tertiary)]" />
              Transaction History
            </h3>
          </div>
          
          <div className="divide-y divide-[var(--border-primary)]">
            {data.history && data.history.length > 0 ? (
              data.history.map((tx, idx) => (
                <div key={idx} className="p-6 flex items-center justify-between hover:bg-[var(--bg-tertiary)]/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${tx.type === 'earn' ? 'bg-[var(--color-success)]/10 text-[var(--color-success)]' : 'bg-[var(--color-hard)]/10 text-[var(--color-hard)]'}`}>
                      {tx.type === 'earn' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{tx.description}</div>
                      <div className="text-xs text-[var(--text-tertiary)] mt-1">
                        {tx.category} • {new Date(tx.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className={`font-black text-lg ${tx.type === 'earn' ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
                    {tx.type === 'earn' ? '+' : '-'}{tx.amount}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center">
                <Trophy size={48} className="mx-auto text-[var(--text-tertiary)] mb-4 opacity-20" />
                <p className="text-[var(--text-secondary)] text-sm">No transactions yet. Start earning OrbitCoins!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useContext, useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Calendar, Clock, ArrowLeft, Gift, Megaphone, Trophy, ShieldCheck, AlertCircle } from "lucide-react";
import api from "../../api";
import CountdownTimer from "../../components/CountdownTimer";
import EmptyState from "../../components/EmptyState";
import Spinner from "../../components/Spinner";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useNow from "../../hooks/useNow";
import { contestPhase, findParticipant } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";

const PRIZES = [
  ["1st place", "5,000"],
  ["2nd place", "2,500"],
  ["3rd place", "1,000"],
  ["Top 50", "300"],
  ["Taking part", "5"],
];

const RULES = [
  "Register any time before the contest ends. You can enter once it starts.",
  "You submit all your answers together, one time. When the clock reaches zero they are submitted for you.",
  "Each correct answer earns the points of that question. A wrong answer can cost marks. The arena shows the marks of every question.",
  "Equal scores are ranked by who submitted first.",
  "Work alone. Copying answers can get your account banned.",
];

const primaryButton =
  "block text-center w-full py-4 rounded-2xl bg-[var(--brand-orange)] text-black font-black uppercase tracking-widest hover:bg-[var(--brand-orange)]/90 transition-all shadow-[0_0_30px_rgba(255,162,23,0.3)] disabled:opacity-50";
const quietButton =
  "w-full py-4 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] font-black uppercase tracking-widest border border-[var(--border-primary)] flex items-center justify-center gap-2";

export default function ContestDetail() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const now = useNow();

  const [contest, setContest] = useState(null);
  const [error, setError] = useState(null);
  const [joining, setJoining] = useState(false);
  const [justJoined, setJustJoined] = useState(false);

  useEffect(() => {
    let current = true;
    setContest(null);
    setError(null);
    setJustJoined(false);
    api
      .get(`/contests/${contestId}`)
      .then((res) => current && setContest(res.data.contest))
      .catch((err) => current && setError(errorMessage(err, "Could not load this contest")));
    return () => {
      current = false;
    };
  }, [contestId]);

  if (error) {
    return (
      <EmptyState title="Contest unavailable" text={error}>
        <Link to="/contests" className="text-[var(--brand-orange)] font-semibold">All contests</Link>
      </EmptyState>
    );
  }
  if (!contest) return <Spinner />;

  const phase = contestPhase(contest, now);
  const start = new Date(contest.startTime).getTime();
  const end = new Date(contest.endTime).getTime();
  const participant = findParticipant(contest, user?._id);
  const isRegistered = Boolean(participant) || justJoined;

  const handleJoin = async () => {
    if (!requireLogin("Sign in to register for this contest")) return;
    setJoining(true);
    try {
      await api.post(`/contests/${contestId}/register`);
      setJustJoined(true);
      toast.success("You are registered");
    } catch (err) {
      toast.error(errorMessage(err, "Could not register"));
    } finally {
      setJoining(false);
    }
  };

  const renderAction = () => {
    if (phase === "ended") {
      return <Link to={`/contest/${contestId}/arena?mode=virtual`} className={primaryButton}>Start Virtual Contest</Link>;
    }
    if (participant?.isSubmitted) {
      return <div className={quietButton}><ShieldCheck size={20} /> Submitted</div>;
    }
    if (!isRegistered) {
      return (
        <button onClick={handleJoin} disabled={joining} className={primaryButton}>
          {joining ? "Registering..." : "Register Now"}
        </button>
      );
    }
    if (phase === "live") {
      return <Link to={`/contest/${contestId}/arena`} className={primaryButton}>Enter Arena</Link>;
    }
    return <div className={quietButton}><ShieldCheck size={20} /> Registered</div>;
  };

  return (
    <div className="min-h-screen font-sans pb-20 bg-[var(--bg-primary)] text-[var(--text-primary)]">
      
      {/* 1. HERO BANNER */}
      <div className="relative w-full py-16 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-[var(--brand-orange)] opacity-10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <button 
            onClick={() => navigate("/contests")}
            className="mb-8 flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Back to Contests
          </button>

          <div className="flex flex-col lg:flex-row justify-between items-center gap-12 bg-[var(--bg-secondary)]/50 backdrop-blur-xl border border-[var(--border-primary)] p-8 md:p-12 rounded-[3rem] shadow-2xl">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                <span className="px-4 py-1 rounded-full bg-[var(--brand-orange)] text-black text-[10px] font-black uppercase tracking-widest">
                  {contest.type?.replace("-", " ") || "Contest"}
                </span>
                <span className="flex items-center gap-1.5 text-[var(--text-tertiary)] text-sm font-bold">
                  <Calendar size={14} />
                  {new Date(contest.startTime).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-black text-[var(--text-primary)] mb-8 leading-tight tracking-tight">
                {contest.title}
              </h1>
              
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-[var(--bg-tertiary)]/50 border border-[var(--border-primary)]">
                    <Clock size={24} className="text-[var(--brand-orange)]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-tertiary)] uppercase font-black tracking-widest">Duration</p>
                    <p className="font-bold text-lg text-[var(--text-primary)]">{formatDuration(end - start)}</p>
                  </div>
                </div>
                <div className="hidden md:block w-[1px] h-12 bg-[var(--border-primary)]"></div>
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-[var(--bg-tertiary)]/50 border border-[var(--border-primary)]">
                    <Trophy size={24} className="text-[#FF375F]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-tertiary)] uppercase font-black tracking-widest">Top prize</p>
                    <p className="font-bold text-lg text-[var(--text-primary)]">5,000 coins</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Countdown Card */}
            <div className="w-full lg:w-auto p-8 rounded-[2.5rem] bg-[var(--text-primary)]/5 backdrop-blur-md border border-[var(--text-primary)]/10 min-w-[320px] shadow-2xl">
              <p className="text-center text-[var(--text-tertiary)] text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                {phase === "upcoming" ? "Starts In" : phase === "live" ? "Ends In" : "Contest ended"}
              </p>
              <div className="text-5xl font-mono font-black text-center text-[var(--text-primary)] mb-8 tracking-tighter">
                {phase === "ended" ? <span className="text-2xl">Try it as practice</span> : <CountdownTimer target={phase === "live" ? end : start} />}
              </div>
              
              {renderAction()}
              
              <div className="mt-6 flex justify-center">
                <button 
                  onClick={() => navigate(`/contest/${contestId}/leaderboard`)}
                  className="text-xs font-bold text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-2"
                >
                  <Trophy size={14} />
                  View Leaderboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Description */}
            <section>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <Megaphone size={20} className="text-[var(--brand-orange)]" />
                About Contest
              </h2>
              <div className="prose prose-theme max-w-none text-[var(--text-secondary)]">
                <p>
                  Welcome to the <strong>{contest.title}</strong>! It tests your problem-solving skills in Physics, Chemistry and Mathematics.
                </p>
                <p>
                  The top three earn a badge, and the top 50 earn Orbit Coins you can spend in the store. Your rating changes with your final rank. After the contest ends you can take it again in virtual mode as practice.
                </p>
              </div>
            </section>

            {/* Prizes */}
            <section>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
                <Gift size={20} className="text-[#FF375F]" />
                Rewards
              </h2>
              
              <div className="rounded-xl border border-[var(--border-primary)] overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[var(--bg-secondary)] text-[var(--text-tertiary)] uppercase text-xs">
                    <tr>
                      <th className="px-6 py-3 font-bold">Rank</th>
                      <th className="px-6 py-3 font-bold text-right">Orbit Coins</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)]">
                    {PRIZES.map(([rank, coins]) => (
                      <tr key={rank}>
                        <td className="px-6 py-4 font-medium text-[var(--text-primary)]">{rank}</td>
                        <td className="px-6 py-4 text-right text-[var(--brand-orange)] font-bold">{coins} 🪙</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
              <div className="flex items-center gap-2 mb-4 text-[var(--text-primary)]">
                <AlertCircle size={18} className="text-[var(--brand-orange)]" />
                <h3 className="font-bold">Rules & Regulations</h3>
              </div>
              <ul className="space-y-4 text-sm text-[var(--text-secondary)]">
                {RULES.map((rule) => (
                  <li key={rule} className="flex gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-tertiary)] mt-1.5 shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}



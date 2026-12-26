import { useContext, useEffect, useState, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import api from "../../api";
import Avatar from "../../components/Avatar";
import StateEmblem from "../../components/StateEmblem";
import { AuthContext } from "../../context/AuthContext";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";
import { motion } from "framer-motion";
import { Timer, Target, ArrowLeft, Crown, TrendingUp, Search, RefreshCw } from "lucide-react";

const percent = (value) => (value === null || value === undefined ? "–" : `${value}%`);
const duration = (ms) => (ms === null || ms === undefined ? "–" : formatDuration(ms));

export default function ContestLeaderboard() {
  const { user: me } = useContext(AuthContext);
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState([]);
  const [finalized, setFinalized] = useState(null); // null until loaded
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchLeaderboard = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get(`/leaderboards/${contestId}`)
      .then((res) => {
        // Ranks come from the full board, so they stay right while searching.
        setBoard((res.data?.leaderboard ?? []).map((entry, i) => ({ ...entry, rank: i + 1 })));
        setFinalized(Boolean(res.data?.finalized));
      })
      .catch(err => {
        console.error("Failed to fetch leaderboard", err);
        setError(errorMessage(err, "Failed to load data"));
      })
      .finally(() => setLoading(false));
  }, [contestId]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Results can change until they are final.
  useEffect(() => {
    if (finalized) return undefined;
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, [fetchLeaderboard, finalized]);

  const filteredBoard = board.filter(u => 
    (u.user?.username || "Unknown User").toLowerCase().includes(search.toLowerCase())
  );

  const top3 = search ? [] : board.slice(0, 3);
  const rest = search ? filteredBoard : board.slice(3);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans pb-20 transition-colors duration-300">
      
      {/* BACKGROUND ACCENTS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[var(--brand-orange)]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[var(--color-error)]/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-12 relative z-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
          <div className="flex items-center gap-4 self-start md:self-auto">
            <button 
              onClick={() => navigate(-1)}
              className="p-3 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-primary)] hover:bg-[var(--bg-secondary)] transition-colors group"
            >
              <ArrowLeft className="w-5 h-5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]" />
            </button>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-3">
                Leaderboard {finalized === false && <span className="px-2 py-1 rounded-md bg-[var(--color-error)]/10 text-[var(--color-error)] text-xs font-bold border border-[var(--color-error)]/20 uppercase tracking-wider">Provisional</span>}
              </h1>
              <p className="text-[var(--text-tertiary)] text-sm mt-1">{finalized ? "Final results" : "Results can still change. This page updates every 30 seconds."}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-auto flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input 
                type="text" 
                placeholder="Search participant..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:w-[300px] pl-10 pr-4 py-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] focus:border-[var(--brand-orange)] focus:bg-[var(--bg-primary)] outline-none transition-all text-sm placeholder:text-[var(--text-tertiary)] text-[var(--text-primary)]"
              />
            </div>
            <button 
              onClick={fetchLeaderboard}
              className="p-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] hover:bg-[var(--bg-secondary)] transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:rotate-180 duration-500"
              title="Refresh Leaderboard"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading && board.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[var(--brand-orange)]/30 border-t-[var(--brand-orange)] rounded-full animate-spin mb-4" />
            <p className="text-[var(--text-tertiary)] animate-pulse">Calculating ranks...</p>
          </div>
        ) : error && board.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
              <TrendingUp className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Failed to load leaderboard</h3>
            <p className="text-[var(--text-tertiary)] mb-6 max-w-md">{error}</p>
            <button 
              onClick={fetchLeaderboard}
              className="px-6 py-2 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--bg-secondary)] transition-colors font-bold text-sm text-[var(--text-primary)]"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* PODIUM SECTION */}
            {top3.length > 0 && (
              <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-8 mb-20 px-4">
                {/* 2nd Place */}
                {top3[1] && <PodiumCard user={top3[1]} rank={2} delay={0.2} />}
                
                {/* 1st Place */}
                {top3[0] && <PodiumCard user={top3[0]} rank={1} delay={0} />}
                
                {/* 3rd Place */}
                {top3[2] && <PodiumCard user={top3[2]} rank={3} delay={0.4} />}
              </div>
            )}

            {/* LIST SECTION */}
            <div className="bg-[var(--bg-secondary)]/50 backdrop-blur-xl border border-[var(--border-primary)] rounded-3xl overflow-hidden shadow-2xl">
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-[var(--border-primary)] text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                <div className="col-span-2 md:col-span-1 text-center">Rank</div>
                <div className="col-span-6 md:col-span-5">Participant</div>
                <div className="col-span-2 md:col-span-2 text-center hidden md:block">Accuracy</div>
                <div className="col-span-2 md:col-span-2 text-center hidden md:block">Time</div>
                <div className="col-span-4 md:col-span-2 text-right pr-4">Score</div>
              </div>

              <div className="divide-y divide-[var(--border-primary)]">
                {rest.length === 0 && top3.length === 0 ? (
                  <div className="py-20 text-center text-[var(--text-tertiary)]">
                    <p>No participants found.</p>
                  </div>
                ) : (
                  rest.map((user, i) => (
                    <RankRow key={user.user?._id || i} user={user} isMe={user.user?._id === me?._id} index={i} />
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PodiumCard({ user, rank, delay }) {
  const isFirst = rank === 1;
  const colors = {
    1: "from-[var(--brand-orange)] to-amber-600 shadow-[var(--brand-orange)]/20",
    2: "from-[var(--text-tertiary)] to-slate-500 shadow-[var(--text-tertiary)]/20",
    3: "from-[var(--color-medium)] to-amber-800 shadow-[var(--color-medium)]/20"
  };

  const username = user.user?.username || "Unknown";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, type: "spring" }}
      className={`relative flex flex-col items-center ${isFirst ? "order-2 md:-mt-12 scale-110 z-10" : rank === 2 ? "order-1" : "order-3"}`}
    >
      <div className="relative">
        {isFirst && (
          <Crown className="absolute -top-10 left-1/2 -translate-x-1/2 w-10 h-10 text-[var(--brand-orange)] fill-[var(--brand-orange)] animate-bounce" />
        )}
        <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full p-1 bg-gradient-to-br ${colors[rank]} shadow-2xl`}>
          <div className="w-full h-full rounded-full bg-[var(--bg-primary)] flex items-center justify-center overflow-hidden border-4 border-[var(--bg-primary)]">
             <Avatar src={user.user?.avatar} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
        <div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br ${colors[rank]} flex items-center justify-center text-[var(--bg-primary)] font-bold text-sm shadow-lg border-2 border-[var(--bg-primary)]`}>
          {rank}
        </div>
      </div>

      <div className="mt-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Link to={`/profile/${user.user?._id}`} className="font-bold text-[var(--text-primary)] text-lg truncate max-w-[120px] hover:text-[var(--brand-orange)]">{username}</Link>
          {user.user?.location && <StateEmblem state={user.user.location} />}
        </div>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="text-[var(--brand-orange)] font-bold text-xl">{user.score}</span>
          <span className="text-xs text-[var(--text-tertiary)] uppercase font-bold">pts</span>
        </div>
        <div className="flex items-center justify-center gap-3 mt-2 text-xs text-[var(--text-tertiary)]">
           <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {percent(user.accuracy)}</span>
           <span className="flex items-center gap-1"><Timer className="w-3 h-3" /> {duration(user.timeTakenMs)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function RankRow({ user, isMe, index }) {
  const username = user.user?.username || "Unknown";

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index, 20) * 0.03 }}
      className={`grid grid-cols-12 gap-4 p-4 items-center hover:bg-[var(--bg-tertiary)]/20 transition-colors group ${isMe ? "bg-[var(--brand-orange)]/5" : ""}`}
    >
      <div className="col-span-2 md:col-span-1 text-center font-mono font-bold text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors">
        #{user.rank}
      </div>
      
      <div className="col-span-6 md:col-span-5 flex items-center gap-3">
        <Avatar src={user.user?.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
        <div>
          <div className="flex items-center gap-2">
            <Link to={`/profile/${user.user?._id}`} className="font-bold text-[var(--text-primary)] hover:text-[var(--brand-orange)] transition-colors">{username}</Link>
            {isMe && <span className="text-xs text-[var(--accent-blue)]">(You)</span>}
            {user.user?.location && <StateEmblem state={user.user.location} />}
          </div>
          <div className="text-xs text-[var(--text-tertiary)] md:hidden">{percent(user.accuracy)} accuracy • {duration(user.timeTakenMs)}</div>
        </div>
      </div>

      <div className="col-span-2 md:col-span-2 text-center hidden md:flex items-center justify-center gap-1 text-sm text-[#8A8A8A]">
        <Target className="w-4 h-4 text-[#8A8A8A]/50" /> {percent(user.accuracy)}
      </div>

      <div className="col-span-2 md:col-span-2 text-center hidden md:flex items-center justify-center gap-1 text-sm text-[#8A8A8A]">
        <Timer className="w-4 h-4 text-[#8A8A8A]/50" /> {duration(user.timeTakenMs)}
      </div>

      <div className="col-span-4 md:col-span-2 text-right pr-4">
        <span className="font-bold text-[#FFA217]">{user.score}</span>
        <span className="text-xs text-[#8A8A8A] ml-1">pts</span>
        {user.ratingChange !== null && user.ratingChange !== undefined && (
          <div title="Rating change" className={`text-xs ${user.ratingChange >= 0 ? "text-[var(--color-easy)]" : "text-[var(--color-hard)]"}`}>
            {user.ratingChange >= 0 ? "+" : ""}{user.ratingChange}
          </div>
        )}
      </div>
    </motion.div>
  );
}

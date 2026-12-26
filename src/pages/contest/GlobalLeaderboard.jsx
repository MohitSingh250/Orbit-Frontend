import React, { useEffect, useState, useContext } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../../api";
import Avatar from "../../components/Avatar";
import StateEmblem from "../../components/StateEmblem";
import { errorMessage } from "../../utils/errors";
import { AuthContext } from "../../context/AuthContext";

export default function GlobalLeaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await api.get("/leaderboards/global");
        if (response.data.success) {
          setLeaderboard(response.data.leaderboard);
          setTotalParticipants(response.data.totalParticipants);
          setUserRank(response.data.userRank);
        }
      } catch (err) {
        setError(errorMessage(err, "Could not load the leaderboard"));
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--brand-orange)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative overflow-hidden">
      {/* Checkered Background Pattern */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
      
      <div className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        {/* Header Section */}
        <div className="mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-primary)] flex items-center justify-center mb-8 hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          
          <h1 className="text-4xl font-bold mb-2">Global Ranking</h1>
          <p className="text-[var(--text-tertiary)] text-lg flex items-center gap-2">
            Total Participants: <span className="text-[var(--text-primary)] font-bold">{totalParticipants.toLocaleString()}</span>
          </p>
        </div>

        {/* Leaderboard Table */}
        <div className="space-y-4">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-6 py-4 text-sm font-bold text-[var(--text-tertiary)] border-b border-[var(--border-primary)]/30">
            <div className="col-span-1">Rank</div>
            <div className="col-span-5">Name</div>
            <div className="col-span-3 text-center">State</div>
            <div className="col-span-1 text-center">Attended</div>
            <div className="col-span-2 text-right">Rating</div>
          </div>

          {/* User's Current Rank (Highlighted) */}
          {userRank && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-12 items-center px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] shadow-xl mb-8"
            >
              <div className="col-span-1 font-black text-lg text-[var(--text-primary)]">
                {userRank.rank}
              </div>
              <div className="col-span-5 flex items-center gap-4">
                <Avatar 
                  src={userRank.avatar} 
                  alt={userRank.name} 
                  className="w-10 h-10 rounded-full border-2 border-[var(--border-primary)] object-cover" 
                />
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--text-primary)]">{userRank.name}</span>
                  <span className="text-[var(--accent-blue)] text-sm font-medium">(You)</span>
                </div>
              </div>
              <div className="col-span-3 flex justify-center">
                <StateEmblem state={userRank.state} />
              </div>
              <div className="col-span-1 text-center font-bold text-[var(--text-primary)]">{userRank.attended}</div>
              <div className="col-span-2 text-right font-black text-lg text-[var(--text-primary)]">{userRank.rating}</div>
            </motion.div>
          )}

          {user && !userRank && !error && (
            <p className="px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] text-sm text-[var(--text-secondary)]">
              You are not ranked yet. Finish a rated contest to get your rating. <Link to="/contests" className="font-semibold text-[var(--brand-orange)] hover:underline">See contests</Link>
            </p>
          )}

          {error && <p role="alert" className="py-10 text-center text-[var(--color-error)]">{error}</p>}

          {/* Top 50 List */}
          <div className="space-y-2">
            {leaderboard.map((item, idx) => {
              const isMe = item.userId === user?._id;
              return (
                <motion.div 
                  key={item.userId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className={`grid grid-cols-12 items-center px-6 py-4 rounded-2xl border transition-all duration-200 ${
                    isMe 
                      ? "bg-[var(--bg-secondary)] border-[var(--border-primary)] shadow-lg" 
                      : "bg-[var(--bg-secondary)]/40 border-[var(--border-primary)]/50 hover:bg-[var(--bg-secondary)]/60 hover:border-[var(--border-secondary)]"
                  }`}
                >
                  <div className="col-span-1 flex items-center">
                    {item.rank === 1 ? (
                      <div className="w-8 h-8 rounded-full bg-[var(--brand-orange)] flex items-center justify-center text-[var(--bg-primary)] font-black text-sm">
                        1
                      </div>
                    ) : item.rank === 2 ? (
                      <div className="w-8 h-8 rounded-full bg-[var(--text-tertiary)] flex items-center justify-center text-[var(--bg-primary)] font-black text-sm">
                        2
                      </div>
                    ) : item.rank === 3 ? (
                      <div className="w-8 h-8 rounded-full bg-[var(--color-medium)] flex items-center justify-center text-[var(--bg-primary)] font-black text-sm">
                        3
                      </div>
                    ) : (
                      <span className="text-[var(--text-tertiary)] font-bold pl-3">{item.rank}</span>
                    )}
                  </div>
                  
                  <Link 
                    to={`/profile/${item.userId}`}
                    className="col-span-5 flex items-center gap-4 group"
                  >
                    <Avatar 
                      src={item.avatar} 
                      alt={item.name} 
                      className="w-10 h-10 rounded-full border-2 border-[var(--border-primary)] object-cover group-hover:border-[var(--brand-orange)] transition-colors" 
                    />
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-orange)] transition-colors">
                        {item.name}
                      </span>
                      {isMe && <span className="text-[var(--accent-blue)] text-sm font-medium">(You)</span>}
                    </div>
                  </Link>

                  <div className="col-span-3 flex justify-center">
                    <StateEmblem state={item.state} />
                  </div>
                  
                  <div className="col-span-1 text-center font-bold text-[var(--text-primary)]">
                    {item.attended}
                  </div>
                  
                  <div className="col-span-2 text-right font-black text-lg text-[var(--text-primary)]">
                    {item.rating}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Zap } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { dayKey, istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";

export default function OrbitCalendar({ onClose, className = "" }) {
  const { user, refreshUser } = useContext(AuthContext);
  const today = istDay();
  // First day of the month on show
  const [currentDate, setCurrentDate] = useState(() => new Date(`${today.slice(0, 7)}-01T00:00:00`));
  const [streak, setStreak] = useState(null);
  const [activeDay, setActiveDay] = useState(today); // YYYY-MM-DD
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (user) {
      api.get("/users/me/streak")
        .then((res) => setStreak(res.data))
        .catch(() => {
           setStreak({ currentStreak: 0, longestStreak: 0, history: [] });
        });
    } else {
       setStreak({ currentStreak: 0, longestStreak: 0, history: [] });
    }
  }, [user]);

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const renderDays = () => {
    const days = [];

    // Empty slots for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-8 w-8" />);
    }

    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const dateString = dayKey(currentDate.getFullYear(), currentDate.getMonth(), i);
      const isToday = dateString === today;
      const isActive = dateString === activeDay;
      const isSolved = streak?.dailyHistory?.includes(dateString);

      days.push(
        <div
          key={i}
          onClick={() => dateString <= today && setActiveDay(dateString)}
          className={`
            h-8 w-8 flex items-center justify-center rounded-full text-xs font-medium cursor-pointer transition-all relative
            ${isActive ? "bg-[var(--text-primary)] text-[var(--bg-primary)]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"}
            ${isToday && !isActive && !isSolved ? "text-[var(--text-primary)] font-bold" : ""}
            ${isSolved && !isActive ? "text-[var(--color-success)] font-bold" : ""}
          `}
        >
          {i}
          
          {/* Today Indicator (Orange Dot) - Only if NOT solved */}
          {isToday && !isActive && !isSolved && (
             <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-[var(--brand-orange)]" />
          )}

          {/* Solved Indicator (Green Checkmark) */}
          {isSolved && !isActive && (
             <div className="absolute -bottom-1.5 flex items-center justify-center">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-success)]">
                   <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
             </div>
          )}
          
          {/* Solved + Active Indicator (Checkmark) */}
          {isSolved && isActive && (
             <div className="absolute -bottom-1.5 flex items-center justify-center">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--bg-primary)]">
                   <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
             </div>
          )}
        </div>
      );
    }
    return days;
  };

  const changeMonth = (step) =>
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + step, 1));

  const isPast = activeDay < today;
  const activeSolved = Boolean(streak?.dailyHistory?.includes(activeDay));
  const tickets = user?.timeTravelTickets || 0;

  const timeTravel = async () => {
    setRecovering(true);
    try {
      const res = await api.post("/users/me/time-travel", { date: activeDay });
      toast.success(res.data.message);
      const updated = await api.get("/users/me/streak");
      setStreak(updated.data);
      refreshUser().catch(() => {});
    } catch (err) {
      toast.error(errorMessage(err, "Could not use the ticket"));
    } finally {
      setRecovering(false);
    }
  };

  const content = (
    <>
      {/* Header with Month/Year and Streak Badge */}
      <div className="p-4 flex items-center justify-between border-b border-[var(--border-secondary)] bg-[var(--bg-tertiary)]/30">
        <div className="flex items-center gap-2">
           <span className="text-[var(--text-primary)] font-bold text-sm">
             {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
           </span>
           <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--brand-orange)]/10 border border-[var(--brand-orange)]/20">
              <Zap size={10} className="text-[var(--brand-orange)] fill-[var(--brand-orange)]" />
              <span className="text-[10px] font-bold text-[var(--brand-orange)]">{streak?.currentStreak || 0}</span>
           </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="p-1 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="p-1 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors"
          >
            <ChevronRight size={14} />
          </button>
          {onClose && (
            <button onClick={onClose} aria-label="Close" className="p-1 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Day Labels */}
        <div className="grid grid-cols-7 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="h-8 w-8 flex items-center justify-center text-[10px] font-bold text-[var(--text-tertiary)]">
              {d}
            </div>
          ))}
        </div>
        
        {/* Days */}
        <div className="grid grid-cols-7 gap-y-1">
          {renderDays()}
        </div>
      </div>

      {/* Footer: Check-in Button */}
      <div className="p-4 border-t border-[var(--border-secondary)] bg-[var(--bg-tertiary)]/10">
         <Link to={isPast ? `/daily?date=${activeDay}` : "/daily"} className="w-full py-2 rounded-lg bg-[var(--brand-orange)] hover:bg-[var(--brand-orange)]/90 text-white text-xs font-bold shadow-lg shadow-[var(--brand-orange)]/20 transition-all flex items-center justify-center gap-2">
            {activeSolved ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Solved
              </>
            ) : (
              <>
                <CalendarIcon size={14} />
                {isPast ? `Challenge of ${activeDay}` : "Daily Challenge"}
              </>
            )}
         </Link>
         {user && isPast && !activeSolved && (
           <div className="mt-3 text-center text-[11px] text-[var(--text-secondary)]">
             {tickets > 0 ? (
               <>
                 <button onClick={timeTravel} disabled={recovering} className="w-full py-2 rounded-lg border border-[var(--brand-orange)] text-[var(--brand-orange)] text-xs font-bold disabled:opacity-50">
                   Use a Time Travel ticket ({tickets} left)
                 </button>
                 <p className="mt-2">Solve that day's challenge first, then use a ticket to fill the day.</p>
               </>
             ) : (
               <p>A Time Travel ticket from the <Link to="/store" className="text-[var(--brand-orange)]">Store</Link> can fill a missed day.</p>
             )}
           </div>
         )}
      </div>
    </>
  );

  return (
    <div className={`bg-[var(--bg-secondary)] rounded-xl overflow-hidden border border-[var(--border-primary)] shadow-sm ${className}`}>
      {content}
    </div>
  );
}

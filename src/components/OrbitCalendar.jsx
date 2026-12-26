import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { dayKey, istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";

/** `quiet`: the page already has a main button for the daily problem. */
export default function OrbitCalendar({ className = "", quiet }) {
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

  const days = Array.from({ length: daysInMonth }, (_, i) => dayKey(currentDate.getFullYear(), currentDate.getMonth(), i + 1));

  return (
    <section className={`card p-4 ${className}`} aria-label="Daily problem calendar">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px]">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <div className="flex -mr-1.5">
          <button onClick={() => changeMonth(-1)} aria-label="Previous month" className="icon-btn !w-8 !h-8"><ChevronLeft size={16} /></button>
          <button onClick={() => changeMonth(1)} aria-label="Next month" className="icon-btn !w-8 !h-8"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 justify-items-center gap-y-1 text-[13px] tabular-nums">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="h-6 text-xs text-faint">{d}</span>)}
        {days.map((day, i) => {
          const solved = streak?.dailyHistory?.includes(day);
          const chosen = day === activeDay;
          const future = day > today;
          const look = solved
            ? "bg-success text-canvas font-bold"
            : day === today
            ? "border-[1.5px] border-brand text-ink font-bold"
            : future
            ? "text-faint opacity-60"
            : "text-muted hover:bg-fill hover:text-ink";
          return (
            <button
              key={day} type="button" disabled={future} onClick={() => setActiveDay(day)} aria-pressed={chosen} aria-label={`${day}${solved ? ", solved" : ""}`}
              style={i === 0 ? { gridColumnStart: firstDayOfMonth + 1 } : undefined}
              className={`w-8 h-8 rounded-full transition-colors ${look} ${chosen && day !== today ? "ring-2 ring-offset-2 ring-ink ring-offset-surface" : ""}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <Link to={isPast ? `/daily?date=${activeDay}` : "/daily"} className={`btn w-full mt-4 ${activeSolved || quiet ? "btn-secondary" : "btn-primary"}`}>
        {activeSolved && <Check size={16} className="text-success" strokeWidth={3} />}
        {activeSolved ? "Solved" : isPast ? `Problem of ${new Date(`${activeDay}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}` : "Solve today's problem"}
      </Link>

      {user && isPast && !activeSolved && (
        <div className="mt-3 text-[13px] text-muted">
          {tickets > 0 ? (
            <>
              <button onClick={timeTravel} disabled={recovering} className="btn btn-sm btn-secondary w-full">Use a Time Travel ticket ({tickets} left)</button>
              <p className="mt-2">Solve that day's problem first, then use a ticket to fill the day.</p>
            </>
          ) : (
            <p>A Time Travel ticket from the <Link to="/store" className="link">Store</Link> can fill a missed day.</p>
          )}
        </div>
      )}
    </section>
  );
}

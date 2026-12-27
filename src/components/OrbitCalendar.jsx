import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import useDailyProblem from "../hooks/useDailyProblem";
import useNow from "../hooks/useNow";
import { istDay, timeLeft } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { subjectStyle } from "../utils/subjects";
import MonthOrbit from "./MonthOrbit";
import Difficulty from "./ui/Difficulty";

const DAY = 864e5;
const OPEN_DAYS = 60; // The server gives out the daily problems of the last 60 days

/** Days are YYYY-MM-DD, so they compare as text. Months count from 1 here. */
const addDays = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const lastOfMonth = (year, month) => new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
const say = (day, options) => new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", options);

/** The longest row of days in a sorted list of day numbers. */
const longestRun = (days) => days.reduce(([best, run], day, i) => {
  const now = days[i - 1] === day - 1 ? run + 1 : 1;
  return [Math.max(best, now), now];
}, [0, 0])[0];

/** Midnight in India, when the next problem opens. */
function NextProblem() {
  const now = useNow();
  return `The next problem opens in ${timeLeft(DAY - ((now + 5.5 * 36e5) % DAY))}.`;
}

/** The daily problems of a month on an orbit. `quiet`: the page already has a main button for today's problem. */
export default function OrbitCalendar({ className = "", quiet }) {
  const { user, refreshUser } = useContext(AuthContext);
  const userId = user?._id;
  const today = istDay();
  const [day, setDay] = useState(today); // The chosen day; its month is on show
  const [history, setHistory] = useState([]); // Days with a solved daily problem
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!userId) {
      setHistory([]);
      return undefined;
    }
    let active = true;
    api.get("/users/me/streak").then((res) => active && setHistory(res.data.dailyHistory || [])).catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  const [year, month, number] = day.split("-").map(Number);
  const key = day.slice(0, 7);
  const oldestOpen = addDays(today, -OPEN_DAYS);
  const first = `${[...history, oldestOpen].sort()[0].slice(0, 7)}-01`;
  const count = Number(lastOfMonth(year, month).slice(8));
  const thisMonth = key === today.slice(0, 7);
  const last = thisMonth ? Number(today.slice(8)) : count;
  const solvedDays = history.filter((d) => d.startsWith(key)).map((d) => Number(d.slice(8))).sort((a, b) => a - b);

  const isToday = day === today;
  const solved = history.includes(day);
  const open = day >= oldestOpen;
  const problem = useDailyProblem(open ? day : null, isToday ? 0 : 220);
  const area = problem?.subject || problem?.topics?.[0]; // Some problems have no subject

  const choose = (next) => setDay(next < first ? first : next > today ? today : next);
  const changeMonth = (step) => choose(lastOfMonth(year, month + step));
  const tickets = user?.timeTravelTickets || 0;

  const timeTravel = async () => {
    setRecovering(true);
    try {
      const res = await api.post("/users/me/time-travel", { date: day });
      toast.success(res.data.message);
      const updated = await api.get("/users/me/streak");
      setHistory(updated.data.dailyHistory || []);
      refreshUser().catch(() => {});
    } catch (err) {
      toast.error(errorMessage(err, "Could not use the ticket"));
    } finally {
      setRecovering(false);
    }
  };

  const status = solved ? "Solved" : !user ? (open ? "Open" : "Closed") : isToday ? "Not solved yet" : "Missed";
  const name = isToday ? "Today" : day === addDays(today, -1) ? "Yesterday" : say(day, { weekday: "long" });
  const best = longestRun(solvedDays);

  return (
    <section className={`card p-4 ${className}`} aria-label="Daily problem calendar">
      <header className="flex items-start gap-1">
        <div className="flex-1 min-w-0">
          <h2 className="text-[15px] leading-snug truncate">{say(day, { month: "long", ...(year !== Number(today.slice(0, 4)) && { year: "numeric" }) })}</h2>
          <p className="text-[13px] text-muted tabular-nums truncate">{user ? `${solvedDays.length} of ${last} solved` : "One problem a day"}</p>
        </div>
        {!isToday && <button type="button" onClick={() => choose(today)} className="link h-8 px-1.5 text-[13px] animate-fade">Today</button>}
        <button type="button" onClick={() => changeMonth(-1)} disabled={`${key}-01` <= first} aria-label="Previous month" className="icon-btn !w-8 !h-8"><ChevronLeft size={16} /></button>
        <button type="button" onClick={() => changeMonth(1)} disabled={thisMonth} aria-label="Next month" className="icon-btn !w-8 !h-8 -mr-1.5"><ChevronRight size={16} /></button>
      </header>

      <div className="mt-2">
        <MonthOrbit
          month={key} count={count} last={last} today={thisMonth ? last : 0} solved={new Set(solvedDays)} value={number}
          onPick={(n) => choose(`${key}-${String(n).padStart(2, "0")}`)} onStep={(n) => choose(addDays(day, n))} onMonth={changeMonth}
          label="Day of the daily problem" valueText={`${say(day, { weekday: "long", day: "numeric", month: "long" })}, ${status.toLowerCase()}`}
        >
          <span className="text-[13px] text-muted">{name}</span>
          <span className="my-0.5 text-[46px] leading-none font-bold tracking-[-0.03em] tabular-nums">{number}</span>
          <span className={`flex items-center gap-1 text-[13px] font-medium ${solved ? "text-success" : isToday ? "text-brand-text" : "text-muted"}`}>{solved && <Check size={14} strokeWidth={3} />} {status}</span>
        </MonthOrbit>
      </div>

      <div className="mt-3 min-h-[68px]">
        {!open ? (
          <p className="text-sm text-muted">Problems stay open for {OPEN_DAYS} days. This one is closed now.</p>
        ) : problem === undefined ? (
          <div role="status" aria-label="Loading"><div className="skeleton h-4 w-11/12" /><div className="skeleton mt-2.5 h-3.5 w-3/5" /></div>
        ) : problem ? (
          <div key={day} className="animate-fade">
            <p className="text-sm font-semibold leading-snug line-clamp-2">{problem.title}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
              {area && <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} /> {area}</span>}
              <Difficulty level={problem.difficulty} />
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">The name of this problem did not load. You can still open it.</p>
        )}
      </div>

      {open ? (
        <Link to={isToday ? "/daily" : `/daily?date=${day}`} className={`btn w-full mt-3 ${solved || quiet ? "btn-secondary" : "btn-primary"}`}>
          {solved ? "Open it again" : isToday ? "Solve today's problem" : "Solve this problem"}
        </Link>
      ) : (
        <button type="button" onClick={() => choose(today)} className="btn btn-secondary w-full mt-3">Go to today</button>
      )}

      <p className="mt-3 min-h-[20px] text-[13px] text-muted">
        {!user ? (
          <><Link to="/login" state={{ from: "/problems" }} className="link">Sign in</Link> to light up your solved days.</>
        ) : solved || !open ? (
          best > 1 ? `Longest run this month: ${best} days.` : "Solve two days in a row to join them."
        ) : isToday ? (
          <NextProblem />
        ) : tickets > 0 ? (
          <>Solved it late? <button type="button" onClick={timeTravel} disabled={recovering} className="link">Use a ticket</button> ({tickets} left).</>
        ) : (
          <>A <Link to="/store" className="link">Time Travel ticket</Link> can fill this day.</>
        )}
      </p>
    </section>
  );
}

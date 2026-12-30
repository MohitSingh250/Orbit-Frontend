import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import useCoinRules from "../hooks/useCoinRules";
import useDailyProblem from "../hooks/useDailyProblem";
import useNow from "../hooks/useNow";
import { announceSolved } from "../utils/coins";
import { istDay, timeLeft } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { hasPremium } from "../utils/premium";
import { daysIn, lastOfMonth } from "../utils/months";
import MedalSheet from "./MedalSheet";
import MonthOrbit from "./MonthOrbit";
import Medal from "./ui/Medal";

const DAY = 864e5;
const OPEN_DAYS = 60; // The server gives out the daily problems of the last 60 days

const addDays = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const say = (day, options) => new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", options);

/** Midnight in India, when the next problem opens. */
function NextProblem() {
  const now = useNow();
  return `Next one in ${timeLeft(DAY - ((now + 5.5 * 36e5) % DAY))}`;
}

/** The daily problems of a month on a dial. The medal in the middle is won when every day is solved. */
export default function OrbitCalendar({ className = "" }) {
  const { user, refreshUser } = useContext(AuthContext);
  const userId = user?._id;
  const rewards = useCoinRules()?.rewards;
  const today = istDay();
  const [day, setDay] = useState(today); // The chosen day; its month is on show
  const [history, setHistory] = useState([]); // Days with a solved daily problem
  const [recovering, setRecovering] = useState(false);
  const [medals, setMedals] = useState(false);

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
  const count = daysIn(year, month);
  const thisMonth = key === today.slice(0, 7);
  const last = thisMonth ? Number(today.slice(8)) : count;
  const solvedDays = history.filter((d) => d.startsWith(key)).map((d) => Number(d.slice(8)));

  const isToday = day === today;
  const solved = history.includes(day);
  const open = day >= oldestOpen;
  const problem = useDailyProblem(open ? day : null, isToday ? 0 : 220);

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
      announceSolved(res.data);
      refreshUser().catch(() => {});
    } catch (err) {
      toast.error(errorMessage(err, "Could not use the ticket"));
    } finally {
      setRecovering(false);
    }
  };

  const status = solved ? "Solved" : !user ? (open ? "Open" : "Closed") : isToday ? "Not solved yet" : "Missed";
  const solvedSet = new Set(solvedDays);

  return (
    <section className={className} aria-label="Daily problem calendar">
      <header className="flex items-center justify-between">
        <button type="button" onClick={() => changeMonth(-1)} disabled={`${key}-01` <= first} aria-label="Previous month" className="icon-btn !w-8 !h-8"><ChevronLeft size={16} /></button>
        <h2 className="text-[15px]">{say(day, { month: "long", ...(year !== Number(today.slice(0, 4)) && { year: "numeric" }) })}</h2>
        <button type="button" onClick={() => changeMonth(1)} disabled={thisMonth} aria-label="Next month" className="icon-btn !w-8 !h-8"><ChevronRight size={16} /></button>
      </header>

      <div className="mx-auto max-w-[240px]">
        <MonthOrbit
          month={key} count={count} last={last} today={thisMonth ? last : 0} solved={solvedSet} value={number}
          onPick={(n) => choose(`${key}-${String(n).padStart(2, "0")}`)} onStep={(n) => choose(addDays(day, n))} onMonth={changeMonth}
          label="Day of the daily problem" valueText={`${say(day, { weekday: "long", day: "numeric", month: "long" })}, ${status.toLowerCase()}`}
        >
          <button type="button" onClick={() => setMedals(true)} title="See all medals" aria-label={`Medals. ${solvedDays.length} of ${count} days solved this month`} className="block w-full rounded-full transition-transform duration-300 hover:scale-105">
            <Medal key={key} month={month} earned={solvedDays.length === count} share={solvedDays.length / count} text={solvedDays.length} small={`of ${count}`} className="w-full" />
          </button>
        </MonthOrbit>
      </div>

      <div className="mt-1 text-center">
        <p className="flex items-center justify-center h-6 text-sm font-semibold">
          {!open ? (
            <button type="button" onClick={() => choose(today)} className="link">Go to today</button>
          ) : problem === undefined ? (
            <span role="status" aria-label="Loading" className="skeleton h-3.5 w-40" />
          ) : (
            <Link key={day} to={isToday ? "/daily" : `/daily?date=${day}`} title={problem?.title} className="group animate-fade flex items-center gap-1.5 min-w-0 hover:text-brand-text transition-colors">
              <span className="truncate">{problem?.title || "Open this problem"}</span> <ArrowRight size={15} className="shrink-0 text-faint group-hover:text-brand-text group-hover:translate-x-0.5 transition" />
            </Link>
          )}
        </p>
        <p className="mt-0.5 min-h-5 text-[13px] text-muted">
          {isToday ? (
            <>{user ? (solved ? "Solved. " : `${rewards ? `${hasPremium(user) ? rewards.dailyPremium : rewards.daily} coins today. ` : ""}`) : ""}<NextProblem /></>
          ) : (
            <>
              {say(day, { day: "numeric", month: "short" })}, {!open ? `closed after ${OPEN_DAYS} days` : status.toLowerCase()}
              {user && open && !solved && (tickets > 0
                ? <>. <button type="button" onClick={timeTravel} disabled={recovering} title="Solved it late? A ticket marks the day as done and mends your streak." className="link">Use a ticket</button> ({tickets})</>
                : <>. <Link to="/store" className="link">Get a ticket</Link></>)}
              {open && <>. <button type="button" onClick={() => choose(today)} className="link">Go to today</button></>}
            </>
          )}
        </p>
      </div>

      {medals && (
        <MedalSheet
          open onClose={() => setMedals(false)} user={user} history={history} today={today} firstMonth={first.slice(0, 7)}
          onPick={(next) => {
            setMedals(false);
            choose(next === today.slice(0, 7) ? today : lastOfMonth(...next.split("-").map(Number)));
          }}
        />
      )}
    </section>
  );
}

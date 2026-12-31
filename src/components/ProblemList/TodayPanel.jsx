import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronRight, RotateCcw, Trophy, WalletCards } from "lucide-react";
import api from "../../api";
import useDailyProblem from "../../hooks/useDailyProblem";
import useNow from "../../hooks/useNow";
import { contestPhase, withLocalClock } from "../../utils/contest";
import { daysUntil, istDay, timeLeft } from "../../utils/day";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { examCountdown, finishedShare, weightText } from "../../utils/syllabus";
import Bar from "../ui/Bar";
import Level from "../ui/Level";
import OrbitArt from "../ui/OrbitArt";

/** Loads one address. The value is undefined while loading or without an address, and null when it failed. */
function useLoaded(address) {
  const [data, setData] = useState();
  useEffect(() => {
    if (!address) return undefined;
    let active = true;
    api.get(address)
      .then((res) => active && setData(res.data))
      .catch((err) => {
        console.error(`Could not load ${address}:`, err);
        if (active) setData(null);
      });
    return () => {
      active = false;
    };
  }, [address]);
  return data;
}

const greeting = (hour) => (hour >= 4 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening");

const streakText = (streak, solvedToday) => {
  if (!streak) return "Here is your plan for today.";
  const days = streak.currentStreak;
  if (solvedToday) return `You solved a problem today. That makes ${plural(days, "day")} in a row.`;
  if (days > 0) return `${plural(days, "day")} in a row. One problem today keeps it going.`;
  return "Solve one problem today to start a new streak.";
};

/** The last seven days as answer bubbles. Only a day whose problem of the day was solved is green; other problems do not count here. */
function Week({ solvedDays = [] }) {
  const today = istDay();
  const days = Array.from({ length: 7 }, (_, i) => istDay(Date.now() - (6 - i) * 864e5));
  return (
    <ol aria-label="Problem of the day, last seven days" className="flex gap-1 sm:gap-1.5">
      {days.map((day) => {
        const solved = solvedDays.includes(day);
        const date = new Date(`${day}T00:00:00`);
        const look = solved ? "!bg-success !border-success !text-canvas" : day === today ? "!border-brand !text-ink" : "opacity-80";
        return (
          <li key={day}>
            <span className={`bubble max-sm:!w-[23px] max-sm:!h-[23px] max-sm:!text-[10.5px] ${look}`} aria-hidden="true">{date.toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
            <span className="sr-only">{date.toLocaleDateString("en-IN", { weekday: "long" })}: {solved ? "solved" : day === today ? "not solved yet" : "not solved"}</span>
          </li>
        );
      })}
    </ol>
  );
}

function DailyCard({ streak }) {
  const problem = useDailyProblem(istDay());
  const done = Boolean(streak?.dailyHistory?.includes(istDay()));
  return (
    <section aria-label="Problem of the day" className="card relative overflow-hidden flex flex-col p-4 sm:p-6">
      <OrbitArt color={subjectStyle(problem?.subject).color} seed={1} />
      <p className="text-sm font-medium text-muted">Problem of the day</p>
      {problem === undefined ? (
        <div role="status" aria-label="Loading"><div className="skeleton mt-4 h-6 w-3/5" /><div className="skeleton mt-4 h-4 w-2/5" /></div>
      ) : (
        <>
          <h2 className="mt-1.5 sm:mt-2 pr-14 text-[20px] sm:text-[23px] leading-snug text-balance line-clamp-2">{problem?.title || "A new problem every day"}</h2>
          <p className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {problem ? (
              <>
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} /> {[problem.subject, problem.topics?.[0]].filter(Boolean).join(", ")}</span>
                <Level problem={problem} />
              </>
            ) : "The same one for every student, from midnight to midnight."}
          </p>
        </>
      )}
      <div className="mt-auto pt-4 sm:pt-6 flex flex-wrap items-center justify-between gap-x-3 sm:gap-x-6 gap-y-4">
        <Link to="/daily" className={`btn min-h-[44px] ${done ? "btn-secondary" : "btn-primary"}`}>
          {done && <Check size={16} strokeWidth={3} className="text-success" />} {done ? "Solved, open it again" : "Solve it"} {!done && <ArrowRight size={16} />}
        </Link>
        <Week solvedDays={streak?.dailyHistory} />
      </div>
    </section>
  );
}

function SmallCard({ to, Icon, label, title, text }) {
  return (
    <Link to={to} className="card card-link flex-1 min-w-0 flex items-center gap-4 p-3.5 sm:p-4 sm:px-5">
      <span className="max-sm:hidden w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-fill text-brand-text"><Icon size={19} /></span>
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] text-muted">{label}</span>
        <span className="block mt-0.5 sm:mt-0 font-semibold leading-snug line-clamp-2">{title}</span>
        <span className="block mt-0.5 text-[13px] text-muted">{text}</span>
      </span>
      <ChevronRight size={18} className="max-sm:hidden text-faint shrink-0" />
    </Link>
  );
}
const SmallSkeleton = () => <div role="status" aria-label="Loading" className="skeleton flex-1 min-h-[86px] !rounded-card" />;

function RevisionCard({ visitor }) {
  const reviews = useLoaded(!visitor && "/users/me/reviews");
  const cards = useLoaded(!visitor && "/cards")?.due || 0;
  if (visitor) return <SmallCard to="/revision" Icon={RotateCcw} label="Revision" title="Mistakes come back" text="After 1, 3, 7, 15 and 30 days." />;
  if (reviews === undefined) return <SmallSkeleton />;
  if (!reviews) return <SmallCard to="/revision" Icon={RotateCcw} label="Revision" title="Your revision list" text="Problems that you got wrong before." />;
  const { due, upcoming } = reviews;
  if (!due.length && cards) return <SmallCard to="/cards/today" Icon={WalletCards} label="Revision" title={`${plural(cards, "formula card")} for today`} text="A few minutes are enough." />;
  const first = upcoming.map((r) => istDay(r.dueAt)).sort()[0];
  const next = upcoming.filter((r) => istDay(r.dueAt) === first).length;
  const [title, text] = due.length
    ? [`${plural(due.length, "problem")} to try again`, cards ? `And ${plural(cards, "formula card")}.` : "You got them wrong before."]
    : next
      ? ["Nothing for today", `${plural(next, "problem")} ${next === 1 ? "comes" : "come"} back ${daysUntil(first).toLowerCase()}.`]
      : ["Nothing to repeat yet", "A wrong answer comes back the next day."];
  return <SmallCard to="/revision" Icon={RotateCcw} label="Revision" title={title} text={text} />;
}

function NextContestCard() {
  const now = useNow();
  const data = useLoaded("/contests");
  if (data === undefined) return <SmallSkeleton />;
  const open = (data?.current || []).map((c) => withLocalClock(c, data.serverNow)).filter((c) => contestPhase(c, now) !== "ended" && !c.me?.submittedAt);
  const contest = open.find((c) => contestPhase(c, now) === "live") || open[0];
  if (!contest) return <SmallCard to="/contests" Icon={Trophy} label="Contests" title="Sit a full JEE paper" text="JEE Main every Sunday at 9 AM." />;
  const live = contestPhase(contest, now) === "live";
  const when = live ? `Ends in ${timeLeft(contest.closesAt - now)}` : `Starts in ${timeLeft(contest.startsAt - now)}`;
  return (
    <SmallCard
      to={`/contest/${contest._id}`} Icon={Trophy} title={contest.title}
      label={live ? <span className="flex items-center gap-1.5 font-semibold text-danger"><span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" /> Live now</span> : "Next contest"}
      text={contest.me ? <>{when}, <span className="text-success font-medium">registered</span></> : when}
    />
  );
}

/** Days to the exam, how much of the syllabus is finished, and the chapter to study next. */
function ExamStrip({ syllabus, visitor }) {
  const { exam, chapters, focus } = syllabus;
  const next = chapters.find((c) => c.id === focus[0]);
  const percent = Math.round(finishedShare(chapters) * 100);
  if (!exam || !next) return null;
  return (
    <Link to="/syllabus" className="card card-link animate-fade grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-x-5 sm:gap-x-8 gap-y-3 px-3.5 sm:px-6 py-3.5 sm:py-4">
      <span className="min-w-0">
        <span className="block font-semibold leading-snug">{examCountdown(exam)}</span>
        {visitor
          ? <span className="block mt-0.5 text-[13px] text-muted">See every chapter and how often it is asked.</span>
          : <span className="mt-2 flex items-center gap-3 text-[13px] text-muted"><Bar value={percent / 100} color="var(--color-success)" label={`${percent}% of the syllabus finished`} className="flex-1 max-w-[170px]" /> {percent}% finished</span>}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] text-muted">{visitor ? "A good chapter to start with" : "Next chapter"}</span>
        <span className="block font-semibold leading-snug sm:truncate max-sm:line-clamp-2">{next.name}</span>
        <span className="max-sm:hidden block text-[13px] text-muted">{weightText(next)}</span>
      </span>
      <ChevronRight size={18} className="max-sm:hidden text-faint" />
    </Link>
  );
}

/** The same shapes while it is not clear yet who is here. */
export function TodaySkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton h-8 w-64 max-w-full" />
      <div className="skeleton mt-3 mb-6 h-4 w-80 max-w-full" />
      <div className="mb-10 grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3">
        <div className="skeleton h-[212px] !rounded-card" />
        <div className="skeleton h-[212px] !rounded-card" />
      </div>
    </div>
  );
}

/** The top of the problems page: who you are, and what is worth doing today. Without a user it greets a visitor. */
export default function TodayPanel({ user, syllabus, children }) {
  const visitor = !user;
  const streak = useLoaded(!visitor && "/users/me/streak");
  const solvedToday = Boolean(streak?.lastSolvedAt) && istDay(streak.lastSolvedAt) === istDay(); // A wrong answer alone does not count
  return (
    <>
      <header className="flex items-center justify-between gap-5 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-[26px] md:text-[32px] leading-[1.15] break-words">{visitor ? "Today on Orbit" : `${greeting(new Date().getHours())}, ${user.username}`}</h1>
          <p className="mt-1.5 min-h-[21px] text-muted text-pretty">{visitor ? "A new problem every day, and a full JEE paper every Sunday." : streak !== undefined && streakText(streak, solvedToday)}</p>
        </div>
        {children}
      </header>
      <div className="mb-3 grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3 md:min-h-[212px]">
        <DailyCard streak={streak} />
        <div className="flex sm:flex-col gap-3"><RevisionCard visitor={visitor} /><NextContestCard /></div>
      </div>
      <div className="mb-8 sm:mb-10">{syllabus && <ExamStrip syllabus={syllabus} visitor={visitor} />}</div>
    </>
  );
}

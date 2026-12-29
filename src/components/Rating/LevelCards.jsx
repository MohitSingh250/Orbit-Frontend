import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { plural, shortDate } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { LEVELS, levelRecord, points, rangeOf, wayThrough } from "../../utils/rating";
import Bar from "../ui/Bar";
import Modal from "../ui/Modal";
import LevelMedal from "./LevelMedal";

const ABOUT = {
  aspirant: "The way up has begun. Every contest shows what to practise next.",
  challenger: "You keep coming back, and your ranks are climbing.",
  achiever: "The middle of the field. Everybody starts here, with 1,500 points.",
  scholar: "Better than most students who sit the contests.",
  topper: "One of the strongest in the field. Few questions are out of reach.",
  legend: "The highest medal. It has to be defended in every contest.",
};
const RADIUS = 15;
const LENGTH = 2 * Math.PI * RADIUS;

/** The lock on a medal that is still to come. The ring around it fills up on the way there. */
function Locked({ share = 0, color }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center">
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="absolute w-[46%] -rotate-90">
        <circle cx="18" cy="18" r={RADIUS + 1.5} fill="var(--bg-secondary)" opacity="0.82" />
        <circle cx="18" cy="18" r={RADIUS} stroke="var(--border-primary)" strokeWidth="2.5" />
        {share > 0 && <circle cx="18" cy="18" r={RADIUS} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - share)} />}
      </svg>
      <Lock size={14} strokeWidth={2.4} className="relative text-muted" aria-hidden="true" />
    </span>
  );
}

/** One medal large, and what it stands for. It leans towards the mouse. */
function Detail({ record, rating, students, total, linkOf }) {
  const { level, state, contest, left } = record;
  const [open, held] = [state === "now" || state === "won", students?.[level.id] || 0];
  const lean = (e) => {
    if (e.pointerType !== "mouse" || lessMotion()) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lean-x", `${(0.5 - (e.clientY - box.top) / box.height) * 26}deg`);
    e.currentTarget.style.setProperty("--lean-y", `${((e.clientX - box.left) / box.width - 0.5) * 32}deg`);
  };
  const rest = (e) => ["--lean-x", "--lean-y"].forEach((name) => e.currentTarget.style.setProperty(name, "0deg"));
  const facts = [
    ["Rating", rangeOf(level)],
    total > 0 && ["Students now", <>{held.toLocaleString("en-IN")} <span className="font-normal text-faint">of {total.toLocaleString("en-IN")}</span></>],
    open && contest && ["Won on", shortDate(contest.date)],
    !open && Number.isFinite(rating) && ["Still missing", plural(left, "point")],
  ].filter(Boolean);
  return (
    <div className="text-center">
      <div className="medal-stage is-alive" style={{ "--level": level.color }} onPointerMove={lean} onPointerLeave={rest}>
        <span className="relative inline-flex"><LevelMedal level={level} size={190} won={open || rating === undefined} />{!open && rating !== undefined && <Locked share={state === "next" ? wayThrough(rating) : 0} color={level.color} />}</span>
      </div>
      <h3 className="mt-2 text-[26px] leading-tight">{level.name}</h3>
      <p className="mt-1.5 mx-auto max-w-[36ch] text-muted text-pretty">{ABOUT[level.id]}</p>
      <dl className="mt-6 flex justify-center divide-x divide-line-soft">
        {facts.map(([label, value]) => <div key={label} className="px-4 sm:px-7"><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>)}
      </dl>
      {state === "next" && <Bar value={wayThrough(rating)} color={level.color} label={`${plural(left, "point")} to go`} className="mt-6 mx-auto max-w-[320px]" />}
      {open && contest && linkOf && <Link to={linkOf(contest)} className="btn btn-secondary mt-6">{contest.title} <ArrowRight size={15} /></Link>}
    </div>
  );
}

const Active = () => <span className="inline-flex items-center gap-1 text-success font-semibold"><span className="inline-flex w-3.5 h-3.5 items-center justify-center rounded-full bg-success text-surface"><Check size={10} strokeWidth={4} aria-hidden="true" /></span>Active</span>;

/**
 * The medals of the six rating levels as cards. With a `history` they show which of them this student has won; without one all of them shine.
 * `students` is how many are in each level, by its id, and `mine` the level of the reader. A click shows one of them large.
 */
export default function LevelCards({ rating, history, students, mine, linkOf, className = "" }) {
  const [shown, setShown] = useState(null);
  const own = Boolean(history?.length);
  const records = levelRecord(history, rating);
  const total = Object.values(students || {}).reduce((sum, n) => sum + n, 0);
  const go = (step) => setShown((i) => (i + step + LEVELS.length) % LEVELS.length);
  useEffect(() => {
    if (shown === null) return undefined;
    const onKey = (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) setShown((i) => (i + step + LEVELS.length) % LEVELS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown]);

  return (
    <>
      <ol className={`grid grid-cols-3 md:grid-cols-6 gap-2 ${className}`}>
        {records.map(({ level, state, contest, left }, i) => {
          const won = !own || state === "now" || state === "won";
          return (
            <li key={level.id}>
              <button type="button" onClick={() => setShown(i)} aria-current={state === "now" || level.id === mine || undefined} className="medal-card" style={{ "--level": level.color }}>
                <span className="relative inline-flex">
                  <LevelMedal level={level} size={78} won={won} />
                  {!won && <Locked share={state === "next" ? wayThrough(rating) : 0} color={level.color} />}
                </span>
                <span className="mt-2.5 block text-sm font-semibold">{level.name}</span>
                <span className="mt-0.5 block text-[12.5px] leading-tight text-faint">
                  {!own ? (students ? plural(students[level.id] || 0, "student") : rangeOf(level))
                    : state === "now" ? <Active />
                      : won ? (contest ? shortDate(contest.date) : "Won")
                        : state === "next" ? `${plural(left, "point")} to go` : `from ${points(level.from)}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <Modal open={shown !== null} onClose={() => setShown(null)} title="Level medals" size="md" bodyClassName="p-5 sm:p-7">
        {shown !== null && (
          <div className="relative">
            <button type="button" onClick={() => go(-1)} aria-label="Medal before" className="icon-btn icon-btn-outline absolute left-0 top-[88px] z-10"><ChevronLeft size={18} /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next medal" className="icon-btn icon-btn-outline absolute right-0 top-[88px] z-10"><ChevronRight size={18} /></button>
            <div key={shown} className="animate-fade"><Detail record={records[shown]} rating={own ? rating : undefined} students={students} total={total} linkOf={linkOf} /></div>
          </div>
        )}
      </Modal>
    </>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, Beaker, BookOpenCheck, CalendarCheck, CalendarRange, ChartColumn, ChartNoAxesColumn, CircleX, Crown, FileText, Gift, Lightbulb, Map, Medal, Orbit, Rewind, RotateCcw, Shuffle, Timer, Trophy, Users, WalletCards } from "lucide-react";
import Hourglass from "../components/Practice/Hourglass";
import RankCurve from "../components/RankCurve";
import Page from "../components/ui/Page";
import { TIMES, questionsIn } from "../utils/practice";
import { estimate, marksFor, percentileForRank, rankText } from "../utils/rank";

const GROUPS = [
  ["Practise", [
    [Beaker, "Experiments", "34 drawings that you can move, 14 of them free. Predict a result, try it out, measure, and plot your own points.", "/lab"],
    [Shuffle, "Same question, new numbers", "Try a number question again with other values. The method stays, the answer changes. Revision uses it too.", "/problems"],
    [Orbit, "Questions with drawings that move", "Many questions show their experiment. After your answer the drawing plays what really happens.", "/problems"],
    [Timer, "Stopwatch and timer", "Both sit over every question. Choose the one you like, or hide it.", "/problems"],
    [FileText, "Six levels in every chapter", "From the first idea to JEE Advanced. Filter questions by chapter, level, kind or status.", "/problems"],
    [Lightbulb, "Student solutions", "After you solve a problem, read how others solved it and share your own method.", "/problems"],
  ]],
  ["Plan and remember", [
    [BookOpenCheck, "The syllabus as a library", "Every JEE chapter is a book, thick when it is asked often. Mark what you have finished, and a speedometer shows how many of the 300 marks are ready.", "/syllabus"],
    [CalendarRange, "Study plans at your pace", "Choose the day on which you want to finish. A calendar shows it for every pace, with the exams beside it.", "/study-plan"],
    [Map, "Quests as journeys", "One topic from the first idea to the end, stop by stop, with a chest at the end of each world.", "/quest"],
    [WalletCards, "Formula cards", "A deck for every chapter. Say the formula, turn the card, and each one comes back just before you would forget it.", "/cards"],
    [RotateCcw, "Revision list", "A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, until you know it.", "/revision"],
    [CircleX, "Mistake log", "Say why an answer went wrong, and see which kind of mistake costs you the most marks.", "/mistakes"],
  ]],
  ["Contests", [
    [Trophy, "JEE contests", "A full JEE Main paper every Sunday at 9 AM and a JEE Advanced paper every second Saturday at 8 PM, with a rank, a rating and every solution. Past contests can be taken in virtual mode.", "/contests"],
    [CalendarCheck, "Registered for every contest", "One switch registers you for each JEE Main or JEE Advanced contest from now on. A study group gets its own ranking.", "/contests"],
    [ChartColumn, "Your place among all students", "After a contest, see how the marks were spread, your percentile in each subject, and the rank that a few more marks would have brought.", "/contests"],
    [Rewind, "Exam strategy replay", "After a contest, watch your paper minute by minute, and see where time and marks went.", "/contests"],
  ]],
  ["You and your friends", [
    [Activity, "New profile", "See your rating graph, where you stand among all players, your medals and every day of a year.", "/dashboard"],
    [Medal, "Level medals", "Six medals from Aspirant to Legend. Click one to see the day you won it, or how many points are missing.", "/dashboard"],
    [Users, "Study groups", "Make a group with friends, set a weekly goal and see who solves the most until Sunday.", "/groups"],
    [ChartNoAxesColumn, "Weekly report", "Your week on one page. A link lets your parents see it without an account.", "/report"],
    [Gift, "Invite friends", "A friend joins with your link and solves 10 problems, and you both get 7 days of Premium.", "/invite"],
    [Crown, "Orbit Premium", "20 more experiments, advice after every contest, longer practice sets and a ticket every month. You can get it with OrbitCoins.", "/premium"],
  ]],
];

const GOAL = 10000;

function Demo({ title, text, to, action, className = "", children }) {
  return (
    <section className={`card p-5 sm:p-6 flex flex-col ${className}`}>
      <h2 className="text-lg">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-muted">{text}</p>
      <div className="flex-1 flex flex-col justify-center">{children}</div>
      <Link to={to} className="btn btn-secondary self-start mt-4">{action} <ArrowRight size={15} /></Link>
    </section>
  );
}

/** Two parts of the site to try on this page. What was chosen goes along to the real one. */
function Demos() {
  const [marks, setMarks] = useState(150);
  const [minutes, setMinutes] = useState(30);
  const size = questionsIn(minutes);
  const rank = rankText(estimate(marks));
  return (
    <div className="grid grid-cols-1 gap-3.5 desk:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Demo title="Rank estimator" text={<>Pull the point. With <b className="font-semibold text-ink">{marks} marks</b> you would have been ranked <b className="font-semibold text-ink">{rank}</b> in JEE Main 2026.</>} to={`/rank-estimator?marks=${marks}`} action="See the rest">
        <RankCurve marks={marks} goal={{ rank: GOAL, marks: marksFor(percentileForRank(GOAL)) }} text={`${marks} marks, rank ${rank}`} onChange={setMarks} />
      </Demo>
      <Demo title="Practice sets" text={<>Choose how much time you have. In <b className="font-semibold text-ink">{minutes} minutes</b> you can do <b className="font-semibold text-ink">{size} questions</b>.</>} to={`/practice?size=${size}`} action="Choose the chapters">
        <Hourglass size={size} color="var(--brand-orange)" className="w-full h-[250px]" />
        <div role="group" aria-label="Minutes" className="mt-3 flex flex-wrap justify-center gap-1.5">
          {TIMES.map((time) => <button key={time} type="button" aria-pressed={time === minutes} onClick={() => setMinutes(time)} className="pill tabular-nums">{time}</button>)}
        </div>
      </Demo>
    </div>
  );
}

export default function Features() {
  return (
    <Page
      title="What's new in Orbit"
      width="full" description={<>Missing something? <Link to="/contribute" className="link">Send us your idea</Link> or a question of your own.</>}
    >
      <Demos />
      {GROUPS.map(([group, features]) => (
        <section key={group} className="news-group">
          <h2 className="text-lg">{group}</h2>
          <ul>
            {features.map(([Icon, title, text, to]) => (
              <li key={title}>
                <Link to={to} className="news-item group">
                  <Icon size={20} className="mt-0.5 shrink-0 text-brand-text" aria-hidden="true" />
                  <span className="min-w-0">
                    <h3 className="text-[15.5px] leading-snug">{title} <ArrowRight size={14} aria-hidden="true" className="inline -mt-0.5 ml-0.5 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink" /></h3>
                    <span className="mt-1 block text-sm text-muted text-pretty">{text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}

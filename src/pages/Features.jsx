import { Link } from "react-router-dom";
import { Activity, ArrowRight, Beaker, BookOpenCheck, CalendarRange, CircleX, FileText, Gauge, Gift, Lightbulb, ListChecks, Rewind, RotateCcw, Search, Shuffle, Trophy, Users, WalletCards } from "lucide-react";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";

const FEATURES = [
  [Beaker, "Experiments", "Sixteen drawings that you can move, from a thrown ball to a pH curve, with the numbers, the graph and the formula beside them.", "/lab", "Try one"],
  [Shuffle, "Same question, new numbers", "Try a number question again with other values. The method stays, the answer changes. Revision uses it too.", "/problems", "Open a question"],
  [Rewind, "Exam strategy replay", "After a contest, watch your paper minute by minute, see where time and marks went, and get a better order for the next one.", "/contests", "See contests"],
  [WalletCards, "Formula cards", "A deck for every chapter. Say the formula, turn the card, and each one comes back just before you would forget it.", "/cards", "Open the cards"],
  [BookOpenCheck, "Syllabus tracker", "Every JEE chapter with how often it is asked. Mark what you have finished, see how much of the paper you are ready for, and what to study next.", "/syllabus", "Open the syllabus"],
  [ListChecks, "Practice sets", "5 to 30 questions from the chapters you choose, with the solution right after each answer. It can also pick your weak chapters for you.", "/practice", "Start a set"],
  [CircleX, "Mistake log", "Say why an answer went wrong, and see which kind of mistake costs you the most marks.", "/mistakes", "See my mistakes"],
  [Gauge, "Rank estimator", "What your JEE Main marks would have brought in 2026, and the marks you need for the rank you want.", "/rank-estimator", "Try it"],
  [Users, "Study groups", "Make a group with friends, set a weekly goal and see who solves the most until Sunday.", "/groups", "Open groups"],
  [CalendarRange, "Weekly report", "Your week on one page. A link lets your parents see it without an account.", "/report", "See my week"],
  [Gift, "Invite friends", "A friend joins with your link and solves 10 problems, and you both get 7 days of Premium.", "/invite", "Get my link"],
  [Trophy, "JEE contests", "A full JEE Main paper every Sunday at 9 AM and a JEE Advanced paper every second Saturday at 8 PM, with a rank, a rating and every solution. Past contests can be taken in virtual mode.", "/contests", "See contests"],
  [RotateCcw, "Revision list", "A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, until you know it.", "/revision", "Open revision"],
  [FileText, "Six levels in every chapter", "From the first idea to JEE Advanced. Filter questions by chapter, level, kind or status.", "/problems", "Browse problems"],
  [Lightbulb, "Student solutions", "After you solve a problem, read how others solved it and share your own method.", "/problems", "Solve a problem"],
  [Activity, "New profile", "See your rating graph, where you stand among all players, your medals and a whole year as a wheel.", "/dashboard", "See my profile"],
  [Search, "Quick search", "Press Ctrl+K (or Cmd+K) on any page to jump to a problem or a page.", null, null],
];

const CARD = "card h-full flex flex-col p-6";

export default function Features() {
  return (
    <Page
      title="What's new in Orbit"
      description={<>Missing something? <Link to="/contribute" className="link">Send us your idea</Link> or a question of your own.</>}
    >
      <ul className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([Icon, title, text, to, action], i) => {
          const inside = (
            <>
              <span className="w-11 h-11 flex items-center justify-center rounded-full bg-fill text-brand-text"><Icon size={20} aria-hidden="true" /></span>
              <h2 className="mt-5 text-lg">{title}</h2>
              <p className="mt-1.5 text-[15px] text-muted text-pretty">{text}</p>
              {to && <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:text-brand-text transition-colors">{action} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>}
            </>
          );
          return (
            <li key={title} className={to ? "" : "sm:col-span-full"}>
              {to ? <Link to={to} className={`${CARD} group card-link relative overflow-hidden`}><OrbitArt seed={i} className="opacity-70" />{inside}</Link> : <div className={CARD}>{inside}</div>}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

import { Link } from "react-router-dom";
import { Activity, ArrowRight, BookOpenCheck, CalendarRange, CircleX, FileText, Gauge, Gift, Lightbulb, ListChecks, RotateCcw, Search, Trophy, Users } from "lucide-react";
import Page from "../components/ui/Page";

const FEATURES = [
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
  [Activity, "New profile", "See your rating graph, where you stand among all players, your badges and a full year of activity.", "/dashboard", "See my profile"],
  [Search, "Quick search", "Press Ctrl+K (or Cmd+K) on any page to jump to a problem or a page.", null, null],
];

export default function Features() {
  return (
    <Page
      title="What's new in Orbit" width="narrow"
      description={<>Missing something? <Link to="/contribute" className="link">Send us your idea</Link> or a question of your own.</>}
    >
      <ul className="divide-y divide-line border-y border-line">
        {FEATURES.map(([Icon, title, text, to, action]) => (
          <li key={title} className="flex gap-5 py-7">
            <Icon size={22} className="mt-0.5 shrink-0 text-brand-text" aria-hidden="true" />
            <div>
              <h2 className="text-lg">{title}</h2>
              <p className="mt-1 text-muted max-w-[60ch]">{text}</p>
              {to && <Link to={to} className="group mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:text-brand-text">{action} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></Link>}
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}

import { Link } from "react-router-dom";
import { Activity, ArrowRight, FileText, Lightbulb, RotateCcw, Search, Timer } from "lucide-react";

const FEATURES = [
  [Timer, "Mock tests", "Take a full JEE Main paper or build your own test. You get JEE marking, a question palette and a result by subject.", "/tests", "Start a test"],
  [RotateCcw, "Revision list", "A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, until you know it.", "/revision", "Open revision"],
  [FileText, "Past-paper questions", "Filter problems by exam and year, by status, or from easiest to hardest.", "/problems", "Browse problems"],
  [Lightbulb, "Student solutions", "After you solve a problem, read how others solved it and share your own method.", "/problems", "Solve a problem"],
  [Activity, "New profile", "See your rating graph, where you stand among all players, your badges and a full year of activity.", "/dashboard", "See my profile"],
  [Search, "Quick search", "Press Ctrl+K (or Cmd+K) on any page to jump to a problem or a page.", null, null],
];

export default function Features() {
  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-semibold">What's new in Orbit</h1>
      <p className="mt-2 mb-10 text-[var(--text-secondary)]">
        Missing something? <Link to="/contribute" className="font-semibold text-[var(--brand-orange)] hover:underline">Send us your idea</Link> or a question of your own.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map(([Icon, title, text, to, action]) => (
          <section key={title} className="p-5 rounded-xl bg-[var(--bg-secondary)] flex flex-col">
            <Icon size={22} className="text-[var(--brand-orange)]" />
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-1 mb-5 flex-1 text-sm text-[var(--text-secondary)]">{text}</p>
            {to && <Link to={to} className="flex items-center gap-1.5 text-sm font-semibold hover:text-[var(--brand-orange)]">{action} <ArrowRight size={14} /></Link>}
          </section>
        ))}
      </div>
    </div>
  );
}

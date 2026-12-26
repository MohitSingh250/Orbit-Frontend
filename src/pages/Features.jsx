import { Link } from "react-router-dom";
import { Activity, ArrowRight, FileText, Lightbulb, RotateCcw, Search, Trophy } from "lucide-react";
import Page from "../components/ui/Page";

const FEATURES = [
  [Trophy, "JEE contests", "A full JEE Main paper every Sunday at 9 AM and a JEE Advanced paper every second Saturday at 8 PM, with a rank, a rating and every solution. Past contests can be taken in virtual mode.", "/contests", "See contests"],
  [RotateCcw, "Revision list", "A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, until you know it.", "/revision", "Open revision"],
  [FileText, "Past-paper questions", "Filter problems by exam and year, by status, or from easiest to hardest.", "/problems", "Browse problems"],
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

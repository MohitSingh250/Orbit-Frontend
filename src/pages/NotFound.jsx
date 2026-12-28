import { Link } from "react-router-dom";
import { BookOpenCheck, House, Library, ListChecks, Trophy } from "lucide-react";

const PLACES = [["Problems", "/problems", Library], ["Syllabus", "/syllabus", BookOpenCheck], ["Contests", "/contests", Trophy], ["Practice sets", "/practice", ListChecks], ["Home", "/", House]];

export default function NotFound() {
  return (
    <main className="animate-page flex-1 min-h-[60vh] flex flex-col items-center justify-center px-5 py-12 text-center">
      {/* The planet of the zero has left its orbit. */}
      <svg viewBox="0 0 420 170" fill="none" aria-hidden="true" className="w-[min(400px,88vw)]">
        <g stroke="var(--border-primary)" strokeWidth="1.5">
          <circle cx="210" cy="92" r="26" />
          <circle cx="210" cy="92" r="58" strokeDasharray="3 7" strokeLinecap="round" />
        </g>
        <circle cx="210" cy="92" r="6" fill="var(--text-primary)" />
        <g fill="var(--text-primary)" fontSize="128" fontWeight="700" textAnchor="middle"><text x="82" y="138">4</text><text x="338" y="138">4</text></g>
        <path d="M251 51C284 18 330 6 392 14" stroke="var(--brand-orange)" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
        <circle r="8" fill="var(--brand-orange)" className="lost-planet" />
      </svg>
      <h1 className="mt-5 text-[26px] leading-tight">Page not found</h1>
      <p className="mt-2 max-w-[42ch] text-muted">This address left its orbit. The link may be old, or the page may have moved.</p>
      <nav aria-label="Other pages" className="mt-6 flex flex-wrap justify-center gap-2">
        {PLACES.map(([name, path, Icon], i) => <Link key={path} to={path} className={`btn ${i ? "btn-secondary" : "btn-primary"}`}><Icon size={16} /> {name}</Link>)}
      </nav>
    </main>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Bar from "../ui/Bar";
import Tabs from "../ui/Tabs";

const FIRST = 8;
const TABS = [["strong", "Strongest"], ["weak", "Needs work"]];

/**
 * The topics a student has tried, split by their own usual accuracy, so both sides always say something.
 * `topics` holds [name, { attempts, correct, accuracy }]. Every row opens the problems of that topic, and `near` is the one that is pointed at on the page.
 */
export default function TopicList({ topics, usual, subject, near, onNear }) {
  const [view, setView] = useState("strong");
  const [all, setAll] = useState(false);
  const weak = view === "weak";
  // One single try says too little about a topic to call it weak.
  const rows = topics
    .filter(([, s]) => (weak ? s.attempts > 1 && s.accuracy < usual : s.correct > 0 && s.accuracy >= usual))
    .sort(([, a], [, b]) => (weak ? a.accuracy - b.accuracy || b.attempts - a.attempts : b.correct - a.correct || b.accuracy - a.accuracy));

  return (
    <section className="card min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-5 sm:px-6 pt-4 pb-1">
        <h2 className="text-lg">{subject ? `${subject} topics` : "Topics"}</h2>
        <Tabs tabs={TABS} active={view} onChange={setView} label="Topics" className="-mx-3" />
      </div>
      {rows.length === 0 ? (
        <p className="px-5 sm:px-6 pt-2 pb-6 text-sm text-muted">{weak && topics.length > 0 ? "Nothing here: no topic is below your usual accuracy." : weak ? "Topics that go wrong often show up here once you have answered a few problems." : "Solve a few problems to see your best topics here."}</p>
      ) : (
        <>
          <p className="px-5 sm:px-6 pb-3 text-[13px] text-faint">The line on each bar is your usual accuracy, {Math.round(usual)}%.</p>
          <ul key={`${view} ${subject}`} className="stagger border-t border-line-soft divide-y divide-line-soft">
            {rows.slice(0, all ? undefined : FIRST).map(([topic, stats]) => (
              <li key={topic}>
                <Link
                  to={`/problems?topic=${encodeURIComponent(topic)}`} title={`Practise ${topic}`} data-near={near === topic || undefined}
                  onPointerEnter={() => onNear(topic)} onPointerLeave={() => onNear(null)} onFocus={() => onNear(topic)} onBlur={() => onNear(null)}
                  className="group flex items-center gap-4 px-5 sm:px-6 py-3 hover:bg-fill/60 data-near:bg-fill/60 transition-colors"
                >
                  <span className="flex-1 min-w-0">
                    <span className="flex items-baseline justify-between gap-3 mb-2">
                      <span className="font-medium truncate">{topic}</span>
                      <span className="text-[13px] text-muted whitespace-nowrap">{stats.correct} right of {stats.attempts}</span>
                    </span>
                    <Bar value={stats.accuracy / 100} mark={usual / 100} color={weak ? "var(--color-error)" : "var(--color-success)"} label={`Accuracy ${Math.round(stats.accuracy)}%`} />
                  </span>
                  <span className="w-10 text-right font-semibold tabular-nums">{Math.round(stats.accuracy)}%</span>
                  <ArrowRight size={16} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
          {rows.length > FIRST && (
            <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="w-full py-3 border-t border-line-soft text-sm font-semibold text-muted hover:text-ink hover:bg-fill/60 transition-colors">
              {all ? "Show fewer" : `Show all ${rows.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}

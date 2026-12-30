import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useLoaded from "../../hooks/useLoaded";
import { plural } from "../../utils/format";
import { subjectName, subjectStyle } from "../../utils/subjects";

const [SHOWN, OTHERS] = [7, 2]; // how many topics a subject shows at first, and how many those without a subject; then the others show one less
const ORDER = ["Physics", "Chemistry", "Maths", "Mathematics"];
const isOther = (subject) => !ORDER.includes(subject);
const place = (subject) => (isOther(subject) ? ORDER.length : ORDER.indexOf(subject));
const ROUND = 2 * Math.PI * 6;

/** How much of a topic was right, as a small ring. */
const Ring = ({ share, color }) => (
  <svg width="15" height="15" viewBox="-8 -8 16 16" fill="none" stroke={color} strokeWidth="2.4" aria-hidden="true" className="shrink-0">
    <circle r="6" opacity="0.2" />
    <circle r="6" strokeDasharray={`${ROUND * share} ${ROUND}`} transform="rotate(-90)" />
  </svg>
);

function Subject({ name, topics, few }) {
  const [all, setAll] = useState(false);
  const { color, Icon } = subjectStyle(name);
  const more = topics.length - few;
  const only = name === "Unknown" ? "" : `subject=${encodeURIComponent(name)}&`; // Some topics have the same words in two subjects
  return (
    <section className="min-w-0">
      <div className="mb-1.5 flex items-center gap-2.5">
        <Icon size={16} style={{ color }} aria-hidden="true" />
        <h3 className="flex-1 text-[14px]">{subjectName(name)}</h3>
        {more > 0 && <button type="button" onClick={() => setAll(!all)} aria-expanded={all} aria-label={`${all ? "Show fewer" : `${more} more`} in ${subjectName(name)}`} className="py-1 text-[13px] text-faint hover:text-ink transition-colors">{all ? "Show fewer" : `${more} more`}</button>}
      </div>
      <ul>
        {topics.slice(0, all ? undefined : few).map(([topic, { correct, attempts }]) => (
          <li key={topic}>
            <Link to={`/problems?${only}topic=${encodeURIComponent(topic)}`} title={`${correct} of ${plural(attempts, "answer")} right`} className="group flex items-center gap-2 h-[30px] text-[14px]">
              <span className="truncate text-muted transition-colors group-hover:text-ink">{topic}</span>
              <i aria-hidden="true" className="flex-1 min-w-3 translate-y-1 border-b border-dotted border-line" />
              <Ring share={correct / (attempts || 1)} color={color} />
              <b className="min-w-5 text-right font-semibold">{correct}</b>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Topics like the contents of a book: by subject, with a dotted line to the number of right answers. They stand on the page without a card. `topics` holds [name, { attempts, correct }]. */
export default function TopicContents({ topics }) {
  const { data: list, error } = useLoaded("/problems/topics");
  const groups = useMemo(() => {
    const subjectOf = new Map((list || []).map((t) => [t.id, t.subject || "Unknown"]));
    const found = new Map();
    for (const row of topics) {
      const subject = subjectOf.get(row[0]) || "Unknown";
      found.set(subject, [...(found.get(subject) || []), row]);
    }
    return [...found].sort(([a], [b]) => place(a) - place(b));
  }, [topics, list]);

  return (
    <section aria-label="Topics" className="profile-wide order-6 pt-5 border-t border-line">
      <h2 className="text-[16px]">Topics<span className="ml-1.5 font-medium text-faint">{topics.length}</span></h2>
      {(list || error) && (
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-6 gap-y-6 animate-fade">
          {groups.map(([name, own]) => <Subject key={name} name={name} topics={own} few={isOther(name) ? OTHERS : SHOWN - groups.some(([n]) => isOther(n))} />)}
        </div>
      )}
    </section>
  );
}

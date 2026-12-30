import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import Level from "../ui/Level";
import { RowsSkeleton } from "../ui/Skeleton";
import { LEVELS } from "../../utils/levels";
import { CHAPTERS, SUBJECTS } from "./chapters";
import { WIDE } from "./look";
import usePublic from "./usePublic";

const ROWS = 4;
const PATIENCE = 2500; // How long grey rows may stand before something useful takes their place

/** A word of the sentence that can be changed. The real select lies over it, because its own width cannot follow its text in every browser. */
const Word = ({ label, text, value, onChange, children }) => (
  <span className="fp-word">
    {text} <ChevronDown size={20} aria-hidden="true" />
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
  </span>
);

/** The six levels of the choice, while the server is not awake or does not answer. */
const Ladder = ({ from }) => (
  <ul className="fp-ladder animate-fade py-1">
    {LEVELS.map(({ id, about }) => (
      <li key={id}>
        <Link to={`/problems?${[from, `level=${id}`].filter(Boolean).join("&")}`} className="fp-entry" style={{ height: 36 }}>
          <Level problem={{ level: id }} full className="w-[92px]" /><i aria-hidden="true" /><small className="max-sm:hidden text-[14px]">{about}</small><ArrowRight size={15} aria-hidden="true" />
        </Link>
      </li>
    ))}
  </ul>
);

/** One sentence that finds a problem. The first four are listed, and they are real, so a visitor can open them right away. */
export default function Finder() {
  const [kind, setKind] = useState("level=4");
  const [from, setFrom] = useState("chapter=rotational-motion");
  const [waited, setWaited] = useState(false);
  const { data: exams } = usePublic("/problems/exams"); // [{ exam, years: [{ year, count }] }]
  const query = [kind, from].filter(Boolean).join("&");
  const { data, failed, old } = usePublic(`/problems?${[query, `limit=${ROWS}`].filter(Boolean).join("&")}`);

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), PATIENCE);
    return () => clearTimeout(timer);
  }, []);

  const kinds = [["", "all"], ...LEVELS.map(({ id, name }) => [`level=${id}`, name])];
  const papers = (exams || []).flatMap(({ exam, years }) => years.map(({ year }) => [`exam=${encodeURIComponent(exam)}&year=${year}`, `${exam} ${year}`]));
  const places = SUBJECTS.map((name) => [name, [[`subject=${name}`, `all of ${name}`], ...CHAPTERS[name].map((c) => [`chapter=${c.id}`, c.name])]]);
  const textOf = (pairs, value) => pairs.find(([key]) => key === value)[1];
  const options = (pairs) => pairs.map(([value, text]) => <option key={value} value={value}>{text}</option>);

  const list = () => {
    if (failed) return <Ladder from={from} />;
    if (!data) return waited ? <Ladder from={from} /> : <RowsSkeleton rows={ROWS} />;
    if (!data.problems.length) return <p className="py-6 text-[15px] text-muted">No problem like this yet. Choose another chapter or another level.</p>;
    return (
      <ul className={`transition-opacity ${old ? "opacity-50" : ""}`}>
        {data.problems.map((p) => (
          <li key={p._id} className="border-b border-line">
            <Link to={`/problems/${p._id}`} className="group flex items-center gap-4 h-[56px]">
              <span className="mr-auto min-w-0 truncate text-[15px] font-medium group-hover:text-brand-text transition-colors">{p.title}</span>
              <span className="max-sm:hidden lg:max-xl:hidden min-w-0 shrink-[4] truncate text-[14px] text-muted">{p.concept || (p.exam && `${p.exam} ${p.examYear || ""}`) || p.topics?.[0]}</span>
              <Level problem={p} className="w-11 text-right" />
            </Link>
          </li>
        ))}
      </ul>
    );
  };
  const many = !old && data?.total > 1;

  return (
    <section aria-labelledby="find" className={`${WIDE} pt-10 lg:pt-6 pb-10 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-x-16 gap-y-8 items-start`}>
      <div>
        <h2 id="find" className="text-[15px] font-normal text-muted">Find the right problem</h2>
        <p className="fp-sentence mt-3">
          Show me <Word label="Level or past paper" text={textOf([...kinds, ...papers], kind)} value={kind} onChange={setKind}>
            {options(kinds)}
            {papers.length > 0 && <optgroup label="Past papers">{options(papers)}</optgroup>}
          </Word> problems from <Word label="Subject or chapter" text={from ? textOf(places.flatMap(([, pairs]) => pairs), from) : "all subjects"} value={from} onChange={setFrom}>
            <option value="">all subjects</option>
            {places.map(([name, pairs]) => <optgroup key={name} label={name}>{options(pairs)}</optgroup>)}
          </Word>
        </p>
        <Link to={`/problems${query && `?${query}`}`} className="btn btn-secondary mt-7">{many ? `Open all ${data.total.toLocaleString("en-IN")}` : "Open the list"} <ArrowRight size={16} /></Link>
      </div>
      <div aria-busy={!data || old} className="border-t border-line min-h-[225px]">{list()}</div>
    </section>
  );
}

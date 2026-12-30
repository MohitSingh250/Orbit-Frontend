import { useContext, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import ChapterPicker from "../components/Practice/ChapterPicker";
import Hourglass from "../components/Practice/Hourglass";
import SetShelf from "../components/Practice/SetShelf";
import TimeChoice from "../components/Practice/TimeChoice";
import PremiumTag from "../components/Premium/PremiumTag";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import usePlans from "../hooks/usePlans";
import useStartPractice from "../hooks/useStartPractice";
import { plural } from "../utils/format";
import { LEVELS } from "../utils/levels";
import { MOST, questionsIn, withinSet } from "../utils/practice";
import { askPremium, hasPremium } from "../utils/premium";
import { scatter } from "../utils/stars";
import { subjectStyle } from "../utils/subjects";
import { shortName } from "../utils/syllabus";
import "../components/Practice/practice.css";

const STARS = scatter(120);
const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const SOURCES = [["new", "New questions"], ["mistakes", "My unsolved mistakes"], ["favorites", "My favorites"], ["all", "Everything"]];
const NOTHING = {
  mistakes: "No unsolved mistakes here. Choose other chapters or new questions.",
  favorites: "No favorites here yet. The star on a question adds one.",
};

function Choice({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] text-faint">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="pill !px-3.5 !text-[13.5px]">{text}</button>)}
      </div>
    </fieldset>
  );
}

/** How many sets are left today without Premium. */
function SetsLeft() {
  const { data } = useLoaded("/premium/me");
  if (!data) return null;
  const { today, limit } = data.sets;
  return <span className="text-faint">{today >= limit ? "No free sets left today" : `${limit - today} of ${limit} free sets left today`}</span>;
}

export default function Practice() {
  const { user } = useContext(AuthContext);
  const { data: syllabus } = useLoaded("/syllabus");
  const { data: plans } = usePlans();
  const { start, starting } = useStartPractice();
  const [subject, setSubject] = useState("");
  const [chapters, setChapters] = useState([]);
  const [picking, setPicking] = useState(false);
  const [source, setSource] = useState("new");
  const [level, setLevel] = useState(0);
  const [params] = useSearchParams();
  const [size, setSize] = useState(() => (Number(params.get("size")) ? withinSet(Number(params.get("size"))) : questionsIn(30)));

  const most = hasPremium(user) || !plans ? MOST : plans.free.setSize; // The server has the same limit
  const tooMany = size > most;
  const all = syllabus?.chapters.filter((c) => c.questions > 0) || [];
  const groups = (subject ? [subject] : SUBJECTS).map((name) => [name, all.filter((c) => c.subject === name)]);
  const drawn = all.filter((c) => (chapters.length ? chapters.includes(c.id) : !subject || c.subject === subject));
  const own = source === "mistakes" || source === "favorites";
  // How many questions of a chapter fit the choice. An older server only knows how many there are.
  const matching = (c) => {
    const part = level ? c.levels.find((l) => l.level === level) : c;
    return own ? part?.[source] : part?.open ?? (level ? part?.total : c.questions) ?? 0;
  };
  const pool = drawn.reduce((sum, c) => sum + matching(c), 0);
  const counted = syllabus && Number.isFinite(pool) && (user || !own); // The mistakes of a visitor are not known yet
  const mistakes = user && syllabus ? all.reduce((sum, c) => sum + c.mistakes, 0) : undefined;
  const submit = (e) => {
    e.preventDefault();
    if (tooMany) return askPremium({ title: "Sets of up to 30 questions", text: `Without Premium a set has up to ${most} questions, and you can make ${plans.free.setsPerDay} a day.` });
    return start({ subject, chapters, source, levels: level ? [level] : [], size });
  };

  return (
    <main className="practice">
      <div className="practice-page" style={{ "--subject": subject ? subjectStyle(subject).color : "var(--brand-orange)" }}>
        <svg aria-hidden="true" className="practice-sky">{STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} />)}</svg>
        <form onSubmit={submit} className="practice-form">
          <header className="practice-head">
            <h1><span className="sr-only">Practice sets. </span>How much time do you have?</h1>
          </header>
          <Hourglass size={size} free={most} color={subject ? subjectStyle(subject).color : "var(--brand-orange)"} running={starting} className="practice-glass" />
          <TimeChoice size={size} free={most} onChange={setSize} />
          <div className="practice-choices space-y-5">
            <Choice
              label="Subject" value={subject} options={[["", "All subjects"], ...SUBJECTS.map((name) => [name, name])]}
              onChange={(name) => {
                setSubject(name);
                setChapters([]);
              }}
            />
            <div>
              <span className="block mb-2 text-[13px] text-faint">Chapters</span>
              <button type="button" onClick={() => setPicking(true)} disabled={!syllabus} aria-haspopup="dialog" className="practice-chapters">
                <BookOpen size={16} aria-hidden="true" className="shrink-0" />
                <span className="flex-1 min-w-0 truncate">{chapters.length ? drawn.map(shortName).join(", ") : "All chapters"}</span>
                <span className="shrink-0 text-[13px] font-semibold text-brand-text">{chapters.length ? "Change" : "Choose"}</span>
              </button>
            </div>
            <Choice label="Which questions" value={source} options={SOURCES} onChange={setSource} />
            <Choice label="Level" value={level} options={[[0, "Any"], ...LEVELS.map(({ id, name }) => [id, name])]} onChange={setLevel} />
            <div className="pt-1">
              <button disabled={starting || (counted && pool === 0)} className="btn btn-primary btn-lg w-full">{tooMany ? "Get Premium" : starting ? "Choosing questions…" : counted && !pool ? "Nothing to start with" : <>Start {plural(counted ? Math.min(size, pool) : size, "question")} <ArrowRight size={18} /></>}</button>
              <p className="mt-3 min-h-[44px] flex flex-wrap content-start justify-center gap-x-4 text-center text-[13px] text-muted">
                <span aria-live="polite">{tooMany ? <PremiumTag>More than {most} questions with Premium</PremiumTag> : counted && (!pool ? NOTHING[source] || "No questions match. Choose other chapters or another level." : pool < size ? `Only ${plural(pool, "question")} ${pool === 1 ? "matches" : "match"}, so the set is shorter.` : `Drawn from ${plural(pool, "question")}`)}</span>
                {user && !hasPremium(user) && <SetsLeft />}
              </p>
            </div>
          </div>
        </form>
        <SetShelf signedIn={Boolean(user)} mistakes={mistakes} fresh={Boolean(user && syllabus) && !all.some((c) => c.tries)} disabled={starting} onStart={start} />
      </div>
      <ChapterPicker open={picking} onClose={() => setPicking(false)} groups={groups} countOf={counted ? matching : undefined} chosen={chapters} onChange={setChapters} />
    </main>
  );
}

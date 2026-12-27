import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Target, Trash2, XCircle } from "lucide-react";
import api from "../api";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import Skeleton, { RowsSkeleton } from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useStartPractice from "../hooks/useStartPractice";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import { plural, timeAgo } from "../utils/format";
import { subjectStyle } from "../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const SOURCES = [["new", "New questions"], ["mistakes", "My unsolved mistakes"], ["favorites", "My favorites"], ["all", "Everything"]];
const LEVELS = [["", "Any"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
const SIZES = [5, 10, 15, 20, 30];

function Choice({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="chip">{text}</button>)}
      </div>
    </fieldset>
  );
}

/** Two sets that need no choices. */
function QuickCard({ Icon, title, text, onClick, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="card card-link group flex items-center gap-4 p-5 text-left">
      <span className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-fill text-brand-text"><Icon size={19} /></span>
      <span className="flex-1 min-w-0"><span className="block font-semibold">{title}</span><span className="block text-sm text-muted">{text}</span></span>
      <ArrowRight size={18} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function RecentSets() {
  const { data: sets, error, setData } = useLoaded("/practice-sets");
  const remove = async (set) => {
    if (!(await confirmAction({ title: `Delete "${set.title}"?`, text: "Your answers stay in your progress. Only this set goes away.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/practice-sets/${set._id}`);
      setData((list) => list.filter((s) => s._id !== set._id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this set"));
    }
  };
  if (error) return <p role="alert" className="notice notice-error">{error}</p>;
  if (!sets) return <div className="card"><RowsSkeleton rows={3} /></div>;
  if (!sets.length) return <p className="text-sm text-muted">Your sets show up here, so you can stop in the middle and go on later.</p>;
  return (
    <ul className="card stagger divide-y divide-line-soft overflow-hidden">
      {sets.map((set) => (
        <li key={set._id} className="flex items-center gap-2 pr-3 hover:bg-fill/60 transition-colors">
          <Link to={`/practice/${set._id}`} className="flex-1 min-w-0 flex flex-wrap items-center gap-x-6 gap-y-2 pl-4 sm:pl-5 py-3.5">
            <span className="flex-1 min-w-[180px]">
              <span className="block font-medium">{set.title}</span>
              <span className="block text-[13px] text-faint">{timeAgo(set.createdAt)}</span>
            </span>
            {set.finishedAt ? (
              <span className="text-sm text-muted"><b className="font-semibold text-ink tabular-nums">{set.correct}</b> of {set.total} right</span>
            ) : (
              <span className="w-32 text-[13px] text-muted">{set.answered + set.skipped} of {set.total} done<Bar value={(set.answered + set.skipped) / set.total} className="mt-1" /></span>
            )}
          </Link>
          <button type="button" onClick={() => remove(set)} title="Delete set" aria-label={`Delete ${set.title}`} className="icon-btn hover:!text-danger"><Trash2 size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

export default function Practice() {
  const { user } = useContext(AuthContext);
  const { data: syllabus } = useLoaded("/syllabus");
  const { start, starting } = useStartPractice();
  const [subject, setSubject] = useState("");
  const [chapters, setChapters] = useState([]);
  const [source, setSource] = useState("new");
  const [difficulty, setDifficulty] = useState("");
  const [size, setSize] = useState(10);

  const available = (syllabus?.chapters || []).filter((c) => c.subject === subject && c.questions > 0);
  const toggle = (id) => setChapters(chapters.includes(id) ? chapters.filter((c) => c !== id) : [...chapters, id]);
  const submit = (e) => {
    e.preventDefault();
    start({ subject, chapters, source, difficulty, size });
  };

  return (
    <Page title="Practice sets" description="A few questions at a time from the chapters you choose. You see the solution right after each answer.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <QuickCard Icon={Target} title="My weak chapters" text="10 questions where you can gain the most marks" disabled={starting} onClick={() => start({ weak: true })} />
        <QuickCard Icon={XCircle} title="My mistakes" text="10 questions you got wrong and have not solved since" disabled={starting} onClick={() => start({ source: "mistakes" })} />
      </div>

      <form onSubmit={submit} className="card mt-4 p-5 sm:p-7 space-y-6">
        <h2 className="text-lg">Build your own</h2>
        <Choice
          label="Subject" value={subject} options={[["", "All subjects"], ...SUBJECTS.map((s) => [s, s])]}
          onChange={(name) => {
            setSubject(name);
            setChapters([]);
          }}
        />
        {subject && (
          <fieldset className="animate-fade">
            <legend className="label">Chapters {chapters.length === 0 && <span className="font-normal text-faint">(all, unless you choose some)</span>}</legend>
            <div className="flex flex-wrap gap-2">
              {!syllabus && [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-8 w-32 !rounded-full" />)}
              {syllabus && available.length === 0 && <span className="text-sm text-muted">There are no {subject} questions yet.</span>}
              {available.map((c) => (
                <button key={c.id} type="button" aria-pressed={chapters.includes(c.id)} onClick={() => toggle(c.id)} className="chip">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subjectStyle(subject).color }} />
                  {c.name} <span className="opacity-60 tabular-nums">{c.questions}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <Choice label="Questions" value={source} options={SOURCES} onChange={setSource} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Choice label="Difficulty" value={difficulty} options={LEVELS} onChange={setDifficulty} />
          <Choice label="How many" value={size} options={SIZES.map((n) => [n, n])} onChange={setSize} />
        </div>
        <button disabled={starting} className="btn btn-primary btn-lg max-sm:w-full">{starting ? "Choosing questions…" : <>Start {plural(size, "question")} <ArrowRight size={18} /></>}</button>
      </form>

      {user && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg">Your sets</h2>
          <RecentSets />
        </section>
      )}
    </Page>
  );
}

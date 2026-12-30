import { useContext, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Target, Trash2, XCircle } from "lucide-react";
import api from "../api";
import SetDial from "../components/Practice/SetDial";
import PremiumTag from "../components/Premium/PremiumTag";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import Skeleton, { RowsSkeleton } from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import usePlans from "../hooks/usePlans";
import useStartPractice from "../hooks/useStartPractice";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import { askPremium, hasPremium } from "../utils/premium";
import { plural, timeAgo } from "../utils/format";
import { LEVELS } from "../utils/levels";
import { subjectStyle } from "../utils/subjects";
import { shortName } from "../utils/syllabus";

const MOST = 30;
const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const SOURCES = [["new", "New questions"], ["mistakes", "My unsolved mistakes"], ["favorites", "My favorites"], ["all", "Everything"]];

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
    <button type="button" onClick={onClick} disabled={disabled} className="card card-link group flex items-center gap-4 p-4 text-left">
      <span className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-fill text-brand-text"><Icon size={19} /></span>
      <span className="flex-1 min-w-0"><span className="block font-semibold">{title}</span><span className="block text-sm text-muted">{text}</span></span>
      <ArrowRight size={18} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

/** A finished set shows what was right, one that is still open how far it is. */
function SetRing({ set: { finishedAt, correct, answered, skipped, total } }) {
  const share = (finishedAt ? correct : answered + skipped) / total;
  return (
    <OrbitRing value={share} size={44} stroke={3} color={finishedAt ? "var(--color-success)" : undefined} label={`${Math.round(share * 100)}% ${finishedAt ? "right" : "done"}`}>
      <span className="text-[13px] font-semibold tabular-nums">{finishedAt ? correct : answered + skipped}</span>
    </OrbitRing>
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
          <Link to={`/practice/${set._id}`} className="group flex-1 min-w-0 flex items-center gap-4 pl-4 sm:pl-5 py-3">
            <SetRing set={set} />
            <span className="flex-1 min-w-0">
              <span className="block font-medium truncate">{set.title}</span>
              <span className="block text-[13px] text-faint">{set.finishedAt ? `${set.correct} of ${set.total} right` : `${set.answered + set.skipped} of ${set.total} done`}, {timeAgo(set.createdAt)}</span>
            </span>
            {!set.finishedAt && <span className="flex items-center gap-1.5 text-sm font-semibold text-brand-text">Go on <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>}
          </Link>
          <button type="button" onClick={() => remove(set)} title="Delete set" aria-label={`Delete ${set.title}`} className="icon-btn hover:!text-danger"><Trash2 size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

/** How many sets are left today without Premium. */
function SetsLeft() {
  const { data } = useLoaded("/premium/me");
  if (!data) return null;
  const { today, limit } = data.sets;
  return <p className="-mt-1 text-center text-[13px] text-faint">{today >= limit ? "No free sets left today" : `${limit - today} of ${limit} free sets left today`}</p>;
}

export default function Practice() {
  const { user } = useContext(AuthContext);
  const { data: syllabus } = useLoaded("/syllabus");
  const { data: plans } = usePlans();
  const { start, starting } = useStartPractice();
  const [subject, setSubject] = useState("");
  const [chapters, setChapters] = useState([]);
  const [source, setSource] = useState("new");
  const [level, setLevel] = useState(0);
  const [params] = useSearchParams();
  const [size, setSize] = useState(() => Math.min(MOST, Math.max(5, Math.round(Number(params.get("size"))) || 10)));

  const most = hasPremium(user) || !plans ? MOST : plans.free.setSize; // The server has the same limit
  const tooMany = size > most;
  const all = syllabus?.chapters || [];
  const available = all.filter((c) => c.subject === subject && c.questions > 0);
  const drawn = all.filter((c) => (chapters.length ? chapters.includes(c.id) : !subject || c.subject === subject));
  const countOf = (c) => (level ? c.levels.find((l) => l.level === level)?.total || 0 : c.questions);
  const pool = drawn.reduce((sum, c) => sum + countOf(c), 0);
  const mix = SUBJECTS.map((name) => [subjectStyle(name).color, drawn.filter((c) => c.subject === name).reduce((sum, c) => sum + countOf(c), 0)]).filter(([, share]) => share);
  const counted = syllabus && (source === "new" || source === "all"); // How many mistakes or favorites match is only known by the server
  const toggle = (id) => setChapters(chapters.includes(id) ? chapters.filter((c) => c !== id) : [...chapters, id]);
  const submit = (e) => {
    e.preventDefault();
    if (tooMany) return askPremium({ title: "Sets of up to 30 questions", text: `Without Premium a set has up to ${most} questions, and you can make ${plans.free.setsPerDay} a day.` });
    return start({ subject, chapters, source, levels: level ? [level] : [], size });
  };

  return (
    <Page title="Practice sets" description="A few questions at a time from the chapters you choose. You see the solution right after each answer.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <QuickCard Icon={Target} title="My weak chapters" text="10 questions where you can gain the most marks" disabled={starting} onClick={() => start({ weak: true })} />
        <QuickCard Icon={XCircle} title="My mistakes" text="10 questions you got wrong and have not solved since" disabled={starting} onClick={() => start({ source: "mistakes" })} />
      </div>

      <form onSubmit={submit} className="card mt-4 grid grid-cols-1 desk:grid-cols-[minmax(0,1fr)_336px]">
        <div className="p-5 sm:p-6 space-y-5">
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
                  <button key={c.id} type="button" aria-pressed={chapters.includes(c.id)} onClick={() => toggle(c.id)} title={c.name} className="chip">
                    {shortName(c)} <span className="opacity-80 tabular-nums">{c.questions}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <Choice label="Questions" value={source} options={SOURCES} onChange={setSource} />
          <Choice label="Level" value={level} options={[[0, "Any"], ...LEVELS.map(({ id, name }) => [id, name])]} onChange={setLevel} />
        </div>
        <div className="flex flex-col justify-center gap-4 p-5 sm:p-6 max-desk:border-t desk:border-l border-line-soft">
          <SetDial size={size} mix={mix.length ? mix : [["var(--brand-orange)", 1]]} free={most} onChange={setSize} />
          <p aria-live="polite" className="min-h-[21px] text-center text-sm text-muted">
            {tooMany ? <PremiumTag>More than {most} questions with Premium</PremiumTag> : counted && (pool < size ? `Only ${plural(pool, "question")} ${pool === 1 ? "matches" : "match"}, so the set is shorter.` : `Drawn from ${plural(pool, "question")}`)}
          </p>
          <button disabled={starting || (counted && pool === 0)} className="btn btn-primary btn-lg w-full">{tooMany ? "Get Premium" : starting ? "Choosing questions…" : <>Start {plural(counted ? Math.min(size, pool) : size, "question")} <ArrowRight size={18} /></>}</button>
          {user && !hasPremium(user) && <SetsLeft />}
        </div>
      </form>

      {user && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg">Your sets</h2>
          <RecentSets />
        </section>
      )}
    </Page>
  );
}

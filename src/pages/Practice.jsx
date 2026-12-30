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

const PLANETS = { "": "other", Physics: "physics", Chemistry: "chemistry", Maths: "maths" };
const SHOWN = 8; // Sets that are listed at first

function Choice({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="pill">{text}</button>)}
      </div>
    </fieldset>
  );
}

/** The subject as four planets, each with how many questions and chapters it has. */
function Subjects({ chapters, value, onChange }) {
  return (
    <fieldset>
      <legend className="label">Subject</legend>
      <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
        {["", ...SUBJECTS].map((name) => {
          const own = chapters?.filter((c) => c.questions > 0 && (!name || c.subject === name));
          return (
            <button key={name} type="button" aria-pressed={value === name} onClick={() => onChange(name)} className="planet-pick">
              <img src={`/planets/${PLANETS[name]}.webp`} alt="" width="44" height="44" />
              <span className="min-w-0"><span className="block font-semibold leading-snug">{name || "All subjects"}</span><span className="block text-[13px] text-faint whitespace-nowrap">{own ? plural(own.reduce((sum, c) => sum + c.questions, 0), "question") : "…"}</span></span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** A set that needs no choices. */
function QuickSet({ Icon, title, text, onClick, disabled }) {
  return (
    <li>
      <button type="button" onClick={onClick} disabled={disabled} className="card card-link group w-full flex items-center gap-3.5 px-3.5 py-3 text-left">
        <Icon size={19} aria-hidden="true" className="shrink-0 text-brand-text" />
        <span className="flex-1 min-w-0"><span className="block text-[15px] font-semibold leading-snug">{title}</span><span className="block text-[13px] text-muted text-pretty">{text}</span></span>
        <ArrowRight size={17} aria-hidden="true" className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
      </button>
    </li>
  );
}

/** A finished set shows what was right, one that is still open how far it is. */
function SetRing({ set: { finishedAt, correct, answered, skipped, total } }) {
  const share = (finishedAt ? correct : answered + skipped) / total;
  return (
    <OrbitRing value={share} size={38} stroke={3} color={finishedAt ? "var(--color-success)" : undefined} label={`${Math.round(share * 100)}% ${finishedAt ? "right" : "done"}`}>
      <span className="text-[13px] font-semibold tabular-nums">{finishedAt ? correct : answered + skipped}</span>
    </OrbitRing>
  );
}

function RecentSets() {
  const { data: sets, error, setData } = useLoaded("/practice-sets");
  const [all, setAll] = useState(false);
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
  if (!sets) return <RowsSkeleton rows={4} />;
  if (!sets.length) return <p className="text-sm text-muted text-pretty">Your sets show up here, so you can stop in the middle and go on later.</p>;
  return (
    <>
      <ul className="rows stagger">
        {(all ? sets : sets.slice(0, SHOWN)).map((set) => (
          <li key={set._id} className="group flex items-center pr-1.5">
            <Link to={`/practice/${set._id}`} className="flex-1 min-w-0 flex items-center gap-3 pl-2.5 py-2">
              <SetRing set={set} />
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-medium truncate">{set.title}</span>
                <span className="block text-[13px] text-faint truncate">{set.finishedAt ? `${set.correct} of ${set.total} right` : <b className="font-semibold text-brand-text">Go on, {set.answered + set.skipped} of {set.total} done</b>}, {timeAgo(set.createdAt)}</span>
              </span>
            </Link>
            <button type="button" onClick={() => remove(set)} title="Delete set" aria-label={`Delete ${set.title}`} className="icon-btn !w-8 !h-8 hover:!text-danger desk:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 size={15} /></button>
          </li>
        ))}
      </ul>
      {sets.length > SHOWN && <button type="button" onClick={() => setAll(!all)} className="btn btn-ghost btn-sm mt-2">{all ? "Show fewer" : `Show all ${sets.length}`}</button>}
    </>
  );
}

/** How many sets are left today without Premium. */
function SetsLeft() {
  const { data } = useLoaded("/premium/me");
  if (!data) return null;
  const { today, limit } = data.sets;
  return <p className="mt-3 text-center text-[13px] text-faint">{today >= limit ? "No free sets left today" : `${limit - today} of ${limit} free sets left today`}</p>;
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
  const summary = [
    ["Subject", subject || "All three"],
    ["Chapters", chapters.length ? drawn.map(shortName).join(", ") : "All"],
    ["Questions", SOURCES.find(([id]) => id === source)[1]],
    ["Level", LEVELS.find(({ id }) => id === level)?.name || "Any"],
  ];
  const toggle = (id) => setChapters(chapters.includes(id) ? chapters.filter((c) => c !== id) : [...chapters, id]);
  const submit = (e) => {
    e.preventDefault();
    if (tooMany) return askPremium({ title: "Sets of up to 30 questions", text: `Without Premium a set has up to ${most} questions, and you can make ${plans.free.setsPerDay} a day.` });
    return start({ subject, chapters, source, levels: level ? [level] : [], size });
  };

  return (
    <Page title="Practice sets" description="A few questions at a time from the chapters you choose. You see the solution right after each answer." width="full">
      <div className="split">
        <form onSubmit={submit} className="card @container">
          <div className="p-5 sm:p-7 space-y-6">
            <Subjects
              chapters={syllabus && all} value={subject}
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
            <Choice label="Which questions" value={source} options={SOURCES} onChange={setSource} />
            <Choice label="Level" value={level} options={[[0, "Any"], ...LEVELS.map(({ id, name }) => [id, name])]} onChange={setLevel} />
          </div>
          <div className="grid items-center gap-x-10 gap-y-6 p-5 sm:p-7 border-t border-line-soft @2xl:grid-cols-[auto_minmax(0,1fr)] @4xl:gap-x-16 @4xl:px-12">
            <SetDial size={size} mix={mix.length ? mix : [["var(--brand-orange)", 1]]} free={most} onChange={setSize} />
            <div>
              <dl className="divide-y divide-line-soft text-[14.5px] @max-2xl:hidden">
                {summary.map(([label, value]) => <div key={label} className="flex items-baseline justify-between gap-6 py-2.5 first:pt-0"><dt className="shrink-0 text-muted">{label}</dt><dd className="min-w-0 truncate font-medium">{value}</dd></div>)}
              </dl>
              <p aria-live="polite" className="@2xl:mt-3 min-h-[21px] text-sm text-muted @max-2xl:text-center">
                {tooMany ? <PremiumTag>More than {most} questions with Premium</PremiumTag> : counted && (pool < size ? `Only ${plural(pool, "question")} ${pool === 1 ? "matches" : "match"}, so the set is shorter.` : `Drawn from ${plural(pool, "question")}`)}
              </p>
              <button disabled={starting || (counted && pool === 0)} className="btn btn-primary btn-lg w-full mt-4">{tooMany ? "Get Premium" : starting ? "Choosing questions…" : <>Start {plural(counted ? Math.min(size, pool) : size, "question")} <ArrowRight size={18} /></>}</button>
              {user && !hasPremium(user) && <SetsLeft />}
            </div>
          </div>
        </form>

        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-lg">Start at once</h2>
            <ul className="space-y-2">
              <QuickSet Icon={Target} title="My weak chapters" text="10 questions where you can gain the most marks" disabled={starting} onClick={() => start({ weak: true })} />
              <QuickSet Icon={XCircle} title="My mistakes" text="10 questions you got wrong and have not solved since" disabled={starting} onClick={() => start({ source: "mistakes" })} />
            </ul>
          </section>
          {user && (
            <section>
              <h2 className="mb-3 text-lg">Your sets</h2>
              <RecentSets />
            </section>
          )}
        </div>
      </div>
    </Page>
  );
}

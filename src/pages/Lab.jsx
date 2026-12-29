import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { EXPERIMENTS, GOALS, STAR } from "../components/Lab/experiments";
import Sketch from "../components/Lab/Sketch";
import "../components/Lab/lab.css";
import Bar from "../components/ui/Bar";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import SearchBox from "../components/ui/SearchBox";
import useLabProgress from "../hooks/useLabProgress";
import { lastExperiment } from "../utils/lab";
import { subjectStyle } from "../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const DAY = 24 * 60 * 60 * 1000;
const SHOW = [["", "All"], ["new", "Not started"], ["open", "Started"], ["done", "Finished"]];
const stateOf = (reached) => (reached >= GOALS ? "done" : reached ? "open" : "new");

function Card({ id, name, about, isNew, reached, right }) {
  return (
    <li>
      <Link to={`/lab/${id}`} className="card card-link lab-card h-full flex flex-col overflow-hidden">
        <Sketch id={id} />
        <span className="flex-1 flex flex-col p-4 sm:p-5">
          <span className="flex items-start justify-between gap-3">
            <span className="font-semibold leading-snug">{name}</span>
            {reached >= GOALS ? <span className="lab-done"><Check size={13} strokeWidth={3} aria-hidden="true" /> Finished</span> : isNew && !reached && <span className="lab-new">New</span>}
          </span>
          <span className="mt-1 mb-4 text-[15px] text-muted text-pretty">{about}</span>
          <span className="mt-auto flex items-center gap-1.5 text-[13px] text-faint">
            {Array.from({ length: GOALS }, (_, i) => <span key={i} className="lab-dot" data-on={i < reached || undefined} />)}
            <span className="ml-1">{reached} of {GOALS} goals</span>
            <span role="img" aria-label={right >= STAR ? "Star for five right predictions" : `${right} of ${STAR} right predictions`} title={right >= STAR ? "Star for five right predictions" : `${right} of ${STAR} right predictions`} className="ml-auto flex items-center gap-1">
              {right > 0 && right < STAR && `${right}/${STAR}`}<Star size={15} className={right >= STAR ? "text-brand-text" : ""} fill={right >= STAR ? "currentColor" : "none"} />
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

/** What has been reached so far, and one experiment to go on with. */
function Summary({ goals, right }) {
  const [today] = useState(() => {
    const last = EXPERIMENTS.find((e) => e.id === lastExperiment());
    if (last && (goals[last.id]?.length || 0) < GOALS) return { ...last, why: "Go on where you stopped" };
    const open = EXPERIMENTS.filter((e) => (goals[e.id]?.length || 0) < GOALS);
    const list = open.length ? open : EXPERIMENTS;
    return { ...list[Math.floor(Date.now() / DAY) % list.length], why: "Experiment of the day" };
  });
  const count = (list) => list.reduce((sum, e) => sum + Math.min(GOALS, goals[e.id]?.length || 0), 0);
  const finished = EXPERIMENTS.filter((e) => stateOf(goals[e.id]?.length || 0) === "done").length;
  const stars = EXPERIMENTS.filter((e) => right[e.id] >= STAR).length;
  const all = EXPERIMENTS.length * GOALS;
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <section aria-label="Your progress" className="card p-5 sm:p-6 flex flex-col justify-center gap-5">
        <div className="flex items-center gap-5">
          <OrbitRing value={count(EXPERIMENTS) / all} size={86} stroke={5} label={`${count(EXPERIMENTS)} of ${all} goals`}><span className="text-xl font-semibold">{count(EXPERIMENTS)}</span></OrbitRing>
          <div>
            <p className="text-lg font-semibold">of {all} goals reached</p>
            <p className="mt-1 text-[15px] text-muted">{finished} of {EXPERIMENTS.length} experiments finished</p>
            <p className="flex items-center gap-1.5 text-[15px] text-muted"><Star size={15} className="text-brand-text" fill={stars ? "currentColor" : "none"} aria-hidden="true" /> {stars} {stars === 1 ? "star" : "stars"} for right predictions</p>
          </div>
        </div>
        <ul className="space-y-3">
          {SUBJECTS.map((subject) => {
            const own = EXPERIMENTS.filter((e) => e.subject === subject);
            const { color } = subjectStyle(subject);
            return (
              <li key={subject} className="grid grid-cols-[84px_1fr_auto] items-center gap-3 text-sm">
                <span>{subject}</span>
                <Bar value={count(own) / (own.length * GOALS)} color={color} label={`${subject}: ${count(own)} of ${own.length * GOALS} goals`} />
                <span className="text-muted">{count(own)}/{own.length * GOALS}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <Link to={`/lab/${today.id}`} className="card card-link group overflow-hidden grid sm:grid-cols-[1.15fr_1fr]">
        <Sketch live id={today.id} className="h-[180px] sm:h-full min-h-[180px] max-sm:border-b sm:border-r border-line-soft" />
        <span className="flex flex-col justify-center p-5 sm:p-6">
          <span className="text-sm font-medium text-brand-text">{today.why}</span>
          <span className="mt-1 text-xl font-semibold leading-snug">{today.name}</span>
          <span className="mt-1.5 text-[15px] text-muted text-pretty">{today.about}</span>
          <span className="btn btn-primary mt-5 self-start">Open it <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></span>
        </span>
      </Link>
    </div>
  );
}

/** All experiments by subject, each with a small moving picture and what has been reached. */
export default function Lab() {
  const { goals, right } = useLabProgress();
  const [search, setSearch] = useSearchParams();
  const [q, subject, show] = ["q", "subject", "show"].map((key) => search.get(key) || "");
  const set = (key, value) => setSearch((old) => {
    const next = new URLSearchParams(old);
    if (value) next.set(key, value);
    else next.delete(key);
    return next;
  }, { replace: true });
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = EXPERIMENTS.filter((e) => {
    const text = `${e.name} ${e.about} ${e.subject} ${e.chapters.join(" ").replaceAll("-", " ")}`.toLowerCase();
    return words.every((word) => text.includes(word)) && (!subject || e.subject === subject) && (!show || stateOf(goals[e.id]?.length || 0) === show);
  });
  return (
    <Page title="Experiments" description="Take hold of the orange points and change one thing at a time. Reach three goals in each experiment, then predict what will happen before you look.">
      <Summary goals={goals} right={right} />
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SearchBox value={q} onChange={(value) => set("q", value)} label="Search experiments" />
        <div role="group" aria-label="Subject" className="flex flex-wrap gap-1.5">
          {["", ...SUBJECTS].map((s) => <button key={s} type="button" aria-pressed={subject === s} onClick={() => set("subject", s)} className="chip">{s || "All subjects"}</button>)}
        </div>
        <div role="group" aria-label="What to show" className="flex flex-wrap gap-1.5 lg:ml-auto">
          {SHOW.map(([key, label]) => <button key={key} type="button" aria-pressed={show === key} onClick={() => set("show", key)} className="chip">{label}</button>)}
        </div>
      </div>
      {!found.length && <EmptyState compact title="No experiment fits" text="Try another word, or show all of them."><button type="button" onClick={() => setSearch({}, { replace: true })} className="btn btn-secondary">Show all</button></EmptyState>}
      <div className="mt-7 space-y-9">
        {SUBJECTS.map((name) => {
          const list = found.filter((e) => e.subject === name);
          const { Icon, color } = subjectStyle(name);
          return list.length > 0 && (
            <section key={name} aria-label={name}>
              <h2 className="flex items-center gap-2 text-lg"><Icon size={18} style={{ color }} aria-hidden="true" /> {name} <span className="text-[15px] font-normal text-faint">{list.length}</span></h2>
              <ul className="stagger mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((e) => <Card key={e.id} {...e} reached={Math.min(GOALS, goals[e.id]?.length || 0)} right={right[e.id] || 0} />)}
              </ul>
            </section>
          );
        })}
      </div>
    </Page>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import api from "../api";
import SolvedProblemsChart from "../components/Dashboard/SolvedProblemsChart";
import TopicList from "../components/Dashboard/TopicList";
import TopicTarget from "../components/Dashboard/TopicTarget";
import EmptyState from "../components/EmptyState";
import Readiness from "../components/Syllabus/Readiness";
import Bar from "../components/ui/Bar";
import Count from "../components/ui/Count";
import Difficulty from "../components/ui/Difficulty";
import Page from "../components/ui/Page";
import Skeleton, { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { errorMessage } from "../utils/errors";
import { timeAgo } from "../utils/format";
import { subjectName, subjectStyle } from "../utils/subjects";

export default function Progress() {
  const { data: syllabus, error: noSyllabus } = useLoaded("/syllabus");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [subjectOf, setSubjectOf] = useState(null); // Topic name -> subject
  const [level, setLevel] = useState(null);
  const [subject, setSubject] = useState(null);
  const [near, setNear] = useState(null); // The topic someone points at, in the target or in the list
  const [chosen, setChosen] = useState(null);

  useEffect(() => {
    api.get("/users/me/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Refresh the page to try again")));
    api.get("/problems/topics")
      .then((res) => setSubjectOf(new Map(res.data.map((t) => [t.id, t.subject || "Unknown"]))))
      .catch((err) => console.error("Could not load the topics:", err));
  }, []);

  // Problems without a topic are counted as "Unknown", which nobody can practise.
  const topics = useMemo(() => Object.entries(data?.topicStats || {}).filter(([topic]) => topic !== "Unknown"), [data]);

  const groups = useMemo(() => {
    const own = new Map();
    for (const row of topics) {
      const name = subjectOf?.get(row[0]) || "Unknown";
      if (!subject || name === subject) own.set(name, [...(own.get(name) || []), row]);
    }
    return [...own].sort(([a], [b]) => a.localeCompare(b));
  }, [topics, subjectOf, subject]);

  if (error) return <EmptyState title="Could not load your progress" text={error} />;
  if (!data) return <PageSkeleton />;

  const subjects = Object.entries(data.subjectStats || {}).sort(([, a], [, b]) => b.accuracy - a.accuracy);
  const hasTopics = (name) => topics.some(([topic]) => subjectOf?.get(topic) === name);
  const answered = topics.length > 0 || subjects.some(([, own]) => own.attempts);
  const usual = answered ? data.accuracy || 0 : null; // Nobody is right 0% of the time before the first answer
  const levels = [["easy", data.easySolved, data.totalEasy], ["medium", data.mediumSolved, data.totalMedium], ["hard", data.hardSolved, data.totalHard]];
  const facts = [
    ["Global rank", data.globalRank ? `#${data.globalRank.toLocaleString("en-IN")}` : "Not rated yet"],
    ["Among rated players", data.topPercent ? `Top ${Math.max(1, Math.ceil(data.topPercent))}%` : "–"],
    ["Reputation", <Count key="reputation" value={data.reputation || 0} from={0} />],
    ["Last solved", data.solvedProblems?.[0] ? timeAgo(data.solvedProblems[0].solvedAt) : "Nothing yet"],
  ];
  const shown = groups.flatMap(([, rows]) => rows);
  // Without a choice the line under the target names the topic with the most wrong answers.
  const [name, stats] = shown.find(([topic]) => topic === (near || chosen)) || [...shown].sort(([, a], [, b]) => b.attempts - b.correct - (a.attempts - a.correct))[0] || [];
  const choose = (value) => {
    setSubject(value);
    setChosen(null);
  };

  return (
    <Page title="Progress" description="What you have solved, how often you are right, and what to practise next." width="full">
      {syllabus ? <Readiness data={syllabus} /> : !noSyllabus && <Skeleton className="h-[640px] !rounded-card" />}

      <section aria-label="Solved problems" className="card mt-10 p-5 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-[auto_minmax(0,1fr)] desk:grid-cols-[auto_minmax(0,1.5fr)_minmax(0,1fr)] items-center justify-items-center">
        <SolvedProblemsChart
          active={level}
          easy={data.easySolved || 0} medium={data.mediumSolved || 0} hard={data.hardSolved || 0} total={data.totalSolved || 0}
          totalEasy={data.totalEasy || 0} totalMedium={data.totalMedium || 0} totalHard={data.totalHard || 0}
        />
        <ul className="w-full">
          {levels.map(([id, solved = 0, total = 0]) => (
            <li key={id}>
              <Link
                to={`/problems?difficulty=${id}&status=todo`} title={`Open the ${id} problems you have not tried`}
                onPointerEnter={() => setLevel(id)} onPointerLeave={() => setLevel(null)} onFocus={() => setLevel(id)} onBlur={() => setLevel(null)}
                className="group flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-fill/60 transition-colors"
              >
                <span className="flex-1 min-w-0">
                  <span className="flex items-baseline justify-between mb-1.5"><Difficulty level={id} /><span className="font-semibold tabular-nums">{solved} <span className="text-sm font-normal text-faint">of {total}</span></span></span>
                  <Bar value={solved / (total || 1)} color={`var(--color-${id})`} />
                </span>
                <ChevronRight size={17} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
        <dl className="w-full sm:col-span-2 desk:col-span-1 grid grid-cols-2 sm:grid-cols-4 desk:grid-cols-2 gap-x-5 gap-y-5 desk:pl-8 desk:border-l max-desk:pt-5 max-desk:border-t border-line-soft">
          {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>)}
        </dl>
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 desk:grid-cols-2 items-start">
        <section aria-labelledby="target" className="card min-w-0 p-5">
          <div className="flex items-start justify-between gap-5">
            <div className="min-w-0">
              <h2 id="target" className="text-lg">How sure you are</h2>
              <p className="mt-0.5 text-[13px] text-faint text-pretty">Closer to the middle: more answers right. Bigger: more tries. Only a ring: under your usual accuracy.</p>
            </div>
            <p className="shrink-0 text-right leading-tight"><b className="block text-[28px] leading-none font-bold tabular-nums">{answered ? <><Count value={Math.round(usual)} from={0} />%</> : "–"}</b><span className="text-[13px] text-brand-text">{answered ? "usual accuracy" : "no answers yet"}</span></p>
          </div>
          <div role="group" aria-label="Subject" className="mt-3 flex flex-wrap gap-1.5">
            {subjects.map(([id, own]) => {
              const { color, Icon } = subjectStyle(id);
              return (
                <button key={id} type="button" aria-pressed={subject === id} disabled={!hasTopics(id)} title={`${own.correct} right of ${own.attempts}`} onClick={() => choose(subject === id ? null : id)} className="chip !px-2.5 disabled:cursor-default">
                  <Icon size={14} style={subject === id ? undefined : { color }} aria-hidden="true" /> {subjectName(id)} <span className="opacity-80 tabular-nums">{Math.round(own.accuracy)}%</span>
                </button>
              );
            })}
          </div>
          <TopicTarget groups={groups} usual={usual} near={near || chosen} onNear={setNear} onChoose={setChosen} />
          <div className="min-h-[44px] flex items-center justify-between gap-4">
            {name ? (
              <>
                <p className="min-w-0 leading-snug"><b className="block font-semibold truncate">{name}</b><span className="text-[13px] text-muted">{near || chosen ? "" : "Most to gain: "}{stats.correct} right of {stats.attempts}, {Math.round(stats.accuracy)}%</span></p>
                <Link to={`/problems?topic=${encodeURIComponent(name)}`} className="btn btn-secondary shrink-0">Practise <ArrowRight size={16} /></Link>
              </>
            ) : <p className="text-sm text-muted">Every topic you try lands on this target.</p>}
          </div>
        </section>
        <TopicList key={subject} subject={subject && subjectName(subject)} topics={shown} usual={usual} near={near} onNear={setNear} />
      </div>
    </Page>
  );
}

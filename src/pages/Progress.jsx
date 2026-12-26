import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import api from "../api";
import SolvedProblemsChart from "../components/Dashboard/SolvedProblemsChart";
import TopicList from "../components/Dashboard/TopicList";
import EmptyState from "../components/EmptyState";
import Bar from "../components/ui/Bar";
import Count from "../components/ui/Count";
import Difficulty from "../components/ui/Difficulty";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import { errorMessage } from "../utils/errors";
import { timeAgo } from "../utils/format";
import { subjectName, subjectStyle } from "../utils/subjects";

export default function Progress() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [subjectOf, setSubjectOf] = useState(null); // Topic name -> subject
  const [level, setLevel] = useState(null);
  const [subject, setSubject] = useState(null);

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

  if (error) return <EmptyState title="Could not load your progress" text={error} />;
  if (!data) return <PageSkeleton />;

  const subjects = Object.entries(data.subjectStats || {}).sort(([, a], [, b]) => b.accuracy - a.accuracy);
  const hasTopics = (name) => topics.some(([topic]) => subjectOf?.get(topic) === name);
  const accuracy = Math.round(data.accuracy || 0);
  const levels = [["easy", data.easySolved, data.totalEasy], ["medium", data.mediumSolved, data.totalMedium], ["hard", data.hardSolved, data.totalHard]];
  const facts = [
    ["Global rank", data.globalRank ? `#${data.globalRank.toLocaleString("en-IN")}` : "Not rated yet"],
    ["Among rated players", data.topPercent ? `Top ${data.topPercent}%` : "–"],
    ["Reputation", <Count key="reputation" value={data.reputation || 0} from={0} />],
    ["Last solved", data.solvedProblems?.[0] ? timeAgo(data.solvedProblems[0].solvedAt) : "Nothing yet"],
  ];

  return (
    <Page title="Progress" description="What you have solved, how often you are right, and what to practise next.">
      <div className="grid gap-4 lg:grid-cols-3">
        <section aria-label="Solved problems" className="card p-6 lg:col-span-2 flex flex-col sm:flex-row items-center gap-8 sm:gap-10">
          <SolvedProblemsChart
            active={level}
            easy={data.easySolved || 0} medium={data.mediumSolved || 0} hard={data.hardSolved || 0} total={data.totalSolved || 0}
            totalEasy={data.totalEasy || 0} totalMedium={data.totalMedium || 0} totalHard={data.totalHard || 0}
          />
          <ul className="flex-1 w-full space-y-1">
            {levels.map(([id, solved = 0, total = 0]) => (
              <li key={id}>
                <Link
                  to={`/problems?difficulty=${id}&status=todo`} title={`Open the ${id} problems you have not tried`}
                  onPointerEnter={() => setLevel(id)} onPointerLeave={() => setLevel(null)} onFocus={() => setLevel(id)} onBlur={() => setLevel(null)}
                  className="group flex items-center gap-3 -mx-3 px-3 py-2.5 rounded-xl hover:bg-fill/60 transition-colors"
                >
                  <span className="flex-1 min-w-0">
                    <span className="flex items-baseline justify-between mb-2"><Difficulty level={id} /><span className="font-semibold tabular-nums">{solved} <span className="text-sm font-normal text-faint">of {total}</span></span></span>
                    <Bar value={solved / (total || 1)} color={`var(--color-${id})`} />
                  </span>
                  <ChevronRight size={17} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6 flex flex-col items-center justify-center text-center">
          <OrbitRing value={accuracy / 100} size={124} stroke={6} label={`Accuracy ${accuracy}%`}><span className="text-[28px] font-bold tabular-nums"><Count value={accuracy} from={0} />%</span></OrbitRing>
          <h2 className="mt-4 text-base">Accuracy</h2>
          <p className="text-sm text-muted">Right answers among all your answers</p>
        </section>
      </div>

      <dl className="my-4 card grid grid-cols-2 lg:grid-cols-4 gap-px bg-line overflow-hidden">
        {facts.map(([label, value]) => <div key={label} className="p-5 bg-surface"><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-0.5 text-lg font-semibold">{value}</dd></div>)}
      </dl>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <section className="card p-4 sm:p-5">
          <h2 className="px-2 text-lg">Subjects</h2>
          <p className="px-2 mb-3 text-[13px] text-faint">{subjects.length === 0 ? "Nothing attempted yet." : "Choose one to see only its topics."}</p>
          <ul className="space-y-1">
            {subjects.map(([name, stats]) => {
              const { color, Icon } = subjectStyle(name);
              const open = subject === name;
              return (
                <li key={name}>
                  <button
                    type="button" aria-pressed={open} disabled={!hasTopics(name)} onClick={() => setSubject(open ? null : name)}
                    className={`w-full p-2.5 rounded-xl text-left transition disabled:cursor-default enabled:hover:bg-fill/60 aria-pressed:!bg-fill ${subject && !open ? "opacity-70 hover:opacity-100" : ""}`}
                  >
                    <span className="flex items-center justify-between gap-3 mb-2">
                      <span className="flex items-center gap-2 font-medium"><Icon size={16} style={{ color }} aria-hidden="true" /> {subjectName(name)}</span>
                      <span className="text-sm text-muted">{stats.correct} right of {stats.attempts} ({Math.round(stats.accuracy)}%)</span>
                    </span>
                    <Bar value={stats.accuracy / 100} color={color} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <TopicList key={subject} subject={subject && subjectName(subject)} topics={subject ? topics.filter(([topic]) => subjectOf?.get(topic) === subject) : topics} usual={data.accuracy || 0} />
      </div>
    </Page>
  );
}

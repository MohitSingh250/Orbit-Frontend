import { useEffect, useState } from "react";
import api from "../api";
import SolvedProblemsChart from "../components/Dashboard/SolvedProblemsChart";
import EmptyState from "../components/EmptyState";
import Bar from "../components/ui/Bar";
import Difficulty from "../components/ui/Difficulty";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import { standing } from "../utils/contest";
import { errorMessage } from "../utils/errors";
import { timeAgo } from "../utils/format";
import { subjectName, subjectStyle } from "../utils/subjects";

export default function Progress() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/users/me/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Refresh the page to try again")));
  }, []);

  if (error) return <EmptyState title="Could not load your progress" text={error} />;
  if (!data) return <PageSkeleton />;

  const subjects = Object.entries(data.subjectStats || {});
  const topics = Object.entries(data.topicStats || {}).filter(([, s]) => s.correct > 0).sort(([, a], [, b]) => b.correct - a.correct).slice(0, 6);
  const accuracy = Math.round(data.accuracy || 0);
  const levels = [["easy", data.easySolved, data.totalEasy], ["medium", data.mediumSolved, data.totalMedium], ["hard", data.hardSolved, data.totalHard]];
  const facts = [
    ["Global rank", data.globalRank ? `#${data.globalRank.toLocaleString("en-IN")}` : "Not rated yet"],
    ["Among rated players", standing(data.topPercent) || "–"],
    ["Reputation", (data.reputation || 0).toLocaleString("en-IN")],
    ["Last solved", data.solvedProblems?.[0] ? timeAgo(data.solvedProblems[0].solvedAt) : "Nothing yet"],
  ];

  return (
    <Page title="Progress" description="What you have solved, how often you are right, and where you are strong.">
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2 flex flex-col sm:flex-row items-center gap-8 sm:gap-10">
          <SolvedProblemsChart
            easy={data.easySolved || 0} medium={data.mediumSolved || 0} hard={data.hardSolved || 0} total={data.totalSolved || 0}
            totalEasy={data.totalEasy || 0} totalMedium={data.totalMedium || 0} totalHard={data.totalHard || 0}
          />
          <ul className="flex-1 w-full space-y-5">
            {levels.map(([level, solved = 0, total = 0]) => (
              <li key={level}>
                <div className="flex items-baseline justify-between mb-2"><Difficulty level={level} /><span className="font-semibold">{solved} <span className="text-sm font-normal text-faint">of {total}</span></span></div>
                <Bar value={solved / (total || 1)} color={`var(--color-${level})`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6 flex flex-col items-center justify-center text-center">
          <OrbitRing value={accuracy / 100} size={124} stroke={6} label={`Accuracy ${accuracy}%`}><span className="text-[28px] font-bold">{accuracy}%</span></OrbitRing>
          <h2 className="mt-4 text-base">Accuracy</h2>
          <p className="text-sm text-muted">Right answers among all your answers</p>
        </section>
      </div>

      <dl className="my-4 card grid grid-cols-2 lg:grid-cols-4 gap-px bg-line overflow-hidden">
        {facts.map(([label, value]) => <div key={label} className="p-5 bg-surface"><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-0.5 text-lg font-semibold">{value}</dd></div>)}
      </dl>

      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <section className="card p-6">
          <h2 className="mb-5 text-lg">Subjects</h2>
          {subjects.length === 0 && <p className="text-sm text-muted">Nothing attempted yet.</p>}
          <ul className="space-y-5">
            {subjects.map(([subject, stats]) => {
              const { color, Icon } = subjectStyle(subject);
              return (
                <li key={subject}>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="flex items-center gap-2 font-medium"><Icon size={16} style={{ color }} aria-hidden="true" /> {subjectName(subject)}</span>
                    <span className="text-sm text-muted">{stats.correct} right of {stats.attempts} ({Math.round(stats.accuracy)}%)</span>
                  </div>
                  <Bar value={stats.accuracy / 100} color={color} />
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card overflow-hidden">
          <h2 className="px-6 pt-6 pb-3 text-lg">Strongest topics</h2>
          {topics.length === 0 && <p className="px-6 pb-6 text-sm text-muted">Solve a few problems to see your best topics.</p>}
          {topics.length > 0 && (
            <table className="table">
              <thead><tr><th className="!pl-6">Topic</th><th className="text-right">Solved</th><th className="!pr-6 text-right">Accuracy</th></tr></thead>
              <tbody>
                {topics.map(([topic, stats]) => <tr key={topic}><td className="!pl-6 font-medium">{topic}</td><td className="text-right">{stats.correct}</td><td className="!pr-6 text-right !normal-nums text-muted">{Math.round(stats.accuracy)}%</td></tr>)}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </Page>
  );
}

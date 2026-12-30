import { ChevronLeft, ChevronRight } from "lucide-react";
import { minus } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { plural } from "../../utils/format";
import { REASONS } from "../../utils/mistakes";
import { subjectStyle } from "../../utils/subjects";
import Bar from "../ui/Bar";
import WeekChart from "./WeekChart";

const day = (date, options) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", options);
const weekName = ({ from, to }) => `${day(from, { day: "numeric", month: "short" })} to ${day(to, { day: "numeric", month: "short", year: "numeric" })}`;

/** "4 more than the week before", or nothing when there is nothing to compare. */
const change = (now, before, words = (n) => n.toLocaleString("en-IN")) => {
  if (now === null || before === null) return null;
  const difference = now - before;
  if (!difference) return "Same as the week before";
  return `${words(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than the week before`;
};

/** Three sentences at most: how much, how well, and what to do next. */
function Summary({ report, person }) {
  const { answered, activeDays, chapters, current } = report;
  if (!answered) return <p>{current ? `Nothing answered yet this week. One short practice set is a good start.` : `${person.subject} did not answer any questions in this week.`}</p>;
  const weak = chapters.filter((c) => c.answered >= 3 && c.accuracy < 50).sort((a, b) => a.accuracy - b.accuracy)[0];
  const strong = chapters.filter((c) => c.answered >= 3 && c.accuracy >= 70).sort((a, b) => b.accuracy - a.accuracy)[0];
  return (
    <p>
      {person.subject} practised on {plural(activeDays, "day")} and answered {plural(answered, "question")}.
      {strong && ` ${strong.name} went well, with ${strong.accuracy}% right.`}
      {weak && ` ${weak.name} needs more work, with ${weak.accuracy}% right.`}
    </p>
  );
}

function Answers({ rows }) {
  return (
    <ul className="space-y-3">
      {rows.map(({ key, name, answered, correct, accuracy, color }) => (
        <li key={key}>
          <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm"><span className="font-medium">{name}</span><span className="text-muted tabular-nums whitespace-nowrap">{answered ? `${correct} of ${answered} right` : "No answers"}</span></span>
          <Bar value={(accuracy || 0) / 100} color={color} label={`${accuracy || 0}% right`} />
        </li>
      ))}
    </ul>
  );
}

/** One week of a student. The student and, through a link, their parents see the same page. `person` holds the words for the student, and `children` go under the key figures. */
export default function ReportView({ report, person, onWeek, children }) {
  const { answered, accuracy, minutes, activeDays, before, days, subjects, chapters, contests, mistakes, syllabus, back, maxBack, current } = report;
  const compare = !current; // A week that is not over yet always has less than a full one
  const facts = [
    ["Questions answered", answered.toLocaleString("en-IN"), compare && change(answered, before.answered)],
    ["Right answers", accuracy === null ? "–" : `${accuracy}%`, compare && accuracy !== null && change(accuracy, before.accuracy, (n) => plural(n, "point"))],
    ["Time on questions", minutes ? formatDuration(minutes * 60000) : "–", compare && minutes > 0 && change(minutes, before.minutes, (n) => formatDuration(n * 60000))],
    ["Days practised", `${activeDays} of 7`, compare && change(activeDays, before.activeDays)],
  ];
  const reasons = Object.entries(mistakes).filter(([id]) => REASONS[id]).sort((a, b) => b[1] - a[1]);

  return (
    <div className="split">
      <div className="space-y-3.5">
        <section aria-label="The week" className="card p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">{current ? "This week" : weekName(report)}</h2>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => onWeek(back + 1)} disabled={back >= maxBack} aria-label="The week before" title="The week before" className="icon-btn icon-btn-outline"><ChevronLeft size={18} /></button>
              <button type="button" onClick={() => onWeek(back - 1)} disabled={back === 0} aria-label="The week after" title="The week after" className="icon-btn icon-btn-outline"><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="mt-1 max-w-[80ch] text-muted text-pretty"><Summary report={report} person={person} /></div>
          <div className="mt-7"><WeekChart key={report.from} days={days} /></div>
        </section>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 text-lg">What was practised</h2>
            <Answers rows={subjects.map((s) => ({ ...s, key: s.name, color: subjectStyle(s.name).color }))} />
            <h2 className="mt-7 mb-2 text-lg">Contests</h2>
            {contests.length === 0 && <p className="text-sm text-muted">{person.subject} did not sit a contest paper in this week.</p>}
            <ul className="divide-y divide-line-soft">
              {contests.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="min-w-0"><span className="block font-medium">{c.title}</span>{c.rank && <span className="block text-[13px] text-faint">Rank {c.rank} of {c.participants}</span>}</span>
                  <span className="text-lg font-semibold tabular-nums whitespace-nowrap">{minus(c.score)}<span className="text-sm font-normal text-faint"> / {c.maxScore}</span></span>
                </li>
              ))}
            </ul>
          </section>
          <section className="card p-5 sm:p-6">
            <h2 className="mb-1 text-lg">Syllabus and mistakes</h2>
            <p className="text-sm text-muted">{plural(syllabus.finished, "chapter")} finished so far{syllabus.thisWeek > 0 && `, ${syllabus.thisWeek} of them in this week`}.</p>
            {reasons.length > 0 && (
              <ul className="mt-3 space-y-2 text-sm">
                {reasons.map(([id, count]) => {
                  const { Icon, label } = REASONS[id];
                  return <li key={id} className="flex items-center gap-2.5"><Icon size={16} aria-hidden="true" className="shrink-0 text-faint" /><span className="flex-1">{label}</span><span className="text-muted tabular-nums">{plural(count, "time")}</span></li>;
                })}
              </ul>
            )}
          </section>
        </div>

        {chapters.length > 0 && (
          <section className="!mt-8">
            <h2 className="mb-3 text-lg">Chapters</h2>
            <ul className="rows">
              {chapters.slice(0, 8).map((c) => {
                const { Icon, color } = subjectStyle(c.subject);
                return (
                  <li key={c.id} className="flex items-center gap-3.5 px-4 sm:px-5 min-h-[44px] py-2">
                    <Icon size={17} aria-hidden="true" className="shrink-0" style={{ color }} />
                    <span className="flex-1 min-w-0 truncate font-medium">{c.name}</span>
                    <Bar value={c.accuracy / 100} color={color} label={`${c.accuracy}% right`} className="w-[120px] max-sm:hidden" />
                    <span className="w-[104px] text-right text-[13.5px] text-muted tabular-nums whitespace-nowrap">{c.correct} of {c.answered} right</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <div className="max-desk:contents desk:space-y-7 [&>*+*]:pt-7 [&>*+*]:border-t [&>*+*]:border-line">
        <dl className="max-desk:order-first grid grid-cols-2 desk:grid-cols-1 gap-x-6 gap-y-5">
          {facts.map(([label, value, note]) => (
            <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="mt-0.5 text-[30px] leading-tight font-bold tracking-[-0.03em] tabular-nums">{value}</dd>{note && <dd className="mt-0.5 text-[13px] text-faint">{note}</dd>}</div>
          ))}
        </dl>
        {children}
      </div>
    </div>
  );
}

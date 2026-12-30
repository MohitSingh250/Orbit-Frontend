import { useState } from "react";
import { Link } from "react-router-dom";
import { minus } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { plural } from "../../utils/format";
import { REASONS } from "../../utils/mistakes";
import { moreOrFewer, summary, weekInFull } from "../../utils/report";
import { subjectStyle } from "../../utils/subjects";
import Mark from "../Mark";
import Bar from "../ui/Bar";
import DayChart from "./DayChart";
import MarkTable from "./MarkTable";
import "./report.css";

const SHORT = 8; // Chapters before "Show all"

/** One week of a student as a sheet of a school report. The student (`own`) and, through a link, their parents see the same sheet. */
export default function ReportView({ report, name, own = false }) {
  const { answered, accuracy, minutes, activeDays, days, before, subjects, chapters, mistakes, contests, syllabus } = report;
  const [all, setAll] = useState(false);
  const time = (min) => formatDuration(min * 60_000);
  const correct = days.reduce((sum, day) => sum + day.correct, 0);
  const reasons = Object.entries(mistakes).filter(([id]) => REASONS[id]).sort((a, b) => b[1] - a[1]);
  const figures = [
    ["Questions", answered.toLocaleString("en-IN"), moreOrFewer(answered, before.answered)],
    ["Right answers", accuracy === null ? "–" : `${accuracy}%`, `${before.accuracy}% the week before`],
    ["Practice time", minutes ? time(minutes) : "–", before.minutes > 0 && `${time(before.minutes)} the week before`],
    ["Days practised", `${activeDays} of 7`, `${before.activeDays} of 7 the week before`],
  ];

  return (
    <article className="rp-sheet">
      <header className="rp-head">
        <Mark height={38} />
        <div><h2>{name}</h2><p>{weekInFull(report)}</p></div>
        <p className="rp-lead">{summary(report, own ? "You" : name)}</p>
      </header>

      <dl className="rp-figures">
        {figures.map(([label, value, note]) => <div key={label}><dt>{label}</dt><dd>{value}{before.answered > 0 && note && <small>{note}</small>}</dd></div>)}
      </dl>

      {answered > 0 && (
        <div className="rp-parts">
          <section>
            <h3>Subjects</h3>
            <MarkTable
              label="Subject" total={{ answered, correct, accuracy }}
              rows={subjects.map((subject) => {
                const { Icon, color } = subjectStyle(subject.name);
                return { ...subject, key: subject.name, color, name: <><Icon size={17} aria-hidden="true" style={{ color }} />{subject.name}</> };
              })}
            />
          </section>
          <section>
            <h3>Day by day<span className="rp-key"><u />Right<s />Wrong</span></h3>
            <DayChart days={days} />
          </section>
          <section>
            <h3>Chapters</h3>
            <MarkTable label="Chapter" rows={(all ? chapters : chapters.slice(0, SHORT)).map((c) => ({ ...c, key: c.id, name: own ? <Link to={`/syllabus/${c.id}`}>{c.name}</Link> : c.name }))} />
            {chapters.length > SHORT && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="rp-more">{all ? "Show fewer" : `Show all ${chapters.length} chapters`}</button>}
          </section>
          {(reasons.length > 0 || contests.length > 0) && (
            <section>
              {reasons.length > 0 && (
                <>
                  <h3>Why answers went wrong</h3>
                  <ul className="rp-list">{reasons.map(([id, count]) => <li key={id}><span>{REASONS[id].label}</span><Bar value={count / reasons[0][1]} color="var(--text-tertiary)" label="" /><b>{count}</b></li>)}</ul>
                </>
              )}
              {contests.length > 0 && (
                <>
                  <h3>Contests</h3>
                  <ul className="rp-list">{contests.map((c) => <li key={c._id}><span>{c.title}{c.rank && <small>Rank {c.rank} of {c.participants}</small>}</span><b>{minus(c.score)} / {c.maxScore}</b></li>)}</ul>
                </>
              )}
            </section>
          )}
        </div>
      )}

      <footer className="rp-foot">
        <p><b>{plural(syllabus.finished, "chapter")}</b> of the syllabus finished{syllabus.thisWeek > 0 && `, ${syllabus.thisWeek} of them in this week`}</p>
        {own && !answered && report.current && <Link to="/practice" className="btn btn-primary">Choose a practice set</Link>}
      </footer>
    </article>
  );
}

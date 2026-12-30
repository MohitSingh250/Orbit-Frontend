import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { arcOf, pointAt } from "../../utils/dial";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { canStart, finishedShare, FULL_MARKS, isFinished, marksOf, marksReady, shortName, waysUp } from "../../utils/syllabus";
import Count from "../ui/Count";
import Needle from "./Needle";
import SmallDial from "./SmallDial";
import "./dial.css";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const [LOW, HIGH] = [-135, 135];
const angleOf = (marks) => LOW + (marks / FULL_MARKS) * (HIGH - LOW);
const TICKS = Array.from({ length: 61 }, (_, i) => ({ i, big: i % 10 === 0, angle: angleOf(i * 5) }));

/** The part of the inner ring that belongs to every chapter: long when JEE Main asks it often. A small gap parts the subjects. */
function segmentsOf(chapters) {
  const sizes = chapters.map((c) => (c.perPaper || 0) + 0.12);
  const unit = (HIGH - LOW - 12) / sizes.reduce((sum, size) => sum + size, 0);
  let at = LOW;
  return chapters.map((chapter, i) => {
    if (i && chapters[i - 1].subject !== chapter.subject) at += 6;
    const from = at;
    at += sizes[i] * unit;
    return { chapter, path: arcOf(166, from + 0.35, at - 0.35) };
  });
}

/**
 * A speedometer from 0 to 300 marks. The needle shows what the finished chapters are worth in JEE Main, and a second one where the
 * next chapter brings it. `data` is the answer of /syllabus.
 */
export default function Readiness({ data }) {
  const [subject, setSubject] = useState(null);
  const [chosen, setChosen] = useState(null);
  const { exam } = data;
  const chapters = SUBJECTS.flatMap((name) => data.chapters.filter((c) => c.subject === name).sort((a, b) => a.place - b.place));
  const marks = marksReady(chapters);
  const ways = waysUp(chapters.filter((c) => !subject || c.subject === subject)).slice(0, 5);
  const chapter = chapters.find((c) => c.id === chosen) || ways[0];
  const worth = chapter ? marksOf(chapter) : 0;
  const goal = chapter && !isFinished(chapter) ? Math.min(FULL_MARKS, marks + worth) : marks;
  const gauge = <path d={arcOf(262, LOW, HIGH)} pathLength={FULL_MARKS} strokeWidth="13" />;
  return (
    <section aria-labelledby="ready" className="ready">
      <div className="ready-grid">
        <div className="ready-head">
          <h2 id="ready">How ready are you?</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted text-pretty">{marks ? <>Your finished chapters carry <b className="font-semibold text-ink">{marks} of the {FULL_MARKS} marks</b> in JEE Main.</> : "Mark a chapter of the syllabus as finished, and the needle moves."}</p>
        </div>

        <svg viewBox="-300 -300 600 600" role="img" aria-label={`${marks} of ${FULL_MARKS} marks are ready${goal > marks ? `. ${chapter.name} brings you to ${goal}` : ""}`} fill="none" className="dial ready-dial">
          <defs>
            <radialGradient id="dial-face"><stop offset=".55" stopColor="var(--face)" /><stop offset="1" stopColor="var(--face-edge)" /></radialGradient>
            <linearGradient id="dial-rim" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8a8178" /><stop offset=".5" stopColor="#38322e" /><stop offset="1" stopColor="#625a53" /></linearGradient>
          </defs>
          <circle r="292" fill="url(#dial-face)" stroke="url(#dial-rim)" strokeWidth="7" />
          <g stroke="var(--track)">{gauge}</g>
          <g stroke="var(--brand-orange)" strokeOpacity=".38" strokeDasharray={`${goal} 999`} className="dial-share">{gauge}</g>
          <g stroke="var(--brand-orange)" strokeDasharray={`${marks} 999`} className="dial-share">{gauge}</g>
          {TICKS.map(({ i, big, angle }) => <path key={i} d={`M${pointAt(249, angle)}L${pointAt(big ? 230 : i % 2 ? 243 : 239, angle)}`} stroke={big ? "var(--text-primary)" : "var(--text-tertiary)"} strokeWidth={big ? 3 : 1.4} />)}
          {TICKS.filter(({ big }) => big).map(({ i, angle }) => {
            const [x, y] = pointAt(206 - 12 * Math.abs(Math.sin((angle * Math.PI) / 180)), angle); // The numbers at the sides are wide
            return <text key={i} x={x} y={y + 8} className="dial-number">{i * 5}</text>;
          })}
          {segmentsOf(chapters).map(({ chapter: c, path }) => (
            <path
              key={c.id} d={path} stroke={subjectStyle(c.subject).color} strokeOpacity={isFinished(c) ? 1 : c === chapter ? 0.75 : subject && c.subject !== subject ? 0.1 : 0.22} strokeWidth={c === chapter ? 31 : 22}
              onPointerEnter={() => setChosen(c.id)} onClick={() => setChosen(c.id)} className="dial-part"
            />
          ))}
          {goal > marks && <Needle angle={angleOf(goal)} angles={[LOW, HIGH]} long={226} wide={7} color="var(--text-tertiary)" className="dial-goal" />}
          <Needle angle={angleOf(marks)} angles={[LOW, HIGH]} long={226} wide={9} />
          <circle r="25" fill="var(--hub)" stroke="var(--text-tertiary)" strokeOpacity=".5" strokeWidth="3" /><circle r="7" fill="var(--brand-orange)" />
          <text y="106" className="dial-marks">{marks}</text>
          <text y="136" className="dial-unit">marks are ready</text>
          {chapter && (
            <g>
              <text y="213" className="dial-chapter">{shortName(chapter)}</text>
              <text y="236" className="dial-goal-text">{goal > marks ? `takes you to ${goal}` : `is worth ${worth} marks`}</text>
            </g>
          )}
        </svg>

        <div className="ready-ways">
          <h3 className="mb-1 text-[15px] font-semibold tracking-normal">Fastest way up{subject && ` in ${subject}`}</h3>
          {ways.length === 0 && <p className="text-sm text-muted">Every chapter here is finished. Revise them until the exam.</p>}
          <ul>
            {ways.map((c) => {
              const { Icon, color } = subjectStyle(c.subject);
              return (
                <li key={c.id}>
                  <button type="button" aria-pressed={c === chapter} onClick={() => setChosen(c.id)} onPointerEnter={() => setChosen(c.id)}>
                    <Icon size={18} aria-hidden="true" style={{ color }} className="shrink-0" />
                    <span className="flex-1 min-w-0"><b>{shortName(c)}</b><small>{canStart(c) ? `${c.solved} of ${plural(c.questions, "question")} solved` : `After ${shortName(chapters.find((other) => other.id === c.waitsFor[0]))}`}</small></span>
                    <strong>+{marksOf(c)}</strong>
                  </button>
                </li>
              );
            })}
          </ul>
          {chapter && <Link to={`/syllabus/${chapter.id}`} className="btn btn-primary btn-lg w-full mt-4"><span className="truncate">Study {shortName(chapter)}</span> <ArrowRight size={18} className="shrink-0" /></Link>}
        </div>

        <div className="ready-side">
          {exam?.daysLeft > 0 && <p className="ready-days"><b><Count value={exam.daysLeft} from={0} /></b><span>{exam.daysLeft === 1 ? "day" : "days"} to <span>{exam.name.replace(/ 20\d\d,/, "")}</span></span></p>}
          <div role="group" aria-label="Subject" className="ready-subjects">
            {SUBJECTS.map((name) => {
              const own = chapters.filter((c) => c.subject === name);
              const { Icon, color } = subjectStyle(name);
              const choose = () => {
                setSubject(subject === name ? null : name);
                setChosen(null);
              };
              return (
                <button key={name} type="button" aria-pressed={subject === name} onClick={choose}>
                  <SmallDial value={finishedShare(own)} color={color} />
                  <span className="min-w-0"><span className="flex items-center gap-1.5 font-semibold"><Icon size={15} aria-hidden="true" style={{ color }} className="shrink-0" />{name}</span><b>{Math.round(finishedShare(own) * 100)}%</b><small>{own.filter(isFinished).length} of {own.length}<span className="max-sm:hidden"> chapters</span></small></span>
                </button>
              );
            })}
          </div>
          <Link to={marks ? `/rank-estimator?marks=${marks}` : "/rank-estimator"} className="btn btn-secondary w-full">{marks ? `What rank do ${marks} marks give?` : "What rank do marks give?"}</Link>
        </div>
      </div>
    </section>
  );
}

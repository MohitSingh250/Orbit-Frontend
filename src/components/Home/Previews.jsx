import { Clock } from "lucide-react";
import PaletteBubble from "../Contest/PaletteBubble";
import Difficulty from "../ui/Difficulty";
import StatusRing from "../ui/StatusRing";
import { subjectStyle } from "../../utils/subjects";

// Small examples of the real screens, built from the same components.

const PROBLEMS = [
  ["Block on a rough incline", "Physics", "easy", "solved"],
  ["Buffer after adding a strong acid", "Chemistry", "medium", "solved"],
  ["Area between a parabola and a line", "Maths", "medium", "attempted"],
  ["Rolling without slipping on a moving plank", "Physics", "hard", null],
  ["Order of an SN1 reaction", "Chemistry", "easy", null],
];

export function PracticePreview() {
  return (
    <div className="card overflow-hidden" role="img" aria-label="Example of the problem list, with solved, attempted and new problems">
      <div className="flex gap-2 p-4 border-b border-line overflow-hidden">
        {["All", "Physics", "Chemistry", "Maths"].map((name) => (
          <span key={name} className={`chip ${name === "All" ? "bg-ink text-canvas border-ink" : ""}`}>{name}</span>
        ))}
      </div>
      <ul>
        {PROBLEMS.map(([title, subject, level, status]) => (
          <li key={title} className="flex items-center gap-3 px-4 py-3.5 border-b border-line-soft last:border-0">
            <StatusRing status={status} />
            <span className="flex-1 min-w-0 truncate text-[15px] font-medium">{title}</span>
            <span className="hidden sm:inline-flex items-center gap-2 w-[92px] text-[13px] text-muted">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(subject).color }} /> {subject}
            </span>
            <Difficulty level={level} className="w-[82px]" />
          </li>
        ))}
      </ul>
    </div>
  );
}

const PALETTE = "answered answered skipped answered markedAnswered answered answered answered marked answered skipped answered answered answered answered markedAnswered skipped skipped new new new new new new".split(" ");

export function ContestPreview() {
  return (
    <div className="card p-5" role="img" aria-label="Example of the exam screen, with the time left and the question palette">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold">Physics</span>
        <span className="flex items-center gap-2 h-9 px-3 rounded-[10px] bg-fill font-semibold"><Clock size={16} className="text-brand-text" /> 01:42:08</span>
      </div>
      <div className="mt-5 grid grid-cols-6 sm:grid-cols-8 gap-3 justify-items-center">
        {PALETTE.map((state, i) => <PaletteBubble key={i} state={state} current={i === 17}>{i + 1}</PaletteBubble>)}
      </div>
      <div className="mt-5 pt-4 border-t border-line flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted">
        {[["bg-success", "Answered"], ["bg-danger", "Not answered"], ["bg-violet", "Marked for review"]].map(([color, label]) => (
          <span key={label} className="flex items-center gap-2"><span className={`w-2.5 h-2.5 rounded-full ${color}`} /> {label}</span>
        ))}
      </div>
    </div>
  );
}

const STAGES = [1, 3, 7, 15, 30];

/** The path of a problem that was answered wrong: it returns five times, each time after a longer pause. */
export function RevisionPreview() {
  return (
    <div className="card px-5 py-7 sm:px-10 sm:py-9 overflow-hidden" role="img" aria-label="A wrong answer comes back after 1, 3, 7, 15 and 30 days">
      <ol className="relative flex max-sm:flex-col sm:justify-between gap-y-6">
        <span aria-hidden="true" className="absolute bg-line max-sm:left-[17px] max-sm:top-4 max-sm:bottom-4 max-sm:w-px sm:top-[18px] sm:inset-x-6 sm:h-px" />
        <Stage mark="✕" label="Wrong answer" className="bg-danger text-canvas" />
        {STAGES.map((day, i) => (
          <Stage key={day} mark={day} label={day === 1 ? "day" : "days"} className={i < 2 ? "bg-ink text-canvas" : "bg-surface border-[1.5px] border-faint text-muted"} />
        ))}
        <Stage mark="✓" label="You know it" className="bg-success text-canvas" />
      </ol>
    </div>
  );
}

function Stage({ mark, label, className }) {
  return (
    <li className="relative flex sm:flex-col items-center gap-3 sm:w-[90px] sm:text-center">
      <span className={`w-9 h-9 rounded-full inline-flex items-center justify-center text-sm font-semibold ${className}`}>{mark}</span>
      <span className="text-sm text-muted">{label}</span>
    </li>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { subjectStyle } from "../utils/subjects";
import { shortName, weightText } from "../utils/syllabus";
import Modal from "./ui/Modal";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const [SIZE, X, Y] = [272, 151, 122]; // The drawing is as wide as the side column, and X, Y is its centre
const WAYS = [114, 91, 68, 45, 22]; // The radius of each line, the most asked chapter outside
const FULL = 0.75; // The longest line goes three quarters round, so the names have a corner of their own

const weight = (chapter) => chapter.perPaper || 0;
const byWeight = (a, b) => weight(b) - weight(a);
const progress = ({ solved, questions }) => (solved ? `${solved} of ${questions} solved` : `${questions} questions`);

/**
 * The chapters JEE Main asks most, as lines around one centre. A longer line is asked more often, and the bright part of it is
 * solved. Picking a chapter shows its problems in the list.
 */
export default function ImportantChapters({ chapters, isMobileModal = false, onClose, active, onSelect }) {
  const all = (chapters || []).filter((c) => c.questions > 0);
  const chosen = all.find((c) => c.id === active);
  const [picked, setPicked] = useState(null); // The subject on show, once the student has chosen one
  const [over, setOver] = useState(null); // The chapter under the pointer
  const subject = picked || chosen?.subject || SUBJECTS[0];

  const shown = all.filter((c) => c.subject === subject).sort(byWeight).slice(0, WAYS.length);
  const most = Math.max(...shown.map(weight), 0.1);
  const focus = shown.find((c) => c.id === over) || shown.find((c) => c.id === active) || shown[0];
  const color = subject === "Maths" ? "var(--brand-orange)" : subjectStyle(subject).color; // The orange for words is too dark for lines
  const open = (chapter) => {
    onSelect(active === chapter.id ? "" : chapter.id);
    onClose?.();
  };

  const content = (
    <>
      <div role="group" aria-label="Subject" className="tab-pills flex">
        {SUBJECTS.map((name) => (
          <button
            key={name} type="button" aria-pressed={subject === name} className="tab flex-1 justify-center !px-1"
            onClick={() => {
              setPicked(name);
              setOver(null);
            }}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="chapter-ways" style={{ "--way": color, width: SIZE }} onPointerLeave={() => setOver(null)}>
        <svg key={subject} viewBox={`0 0 ${SIZE} ${Y + WAYS[0] + 10}`} fill="none" aria-hidden="true" className="block w-full">
          {shown.map((chapter, i) => {
            const r = WAYS[i];
            const share = (weight(chapter) / most) * FULL;
            const solved = Math.min(1, (chapter.solved || 0) / chapter.questions);
            const arc = `M${X} ${Y - r}A${r} ${r} 0 1 1 ${X - 0.01} ${Y - r}`;
            return (
              <g key={chapter.id} data-on={focus?.id === chapter.id} onPointerEnter={() => setOver(chapter.id)} onClick={() => open(chapter)} className="chapter-way">
                <path d={arc} pathLength="1" strokeDasharray={`${FULL} 1`} stroke="var(--border-secondary)" strokeWidth="1.5" />
                <path d={arc} pathLength="1" strokeDasharray={`${share} 2`} className="chapter-line" style={{ animationDelay: `${i * 60}ms` }} />
                {solved > 0 && <path d={arc} pathLength="1" strokeDasharray={`${share * solved} 2`} className="chapter-line chapter-solved" style={{ animationDelay: `${i * 60}ms` }} />}
                <g className="chapter-planet" style={{ "--turn": `${share * 360}deg`, transformOrigin: `${X}px ${Y}px`, animationDelay: `${i * 60}ms` }}><circle cx={X} cy={Y - r} r="5" /></g>
                <path d={arc} pathLength="1" strokeDasharray={`${FULL} 1`} stroke="transparent" strokeWidth="22" />
              </g>
            );
          })}
        </svg>
        <ol>
          {shown.map((chapter, i) => (
            <li key={chapter.id} style={{ top: Y - WAYS[i] - 11.5, width: X - 11 }}>
              <button
                type="button" onClick={() => open(chapter)} onPointerEnter={() => setOver(chapter.id)} onFocus={() => setOver(chapter.id)} onBlur={() => setOver(null)}
                aria-pressed={active === chapter.id} aria-label={`${chapter.name}. ${weightText(chapter.perPaper)}. ${progress(chapter)}`} data-on={focus?.id === chapter.id}
              >
                {shortName(chapter)}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {focus && (
        <div aria-hidden="true" className="text-center">
          <p key={focus.id} className="animate-fade text-sm font-semibold truncate">{focus.name}</p>
          <p className="mt-0.5 text-[13px] text-muted">{weightText(focus.perPaper)}</p>
          <p className="text-[13px] text-faint tabular-nums">{progress(focus)}</p>
        </div>
      )}
      <Link to="/syllabus" className="group mt-3 flex items-center justify-center gap-1.5 text-[13px] font-semibold text-muted hover:text-ink">
        All chapters <ArrowRight size={14} className="text-faint group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </>
  );

  if (isMobileModal) return <Modal open onClose={onClose} title="Important chapters" description="The longer the line, the more JEE Main asks it." size="sm">{content}</Modal>;
  return (
    <section aria-label="Important chapters">
      <h2 className="text-center text-[15px]">Important chapters</h2>
      <p className="mt-0.5 mb-3 text-center text-[13px] text-faint">The longer the line, the more it is asked</p>
      {content}
    </section>
  );
}

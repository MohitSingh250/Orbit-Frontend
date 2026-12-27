import { Link } from "react-router-dom";
import { ArrowRight, Trophy } from "lucide-react";
import { levelName } from "../../utils/levels";
import { subjectStyle } from "../../utils/subjects";
import LevelPath from "./LevelPath";

// A session trains all the basics of a chapter together, or one of the exam levels.
const session = (level) => (level <= 3 ? [1, 2, 3] : level === 4 ? [4] : [5, 6]);

/** The next step on the learning path of every subject. */
export default function NextSteps({ next, chapters, onStart, busy }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {Object.entries(next).map(([subject, step]) => {
        const { color, Icon } = subjectStyle(subject);
        const chapter = step && chapters.find((c) => c.id === step.chapter);
        const started = chapter && chapter.levels.some((l) => l.solved > 0);
        return (
          <li key={subject} className="card flex flex-col p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-muted"><Icon size={16} style={{ color }} /> {subject}</p>
            {chapter ? (
              <>
                <h3 className="mt-2.5 text-[17px] leading-snug"><Link to={`/syllabus/${chapter.id}`} className="hover:text-brand-text transition-colors">{chapter.name}</Link></h3>
                <p className="mt-2 mb-5 flex items-center gap-3 text-[13px] text-muted"><LevelPath levels={chapter.levels} /> {levelName(step.level)}</p>
                <button type="button" disabled={busy} onClick={() => onStart({ chapters: [chapter.id], levels: session(step.level) })} className="btn btn-secondary mt-auto self-start">
                  {started ? "Continue" : "Start"} <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <p className="mt-3 flex items-start gap-3 text-muted"><Trophy size={18} className="mt-0.5 shrink-0 text-medium" /> Every level of every chapter is cleared. Contests are the next test.</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

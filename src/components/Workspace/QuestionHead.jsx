import { Link } from "react-router-dom";
import { PenLine, Shuffle } from "lucide-react";
import Level from "../ui/Level";
import StatusRing from "../ui/StatusRing";

/** The title of a question, with its level, its chapter and the paper it comes from. `onWrite` opens the rough work. */
export default function QuestionHead({ problem, writing, onWrite }) {
  const { chapter, exam, examYear, examSession, topics = [] } = problem;
  const link = "question-fact hover:text-ink hover:border-faint transition-colors";
  return (
    <header>
      <div className="flex items-start gap-3">
        <div className="min-h-9 flex-1 flex flex-wrap items-center gap-2">
          <span className="question-fact"><Level problem={problem} full /></span>
          {chapter && <Link to={`/syllabus/${chapter.id}`} title="Open this chapter" className={link}>{chapter.name}</Link>}
          {topics.filter((topic) => topic.replace("&", "and") !== chapter?.name).map((topic) => <span key={topic} className="question-fact">{topic}</span>)}
          {exam && (
            <Link to={`/problems?${new URLSearchParams({ exam, ...(examYear && { year: examYear }) })}`} title="See more questions from this paper" className={link}>
              {[exam, examYear].filter(Boolean).join(" ")}{examSession && `, ${examSession}`}
            </Link>
          )}
          {problem.variant && <span className="question-fact !text-brand-text"><Shuffle size={14} /> New numbers</span>}
          {problem.solved && <span className="question-fact !text-success"><StatusRing status="solved" size={15} /> Solved</span>}
        </div>
        {onWrite && <button type="button" onClick={onWrite} aria-pressed={writing} aria-label="Rough work" title={writing ? "Close the rough work" : "Rough work"} className="icon-btn icon-btn-outline aria-pressed:!bg-brand aria-pressed:!border-brand aria-pressed:!text-brand-ink"><PenLine size={17} /></button>}
      </div>
      <h1 className="mt-4 text-[25px] sm:text-[32px] leading-[1.14] break-words">{problem.title}</h1>
    </header>
  );
}

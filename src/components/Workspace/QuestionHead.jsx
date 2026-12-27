import { Link } from "react-router-dom";
import Level from "../ui/Level";
import StatusRing from "../ui/StatusRing";

/** The title of a question, with its level, its chapter and the paper it comes from. */
export default function QuestionHead({ problem }) {
  const { chapter, exam, examYear, examSession, topics = [] } = problem;
  const quiet = "text-muted hover:text-ink underline-offset-3 hover:underline transition-colors";
  return (
    <header>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-medium">
        <Level problem={problem} />
        {chapter && <Link to={`/syllabus/${chapter.id}`} title="Open this chapter" className={quiet}>{chapter.name}</Link>}
        {topics.filter((topic) => topic.replace("&", "and") !== chapter?.name).map((topic) => <span key={topic} className="text-muted">{topic}</span>)}
        {exam && (
          <Link to={`/problems?${new URLSearchParams({ exam, ...(examYear && { year: examYear }) })}`} title="See more questions from this paper" className={quiet}>
            {[exam, examYear].filter(Boolean).join(" ")}{examSession && `, ${examSession}`}
          </Link>
        )}
        {problem.solved && <span className="flex items-center gap-1.5 text-success"><StatusRing status="solved" size={15} /> Solved</span>}
      </div>
      <h1 className="mt-2.5 text-[24px] sm:text-[30px] leading-[1.18] break-words">{problem.title}</h1>
    </header>
  );
}

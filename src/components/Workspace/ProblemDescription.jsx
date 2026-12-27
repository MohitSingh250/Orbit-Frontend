import { Link } from "react-router-dom";
import { Archive, Lock } from "lucide-react";
import { solutionOpen } from "../../utils/options";
import Markdown from "../Markdown";
import { FIGURES } from "../figures";
import QuestionFigure from "../figures/QuestionFigure";

const PICTURE = /!\[([^\]]*)\]\((\/figures\/[^)]+)\)/;

/**
 * The words of a question and its drawing. A drawing that moves takes the place of the still picture in the words, and
 * it shows the answer only while the solution is open, so an old question can be tried again.
 */
export default function ProblemDescription({ problem }) {
  const { code, statement = "", locked, retired, chapter } = problem;

  if (locked) {
    return (
      <div className="card mt-8 p-8 text-center">
        <Lock size={24} className="mx-auto mb-3 text-brand-text" />
        <h2 className="text-lg">This is a Premium problem</h2>
        <p className="mt-1 mb-5 text-sm text-muted">Its statement and hints open with Orbit Premium.</p>
        <Link to="/premium" className="btn btn-primary">See Premium</Link>
      </div>
    );
  }

  const moving = Boolean(FIGURES[code]);
  const [still, alt, src] = (moving && statement.match(PICTURE)) || [];
  return (
    <>
      {retired && (
        <p className="notice mt-6 flex items-start gap-3">
          <Archive size={18} className="mt-0.5 shrink-0 text-faint" />
          <span>This question has been retired. You can read it and its solution, but it takes no new answers. {chapter && <Link to={`/syllabus/${chapter.id}`} className="link">Practise {chapter.name}</Link>}</span>
        </p>
      )}
      <Markdown className="mt-5 text-[17px] leading-[1.7] prose-img:my-0">{still ? statement.replace(still, "") : statement}</Markdown>
      {moving && <QuestionFigure code={code} picture={still && { src, alt }} done={solutionOpen(problem)} tried={problem.tried} />}
    </>
  );
}

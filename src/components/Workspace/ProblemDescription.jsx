import { useState } from "react";
import { Link } from "react-router-dom";
import { Archive, ChevronRight, Eye, Lightbulb, Lock } from "lucide-react";
import Markdown from "../Markdown";
import Explanation from "../Explanation";
import Level from "../ui/Level";
import StatusRing from "../ui/StatusRing";
import ProblemTools from "./ProblemTools";

// "B. 24 km/h", or every right option of a question with several.
const answerText = ({ options = [], correctAnswer }) => {
  const right = String(correctAnswer).toLowerCase().split(",").map((id) => id.trim());
  const chosen = options.filter((o) => right.includes(String(o.id).toLowerCase()));
  if (chosen.length > 1) return chosen.map((o) => o.id).join(", ");
  return chosen.length ? `${chosen[0].id}. ${chosen[0].text}` : String(correctAnswer);
};

/** Hints open one at a time, so a student never sees more than they asked for. */
function Hints({ hints }) {
  const [shown, setShown] = useState(0);
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-base">Hints <span className="ml-1 text-sm font-medium text-faint">{shown} of {hints.length} open</span></h2>
      <ol className="space-y-2">
        {hints.slice(0, shown).map((hint, index) => (
          <li key={index} className="animate-pop flex gap-3 p-4 rounded-xl bg-fill">
            <span className="bubble !w-6 !h-6 !text-xs">{index + 1}</span>
            <div className="min-w-0 flex-1"><Markdown className="text-[15px]">{hint.text ?? hint}</Markdown></div>
          </li>
        ))}
      </ol>
      {shown < hints.length && (
        <button type="button" onClick={() => setShown(shown + 1)} className="btn btn-secondary mt-2"><Lightbulb size={16} /> Show hint {shown + 1}</button>
      )}
    </section>
  );
}

export default function ProblemDescription({ problem, isQuestMode, onChange, onReveal }) {
  if (!problem) return null;

  const hasAnswer = problem.correctAnswer !== undefined && problem.correctAnswer !== null && problem.correctAnswer !== "";
  const similar = isQuestMode ? [] : problem.similarProblems || [];

  return (
    <article className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <h1 className="text-[22px] md:text-[26px] leading-tight break-words">{problem.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Level problem={problem} />
        {problem.solved && <span className="flex items-center gap-1.5 text-[13px] font-medium text-success"><StatusRing status="solved" size={15} /> Solved</span>}
        {problem.exam && (
          <Link
            to={`/problems?${new URLSearchParams({ exam: problem.exam, ...(problem.examYear && { year: problem.examYear }) })}`}
            title="See more questions from this paper" className="text-[13px] font-medium text-info hover:underline underline-offset-3"
          >
            {[problem.exam, problem.examYear].filter(Boolean).join(" ")}{problem.examSession && ` · ${problem.examSession}`}
          </Link>
        )}
        <span className="flex flex-wrap gap-1.5">
          {problem.chapter && <Link to={`/syllabus/${problem.chapter.id}`} title="Open this chapter" className="tag hover:text-ink">{problem.chapter.name}</Link>}
          {(problem.topics || []).filter((t) => t !== problem.chapter?.name).map((t) => <span key={t} className="tag">{t}</span>)}
        </span>
      </div>
      <div className="mt-3 pb-3 mb-6 border-b border-line-soft"><ProblemTools problem={problem} onChange={onChange} /></div>

      {problem.locked && (
        <div className="card p-8 text-center">
          <Lock size={24} className="mx-auto mb-3 text-brand-text" />
          <h2 className="text-lg">This is a Premium problem</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Its statement and hints open with Orbit Premium.</p>
          <Link to="/premium" className="btn btn-primary">See Premium</Link>
        </div>
      )}

      {problem.retired && (
        <p className="notice mb-6 flex items-start gap-3">
          <Archive size={18} className="mt-0.5 shrink-0 text-faint" />
          <span>This question has been retired. You can read it and its solution, but it takes no new answers. {problem.chapter && <Link to={`/syllabus/${problem.chapter.id}`} className="link">Practise {problem.chapter.name}</Link>}</span>
        </p>
      )}

      <Markdown className="text-[16px] leading-[1.75]">{problem.statement}</Markdown>

      {(problem.solution || hasAnswer) && (
        <details open={(problem.revealed || problem.retired) && !problem.solved} className="group mt-8 rounded-xl border border-line">
          <summary className="flex items-center gap-2 px-4 py-3.5 text-sm font-semibold list-none [&::-webkit-details-marker]:hidden">
            Answer and solution <ChevronRight size={16} className="ml-auto text-faint transition-transform group-open:rotate-90" />
          </summary>
          <div className="px-4 pb-4 space-y-3 text-[15px]">
            {hasAnswer && <p>Answer: <b className="font-semibold"><Markdown inline>{answerText(problem)}</Markdown></b></p>}
            <Explanation {...problem}><p className="text-muted">There is no written solution yet. See the Solutions tab for methods from other students.</p></Explanation>
          </div>
        </details>
      )}
      {onReveal && problem.attempted && !problem.solved && !problem.revealed && (
        <button type="button" onClick={onReveal} className="btn btn-secondary mt-8"><Eye size={16} /> Show answer and solution</button>
      )}

      {problem.hints?.length > 0 && <Hints hints={problem.hints} />}

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-base">Similar problems</h2>
          <ul className="rounded-xl border border-line divide-y divide-line-soft overflow-hidden">
            {similar.map((p) => (
              <li key={p._id}>
                <Link to={`/problems/${p._id}`} className="flex items-center justify-between gap-4 px-4 py-3 text-sm font-medium hover:bg-fill transition-colors">
                  <span className="min-w-0 truncate">{p.title}</span> <Level problem={p} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

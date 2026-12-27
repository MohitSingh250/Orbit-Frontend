import { useState } from "react";
import ProblemDescription from "./ProblemDescription";
import QuestionFoot from "./QuestionFoot";
import QuestionHead from "./QuestionHead";
import QuestionSkeleton from "./QuestionSkeleton";

/**
 * Two cards: the question on the left, and on the right its answer, the `children`, which stays in sight. On small screens the
 * answer follows the question. `panel` is what another tab shows in place of the question, and without `similar` no other
 * questions are named.
 */
export default function Workspace({ problem, panel, similar = true, onChange, children }) {
  const [writing, setWriting] = useState(false); // Is the rough work open?
  if (!problem) return <main className="workspace"><QuestionSkeleton sides /></main>;

  const { locked } = problem;
  return (
    <main className={`animate-page ${locked ? "question-sheet" : "workspace"}`}>
      <div className={locked ? "" : "workspace-card workspace-question"}>
        <div className="question-body">
          <QuestionHead problem={problem} writing={writing} onWrite={!panel && !locked ? () => setWriting(!writing) : undefined} />
          <div role="tabpanel" hidden={Boolean(panel)} className="flex-1 flex flex-col"><ProblemDescription problem={problem} writing={writing} onClose={() => setWriting(false)} /></div>
          {panel && <div role="tabpanel" className="animate-fade mt-7">{panel}</div>}
        </div>
        {!panel && <QuestionFoot problem={problem} similar={similar ? problem.similarProblems : []} onChange={onChange} />}
      </div>
      {/* Hidden and not removed, so a chosen answer is still there when the student comes back to it. */}
      {!locked && <div className={`workspace-card workspace-answer ${panel ? "max-lg:hidden" : ""}`}>{children}</div>}
    </main>
  );
}

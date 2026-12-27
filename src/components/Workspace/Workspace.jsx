import ProblemDescription from "./ProblemDescription";
import QuestionFoot from "./QuestionFoot";
import QuestionHead from "./QuestionHead";
import QuestionSkeleton from "./QuestionSkeleton";

/**
 * A question on the left and its answer area, the `children`, on the right, where it stays in sight. On small screens the
 * answer follows the question. `panel` is what another tab shows in place of the question, and without `similar` no other
 * questions are named.
 */
export default function Workspace({ problem, panel, similar = true, onChange, children }) {
  if (!problem) return <main className="workspace"><QuestionSkeleton sides /></main>;
  return (
    <main className={`animate-page ${problem.locked ? "question-sheet" : "workspace"}`}>
      <div>
        <div className="workspace-text">
          <QuestionHead problem={problem} />
          <div role="tabpanel" hidden={Boolean(panel)}><ProblemDescription problem={problem} /></div>
          {panel && <div role="tabpanel" className="animate-fade mt-6">{panel}</div>}
        </div>
      </div>
      {/* Hidden and not removed, so a chosen answer is still there when the student comes back to it. */}
      {!problem.locked && <div className={`workspace-answer ${panel ? "max-lg:hidden" : ""}`}><div className="workspace-text">{children}</div></div>}
      {!panel && <QuestionFoot problem={problem} similar={similar ? problem.similarProblems : []} onChange={onChange} />}
    </main>
  );
}

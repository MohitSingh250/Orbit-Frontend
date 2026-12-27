import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Markdown from "../components/Markdown";
import AnswerInput from "../components/Practice/AnswerInput";
import SetSummary from "../components/Practice/SetSummary";
import ReasonPicker from "../components/ReasonPicker";
import Stopwatch from "../components/Workspace/Stopwatch";
import BackLink from "../components/ui/BackLink";
import Difficulty from "../components/ui/Difficulty";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { TYPE_LABEL } from "../utils/contest";
import { shortTime } from "../utils/day";
import { errorMessage } from "../utils/errors";

const VERDICTS = {
  correct: [CheckCircle2, "notice-success", "Correct!"],
  wrong: [XCircle, "notice-error", "Not this time."],
  skipped: [MinusCircle, "", "Skipped. Read the solution, and try it again another day."],
};
const LOOKS = { correct: "!bg-success !border-success !text-canvas", wrong: "!bg-danger !border-danger !text-canvas", skipped: "!bg-fill-hover !border-transparent" };

/** The questions of the set as bubbles of an answer sheet. */
function Bubbles({ questions, index, onOpen }) {
  return (
    <ol aria-label="Questions" className="flex flex-wrap gap-2">
      {questions.map((q, i) => (
        <li key={q._id}>
          <button
            type="button" onClick={() => onOpen(i)} aria-current={i === index ? "step" : undefined} aria-label={`Question ${i + 1}${q.result ? `, ${q.result}` : ""}`}
            className={`bubble ${LOOKS[q.result] || ""} ${i === index ? "outline-2 outline-offset-2 outline-brand" : ""}`}
          >
            {i + 1}
          </button>
        </li>
      ))}
    </ol>
  );
}

function Solution({ question }) {
  const { correctAnswer, solution, inputType } = question;
  if (correctAnswer === undefined) return <p className="mt-5 text-sm text-muted">This question is in a contest right now. Its answer opens here when the contest is over.</p>;
  return (
    <section className="mt-7">
      <h2 className="mb-2 text-lg">Solution</h2>
      {!inputType.startsWith("mcq") && <p className="mb-3">Answer: <b className="font-semibold">{String(correctAnswer)}</b></p>}
      {solution ? <Markdown className="text-[15px] leading-relaxed">{solution}</Markdown> : (
        <p className="text-muted">There is no written solution yet. <Link to={`/problems/${question._id}`} className="link">See how other students solved it</Link></p>
      )}
    </section>
  );
}

export default function PracticeSet() {
  const { id } = useParams();
  const { data: set, error, setData, reload } = useLoaded(`/practice-sets/${id}`);
  const [index, setIndex] = useState(null); // null: the first open question, or the summary when there is none
  const [drafts, setDrafts] = useState({});
  const [sending, setSending] = useState(false);
  const spent = useRef({}); // Milliseconds per question, so a second look at one goes on counting
  const [since, setSince] = useState(() => Date.now());
  const next = useRef(null);

  const questions = set?.questions || [];
  const firstOpen = questions.findIndex((q) => !q.result);
  const current = index ?? (firstOpen === -1 ? "summary" : firstOpen);
  const question = questions[current];
  const questionId = question?._id;

  useEffect(() => {
    if (!questionId) return undefined;
    const times = spent.current;
    const start = Date.now() - (times[questionId] || 0);
    setSince(start);
    window.scrollTo(0, 0);
    return () => {
      times[questionId] = Date.now() - start;
    };
  }, [questionId]);

  // The button for the next question takes the place of the old one, so the keyboard goes on from there.
  const result = question?.result;
  useEffect(() => {
    if (result) next.current?.focus({ preventScroll: true });
  }, [result, questionId]);

  if (error) return <EmptyState title="This practice set did not open" text={error}><Link to="/practice" className="btn btn-primary">Practice sets</Link></EmptyState>;
  if (!set) return <PageSkeleton />;
  if (!questions.length) return <EmptyState title="These questions are gone" text="They were removed from Orbit since you made this set."><Link to="/practice" className="btn btn-primary">Make another set</Link></EmptyState>;

  const patch = (questionId, change) => setData((old) => ({ ...old, questions: old.questions.map((q) => (q._id === questionId ? { ...q, ...change } : q)) }));
  const value = result ? question.answer : drafts[questionId] || "";
  const last = firstOpen === -1;

  const send = async (skip) => {
    if (sending || result) return;
    setSending(true);
    try {
      const { data } = await api.post(`/practice-sets/${id}/answers`, { problemId: questionId, answer: value, skip, seconds: Math.round((Date.now() - since) / 1000) });
      patch(questionId, { ...data, answer: skip ? "" : value });
      setIndex(current); // stay here to read the solution
      if (data.result === "correct") window.dispatchEvent(new Event("orbit:solved"));
    } catch (err) {
      toast.error(errorMessage(err, "Could not check your answer"));
      if (err.response?.status === 409) reload();
    } finally {
      setSending(false);
    }
  };
  const goOn = () => {
    const later = questions.findIndex((q, i) => i > current && !q.result);
    setIndex(later !== -1 ? later : last ? "summary" : firstOpen);
  };

  const [Icon, tone, text] = VERDICTS[result] || [];
  return (
    <div className="flex-1 flex flex-col">
      <main className="animate-page flex-1 w-full max-w-[760px] mx-auto px-4 sm:px-6 pt-6 md:pt-9 pb-10">
        <BackLink to="/practice">Practice sets</BackLink>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-[22px] sm:text-[26px] leading-tight">{set.title}</h1>
          {question && !result && <span className="shrink-0 -mt-0.5"><Stopwatch key={questionId} since={since} /></span>}
        </div>

        {current === "summary" ? <div className="mt-6"><SetSummary set={set} onOpen={setIndex} /></div> : (
          <>
            <div className="mt-5 pb-5 border-b border-line-soft"><Bubbles questions={questions} index={current} onOpen={setIndex} /></div>
            <article key={questionId} className="animate-fade mt-6">
              <p className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
                <span className="font-semibold text-ink">Question {current + 1} of {questions.length}</span>
                <Difficulty level={question.difficulty} />
                <span>{[question.chapter, TYPE_LABEL[question.inputType], question.exam && [question.exam, question.examYear].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
              </p>
              <Markdown className="mb-7 text-[16px] sm:text-[17px] leading-[1.7]">{question.statement}</Markdown>
              <div className={result ? "answers-live" : ""}>
                <AnswerInput question={question} value={value} onChange={(answer) => setDrafts({ ...drafts, [questionId]: answer })} onSend={() => send(false)} closed={Boolean(result)} correctAnswer={question.correctAnswer} />
              </div>

              {result && (
                <div role="status" className={`animate-pop notice ${tone} mt-5 flex items-start gap-3 font-medium`}>
                  <Icon size={19} className="shrink-0 mt-px" />
                  <span>{text}{result !== "skipped" && <span className="block font-normal text-muted">Your time: {shortTime(question.seconds * 1000)}</span>}</span>
                </div>
              )}
              {result === "wrong" && <ReasonPicker key={questionId} problemId={questionId} reason={question.reason} onChange={(reason) => patch(questionId, { reason })} className="mt-6" />}
              {result && <Solution question={question} />}
            </article>
          </>
        )}
      </main>

      {question && (
        <footer className="sticky bottom-0 z-10 bg-canvas border-t border-line">
          <div className="max-w-[760px] mx-auto flex items-center gap-2 px-4 sm:px-6 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
            {result ? (
              <>
                {last && <button type="button" onClick={() => setIndex("summary")} className="btn btn-ghost -ml-3">Summary</button>}
                <button ref={next} type="button" onClick={goOn} className="btn btn-primary min-h-[44px] ml-auto">{last ? (current < questions.length - 1 ? "Back to the summary" : "See how it went") : "Next question"} <ArrowRight size={16} /></button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => send(true)} disabled={sending} className="btn btn-ghost -ml-3">Skip and see the solution</button>
                <button type="button" onClick={() => send(false)} disabled={sending || !value} className="btn btn-primary min-h-[44px] min-w-[128px] ml-auto">{sending ? "Checking…" : "Check answer"}</button>
              </>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}

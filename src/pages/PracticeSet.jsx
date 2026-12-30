import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Markdown from "../components/Markdown";
import Explanation from "../components/Explanation";
import AnswerInput from "../components/Practice/AnswerInput";
import SetPath from "../components/Practice/SetPath";
import SetSummary from "../components/Practice/SetSummary";
import ReasonPicker from "../components/ReasonPicker";
import SubjectArt from "../components/Workspace/SubjectArt";
import QuestionBar from "../components/Workspace/QuestionBar";
import QuestionSkeleton from "../components/Workspace/QuestionSkeleton";
import QuestionClock from "../components/Workspace/QuestionClock";
import Earned from "../components/ui/Earned";
import Level from "../components/ui/Level";
import useLoaded from "../hooks/useLoaded";
import useTitle from "../hooks/useTitle";
import { announceSolved } from "../utils/coins";
import { TYPE_LABEL } from "../utils/contest";
import { shortTime } from "../utils/day";
import { errorMessage } from "../utils/errors";

const VERDICTS = {
  correct: [CheckCircle2, "success", "Correct!"],
  wrong: [XCircle, "error", "Not this time."],
  skipped: [MinusCircle, "info", "Skipped. Read the solution, and try it again another day."],
};
const HEADINGS = { mcq_single: "Choose one answer", mcq_multi: "Choose every correct answer" };
function Solution({ question }) {
  const { correctAnswer, inputType } = question;
  if (correctAnswer === undefined) return <p className="round-solution text-sm text-muted">This question is in a contest right now. Its answer opens here when the contest is over.</p>;
  return (
    <section className="round-solution animate-fade">
      <h2 className="mb-2 text-lg">Solution</h2>
      {!inputType.startsWith("mcq") && <p className="mb-3">Answer: <b className="font-semibold">{String(correctAnswer)}</b></p>}
      <Explanation {...question}>
        <p className="text-muted">There is no written solution yet. <Link to={`/problems/${question._id}`} className="link">See how other students solved it</Link></p>
      </Explanation>
    </section>
  );
}

export default function PracticeSet() {
  const { id } = useParams();
  const { data: set, error, setData, reload } = useLoaded(`/practice-sets/${id}`);
  useTitle(set?.title);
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

  const bar = <QuestionBar back={{ to: "/practice", label: "Practice sets" }}>{question && !result && <QuestionClock key={questionId} since={since} />}</QuestionBar>;
  if (error) return <>{bar}<EmptyState title="This practice set did not open" text={error}><Link to="/practice" className="btn btn-primary">Practice sets</Link></EmptyState></>;
  if (!set) return <>{bar}<main className="workspace"><QuestionSkeleton sides /></main></>;
  if (!questions.length) return <>{bar}<EmptyState title="These questions are gone" text="They were removed from Orbit since you made this set."><Link to="/practice" className="btn btn-primary">Make another set</Link></EmptyState></>;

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
      if (data.result === "correct") announceSolved(data);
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
  if (!question) {
    return (
      <>
        {bar}
        <main className="animate-page mx-auto w-full max-w-[960px] flex-1 px-4 sm:px-6 pt-6 sm:pt-9 pb-14">
          <h1 className="mb-5 text-[24px] sm:text-[30px] leading-[1.18]">{set.title}</h1>
          <SetSummary set={set} onOpen={setIndex} />
        </main>
      </>
    );
  }

  const facts = [question.chapter, TYPE_LABEL[question.inputType], question.variant && "New numbers", question.exam && [question.exam, question.examYear].filter(Boolean).join(" ")].filter(Boolean);
  return (
    <>
      {bar}
      <main className="animate-page workspace round">
        <div className="workspace-card workspace-question">
          <div className="question-body">
            <h1 className="sr-only">{set.title}</h1>
            <SetPath questions={questions} index={current} onOpen={setIndex} />
            <article key={questionId} className="animate-fade">
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="question-fact !border-transparent !bg-fill !text-ink font-semibold">Question {current + 1} of {questions.length}</span>
                <span className="question-fact"><Level problem={question} full /></span>
                {facts.map((fact) => <span key={fact} className="question-fact">{fact}</span>)}
              </div>
              <Markdown className="mt-5 text-[17px] lg:text-[19px] leading-[1.65]">{question.statement}</Markdown>
            </article>
            {!result && !question.statement.includes("](") && <SubjectArt subject={question.subject} />}
          </div>
          {result && <Solution key={questionId} question={question} />}
        </div>

        <section key={questionId} aria-label="Your answer" className="workspace-card workspace-answer">
          <h2 className="mb-4 text-[17px]">{HEADINGS[question.inputType] || "Your answer"}</h2>
          <div className={result ? "answers-live" : ""}>
            <AnswerInput question={question} value={value} onChange={(answer) => setDrafts({ ...drafts, [questionId]: answer })} onSend={() => send(false)} closed={Boolean(result)} correctAnswer={question.correctAnswer} />
          </div>

          <div className="answer-dock" data-tone={tone}>
            <div role="status" className={result ? "" : "sr-only"}>
              {result && (
                <p className="animate-pop flex items-start gap-3 text-[16px] font-semibold">
                  <Icon size={21} className="shrink-0 mt-0.5" />
                  <span>{text}{result !== "skipped" && <span className="block text-[13px] font-normal text-muted">Your time: {shortTime(question.seconds * 1000)}</span>}<Earned coins={question.earned} className="mt-1" /></span>
                </p>
              )}
            </div>
            <div className="answer-actions">
              {result ? (
                <button ref={next} type="button" onClick={goOn} className="btn btn-primary">{last ? (current < questions.length - 1 ? "Back to the summary" : "See how it went") : "Next question"} <ArrowRight size={17} /></button>
              ) : (
                <>
                  <button type="button" onClick={() => send(true)} disabled={sending} title="Skip and see the solution" className="btn btn-ghost">Skip</button>
                  <button type="button" onClick={() => send(false)} disabled={sending || !value} className="btn btn-primary">{sending ? "Checking…" : "Check answer"}</button>
                </>
              )}
            </div>
          </div>
          {result === "wrong" && <ReasonPicker key={questionId} problemId={questionId} reason={question.reason} onChange={(reason) => patch(questionId, { reason })} className="animate-fade mt-6" />}
        </section>
      </main>
    </>
  );
}

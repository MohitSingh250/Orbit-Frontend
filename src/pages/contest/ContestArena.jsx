import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Trophy } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import Markdown from "../../components/Markdown";
import Spinner from "../../components/Spinner";
import ExamScreen from "../../components/Test/ExamScreen";
import { errorMessage } from "../../utils/errors";
import { findParticipant } from "../../utils/contest";

const readSaved = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || null;
  } catch {
    return null;
  }
};

const plainText = (value) => (value === null || value === undefined || value === "" ? "–" : String(value));

export default function ContestArena() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const isVirtual = searchParams.get("mode") === "virtual";
  const storageKey = `arena:${userId}:${contestId}:${isVirtual ? "virtual" : "live"}`;

  const [contest, setContest] = useState(null);
  const [problem, setProblem] = useState(null); // { title, text } when the arena cannot open
  const [answers, setAnswers] = useState({}); // { problemId: answer }
  const [marked, setMarked] = useState({}); // { problemId: true } for review
  const [endsAt, setEndsAt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const autoSubmitted = useRef(false);

  useEffect(() => {
    let current = true;
    setContest(null);
    setProblem(null);
    autoSubmitted.current = false;

    api
      .get(`/contests/${contestId}`)
      .then(({ data }) => {
        if (!current) return;
        const loaded = data.contest;
        const start = new Date(loaded.startTime).getTime();
        const end = new Date(loaded.endTime).getTime();
        const now = Date.now();
        const participant = findParticipant(loaded, userId);

        if (now < start) return setProblem({ title: "This contest has not started yet", text: "Come back when the countdown ends." });
        if (isVirtual && now <= end) return setProblem({ title: "Virtual mode is not open yet", text: "It opens after the live contest ends." });
        if (!isVirtual && participant?.isSubmitted) return setProblem({ title: "You have already submitted this contest" });
        if (!isVirtual && now > end) return setProblem({ title: "This contest has ended", text: "You can still take it in virtual mode." });
        if (!isVirtual && !participant) return setProblem({ title: "You are not registered", text: "Register on the contest page, then enter the arena." });
        if (!loaded.problems?.length) return setProblem({ title: "No problems available", text: "Questions have not been added to this contest." });

        const saved = readSaved(storageKey);
        setAnswers(saved?.answers || {});
        setEndsAt(isVirtual ? saved?.endsAt || now + (end - start) : end);
        setMarked(saved?.marked || {});
        setContest(loaded);
      })
      .catch((err) => current && setProblem({ title: "Could not open the arena", text: errorMessage(err) }));

    return () => {
      current = false;
    };
  }, [contestId, userId, isVirtual, storageKey]);

  // Answers survive a refresh or a closed tab.
  useEffect(() => {
    if (contest && endsAt && !result) localStorage.setItem(storageKey, JSON.stringify({ answers, marked, endsAt }));
  }, [contest, answers, marked, endsAt, result, storageKey]);

  const submit = useCallback(async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { data } = await api.post("/submissions/bulk", {
        contestId,
        isVirtual,
        submissions: Object.entries(answers).map(([problemId, answer]) => ({ problemId, answer })),
      });
      localStorage.removeItem(storageKey);
      setResult(data);
    } catch (err) {
      if (err.response?.status === 409) localStorage.removeItem(storageKey);
      setSubmitError(errorMessage(err, "Submission failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }, [answers, contestId, isVirtual, storageKey]);

  // Submit once, by itself, when the time is up.
  useEffect(() => {
    if (!contest || !endsAt || result) return undefined;
    const timer = setInterval(() => {
      if (Date.now() < endsAt || autoSubmitted.current || submitting) return;
      autoSubmitted.current = true;
      toast("Time is up. Submitting your answers.");
      submit();
    }, 500);
    return () => clearInterval(timer);
  }, [contest, endsAt, result, submitting, submit]);

  if (problem) {
    return (
      <EmptyState title={problem.title} text={problem.text}>
        <Link to={`/contest/${contestId}`} className="mt-3 px-6 py-3 rounded-xl bg-[var(--brand-orange)] text-black font-bold">
          Go to the contest page
        </Link>
      </EmptyState>
    );
  }
  if (!contest) return <Spinner className="min-h-screen" />;

  if (result) {
    return (
      <div className="min-h-screen w-full max-w-3xl mx-auto px-4 py-10">
        <Trophy className="w-10 h-10 mb-4 text-[var(--brand-orange)]" />
        <h1 className="text-2xl font-semibold">{isVirtual ? "Virtual contest finished" : "Contest submitted"}</h1>
        <p className="mt-1 mb-6 text-sm text-[var(--text-secondary)]">
          {isVirtual ? "Virtual attempts do not change your rating or the leaderboard." : "Final ranks and ratings come out after the contest ends."}
        </p>
        <dl className="grid grid-cols-3 gap-3 mb-6">
          {[
            ["Score", `${result.score} / ${result.maxScore}`],
            ["Correct", `${result.solved} / ${result.total}`],
            ["Attempted", result.attempted],
          ].map(([label, value]) => (
            <div key={label} className="p-4 rounded-xl bg-[var(--bg-secondary)]">
              <dt className="text-xs text-[var(--text-tertiary)] mb-1">{label}</dt>
              <dd className="text-lg font-semibold">{String(value).replace("-", "−")}</dd>
            </div>
          ))}
        </dl>
        <Link to={`/contest/${contestId}`} replace className="inline-block mb-8 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] text-[#1a1a1a]">Go to the contest page</Link>
        {result.review && (
          <div className="space-y-2">
            {result.review.map((item, i) => (
              <details key={item.problemId} className="rounded-xl bg-[var(--bg-secondary)] p-4">
                <summary className="cursor-pointer text-sm font-medium">
                  {i + 1}. {item.title}{" "}
                  <span className={item.correct ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}>
                    {item.correct ? "Correct" : item.answer === null ? "Not answered" : "Wrong"}
                  </span>
                  {item.marks !== undefined && <span className="text-[var(--text-tertiary)]"> ({item.marks > 0 ? "+" : ""}{String(item.marks).replace("-", "−")})</span>}
                </summary>
                <div className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                  <p>Your answer: <Markdown inline>{plainText(item.answer)}</Markdown></p>
                  <p>Correct answer: <Markdown inline>{plainText(item.correctAnswer)}</Markdown></p>
                  {item.solution && <Markdown className="prose-sm">{item.solution}</Markdown>}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <ExamScreen
      title={contest.title}
      note={isVirtual ? "Virtual contest" : "Live contest"}
      status="Answers are kept in this browser until you submit"
      questions={contest.problems}
      answers={answers}
      marked={marked}
      endsAt={endsAt}
      marksOf={(problem) => `+${problem.points ?? 1} / ${problem.negativePoints ? `−${problem.negativePoints}` : 0}`}
      onAnswer={(problemId, value) =>
        setAnswers((prev) => {
          const next = { ...prev, [problemId]: value };
          if (!value) delete next[problemId];
          return next;
        })
      }
      onMark={(problemId, value) => setMarked((prev) => ({ ...prev, [problemId]: value }))}
      onQuit={() => {
        const text = "Leave the test? Your answers stay saved in this browser and the clock keeps running. Nothing is submitted until you come back and submit.";
        if (window.confirm(text)) navigate(`/contest/${contestId}`);
      }}
      onSubmit={submit}
      submitting={submitting}
      submitError={submitError}
    />
  );
}

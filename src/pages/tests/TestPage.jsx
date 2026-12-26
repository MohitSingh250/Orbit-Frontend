import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Spinner from "../../components/Spinner";
import ExamScreen from "../../components/Test/ExamScreen";
import TestResult from "../../components/Test/TestResult";
import { errorMessage } from "../../utils/errors";

const SAVE_AFTER = 700;
const RETRY_EVERY = 3000;
const SAVE_TEXT = { saved: "All answers saved", saving: "Saving…", failed: "Not saved yet, trying again" };
const pick = (questions, field) => Object.fromEntries(questions.map((q) => [q._id, q[field]]));

/** One mock test: the exam while it runs, the result afterwards. */
export default function TestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [saveState, setSaveState] = useState("saved");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const unsaved = useRef({}); // question id -> what changed since the last save
  const saving = useRef(false);
  const saveTimer = useRef(null);
  const latest = useRef({});
  latest.current = answers;

  const show = useCallback((data) => {
    unsaved.current = {};
    setTest(data);
    setAnswers(pick(data.questions, "answer"));
    setMarked(pick(data.questions, "marked"));
    setSaveState("saved");
  }, []);

  const load = useCallback(() => api.get(`/tests/${id}`).then((res) => show(res.data)), [id, show]);

  useEffect(() => {
    setTest(null);
    setError(null);
    load().catch((err) => setError(errorMessage(err, "Could not open this test")));
  }, [load]);

  const running = Boolean(test && !test.submittedAt);
  const endsAt = test && new Date(test.endsAt).getTime();

  const save = useCallback(async () => {
    const batch = unsaved.current;
    if (saving.current || Object.keys(batch).length === 0) return;
    unsaved.current = {};
    saving.current = true;
    setSaveState("saving");
    try {
      await api.put(`/tests/${id}/answers`, { answers: Object.entries(batch).map(([problemId, change]) => ({ problemId, ...change })) });
      if (Object.keys(unsaved.current).length === 0) setSaveState("saved");
    } catch (err) {
      if (err.response?.status === 409) {
        load().catch(() => {});
      } else {
        for (const [key, change] of Object.entries(batch)) unsaved.current[key] = { ...change, ...unsaved.current[key] };
        setSaveState("failed");
      }
    } finally {
      saving.current = false;
    }
  }, [id, load]);

  const submit = useCallback(async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const all = Object.entries(latest.current).map(([problemId, answer]) => ({ problemId, answer }));
      const { data } = await api.post(`/tests/${id}/submit`, { answers: all });
      show(data);
      window.scrollTo(0, 0);
    } catch (err) {
      setSubmitError(errorMessage(err, "Could not submit. Try again."));
    } finally {
      setSubmitting(false);
    }
  }, [id, show]);

  useEffect(() => {
    if (!running) return undefined;
    // Normally a save follows each change; this one repeats saves that failed.
    const saver = setInterval(save, RETRY_EVERY);
    const onHide = () => document.visibilityState === "hidden" && save();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(saver);
      clearTimeout(saveTimer.current);
      document.removeEventListener("visibilitychange", onHide);
      save();
    };
  }, [running, save]);

  // Submit by itself when the time is up.
  useEffect(() => {
    if (!running) return undefined;
    let sent = false;
    const timer = setInterval(() => {
      if (sent || Date.now() < endsAt) return;
      sent = true;
      toast("Time is up. Submitting your answers.");
      submit();
    }, 500);
    return () => clearInterval(timer);
  }, [running, endsAt, submit]);

  if (error) {
    return <EmptyState title="Test unavailable" text={error}><Link to="/tests" className="text-[var(--brand-orange)] font-semibold">All tests</Link></EmptyState>;
  }
  if (!test) return <Spinner />;
  if (!running) return <TestResult test={test} />;

  const change = (problemId, patch) => {
    unsaved.current[problemId] = { ...unsaved.current[problemId], ...patch };
    setSaveState("saving");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(save, SAVE_AFTER);
  };
  const { marking } = test;
  const marksOf = (q) => {
    const wrong = q.inputType === "mcq_single" ? marking.wrong : marking.wrongNumeric;
    return `+${marking.correct} / ${wrong ? `−${wrong}` : 0}`;
  };

  return (
    <ExamScreen
      title={test.title}
      status={SAVE_TEXT[saveState]}
      questions={test.questions}
      answers={answers}
      marked={marked}
      endsAt={endsAt}
      marksOf={marksOf}
      onAnswer={(problemId, answer) => {
        setAnswers((prev) => ({ ...prev, [problemId]: answer }));
        change(problemId, { answer });
      }}
      onMark={(problemId, value) => {
        setMarked((prev) => ({ ...prev, [problemId]: value }));
        change(problemId, { marked: value });
      }}
      onQuit={() => {
        if (window.confirm("Leave the test? Your answers are saved, but the clock keeps running.")) navigate("/tests");
      }}
      onSubmit={submit}
      submitting={submitting}
      submitError={submitError}
    />
  );
}

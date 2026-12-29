import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import EmptyState from "../EmptyState";
import ExamScreen from "./ExamScreen";
import { AuthContext } from "../../context/AuthContext";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { saveRunning } from "../../utils/runningPaper";

const SAVE_AFTER = 700;
const RETRY_EVERY = 3000;
const HEARTBEAT_EVERY = 60000; // also brings news of extra time
const GRACE = 25000; // the server accepts the last answers for 30 seconds after the end
const WARN_AT = [30, 10, 5]; // minutes before the end
const SAVE_TEXT = { saved: ["All answers saved", "bg-success"], saving: ["Saving…", "bg-brand"], failed: ["Not sent yet", "bg-danger"] };

const pick = (questions, field) => Object.fromEntries(questions.map((q) => [q._id, q[field]]));
const toLocalClock = ({ endsAt, serverNow }) => new Date(endsAt).getTime() + Date.now() - new Date(serverNow).getTime();
const readBackup = (key, sessionId) => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    return saved?.sessionId === sessionId ? saved.changes : {};
  } catch {
    return {};
  }
};

/** The running paper. The server holds the answers and the clock; this keeps both in step with the screen. `length` is the time of the contest. */
export default function ExamRoom({ contestId, paper, length, onReopen, onFinished }) {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { entryId, sessionId, virtual, questions } = paper;
  const backupKey = `contest-unsaved:${entryId}`;
  const placeKey = `contest-place:${entryId}`;
  // After a refresh the paper opens at the question where it was left; on another device at the last one that was looked at.
  const [start] = useState(() => sessionStorage.getItem(placeKey) || questions.findLast((q) => q.seconds > 0)?._id);
  const [restored] = useState(() => readBackup(backupKey, sessionId));
  const [answers, setAnswers] = useState(() => ({ ...pick(questions, "answer"), ...Object.fromEntries(Object.entries(restored).filter(([, c]) => c.answer !== undefined).map(([id, c]) => [id, c.answer])) }));
  const [marked, setMarked] = useState(() => pick(questions, "marked"));
  const [endsAt, setEndsAt] = useState(() => toLocalClock(paper));
  const [saveState, setSaveState] = useState("saved");
  const [closed, setClosed] = useState(null);
  const [away, setAway] = useState(paper.away.count);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const latest = useRef({});
  latest.current = { answers, marked, endsAt };
  const unsaved = useRef(restored); // question id -> what changed since the last save
  const saving = useRef(false);
  const handingIn = useRef(false);
  const saveTimer = useRef(null);
  const awayTotal = useRef({ ...paper.away });
  const seconds = useRef(pick(questions, "seconds"));
  const watching = useRef({ id: null, since: null }); // the question on the screen, and since when
  const [startedAt] = useState(() => Date.now() - (new Date(paper.serverNow) - new Date(paper.startedAt)));
  const visits = useRef([]); // for the replay: what the server does not have yet. The last one is still going on.

  const countTime = useCallback(() => {
    const { id, since } = watching.current;
    if (!since) return;
    const passed = (Date.now() - since) / 1000;
    if (id) {
      seconds.current[id] += passed;
      visits.current.at(-1).seconds += passed;
    }
    watching.current.since = Date.now();
  }, []);
  const timeOf = (id) => Math.round(seconds.current[id]);
  const watch = useCallback((id) => {
    watching.current = { id, since: Date.now() };
    if (id) visits.current.push({ problemId: id, at: (Date.now() - startedAt) / 1000, seconds: 0 });
  }, [startedAt]);

  const onQuestion = useCallback((id) => {
    countTime();
    const before = watching.current.id;
    if (before) unsaved.current[before] = { ...unsaved.current[before] }; // sends its time with the next save
    watch(id);
    sessionStorage.setItem(placeKey, id);
  }, [countTime, placeKey, watch]);

  const save = useCallback(async (heartbeat = false) => {
    const changes = unsaved.current;
    if (saving.current || handingIn.current || (!heartbeat && !Object.keys(changes).length)) return;
    countTime();
    const { id } = watching.current;
    const batch = id ? { ...changes, [id]: { ...changes[id] } } : changes;
    const sent = visits.current.slice(0, -1);
    unsaved.current = {};
    saving.current = true;
    try {
      const { data } = await api.put(`/contests/entries/${entryId}`, {
        sessionId, away: awayTotal.current, visits: visits.current, answers: Object.entries(batch).map(([problemId, change]) => ({ problemId, ...change, seconds: timeOf(problemId) })),
      });
      visits.current = visits.current.filter((visit) => !sent.includes(visit));
      const end = toLocalClock(data);
      if (Math.abs(end - latest.current.endsAt) > 2000) {
        if (end - latest.current.endsAt > 30000) toast("The organisers gave everyone more time.");
        setEndsAt(end);
      }
      if (!Object.keys(unsaved.current).length) {
        sessionStorage.removeItem(backupKey);
        setSaveState("saved");
      }
    } catch (err) {
      if ([403, 404, 409].includes(err.response?.status)) {
        if (!handingIn.current) setClosed(errorMessage(err));
      } else {
        for (const [key, change] of Object.entries(changes)) unsaved.current[key] = { ...change, ...unsaved.current[key] };
        setSaveState("failed");
      }
    } finally {
      saving.current = false;
    }
  }, [backupKey, countTime, entryId, sessionId]);

  const change = (problemId, patch) => {
    unsaved.current[problemId] = { ...unsaved.current[problemId], ...patch };
    sessionStorage.setItem(backupKey, JSON.stringify({ sessionId, changes: unsaved.current }));
    setSaveState("saving");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(save, SAVE_AFTER);
  };

  const submit = useCallback(async () => {
    if (handingIn.current) return false;
    handingIn.current = true;
    setSubmitting(true);
    setSubmitError(null);
    countTime();
    try {
      const now = latest.current;
      await api.post(`/contests/entries/${entryId}/submit`, {
        sessionId, away: awayTotal.current, visits: visits.current,
        answers: Object.keys(now.answers).map((problemId) => ({ problemId, answer: now.answers[problemId], marked: Boolean(now.marked[problemId]), seconds: timeOf(problemId) })),
      });
      sessionStorage.removeItem(backupKey);
      sessionStorage.removeItem(placeKey);
      onFinished(entryId);
      return true;
    } catch (err) {
      handingIn.current = false;
      setSubmitting(false);
      if ([403, 404, 409].includes(err.response?.status)) setClosed(errorMessage(err));
      else setSubmitError(errorMessage(err, "Could not submit. Try again."));
      return false;
    }
  }, [backupKey, countTime, entryId, onFinished, placeKey, sessionId]);

  useEffect(() => {
    if (closed) return undefined;
    // Normally a save follows each change; this one repeats saves that failed.
    let last = Date.now();
    const saver = setInterval(() => {
      const quiet = Date.now() - last >= HEARTBEAT_EVERY;
      if (quiet || Object.keys(unsaved.current).length) last = Date.now();
      save(quiet);
    }, RETRY_EVERY);

    let left = null;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        countTime();
        watching.current.since = null;
        left = Date.now();
        save();
      } else {
        if (left) watch(watching.current.id);
        if (left && !virtual) {
          const total = awayTotal.current;
          awayTotal.current = { count: total.count + 1, seconds: Math.round(total.seconds + (Date.now() - left) / 1000) };
          setAway(total.count + 1);
          save(true);
        }
        left = null;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(saver);
      clearTimeout(saveTimer.current);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [closed, countTime, save, virtual, watch]);

  // Other pages show that this clock is running, until the paper is handed in.
  useEffect(() => {
    if (!closed) saveRunning({ userId: user?._id, contestId, title: paper.title, virtual, endsAt });
  }, [closed, contestId, endsAt, paper.title, user?._id, virtual]);

  // The real exam room calls out the last minutes too.
  useEffect(() => {
    const timers = WARN_AT.map((minutes) => [minutes, endsAt - minutes * 60000 - Date.now()]).filter(([, wait]) => wait > 0)
      .map(([minutes, wait]) => setTimeout(() => toast(`${minutes} minutes left`, { icon: "⏱", id: "time-left" }), wait));
    return () => timers.forEach(clearTimeout);
  }, [endsAt]);

  // Hands the paper in when the time is up. Without a connection the answers saved so far count.
  useEffect(() => {
    if (closed) return undefined;
    let nextTry = 0;
    const timer = setInterval(async () => {
      const now = Date.now();
      if (now < endsAt || now < nextTry || handingIn.current) return;
      if (!nextTry) toast("Time is up. Submitting your answers.");
      nextTry = now + RETRY_EVERY;
      if (!(await submit()) && Date.now() > endsAt + GRACE) onFinished(entryId);
    }, 500);
    return () => clearInterval(timer);
  }, [closed, endsAt, entryId, onFinished, submit]);

  if (closed) {
    return (
      <EmptyState title="This page is no longer writing your paper" text={`${closed}. Everything saved before that is safe.`}>
        <button onClick={onReopen} className="btn btn-primary">Continue here</button>
        <button onClick={() => navigate(`/contest/${contestId}`)} className="btn btn-secondary">Contest page</button>
      </EmptyState>
    );
  }

  return (
    <ExamScreen
      start={start}
      title={paper.title}
      virtual={virtual}
      status={SAVE_TEXT[saveState]}
      notice={saveState === "failed" ? "You are offline. Go on working, your answers are kept here and sent when you are back." : !virtual && away > 0 && `You left this page ${away === 1 ? "once" : `${away} times`}. The organisers can see that. Stay here until you submit.`}
      noCopy={!virtual}
      questions={questions}
      answers={answers}
      marked={marked}
      endsAt={endsAt}
      length={length}
      onQuestion={onQuestion}
      onAnswer={(problemId, answer) => {
        setAnswers((prev) => ({ ...prev, [problemId]: answer }));
        change(problemId, { answer });
      }}
      onMark={(problemId, value) => {
        setMarked((prev) => ({ ...prev, [problemId]: value }));
        change(problemId, { marked: value });
      }}
      onQuit={async () => {
        const leave = await confirmAction({ title: "Leave the paper?", text: "Your answers are saved, but the clock keeps running. You can come back until the time is up.", action: "Leave" });
        if (!leave || handingIn.current) return; // the time can run out while the question is open
        await save();
        navigate(`/contest/${contestId}`);
      }}
      onSubmit={submit}
      submitting={submitting}
      submitError={submitError}
    />
  );
}

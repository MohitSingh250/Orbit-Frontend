import { useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import useLoginGuard from "./useLoginGuard";

const successText = (data) => {
  const percent = Math.round(data.fasterThan ?? 0);
  return percent > 0 ? `Correct! Faster than ${percent}% of students.` : "Correct!";
};

/** Loads one problem with the user's submissions, submits answers to it and can reveal its answer. */
export default function useProblem(id) {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const requireLogin = useLoginGuard();
  const [problem, setProblem] = useState(null);
  const [error, setError] = useState(null);
  const [answer, setAnswer] = useState("");
  const [msg, setMsg] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const loadSubmissions = useCallback(async () => {
    if (!userId) return setSubmissions([]);
    try {
      const res = await api.get(`/submissions/problem/${id}`);
      setSubmissions(res.data);
    } catch (err) {
      console.error("Could not load submissions:", err);
    }
  }, [id, userId]);

  useEffect(() => {
    let current = true;
    setProblem(null);
    setError(null);
    setAnswer("");
    setMsg(null);
    setSubmissions([]);
    api
      .get(`/problems/${id}`)
      .then((res) => {
        if (!current) return;
        setProblem(res.data);
        setStartedAt(Date.now());
      })
      .catch((err) => current && setError(errorMessage(err, "Could not load this problem")));
    loadSubmissions();
    return () => {
      current = false;
    };
  }, [id, loadSubmissions]);

  /** Resolves to the server's answer, or null when nothing was submitted. */
  const submit = async () => {
    if (submitting || !requireLogin("Sign in to submit your answer")) return null;
    if (!String(answer).trim()) {
      setMsg({ type: "error", text: "Enter an answer first" });
      return null;
    }
    setMsg(null);
    setSubmitting(true);
    try {
      const { data } = await api.post("/submissions", {
        problemId: id,
        answer,
        timeTakenMs: Date.now() - startedAt,
      });
      setMsg(
        data.manual ? { type: "info", text: "Saved. This answer is checked by hand." }
        : data.correct ? { type: "success", text: successText(data) }
        : { type: "error", text: "Not right yet", wrong: true }
      );
      setProblem((p) => ({
        ...p,
        attempted: true,
        ...(data.correct && { solved: true, solution: data.solution || p.solution, correctAnswer: p.correctAnswer ?? answer }),
      }));
      if (data.correct) window.dispatchEvent(new Event("orbit:solved"));
      loadSubmissions();
      return data;
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err, "Submit failed") });
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  /** Shows the answer and the solution of a problem the user has tried. Resolves to true when they are shown. */
  const reveal = async () => {
    const sure = await confirmAction({ title: "Show the answer and solution?", text: "If this is today's problem, it will not earn coins afterwards.", action: "Show the answer" });
    if (!sure) return false;
    try {
      const { data } = await api.post(`/problems/${id}/reveal`);
      setProblem((p) => ({ ...p, ...data, revealed: true }));
      return true;
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err, "Could not show the solution") });
      return false;
    }
  };

  return { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt };
}

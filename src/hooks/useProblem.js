import { useCallback, useContext, useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { announceSolved } from "../utils/coins";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import useLoginGuard from "./useLoginGuard";

const successText = (data) => {
  const percent = Math.round(data.fasterThan ?? 0);
  return percent > 0 ? `Correct! Faster than ${percent}% of students.` : "Correct!";
};

/**
 * Loads one problem with the user's submissions, submits answers to it and can reveal its answer. With `numbers` it is that
 * version of the question, which has other numbers.
 */
export default function useProblem(id, numbers) {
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
      .get(`/problems/${id}`, { params: { numbers: numbers || undefined } })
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
  }, [id, numbers, loadSubmissions]);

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
        variant: problem.variant,
        answer,
        timeTakenMs: Date.now() - startedAt,
      });
      setMsg(
        data.manual ? { type: "info", text: "Saved. This answer is checked by hand." }
        : data.correct ? { type: "success", text: successText(data), earned: data.earned }
        : { type: "error", text: "Wrong answer, try again", wrong: true }
      );
      setProblem((p) => ({
        ...p,
        attempted: true,
        tried: answer, // For the drawing, which can show where it leads
        ...(data.correct && { solved: true, justSolved: true, solutionOpen: true, solution: data.solution, formulas: data.formulas, mistake: data.mistake, correctAnswer: data.correctAnswer ?? answer }),
      }));
      if (data.correct) announceSolved(data);
      loadSubmissions();
      return data;
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err, "Submit failed") });
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  /** Shows the answer and the solution of a problem the user has tried. */
  const reveal = async () => {
    const sure = await confirmAction({ title: "Show the answer and solution?", text: "This problem will not earn coins afterwards.", action: "Show the answer" });
    if (!sure) return;
    try {
      const { data } = await api.post(`/problems/${id}/reveal`, { variant: problem.variant });
      setProblem((p) => ({ ...p, ...data, revealed: true, solutionOpen: true }));
    } catch (err) {
      setMsg({ type: "error", text: errorMessage(err, "Could not show the solution") });
    }
  };

  return { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt };
}

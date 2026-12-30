import { useEffect, useState } from "react";
import Modal from "./Modal";
import { setConfirmHandler } from "../../utils/confirm";

/** Shows the questions of confirmAction(). Mounted once, in App. */
export default function ConfirmHost() {
  const [question, setQuestion] = useState(null);

  useEffect(() => {
    setConfirmHandler((options) => new Promise((resolve) => setQuestion({ ...options, resolve, before: document.activeElement })));
    return () => setConfirmHandler(null);
  }, []);

  const answer = (value) => {
    question.resolve(value);
    question.before?.focus?.();
    setQuestion(null);
  };
  if (!question) return null;
  return (
    <Modal
      open size="sm" title={question.title} onClose={() => answer(false)} bodyClassName={question.text ? "px-5 sm:px-6 py-5 text-sm text-muted" : "hidden"}
      footer={(
        <>
          <button className="btn btn-ghost" onClick={() => answer(false)}>Cancel</button>
          <button autoFocus className={`btn ${question.danger ? "btn-danger" : "btn-primary"}`} onClick={() => answer(true)}>{question.action || "Continue"}</button>
        </>
      )}
    >
      {question.text}
    </Modal>
  );
}

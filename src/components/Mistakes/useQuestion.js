import { useEffect, useRef, useState } from "react";
import api from "../../api";

/** The words of a question and the last wrong answer to it. */
async function load(id) {
  const [{ data: question }, answers] = await Promise.all([api.get(`/problems/${id}`), api.get(`/submissions/problem/${id}`).then((res) => res.data).catch(() => [])]);
  const wrong = answers.filter((a) => !a.isCorrect && a.answer).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const chosen = String(wrong?.answer ?? "").split(",").map((part) => question.options?.find((o) => o.id === part.trim())?.text ?? part).join(", ");
  return { statement: question.locked ? "" : question.statement, chosen, took: wrong?.timeTakenMs };
}

/** The question with this id, or null until it is there. The one `after` it is loaded too, so that it is ready when its turn comes. */
export default function useQuestion(id, after) {
  const [known, setKnown] = useState({}); // Problem id -> its question
  const asked = useRef(new Set());

  useEffect(() => {
    for (const next of [id, after]) {
      if (!next || asked.current.has(next)) continue;
      asked.current.add(next);
      load(next).catch(() => ({ failed: true })).then((question) => setKnown((old) => ({ ...old, [next]: question })));
    }
  }, [id, after]);

  return known[id] || null;
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, SkipForward, Undo2 } from "lucide-react";
import api from "../../api";
import { timeAgo } from "../../utils/format";
import { REASON_LIST, REASONS } from "../../utils/mistakes";
import { subjectStyle } from "../../utils/subjects";
import Markdown from "../Markdown";
import Skeleton from "../ui/Skeleton";

/** The words of a question and the last wrong answer to it. */
async function loadQuestion(id) {
  const [{ data: question }, answers] = await Promise.all([api.get(`/problems/${id}`), api.get(`/submissions/problem/${id}`).then((res) => res.data).catch(() => [])]);
  const wrong = answers.filter((a) => !a.isCorrect && a.answer).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const chosen = String(wrong?.answer ?? "").split(",").map((part) => question.options?.find((o) => o.id === part.trim())?.text ?? part).join(", ");
  return { statement: question.locked ? "" : question.statement, chosen, took: wrong?.timeTakenMs };
}

const howLong = (ms) => (ms >= 90000 ? `${Math.round(ms / 60000)} min` : `${Math.max(1, Math.round(ms / 1000))} s`);

function Card({ item: { problem, chapter, wrong, lastWrongAt }, question, ...rest }) {
  const { color, Icon } = subjectStyle(problem.subject);
  return (
    <article {...rest}>
      <p className="flex items-center gap-2 text-[13px] text-muted">
        <Icon size={15} style={{ color }} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{chapter?.name || problem.subject || "Other"}</span>
        <span className="ml-auto shrink-0 text-faint">{wrong > 1 ? `wrong ${wrong} times, last ` : ""}{timeAgo(lastWrongAt)}</span>
      </p>
      <h3 className="mt-2 text-[17px] leading-snug"><Link to={`/problems/${problem._id}`} className="group hover:text-brand-text transition-colors">{problem.title} <ArrowUpRight size={15} className="inline -mt-0.5 text-faint" /></Link></h3>
      <div className="deck-words">
        {question ? <Markdown className="text-[15px] leading-relaxed">{question.statement}</Markdown> : <span aria-label="Loading the question" className="block space-y-2.5 pt-1.5"><Skeleton className="h-3.5 w-full" /><Skeleton className="h-3.5 w-11/12" /><Skeleton className="h-3.5 w-3/5" /></span>}
      </div>
      <p className="mt-auto pt-3 flex items-center gap-2 min-h-[36px] text-sm text-muted">
        {question?.chosen && <><span className="shrink-0">You answered</span> <b className="min-w-0 truncate font-semibold text-danger"><Markdown inline>{question.chosen}</Markdown></b></>}
        {question?.took > 0 && <span className="shrink-0 text-faint">after {howLong(question.took)}</span>}
      </p>
    </article>
  );
}

/**
 * The mistakes without a reason as a stack of cards. The student says for the one on top what went wrong, it flies away and the next one is there.
 * `items` are all mistakes; `onReason(item, reason)` saves a reason, or takes it away again with null.
 */
export default function MistakeDeck({ items, onReason }) {
  const [later, setLater] = useState([]); // Problem ids that were put under the stack
  const [known, setKnown] = useState({}); // Problem id -> its question
  const [gone, setGone] = useState(null); // The card that flies away
  const [last, setLast] = useState(null); // The mistake that was sorted last, and its reason
  const asked = useRef(new Set());

  const open = items.filter((item) => !item.reason).sort((a, b) => later.indexOf(a.problem._id) - later.indexOf(b.problem._id));
  const [top, after] = open;
  const topId = top?.problem._id;
  const afterId = after?.problem._id;

  useEffect(() => {
    for (const id of [topId, afterId]) {
      if (!id || asked.current.has(id)) continue;
      asked.current.add(id);
      loadQuestion(id).catch(() => ({})).then((question) => setKnown((old) => ({ ...old, [id]: question })));
    }
  }, [topId, afterId]);

  const leave = (way) => setGone({ item: top, question: known[topId], way });
  const sort = (reason) => {
    leave("sorted");
    setLast({ item: top, reason });
    onReason(top, reason);
  };
  const undo = () => {
    onReason(last.item, null);
    setLater(later.filter((id) => id !== last.item.problem._id));
    setLast(null);
  };
  const putLater = () => {
    leave("later");
    setLater([...later.filter((id) => id !== topId), topId]);
  };

  return (
    <section aria-label="Sort your mistakes" className="card flex flex-col p-4 sm:p-5">
      <header className="mb-3 flex items-center gap-2 min-h-[36px]">
        <h2 className="text-lg mr-auto">What went wrong?</h2>
        <span className="text-[13px] text-faint tabular-nums">{open.length} to sort</span>
        {last && <button type="button" onClick={undo} title="Undo" aria-label={`Undo ${last.item.problem.title}`} className="icon-btn"><Undo2 size={17} /></button>}
        {open.length > 1 && <button type="button" onClick={putLater} title="Later" aria-label="Sort this one later" className="icon-btn"><SkipForward size={17} /></button>}
      </header>
      <div className="deck" data-cards={Math.min(3, open.length)}>
        {top ? <Card key={topId} item={top} question={known[topId]} className="deck-card" /> : (
          <div className="deck-card items-center justify-center text-center">
            <p className="text-lg font-semibold">Every mistake has its reason</p>
            <p className="mt-1 max-w-[40ch] text-sm text-muted">New ones wait here after your next practice.</p>
          </div>
        )}
        {gone && <Card key={`gone ${gone.item.problem._id}`} item={gone.item} question={gone.question} aria-hidden="true" inert className="deck-card deck-gone" data-way={gone.way} onAnimationEnd={() => setGone(null)} />}
      </div>
      <div role="group" aria-label="Reasons" className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {REASON_LIST.map(({ id, Icon, short, label }) => (
          <button key={id} type="button" disabled={!top} onClick={() => sort(id)} title={label} aria-label={label} className="deck-reason"><Icon size={17} aria-hidden="true" /> {short}</button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-[40px] text-[13px] text-muted text-pretty">{last ? REASONS[last.reason].tip : "Choose the reason for the card on top. The pattern shows what costs you the most marks."}</p>
    </section>
  );
}

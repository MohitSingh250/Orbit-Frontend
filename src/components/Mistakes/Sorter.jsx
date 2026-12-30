import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, SkipForward, Undo2 } from "lucide-react";
import { shortTime } from "../../utils/day";
import { timeAgo } from "../../utils/format";
import { REASONS } from "../../utils/mistakes";
import { subjectStyle } from "../../utils/subjects";
import Markdown from "../Markdown";
import Skeleton from "../ui/Skeleton";
import { idOf } from "./log";
import useQuestion from "./useQuestion";

function Question({ item: { problem, chapter, wrong, lastWrongAt }, question }) {
  const { color, Icon } = subjectStyle(problem.subject);
  return (
    <article className="mk-question">
      <p className="mk-about"><Icon size={15} style={{ color }} aria-hidden="true" /> <span>{chapter?.name || problem.subject || "Other"}</span> <time dateTime={lastWrongAt}>{wrong > 1 ? `wrong ${wrong} times, last ` : ""}{timeAgo(lastWrongAt)}</time></p>
      <h3><Link to={`/problems/${problem._id}`}>{problem.title} <ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
      <div className="mk-words" tabIndex={question?.statement?.length > 400 ? 0 : undefined}>
        {!question && <><Skeleton className="h-3.5 w-full" /><Skeleton className="h-3.5 w-11/12" /><Skeleton className="h-3.5 w-3/5" /></>}
        {question?.statement && <Markdown className="text-[15px] leading-relaxed">{question.statement}</Markdown>}
        {question && !question.statement && <p>{question.failed ? "The words of this question did not load. " : ""}Open it to read it again.</p>}
      </div>
      {(question?.chosen || question?.took > 0) && (
        <p className="mk-given">
          {question.chosen ? <>You answered <b><Markdown inline>{question.chosen}</Markdown></b></> : "You answered"}{question.took > 0 && ` after ${shortTime(question.took)}`}
        </p>
      )}
    </article>
  );
}

/**
 * The questions without a reason, one after the other. `open` are all that are left, `last` is the one that was sorted last: { item, reason }.
 * The answers are the lines of the list, which come in as `children`.
 */
export default function Sorter({ open, last, onLater, onUndo, onClose, children }) {
  const [top, after] = open;
  const question = useQuestion(top && idOf(top), after && idOf(after));
  const heading = useRef(null);
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    const { top } = heading.current.getBoundingClientRect();
    if (top < 60 || top > 160) heading.current.scrollIntoView(); // On a phone the answers need the room
  }, []);

  return (
    <>
      <header className="mk-head">
        <h2 ref={heading} tabIndex={-1}>{top ? "What went wrong here?" : "Every mistake has its reason"}</h2>
        {top && <span className="mk-count">{open.length} left</span>}
        <button type="button" className="btn btn-sm btn-ghost" onClick={onClose}>{top ? "Close" : "Done"}</button>
      </header>
      {top && <Question key={idOf(top)} item={top} question={question} />}
      {top ? (
        <>
          <div className="mk-ask">
            <p>Choose the reason<span className="mk-beside">, here or on the ring</span>.</p>
            {open.length > 1 && <button type="button" className="btn btn-sm btn-ghost" onClick={onLater}>Later <SkipForward size={14} aria-hidden="true" /></button>}
          </div>
          {children}
        </>
      ) : <p className="mk-tip">New ones wait here after your next practice.</p>}
      <div className="mk-after">
        <p aria-live="polite">{last && <span key={idOf(last.item)}><b>{last.item.problem.title}</b> is now under <b>{REASONS[last.reason].label}</b>.</span>}</p>
        {last && <button type="button" className="btn btn-sm btn-secondary" onClick={onUndo}><Undo2 size={14} aria-hidden="true" /> Undo</button>}
      </div>
      <p className="mk-advice" aria-live="polite">{last && REASONS[last.reason].tip}</p>
    </>
  );
}

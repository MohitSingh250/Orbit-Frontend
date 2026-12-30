import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { LINES } from "./log";

/** Sign, name and numbers of one reason. */
function Line({ id, cost, inMarks, note }) {
  const { Icon, label } = LINES[id];
  return (
    <>
      <Icon size={19} aria-hidden="true" />
      <span className="mk-name"><span><b>{label}</b><i aria-hidden="true" /></span>{note && <small>{note}</small>}</span>
      <span className="mk-numbers" aria-hidden="true">
        {inMarks && <b key={`m ${cost.marks}`}>{cost.marks}</b>}
        <span key={`q ${cost.questions}`}>{cost.questions}</span>
      </span>
      <span className="sr-only">{inMarks && `${plural(cost.marks, "mark")}, `}{plural(cost.questions, "question")}</span>
    </>
  );
}

/** The words above the numbers. */
export const Columns = ({ inMarks }) => <p className="mk-numbers mk-columns" aria-hidden="true">{inMarks && <span>Marks</span>}<span>Questions</span></p>;

/**
 * All reasons as one list. A click on a line unfolds it in place, `panel(id)` is what comes out. With `onAnswer` the lines are the answers
 * to "What went wrong?" instead. `start` is [id, words] of the line to begin with.
 */
export default function ReasonLines({ order, costs: { inMarks, of }, chosen, near, start, onNear, onChoose, onAnswer, panel }) {
  const [shown, setShown] = useState(chosen);
  const [leaving, setLeaving] = useState(null); // The line that folds up while another one unfolds
  const heads = useRef({});
  const clicked = useRef(false);
  if (shown !== chosen) {
    setShown(chosen);
    setLeaving(lessMotion() ? null : shown);
  }

  // The line that was clicked stays in sight when a long one above it folds up.
  useEffect(() => {
    if (!clicked.current) return undefined;
    clicked.current = false;
    const look = setTimeout(() => {
      const head = heads.current[chosen];
      if (head) head.scrollIntoView({ block: "nearest", behavior: lessMotion() ? "auto" : "smooth" });
    }, lessMotion() ? 0 : 320);
    return () => clearTimeout(look);
  }, [chosen]);

  const lines = onAnswer ? order.filter((id) => id !== "none") : [...order, "all"];
  return (
    <ul className="mk-lines" data-answers={onAnswer ? "" : undefined}>
      {lines.map((id) => {
        const open = !onAnswer && chosen === id;
        const hover = { onPointerEnter: (e) => e.pointerType === "mouse" && onNear(id), onPointerLeave: () => onNear(null) };
        const line = <Line id={id} cost={of[id]} inMarks={inMarks} note={!onAnswer && start?.[0] === id ? start[1] : null} />;
        return (
          <li key={id} data-id={id} data-open={open || undefined} data-near={near === id || undefined}>
            {onAnswer ? <button type="button" className="mk-line" onClick={() => onAnswer(id)} {...hover}>{line}</button> : (
              <h3 ref={(el) => { heads.current[id] = el; }}>
                <button type="button" className="mk-line" aria-expanded={open} disabled={!of[id].questions} onClick={() => { clicked.current = true; onChoose(open ? null : id); }} {...hover}>
                  {line}<ChevronDown size={16} aria-hidden="true" className="mk-fold" />
                </button>
              </h3>
            )}
            {(open || leaving === id) && !onAnswer && (
              <div className="mk-unfold" data-leaving={!open || undefined} inert={!open} onAnimationEnd={(e) => e.target === e.currentTarget && !open && setLeaving(null)}>
                <div>{panel(id)}</div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

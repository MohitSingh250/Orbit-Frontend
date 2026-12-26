import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Clock, LayoutGrid, LogOut, X } from "lucide-react";
import CountdownTimer from "../CountdownTimer";
import Markdown from "../Markdown";

const TYPE_LABEL = { mcq_single: "Single correct", numeric: "Numerical value", expression: "Expression", manual: "Written answer" };
const INK = "text-[#1a1a1a]";

// The five states of the JEE question palette. Shape and symbol differ too, not only the colour.
const STATES = [
  { id: "answered", label: "Answered", style: `bg-[var(--color-success)] ${INK} rounded-t-lg` },
  { id: "skipped", label: "Not answered", style: `bg-[var(--color-error)] ${INK} rounded-b-lg` },
  { id: "new", label: "Not visited", style: "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] rounded-md" },
  { id: "marked", label: "Marked for review", style: `bg-[var(--accent-purple)] ${INK} rounded-full` },
  { id: "markedAnswered", label: "Answered and marked", style: `bg-[var(--accent-purple)] ${INK} rounded-full` },
];
const styleOf = Object.fromEntries(STATES.map((s) => [s.id, s.style]));

function Bubble({ state, current, children, ...props }) {
  const Tag = props.onClick ? "button" : "span";
  return (
    <Tag {...props} className={`relative w-9 h-9 shrink-0 flex items-center justify-center text-xs font-bold ${styleOf[state]} ${current ? "ring-2 ring-offset-2 ring-[var(--text-primary)] ring-offset-[var(--bg-secondary)]" : ""}`}>
      {children}
      {state === "markedAnswered" && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[var(--color-success)] border-2 border-[var(--bg-secondary)]" />}
    </Tag>
  );
}

/**
 * The exam room used by mock tests and contests.
 * `answers` and `marked` are objects by question id. `marksOf(question)` gives the marking text.
 */
export default function ExamScreen({ title, note, questions, answers, marked = {}, onAnswer, onMark, endsAt, marksOf, status, onQuit, onSubmit, submitting, submitError }) {
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState({});
  const [paletteOpen, setPaletteOpen] = useState(false);
  const scroller = useRef(null);
  const summary = useRef(null);
  const question = questions[index];

  useEffect(() => {
    setVisited((prev) => (prev[question._id] ? prev : { ...prev, [question._id]: true }));
    scroller.current?.scrollTo(0, 0);
  }, [question._id]);

  const groups = useMemo(() => {
    const bySubject = new Map();
    questions.forEach((q, i) => {
      const subject = q.subject || "Questions";
      if (!bySubject.has(subject)) bySubject.set(subject, []);
      bySubject.get(subject).push({ ...q, index: i });
    });
    return [...bySubject];
  }, [questions]);

  const stateOf = (q) => {
    const answered = Boolean(answers[q._id]);
    if (marked[q._id]) return answered ? "markedAnswered" : "marked";
    return answered ? "answered" : visited[q._id] ? "skipped" : "new";
  };
  const counts = Object.fromEntries(STATES.map((s) => [s.id, 0]));
  questions.forEach((q) => (counts[stateOf(q)] += 1));
  const answeredCount = counts.answered + counts.markedAnswered;

  const go = (next) => {
    setIndex(Math.min(questions.length - 1, Math.max(0, next)));
    setPaletteOpen(false);
  };
  const last = index === questions.length - 1;
  const subject = question.subject || "Questions";
  const value = answers[question._id] || "";
  const bigButton = "h-10 px-3 sm:px-4 rounded-lg text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="h-14 shrink-0 px-3 sm:px-5 flex items-center gap-3 bg-[var(--bg-secondary)] border-b border-[var(--border-primary)]">
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-semibold truncate">{title}</h1>
          {(note || status) && <p className="text-xs text-[var(--text-tertiary)] truncate">{[note, status].filter(Boolean).join(" · ")}</p>}
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] text-sm font-semibold" aria-label="Time left">
          <Clock size={16} className="text-[var(--brand-orange)]" /> <CountdownTimer target={endsAt} />
        </div>
        <button onClick={() => setPaletteOpen(true)} aria-label="Question palette" className="lg:hidden p-2 rounded-lg bg-[var(--bg-tertiary)]"><LayoutGrid size={18} /></button>
        <button onClick={onQuit} className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"><LogOut size={16} /> Leave</button>
      </header>

      <div className="flex-1 flex min-h-0">
        <main className="flex-1 min-w-0 flex flex-col">
          {groups.length > 1 && (
            <div role="tablist" className="shrink-0 flex gap-1 px-3 sm:px-5 pt-2 overflow-x-auto border-b border-[var(--border-primary)]">
              {groups.map(([name, list]) => (
                <button
                  key={name} role="tab" aria-selected={name === subject} onClick={() => go(list[0].index)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 ${name === subject ? "border-[var(--brand-orange)]" : "border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"}`}
                >
                  {name} <span className="text-xs text-[var(--text-tertiary)]">{list.filter((q) => answers[q._id]).length}/{list.length}</span>
                </button>
              ))}
            </div>
          )}

          <div ref={scroller} className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto p-4 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-4 mb-6 border-b border-[var(--border-primary)] text-xs text-[var(--text-tertiary)]">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">Question {index + 1}</h2>
                <span>{TYPE_LABEL[question.inputType] || "Answer"}</span>
                {marksOf && <span className="sm:ml-auto">Marks: <b className="text-[var(--text-primary)]">{marksOf(question)}</b></span>}
              </div>

              <Markdown className="text-base leading-relaxed mb-8">{question.statement}</Markdown>

              {question.inputType === "mcq_single" ? (
                <div role="radiogroup" aria-label="Options" className="space-y-3">
                  {question.options?.map((option) => {
                    const chosen = value === option.id;
                    return (
                      <button
                        key={option.id} role="radio" aria-checked={chosen} onClick={() => onAnswer(question._id, option.id)}
                        className={`w-full flex items-center gap-4 p-3.5 rounded-xl border text-left ${chosen ? "border-[var(--brand-orange)] bg-[var(--brand-orange)]/10" : "border-[var(--border-primary)] bg-[var(--bg-secondary)] hover:border-[var(--text-tertiary)]"}`}
                      >
                        <span className={`w-7 h-7 shrink-0 rounded-full border flex items-center justify-center text-xs font-bold uppercase ${chosen ? `bg-[var(--brand-orange)] border-[var(--brand-orange)] ${INK}` : "border-[var(--border-primary)] text-[var(--text-secondary)]"}`}>{option.id}</span>
                        <span className="min-w-0"><Markdown inline>{option.text}</Markdown></span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <label className="block max-w-sm">
                  <span className="block text-xs text-[var(--text-tertiary)] mb-2">{question.inputType === "numeric" ? "Type a number" : "Type your answer"}</span>
                  <input
                    value={value} onChange={(e) => onAnswer(question._id, e.target.value)}
                    inputMode={question.inputType === "numeric" ? "decimal" : "text"} autoComplete="off" spellCheck="false"
                    className="w-full px-4 py-3 rounded-xl text-lg font-mono bg-[var(--bg-secondary)] border border-[var(--border-primary)] outline-none focus:border-[var(--brand-orange)]"
                  />
                </label>
              )}
              {value && <button onClick={() => onAnswer(question._id, "")} className="mt-4 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)] underline underline-offset-4">Clear answer</button>}
            </div>
          </div>

          <footer className="shrink-0 px-3 sm:px-5 py-3 flex items-center gap-2 bg-[var(--bg-secondary)] border-t border-[var(--border-primary)]">
            <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous question" className={`${bigButton} bg-[var(--bg-tertiary)]`}><ChevronLeft size={16} /> <span className="hidden sm:inline">Previous</span></button>
            {onMark && (
              <button
                onClick={() => {
                  onMark(question._id, !marked[question._id]);
                  if (!marked[question._id] && !last) go(index + 1);
                }}
                className={`${bigButton} ml-auto bg-[var(--bg-tertiary)]`}
              >
                <Bookmark size={16} className={marked[question._id] ? "fill-current text-[var(--accent-purple)]" : ""} />
                {marked[question._id] ? "Unmark" : <>Mark<span className="hidden sm:inline">for review</span></>}
              </button>
            )}
            {last ? (
              <button onClick={() => summary.current.showModal()} className={`${bigButton} ${onMark ? "" : "ml-auto"} bg-[var(--brand-orange)] ${INK}`}>Finish</button>
            ) : (
              <button onClick={() => go(index + 1)} className={`${bigButton} ${onMark ? "" : "ml-auto"} bg-[var(--brand-orange)] ${INK}`}>Save & next <ChevronRight size={16} /></button>
            )}
          </footer>
        </main>

        {paletteOpen && <div className="lg:hidden fixed inset-0 z-10 bg-black/60" onClick={() => setPaletteOpen(false)} />}
        <aside className={`${paletteOpen ? "flex" : "hidden"} lg:flex fixed lg:static inset-y-0 right-0 z-20 w-[300px] max-w-[88vw] flex-col bg-[var(--bg-secondary)] border-l border-[var(--border-primary)]`}>
          <div className="lg:hidden flex items-center justify-between p-4 border-b border-[var(--border-primary)]">
            <span className="font-semibold">Questions</span>
            <button onClick={() => setPaletteOpen(false)} aria-label="Close" className="p-1.5"><X size={18} /></button>
          </div>
          <ul className="p-4 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs text-[var(--text-secondary)] border-b border-[var(--border-primary)]">
            {STATES.filter((s) => onMark || !s.id.startsWith("marked")).map((s) => (
              <li key={s.id} className="flex items-center gap-2.5"><Bubble state={s.id}>{counts[s.id]}</Bubble> {s.label}</li>
            ))}
          </ul>
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {groups.map(([name, list]) => (
              <div key={name}>
                {groups.length > 1 && <h3 className="text-xs font-semibold text-[var(--text-tertiary)] mb-3">{name}</h3>}
                <div className="grid grid-cols-6 gap-2.5">
                  {list.map((q) => (
                    <Bubble key={q._id} state={stateOf(q)} current={q.index === index} onClick={() => go(q.index)} aria-label={`Question ${q.index + 1}, ${STATES.find((s) => s.id === stateOf(q)).label}`}>{q.index + 1}</Bubble>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-[var(--border-primary)] space-y-2">
            {submitError && <p role="alert" className="text-sm text-[var(--color-error)]">{submitError}</p>}
            <button onClick={() => summary.current.showModal()} disabled={submitting} className={`w-full py-3 rounded-lg text-sm font-bold bg-[var(--brand-orange)] ${INK} disabled:opacity-50`}>{submitting ? "Submitting…" : "Submit test"}</button>
            <button onClick={onQuit} className="lg:hidden w-full py-2.5 rounded-lg text-sm text-[var(--text-secondary)] bg-[var(--bg-tertiary)]">Leave</button>
          </div>
        </aside>
      </div>

      <dialog ref={summary} aria-label="Submit test" className="m-auto w-[min(92vw,420px)] rounded-xl p-6 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-primary)] backdrop:bg-black/60">
        <h2 className="text-lg font-semibold mb-1">Submit the test?</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-5">You answered {answeredCount} of {questions.length} questions. You cannot change answers after this.</p>
        <ul className="space-y-2 mb-6 text-sm">
          {STATES.filter((s) => counts[s.id]).map((s) => <li key={s.id} className="flex justify-between"><span className="text-[var(--text-secondary)]">{s.label}</span><b>{counts[s.id]}</b></li>)}
        </ul>
        <div className="flex gap-3">
          <button onClick={() => summary.current.close()} className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[var(--bg-tertiary)]">Keep going</button>
          <button
            disabled={submitting}
            onClick={() => {
              summary.current.close();
              onSubmit();
            }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] ${INK}`}
          >
            Submit
          </button>
        </div>
      </dialog>
    </div>
  );
}

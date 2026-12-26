import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Clock, LayoutGrid, LogOut, X } from "lucide-react";
import CountdownTimer from "../CountdownTimer";
import Markdown from "../Markdown";
import Modal from "../ui/Modal";
import PaletteBubble from "./PaletteBubble";
import { PALETTE_STATES, TYPE_LABEL, marksText } from "../../utils/contest";

const toggle = (value, id) => {
  const chosen = value ? value.split(",") : [];
  return (chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]).sort().join(",");
};

/**
 * The paper of a contest. `answers` and `marked` are objects by question id.
 * `onQuestion` is told which question is on the screen.
 */
export default function ExamScreen({ title, note, status, notice, questions, answers, marked, onAnswer, onMark, onQuestion, endsAt, onQuit, onSubmit, submitting, submitError, noCopy }) {
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState({});
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const scroller = useRef(null);
  const question = questions[index];

  useEffect(() => {
    setVisited((prev) => (prev[question._id] ? prev : { ...prev, [question._id]: true }));
    scroller.current?.scrollTo(0, 0);
    onQuestion(question._id);
  }, [question._id, onQuestion]);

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
  const counts = Object.fromEntries(PALETTE_STATES.map((s) => [s.id, 0]));
  questions.forEach((q) => (counts[stateOf(q)] += 1));
  const answeredCount = counts.answered + counts.markedAnswered;

  const go = (next) => {
    setIndex(Math.min(questions.length - 1, Math.max(0, next)));
    setPaletteOpen(false);
  };
  const last = index === questions.length - 1;
  const subject = question.subject || "Questions";
  const value = answers[question._id] || "";
  const multi = question.inputType === "mcq_multi";
  const isMarked = Boolean(marked[question._id]);

  return (
    <div onCopy={noCopy ? (e) => e.preventDefault() : undefined} className="fixed inset-0 z-[60] flex flex-col bg-canvas text-ink">
      <header className="h-14 shrink-0 px-3 sm:px-5 flex items-center gap-2 sm:gap-3 bg-surface border-b border-line">
        <div className="min-w-0 flex-1">
          <h1 className="text-[15px] leading-tight truncate">{title}</h1>
          {(note || status) && <p className="text-[13px] leading-tight text-faint truncate">{[note, status].filter(Boolean).join(" · ")}</p>}
        </div>
        <div className="flex items-center gap-2 h-9 px-3 rounded-[10px] bg-fill font-semibold" aria-label="Time left">
          <Clock size={16} className="text-brand-text" /> <CountdownTimer target={endsAt} />
        </div>
        <button onClick={() => setPaletteOpen(true)} aria-label="Question palette" className="lg:hidden icon-btn icon-btn-outline"><LayoutGrid size={18} /></button>
        <button onClick={onQuit} className="hidden lg:inline-flex btn btn-sm btn-ghost"><LogOut size={15} /> Leave</button>
      </header>
      {notice && <p role="status" className="shrink-0 px-3 sm:px-5 py-2 text-sm bg-medium/15 border-b border-line">{notice}</p>}

      <div className="flex-1 flex min-h-0">
        <main className="flex-1 min-w-0 flex flex-col">
          {groups.length > 1 && (
            <div role="tablist" aria-label="Subjects" className="shrink-0 flex px-1 sm:px-3 overflow-x-auto no-scrollbar bg-surface border-b border-line">
              {groups.map(([name, list]) => (
                <button key={name} role="tab" aria-selected={name === subject} onClick={() => go(list[0].index)} className="tab">
                  {name} <span className="text-[13px] text-faint">{list.filter((q) => answers[q._id]).length}/{list.length}</span>
                </button>
              ))}
            </div>
          )}

          <div ref={scroller} className="flex-1 overflow-y-auto">
            <div key={question._id} className="animate-fade max-w-[760px] mx-auto p-4 sm:p-8">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pb-4 mb-6 border-b border-line text-[13px] text-faint">
                <h2 className="text-lg">Question {index + 1}</h2>
                <span>{[question.section, TYPE_LABEL[question.inputType] || "Answer"].filter(Boolean).join(" · ")}</span>
                <span className="sm:ml-auto">Marks <b className="font-semibold text-ink">{marksText(question)}</b></span>
              </div>

              <Markdown className="text-base sm:text-[17px] leading-relaxed mb-8">{question.statement}</Markdown>

              {question.inputType.startsWith("mcq") ? (
                <div role={multi ? "group" : "radiogroup"} aria-label="Options" className="space-y-2.5">
                  {multi && <p className="hint">Choose every correct option.</p>}
                  {question.options?.map((option) => {
                    const chosen = multi ? value.split(",").includes(option.id) : value === option.id;
                    return (
                      <button
                        key={option.id} role={multi ? "checkbox" : "radio"} aria-checked={chosen} data-state={chosen ? "chosen" : undefined}
                        onClick={() => onAnswer(question._id, multi ? toggle(value, option.id) : option.id)} className="option"
                      >
                        <span className={`bubble ${multi ? "!rounded-[8px]" : ""}`}>{String(option.id).toUpperCase()}</span>
                        <span className="min-w-0"><Markdown inline>{option.text}</Markdown></span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <label className="block max-w-sm">
                  <span className="label">{question.inputType === "numeric" ? "Type a number" : "Type your answer"}</span>
                  <input
                    value={value} onChange={(e) => onAnswer(question._id, e.target.value)}
                    inputMode={question.inputType === "numeric" ? "decimal" : "text"} autoComplete="off" spellCheck="false"
                    className="input min-h-[52px] !text-lg font-semibold"
                  />
                </label>
              )}
              {value && <button onClick={() => onAnswer(question._id, "")} className="mt-3 -ml-3 btn btn-sm btn-ghost">Clear answer</button>}
            </div>
          </div>

          <footer className="shrink-0 px-3 sm:px-5 py-3 flex items-center gap-2 bg-surface border-t border-line">
            <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous question" className="btn btn-secondary max-sm:px-3"><ChevronLeft size={17} /> <span className="hidden sm:inline">Previous</span></button>
            <button
              onClick={() => {
                onMark(question._id, !isMarked);
                if (!isMarked && !last) go(index + 1);
              }}
              className="btn btn-secondary ml-auto"
            >
              <Bookmark size={16} className={isMarked ? "fill-current text-violet" : "text-violet"} />
              {isMarked ? "Unmark" : <span>Mark<span className="hidden sm:inline"> for review</span></span>}
            </button>
            {last ? (
              <button onClick={() => setFinishing(true)} className="btn btn-primary">Finish</button>
            ) : (
              <button onClick={() => go(index + 1)} className="btn btn-primary">Save & next <ChevronRight size={17} /></button>
            )}
          </footer>
        </main>

        {paletteOpen && <div className="lg:hidden fixed inset-0 z-10 bg-overlay animate-fade" onClick={() => setPaletteOpen(false)} />}
        <aside aria-label="Question palette" style={{ "--from": "100%" }} className={`${paletteOpen ? "flex animate-drawer" : "hidden"} lg:flex lg:animate-none fixed lg:static inset-y-0 right-0 z-20 w-[312px] max-w-[88vw] flex-col bg-surface border-l border-line`}>
          <div className="lg:hidden flex items-center justify-between pl-4 pr-2 h-14 border-b border-line">
            <span className="font-semibold">Questions</span>
            <button onClick={() => setPaletteOpen(false)} aria-label="Close" className="icon-btn"><X size={18} /></button>
          </div>
          <ul className="p-4 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13px] leading-tight text-muted border-b border-line">
            {PALETTE_STATES.map((s) => (
              <li key={s.id} className="flex items-center gap-2.5"><PaletteBubble state={s.id}>{counts[s.id]}</PaletteBubble> {s.label}</li>
            ))}
          </ul>
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {groups.map(([name, list]) => (
              <div key={name}>
                {groups.length > 1 && <h3 className="text-sm mb-3">{name}</h3>}
                <div className="grid grid-cols-6 gap-2.5">
                  {list.map((q) => (
                    <PaletteBubble key={q._id} state={stateOf(q)} current={q.index === index} onClick={() => go(q.index)} aria-label={`Question ${q.index + 1}, ${PALETTE_STATES.find((s) => s.id === stateOf(q)).label}`}>{q.index + 1}</PaletteBubble>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-line space-y-2">
            {submitError && <p role="alert" className="notice notice-error">{submitError}</p>}
            <button onClick={() => setFinishing(true)} disabled={submitting} className="btn btn-primary w-full min-h-[44px]">{submitting ? "Submitting…" : "Submit paper"}</button>
            <button onClick={onQuit} className="lg:hidden btn btn-ghost w-full">Leave</button>
          </div>
        </aside>
      </div>

      <Modal
        open={finishing} onClose={() => setFinishing(false)} size="sm" title="Submit the paper?"
        description={`You answered ${answeredCount} of ${questions.length} questions. You cannot change answers after this.`}
        footer={(
          <>
            <button onClick={() => setFinishing(false)} className="btn btn-ghost">Keep going</button>
            <button
              disabled={submitting}
              onClick={() => {
                setFinishing(false);
                onSubmit();
              }}
              className="btn btn-primary"
            >
              Submit
            </button>
          </>
        )}
      >
        <ul className="space-y-2.5 text-sm">
          {PALETTE_STATES.filter((s) => counts[s.id]).map((s) => (
            <li key={s.id} className="flex items-center gap-3"><PaletteBubble state={s.id}>{counts[s.id]}</PaletteBubble> {s.label}</li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}

import { X } from "lucide-react";
import Bar from "../ui/Bar";
import PaletteBubble from "./PaletteBubble";
import { PALETTE_STATES } from "../../utils/contest";
import { subjectStyle } from "../../utils/subjects";

const LABEL = Object.fromEntries(PALETTE_STATES.map((state) => [state.id, state.label]));

/** Every question of the paper with its state, the key to the shapes, and the way out. A click on the key goes to the next question of that kind. On small screens it is a drawer. */
export default function ExamPalette({ groups, stateOf, counts, answered, total, index, onGo, open, onClose, submitting, submitError, onSubmit, onQuit }) {
  const all = groups.flatMap(([, list]) => list);
  const goToNext = (state) => {
    const same = all.filter((q) => stateOf(q) === state);
    onGo((same.find((q) => q.index > index) || same[0]).index);
  };
  return (
    <>
      {open && <div className="lg:hidden fixed inset-0 z-10 bg-overlay animate-fade" onClick={onClose} />}
      <aside aria-label="Question palette" style={{ "--from": "100%" }} className={`exam-palette ${open ? "flex animate-drawer" : "hidden"} lg:flex lg:animate-none`}>
        <div className="px-4 pt-4 pb-4 border-b border-line-soft">
          <div className="flex items-center justify-between gap-3 mb-3 max-lg:-mt-1.5">
            <p className="text-sm text-muted"><b className="text-lg font-semibold text-ink tabular-nums">{answered}</b> of {total} answered</p>
            <button onClick={onClose} aria-label="Close" className="lg:hidden icon-btn -mr-2"><X size={18} /></button>
          </div>
          <Bar value={answered / total} color="var(--color-success)" label={`${answered} of ${total} questions answered`} />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 [scrollbar-width:thin]">
          {groups.map(([name, list]) => {
            const { Icon, color } = subjectStyle(name);
            return (
              <div key={name}>
                {groups.length > 1 && <h3 className="flex items-center gap-2 mb-3 text-sm"><Icon size={15} style={{ color }} /> {name}</h3>}
                <div className="grid grid-cols-6 gap-2">
                  {list.map((q) => (
                    <PaletteBubble key={q._id} state={stateOf(q)} current={q.index === index} onClick={() => onGo(q.index)} aria-label={`Question ${q.index + 1}, ${LABEL[stateOf(q)]}`}>{q.index + 1}</PaletteBubble>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <ul aria-label="What the shapes mean" className="px-2 py-2 border-t border-line-soft text-[13px] text-muted">
          {PALETTE_STATES.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button" disabled={!counts[id]} onClick={() => goToNext(id)} title={counts[id] ? "Go to the next one" : undefined}
                className="w-full flex items-center gap-2.5 min-h-[30px] px-2 rounded-lg text-left disabled:opacity-55 enabled:hover:bg-fill enabled:hover:text-ink transition-colors"
              >
                <PaletteBubble small state={id} /> {label} <span className="ml-auto font-semibold text-ink tabular-nums">{counts[id]}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="p-4 pt-0 space-y-2">
          {submitError && <p role="alert" className="notice notice-error">{submitError}</p>}
          <button onClick={onSubmit} disabled={submitting} className="btn btn-secondary w-full min-h-[44px]">{submitting ? "Submitting…" : "Submit paper"}</button>
          <button onClick={onQuit} className="lg:hidden btn btn-ghost w-full">Leave</button>
        </div>
      </aside>
    </>
  );
}

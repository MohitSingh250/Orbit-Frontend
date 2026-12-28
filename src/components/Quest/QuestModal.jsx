import { Check } from "lucide-react";
import Modal from "../ui/Modal";

/** What waits in one level. `problems` holds whether each one is solved; a click on a bubble opens that problem. */
export default function QuestModal({ isOpen, onClose, onOpen, title, place, color, problems = [] }) {
  const solved = problems.filter(Boolean).length;
  const next = Math.max(0, problems.indexOf(false));
  const all = solved === problems.length;
  return (
    <Modal
      open={isOpen} onClose={onClose} size="sm" title={title || "Ready to begin?"} description={place}
      footer={(
        <>
          <button onClick={onClose} className="btn btn-ghost">Maybe later</button>
          <button onClick={() => onOpen(next)} className="btn btn-primary">{solved === 0 ? "Start" : all ? "Practise again" : "Continue"}</button>
        </>
      )}
    >
      {problems.length > 0 && (
        <div className="stagger flex flex-wrap justify-center gap-2.5 py-1" style={{ "--quest": color }}>
          {problems.map((done, i) => (
            <button
              key={i} type="button" onClick={() => onOpen(i)} aria-label={`Problem ${i + 1}, ${done ? "solved" : "not solved"}`}
              data-state={done ? "done" : i === next ? "open" : "ready"} className="stop-planet stop-problem"
            >
              {done ? <Check size={18} strokeWidth={3} /> : i + 1}
            </button>
          ))}
        </div>
      )}
      <p className="mt-4 text-center text-sm text-muted text-balance">
        {all ? "All solved. Choose any problem to practise it again." : solved ? `${solved} of ${problems.length} solved. Finish the rest to open the next level.` : "Solve every problem here to open the next level."}
      </p>
    </Modal>
  );
}

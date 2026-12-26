import Modal from "../ui/Modal";

/** What waits in one level. `problems` holds whether each one is solved; a click on a bubble opens that problem. */
export default function QuestModal({ isOpen, onClose, onOpen, title, problems = [] }) {
  const solved = problems.filter(Boolean).length;
  const next = Math.max(0, problems.indexOf(false));
  return (
    <Modal
      open={isOpen} onClose={onClose} size="sm" title={title || "Ready to begin?"}
      footer={(
        <>
          <button onClick={onClose} className="btn btn-ghost">Maybe later</button>
          <button onClick={() => onOpen(next)} className="btn btn-primary">{solved === 0 ? "Start" : solved < problems.length ? "Continue" : "Practise again"}</button>
        </>
      )}
    >
      <p className="text-muted">Solve every problem in this level to complete it and open the next one.</p>
      {problems.length > 0 && (
        <>
          <div className="stagger mt-5 flex flex-wrap items-center gap-2">
            {problems.map((done, i) => (
              <button
                key={i} type="button" onClick={() => onOpen(i)} aria-label={`Problem ${i + 1}, ${done ? "solved" : "not solved"}`}
                className={`bubble transition !w-10 !h-10 hover:scale-110 ${done ? "!bg-success !border-success !text-canvas" : i === next ? "!border-brand !text-ink" : "hover:!border-ink hover:!text-ink"}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-faint">{solved} of {problems.length} solved. Choose any problem to open it.</p>
        </>
      )}
    </Modal>
  );
}

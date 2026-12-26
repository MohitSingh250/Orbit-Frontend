import Modal from "../ui/Modal";

export default function QuestModal({ isOpen, onClose, onConfirm, title, problems = 0, solved = 0 }) {
  return (
    <Modal
      open={isOpen} onClose={onClose} size="sm" title={title || "Ready to begin?"}
      footer={(
        <>
          <button onClick={onClose} className="btn btn-ghost">Maybe later</button>
          <button onClick={onConfirm} className="btn btn-primary">{solved > 0 && solved < problems ? "Continue" : "Start"}</button>
        </>
      )}
    >
      <p className="text-muted">Solve every problem in this level to complete it and open the next one.</p>
      {problems > 0 && (
        <div className="mt-5 flex items-center gap-2" role="img" aria-label={`${solved} of ${problems} problems solved`}>
          {Array.from({ length: problems }, (_, i) => (
            <span key={i} className={`bubble ${i < solved ? "!bg-success !border-success !text-canvas" : ""}`}>{i + 1}</span>
          ))}
        </div>
      )}
    </Modal>
  );
}

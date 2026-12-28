import Count from "../ui/Count";
import Modal from "../ui/Modal";

const RAYS = 12;
const STAR = "M0 -7L2 -2.3L7 -2L3.2 1.3L4.4 6.2L0 3.5L-4.4 6.2L-3.2 1.3L-7 -2L-2 -2.3Z";

/** A chest that opens: the capsule splits in two and its stars fly out. `reward` is { stars, total, last }. */
export default function ChestOpen({ reward, onClose }) {
  return (
    <Modal
      open={reward !== null} onClose={onClose} size="sm" title={reward?.last ? "Quest complete" : "Chest opened"}
      footer={<button type="button" onClick={onClose} className="btn btn-primary w-full min-h-[44px]">{reward?.last ? "See the whole map" : "Fly on"}</button>}
    >
      {reward && (
        <div className="text-center">
          <svg viewBox="-150 -92 300 172" fill="none" aria-hidden="true" className="chest mx-auto w-full max-w-[300px]">
            {Array.from({ length: RAYS }, (_, i) => {
              const angle = Math.PI + ((i + 0.5) / RAYS) * Math.PI;
              const far = i % 2 ? 84 : 122;
              return (
                <g key={i} className="chest-star" style={{ "--x": `${Math.round(far * Math.cos(angle))}px`, "--y": `${Math.round(far * 0.66 * Math.sin(angle)) - 4}px`, "--turn": `${i % 2 ? 160 : -200}deg`, animationDelay: `${420 + (i % 4) * 60}ms` }}>
                  <path d={STAR} fill="var(--gold)" transform={`scale(${i % 3 ? 1 : 1.5})`} />
                </g>
              );
            })}
            <ellipse cy="66" rx="62" ry="7" fill="var(--text-tertiary)" opacity="0.18" />
            <ellipse cy="14" rx="46" ry="11" fill="var(--gold-ink)" />
            <ellipse cy="14" rx="34" ry="7" fill="var(--gold-light)" className="chest-light" />
            <path d="M-50 14A50 46 0 0 0 50 14A50 12 0 0 1 -50 14Z" fill="var(--gold)" stroke="var(--gold-dark)" strokeWidth="2" strokeLinejoin="round" />
            <path d="M-27 45A60 60 0 0 0 27 45" stroke="var(--gold-dark)" strokeWidth="2" opacity="0.6" />
            <g className="chest-lid">
              <path d="M-50 14A50 46 0 0 1 50 14A50 12 0 0 1 -50 14Z" fill="var(--gold)" stroke="var(--gold-dark)" strokeWidth="2" strokeLinejoin="round" />
              <path d="M-32 -8A40 34 0 0 1 -6 -25" stroke="var(--gold-light)" strokeWidth="5" strokeLinecap="round" />
              <circle cy="24" r="8" fill="var(--gold-light)" stroke="var(--gold-dark)" strokeWidth="2" />
            </g>
          </svg>
          <p className="mt-2 text-[30px] leading-tight font-bold tracking-tight">+<Count value={reward.stars} from={0} /> stars</p>
          <p className="mt-1 text-sm text-muted">{reward.last ? "Every level is done. This world shines from now on." : `You have ${reward.total} in this quest now.`}</p>
        </div>
      )}
    </Modal>
  );
}

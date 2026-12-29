import { useRef } from "react";
import Count from "../ui/Count";

export const LEAST = 5;
export const MOST = 30;
const RING = 94;
const TURN = (2 * Math.PI) / MOST;
const MINUTES = 180 / 75; // For one question in JEE Main
const KEYS = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5, Home: -MOST, End: MOST };

const spot = (i, r = RING) => [r * Math.sin(i * TURN), -r * Math.cos(i * TURN)];
const within = (size) => Math.min(MOST, Math.max(LEAST, size));

/**
 * How many questions a set has, as a dial: one dot is one question, and the planet can be pulled round.
 * `mix` holds [colour, share] for each subject and paints the dots. Dots after `free` are golden, because they need Premium.
 */
export default function SetDial({ size, mix, free = MOST, onChange }) {
  const dial = useRef(null);
  const pull = (e) => {
    const box = dial.current.getBoundingClientRect();
    const angle = Math.atan2(e.clientX - box.left - box.width / 2, -(e.clientY - box.top - box.height / 2));
    const next = Math.round((angle < 0 ? angle + 2 * Math.PI : angle) / TURN) || MOST;
    // The planet stops at the ends instead of jumping over the top.
    if (e.type === "pointermove" && Math.abs(next - size) > MOST / 2) return;
    onChange(within(next));
  };
  const total = mix.reduce((sum, [, share]) => sum + share, 0);
  const colourOf = (i) => {
    let left = ((i - 0.5) / size) * total;
    return (mix.find(([, share]) => (left -= share) <= 0) || mix[mix.length - 1])[0];
  };
  const [x, y] = spot(size);

  return (
    <div className="relative mx-auto w-[236px] h-[236px]">
      <svg
        ref={dial} viewBox="-118 -118 236 236" fill="none" className="set-dial" role="slider" tabIndex={0} aria-label="How many questions"
        aria-valuemin={LEAST} aria-valuemax={MOST} aria-valuenow={size} aria-valuetext={`${size} questions`}
        onKeyDown={(e) => {
          if (!KEYS[e.key]) return;
          e.preventDefault();
          onChange(within(size + KEYS[e.key]));
        }}
      >
        <circle r={RING} stroke="var(--border-primary)" strokeWidth="1" />
        {Array.from({ length: MOST }, (_, k) => k + 1).map((i) => {
          const [cx, cy] = spot(i);
          return <circle key={i} cx={cx} cy={cy} r={i <= size ? 5.5 : 3} fill={i <= size ? colourOf(i) : i > free ? "color-mix(in srgb, var(--gold) 62%, var(--bg-secondary))" : "var(--border-primary)"} className="set-dot" />;
        })}
        <circle
          r={RING} stroke="transparent" strokeWidth="42" className="set-grip"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pull(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pull(e)}
        />
        <g className="pointer-events-none">
          <circle cx={x} cy={y} r="12" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="4" />
        </g>
      </svg>
      <p aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <b className="text-[52px] leading-none font-bold tracking-[-0.03em] tabular-nums"><Count value={size} /></b>
        <span className="mt-1 text-sm text-muted">questions</span>
        <span className="mt-0.5 text-[13px] text-faint">{Math.round(size * MINUTES)} min in the exam</span>
      </p>
    </div>
  );
}

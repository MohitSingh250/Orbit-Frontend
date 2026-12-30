import { memo, useId, useRef } from "react";
import useWidth from "../../hooks/useWidth";
import { MAX_MARKS } from "../../utils/rank";
import { SCALES } from "./scales";
import "./slide.css";

const HIGH = 252;
const PLATE = 86; // The plate with the names of the scales
const END = 26;
const LONG = 1080; // On a small screen the rule stays long and moves under the glass
const GLASS = 104;
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -MAX_MARKS, End: MAX_MARKS };
const FONT = { fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 650, textAnchor: "middle" }; // Written on the elements, because the copy under the glass does not see the css
const within = (marks) => Math.min(MAX_MARKS, Math.max(0, Math.round(marks)));

/** The lines and numbers of one scale. They hang from `y`, or stand on it with `up`. Numbers that would touch are left out. */
function Scale({ lines, x, y, up, ink }) {
  let last = -99;
  return (
    <g>
      <path stroke={ink} d={lines.map(({ at, high }) => `M${x(at).toFixed(1)} ${y}v${up ? -high : high}`).join("")} strokeWidth="1.2" />
      {lines.map(({ at, text }) => {
        if (!text || x(at) - last < 12 + text.length * 7) return null;
        last = x(at);
        return <text key={text} x={x(at)} y={y + (up ? -21 : 29)} fill={ink} {...FONT}>{text}</text>;
      })}
    </g>
  );
}

/** The rule without its glass. It is drawn twice, the second time larger under the glass. */
const Body = memo(function Body({ long, id }) {
  const x = (marks) => PLATE + END + (marks / MAX_MARKS) * (long - PLATE - 2 * END);
  return (
    <g id={id}>
      <rect x="0" y="26" width={long} height="188" rx="9" fill={`url(#${id}wood)`} />
      <rect x="0" y="27" width={long} height="1.5" fill="#fff" opacity="0.16" />
      <rect x="6" y="36" width={long - 12} height="168" fill={`url(#${id}bone)`} />
      <rect x="6" y="92" width={long - 12} height="56" fill="#262120" />
      <path d={`M6 92H${long - 6}M6 148H${long - 6}`} stroke="#000" strokeOpacity="0.55" strokeWidth="2" />
      <path d={`M6 93.6H${long - 6}`} stroke="#fff" strokeOpacity="0.12" />
      <Scale lines={SCALES.marks} x={x} y={91} up ink="#2c2017" />
      <Scale lines={SCALES.percentiles} x={x} y={93} ink="#f3e8d5" />
      <Scale lines={SCALES.ranks} x={x} y={149} ink="#2c2017" />
      <rect x={long - 13} y="22" width="13" height="196" rx="3" fill={`url(#${id}brass)`} />
      {[36, 204].map((y) => <circle key={y} cx={long - 6.5} cy={y} r="3" fill="#6d4a17" />)}
    </g>
  );
});

/**
 * A slide rule that turns marks into a percentile and a rank: all three stand in one line under the glass. The glass can be
 * pulled; on a small screen the rule moves and the glass stays. `goal` is { marks, text } and gets a small pointer.
 */
export default function SlideRule({ marks, goal, text, onChange }) {
  const frame = useRef(null);
  const hand = useRef(null);
  const width = useWidth(frame);
  const id = `slide${useId().replace(/\W/g, "")}`;
  const small = width < 760;
  const long = small ? LONG : width;
  const step = (long - PLATE - 2 * END) / MAX_MARKS; // Pixels for one mark
  const at = PLATE + END + marks * step;
  const glass = small ? (width + PLATE) / 2 : at;
  const shift = glass - at;
  const goalAt = goal && PLATE + END + goal.marks * step + shift;

  const pull = (e) => {
    const { left } = frame.current.getBoundingClientRect();
    if (small) onChange(within(hand.current.marks - (e.clientX - hand.current.x) / step));
    else onChange(within((e.clientX - left - PLATE - END) / step));
  };

  return (
    <div ref={frame} className="slide" style={{ height: HIGH }}>
      {width > 0 && (
        <svg
          width={width} height={HIGH} fill="none" role="slider" tabIndex={0} aria-label="Your marks" aria-valuemin={0} aria-valuemax={MAX_MARKS} aria-valuenow={marks} aria-valuetext={text}
          onPointerDown={(e) => {
            if (e.button > 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            hand.current = { x: e.clientX, marks };
            pull(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pull(e)}
          onKeyDown={(e) => {
            if (!KEYS[e.key]) return;
            e.preventDefault();
            onChange(within(marks + KEYS[e.key]));
          }}
        >
          <defs>
            <linearGradient id={`${id}wood`} x2="0" y2="1"><stop stopColor="#8a5535" /><stop offset="0.12" stopColor="#6b3f27" /><stop offset="1" stopColor="#4a2917" /></linearGradient>
            <linearGradient id={`${id}bone`} x2="0" y2="1"><stop stopColor="#e6d8be" /><stop offset="0.2" stopColor="#f6eddc" /><stop offset="1" stopColor="#e9dcc3" /></linearGradient>
            <linearGradient id={`${id}brass`} x2="0" y2="1"><stop stopColor="#f3d694" /><stop offset="0.45" stopColor="#c89443" /><stop offset="1" stopColor="#8b6124" /></linearGradient>
            <linearGradient id={`${id}shine`} x2="1" y2="0"><stop stopColor="#fff" stopOpacity="0.2" /><stop offset="0.25" stopColor="#fff" stopOpacity="0.04" /><stop offset="0.8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.12" /></linearGradient>
            <clipPath id={`${id}glass`}><rect x={glass - GLASS / 2} y="26" width={GLASS} height="188" /></clipPath>
          </defs>

          <g transform={`translate(${shift})`}><Body long={long} id={id} /></g>

          <rect x="0" y="22" width={PLATE} height="196" rx="5" fill={`url(#${id}brass)`} />
          <path d="M8 92H78M8 148H78" stroke="#6d4a17" strokeOpacity="0.5" />
          <g {...FONT} fontWeight={750} fill="#3a2508"><text x={PLATE / 2} y="68">Marks</text><text x={PLATE / 2} y="124">Percentile</text><text x={PLATE / 2} y="181">Rank</text></g>

          {goal && goalAt > PLATE && goalAt < width - 4 && (
            <g className="slide-goal" style={{ transform: `translateX(${goalAt}px)` }}>
              <path d="M0 216l7 12h-14z" fill="var(--text-primary)" />
              <text y="244" {...FONT} fill="var(--text-primary)" textAnchor={goalAt > width - 40 ? "end" : "middle"} x={goalAt > width - 40 ? 8 : 0}>{goal.text}</text>
            </g>
          )}

          <g className="slide-glass">
            <rect x={glass - GLASS / 2 - 1} y="30" width={GLASS + 2} height="188" fill="#000" opacity="0.28" filter="blur(6px)" />
            <g clipPath={`url(#${id}glass)`}>
              <g transform={`translate(${glass} 120) scale(1.2) translate(${-at} -120)`}><use href={`#${id}`} /></g>
              <rect x={glass - GLASS / 2} y="26" width={GLASS} height="188" fill={`url(#${id}shine)`} />
            </g>
            <path d={`M${glass - GLASS / 2} 26v188M${glass + GLASS / 2} 26v188`} stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d={`M${glass} 26V214`} stroke="#f0620c" strokeWidth="2" />
            {[6, 212].map((y) => (
              <g key={y}>
                <rect x={glass - GLASS / 2 - 5} y={y} width={GLASS + 10} height="22" rx="6" fill={`url(#${id}brass)`} className="slide-rail" />
                <path d={[-8, -4, 0, 4, 8].map((d) => `M${glass + d} ${y + 6}v10`).join("")} stroke="#6d4a17" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}

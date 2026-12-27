import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { lessMotion } from "../../utils/motion";
import { HOT, INK, LINE, SOFT, TEXT, along, lengthOf, range } from "./math";

const ROUNDS = 3; // Then it stands still, so it does not pull the eye away from the question

/**
 * The stage of a drawing. `children` gets the time in seconds and returns what to draw, so a student can also drag the time.
 * Without `seconds` the drawing stands still. `later` says that it will move once the solution is open.
 */
export function Scene({ label, seconds = 0, height = 230, done, later, children }) {
  const [playing, setPlaying] = useState(() => seconds > 0 && !lessMotion());
  const [t, setT] = useState(() => (done && lessMotion() ? seconds : 0));
  const time = useRef(t);
  const rounds = useRef(ROUNDS);

  useEffect(() => {
    if (!playing) return;
    let last;
    let frame = requestAnimationFrame(function step(now) {
      time.current += Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      if (time.current >= seconds) {
        rounds.current -= 1;
        if (rounds.current <= 0) {
          setT(seconds);
          return setPlaying(false);
        }
        time.current = 0;
      }
      setT(time.current);
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, seconds]);

  const go = (to) => {
    time.current = to;
    setT(to);
  };
  const toggle = () => {
    if (!playing) {
      rounds.current = Infinity; // Asked for, so it goes on until it is stopped
      if (t >= seconds) go(0);
    }
    setPlaying(!playing);
  };

  return (
    <>
      <svg viewBox={`0 0 400 ${height}`} role="img" aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round" className="block w-full max-w-[600px] mx-auto">
        {children(t)}
      </svg>
      {seconds > 0 && (
        <div className="relative z-10 mt-2 w-full max-w-[600px] mx-auto flex items-center gap-2">
          <button type="button" onClick={toggle} aria-label={playing ? "Stop the drawing" : "Play the drawing"} title={playing ? "Stop" : "Play"} className="icon-btn">{playing ? <Pause size={16} /> : <Play size={16} />}</button>
          <input
            type="range" min="0" max={seconds} step="0.01" value={t} aria-label="Time in the drawing" className="scrub" style={{ "--gone": `${(t / seconds) * 100}%` }}
            onChange={(e) => {
              setPlaying(false);
              go(Number(e.target.value));
            }}
          />
        </div>
      )}
      {!seconds && later && !done && <p className="mt-1 text-center text-[13px] text-faint">It moves together with the solution.</p>}
    </>
  );
}

export const Line = ({ d, color = LINE, w = 2, dash, ...props }) => <path d={d} stroke={color} strokeWidth={w} strokeDasharray={dash ? "4 5" : undefined} {...props} />;
export const Dot = ({ x, y, r = 5, color = INK, ...props }) => <circle cx={x} cy={y} r={r} fill={color} {...props} />;
export const Ring = ({ x, y, r, color = LINE, w = 2, dash, ...props }) => <circle cx={x} cy={y} r={r} stroke={color} strokeWidth={w} strokeDasharray={dash ? "4 5" : undefined} {...props} />;

/** Words in a drawing. Orange words use the darker orange of the site's text, so they can be read on white too. `clear` keeps lines under the words away. */
export const Note = ({ x, y, at = "middle", color = TEXT, size = 14, clear, children }) => (
  <text x={x} y={y} textAnchor={at} fontSize={size} fontWeight="550" fill={color === HOT ? "var(--brand-text)" : color} {...(clear && { stroke: "var(--stage)", strokeWidth: 5, paintOrder: "stroke" })}>{children}</text>
);

export function Arrow({ from: [x1, y1], to: [x2, y2], color = HOT, w = 2.2, both }) {
  if (Math.hypot(x2 - x1, y2 - y1) < 3) return null;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const head = (x, y, turn) => <path d="M0 0L-9 4.2V-4.2Z" fill={color} transform={`translate(${x} ${y}) rotate(${turn})`} />;
  return (
    <g>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={color} strokeWidth={w} strokeLinecap="butt" />
      {head(x2, y2, angle)}
      {both && head(x1, y1, angle + 180)}
    </g>
  );
}

/** The ground, with short lines under it. */
export const Floor = ({ y, from = 20, to = 380 }) => (
  <g>
    <Line d={`M${from} ${y}H${to}`} />
    <Line d={range(Math.floor((to - from) / 18)).map((i) => `M${from + 14 + i * 18} ${y + 3}l-7 7`).join("")} color={SOFT} w={1.5} />
  </g>
);

/** A block with words in it. `x` and `y` are its middle. */
export const Block = ({ x, y, w = 44, h = 34, color = HOT, turn = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="4" stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" />
    <Note x={0} y={5} color={INK} size={13}>{children}</Note>
  </g>
);

export const Wheel = ({ x, y, r, turn = 0, color = INK, spokes = 2, w = 2.2, fill }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <circle r={r} stroke={color} strokeWidth={w} fill={fill} />
    {range(spokes).map((i) => <path key={i} d={`M${-r} 0H${r}`} transform={`rotate(${(180 / spokes) * i})`} stroke={color} strokeWidth="1.2" opacity="0.6" />)}
  </g>
);

/** A spring from one point to another. */
export function Spring({ from: [x1, y1], to: [x2, y2], coils = 9, r = 8, color = LINE }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const step = (length - 12) / (coils * 2);
  const zigzag = range(coils * 2).map((i) => `L${6 + step * (i + 0.5)} ${i % 2 ? r : -r}`).join("");
  return <path d={`M0 0H6${zigzag}L${length - 6} 0H${length}`} transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`} stroke={color} strokeWidth="2" />;
}

/** Two axes that meet at `x`, `y`. Ticks are [place, words]. `low` puts the name of the x-axis under it. */
export function Axes({ x = 50, y = 150, right = 320, up = 130, down = 0, xName, yName, xTicks = [], yTicks = [], low }) {
  return (
    <g>
      <Arrow from={[x, y]} to={[x + right, y]} color={LINE} w={1.6} />
      <Arrow from={[x, y + down]} to={[x, y - up]} color={LINE} w={1.6} />
      <Note x={x + right} y={low ? y + 18 : y - 8} at="end" size={13}>{xName}</Note>
      <Note x={x + 9} y={y - up + 9} at="start" size={13}>{yName}</Note>
      {xTicks.map(([place, words, above]) => <g key={words}><Line d={`M${place} ${y - 4}v8`} w={1.6} /><Note x={place} y={above ? y - 9 : y + 17} size={13}>{words}</Note></g>)}
      {yTicks.map(([place, words]) => <g key={words}><Line d={`M${x - 4} ${place}h8`} w={1.6} /><Note x={x - 9} y={place + 4.5} at="end" size={13}>{words}</Note></g>)}
    </g>
  );
}

/** Small charges that move along a wire. `rate` is the number of steps in a second, below zero for the other way. */
export function Flow({ on, t, rate = 1, gap = 24, r = 2.6, color = HOT }) {
  const length = lengthOf(on);
  const n = Math.floor(length / gap);
  const step = length / n;
  const shift = (((rate * t) % 1) + 1) % 1;
  return range(n).map((i) => {
    const [x, y] = along(on, (i + shift) * step);
    return <circle key={i} cx={x} cy={y} r={r} fill={color} />;
  });
}

const ZIGZAG = "M-24 0L-20 -7L-12 7L-4 -7L4 7L12 -7L20 7L24 0";
/** A part of a circuit on a wire that is 48 long. `down` turns it. */
const Part = ({ x, y, down, gap, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${down ? 90 : 0})`}>
    <path d={`M${-gap} 0H${gap}`} stroke="var(--stage)" strokeWidth="5" strokeLinecap="butt" />
    {children}
  </g>
);
export const Resistor = ({ children, note = [0, -15], at, color = LINE, ...place }) => (
  <g><Part {...place} gap={24}><path d={ZIGZAG} stroke={color} strokeWidth="2" /></Part><Note x={place.x + note[0]} y={place.y + note[1]} at={at}>{children}</Note></g>
);
export const Capacitor = ({ children, note = [0, -20], at, color = LINE, ...place }) => (
  <g><Part {...place} gap={4}><path d="M-4 -13V13M4 -13V13" stroke={color} strokeWidth="2.6" /></Part><Note x={place.x + note[0]} y={place.y + note[1]} at={at}>{children}</Note></g>
);
/** The long line is the plus side. It is on top of a wire that goes down. */
export const Battery = ({ children, note = [22, 5], at = "start", ...place }) => (
  <g><Part {...place} gap={4}><path d="M-4 -15V15" stroke={LINE} strokeWidth="2" /><path d="M4 -8V8" stroke={LINE} strokeWidth="4" /></Part><Note x={place.x + note[0]} y={place.y + note[1]} at={at}>{children}</Note></g>
);

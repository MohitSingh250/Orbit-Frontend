import { useRef } from "react";
import useFrame from "../../hooks/useFrame";
import { scatter } from "../../utils/stars";
import Count from "../ui/Count";

const WIDTH = 340;
const HEIGHT = 178;
const FLAT = 0.44; // How much the orbits are flattened when nobody touches them
const SLANT = -11;
const ORBITS = [{ rx: 84, speed: 0.62, from: 0.6 }, { rx: 117, speed: 0.4, from: 2.9 }, { rx: 150, speed: 0.27, from: 5.1 }];
const STARS = scatter(34);

const near = (value, target, passed, still) => (still ? target : value + (target - value) * Math.min(1, passed * 5));
const half = (rx, ry, front) => `M${-rx} 0A${rx} ${ry} 0 0 ${front ? 0 : 1} ${rx} 0`;

/**
 * The solved problems as a small solar system. Each level is a planet; the bright part of its orbit is the share that is solved.
 * `levels` holds { id, solved, all }, easy first. `focus` is the id of one level: the sun then shows that number. The mouse tips the system.
 */
export default function SolarSystem({ levels, total, focus, onFocus }) {
  const frame = useRef(null);
  const parts = useRef([]);
  const view = useRef({ flat: FLAT, slant: SLANT, toFlat: FLAT, toSlant: SLANT });
  const glow = useRef(null);
  const all = levels.reduce((sum, l) => sum + l.all, 0);
  const shown = levels.find((l) => l.id === focus);

  useFrame(frame, ({ time, passed, still }) => {
    const now = view.current;
    now.flat = near(now.flat, now.toFlat, passed, still);
    now.slant = near(now.slant, now.toSlant, passed, still);
    const turn = `rotate(${now.slant.toFixed(2)})`;
    glow.current.setAttribute("r", (43 + 2.5 * Math.sin(time * 1.6)).toFixed(2));

    levels.forEach(({ id, solved, all: ofAll }, i) => {
      const { rx, speed, from } = ORBITS[i];
      const ry = rx * now.flat;
      const { back, front, planets, tails } = parts.current[i];
      const share = Math.min(1, solved / (ofAll || 1)) * (still ? 1 : 1 - (1 - Math.min(1, time / 1.4)) ** 3);
      // An orbit is drawn as two halves, so the sun can stand between them. It fills from the left, behind the sun first.
      [[back, false, Math.min(1, share * 2)], [front, true, Math.max(0, share * 2 - 1)]].forEach(([group, isFront, lit]) => {
        group.setAttribute("transform", turn);
        const [line, bright] = group.children;
        line.setAttribute("d", half(rx, ry, isFront));
        bright.setAttribute("d", isFront ? `M${rx} 0A${rx} ${ry} 0 0 1 ${-rx} 0` : half(rx, ry, false));
        bright.setAttribute("stroke-dasharray", `${lit} 2`);
        bright.style.visibility = lit > 0 ? "visible" : "hidden";
      });
      const angle = from + time * speed;
      const depth = Math.sin(angle);
      planets.forEach((planet, n) => {
        const seen = n === 1 ? depth >= 0 : depth < 0;
        planet.style.visibility = seen ? "visible" : "hidden";
        if (seen) planet.setAttribute("transform", `${turn} translate(${(rx * Math.cos(angle)).toFixed(2)} ${(ry * depth).toFixed(2)}) scale(${(focus === id ? 1.35 : 1) * (1 + 0.24 * depth)})`);
      });
      tails.forEach((tail, n) => {
        const seen = n === 1 ? depth >= 0 : depth < 0;
        tail.style.visibility = seen ? "visible" : "hidden";
        if (!seen) return;
        tail.setAttribute("transform", turn);
        tail.setAttribute("d", `M${Array.from({ length: 9 }, (_, k) => `${(rx * Math.cos(angle - k * 0.06)).toFixed(1)} ${(ry * Math.sin(angle - k * 0.06)).toFixed(1)}`).join("L")}`);
      });
    });
  });

  const tip = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    view.current.toFlat = 0.3 + 0.34 * ((e.clientY - box.top) / box.height);
    view.current.toSlant = -24 + 26 * ((e.clientX - box.left) / box.width);
  };
  const rest = () => Object.assign(view.current, { toFlat: FLAT, toSlant: SLANT });

  // Each level is in the picture twice: behind the sun and in front of it.
  const layer = (front) =>
    levels.map(({ id, solved, all: ofAll }, i) => {
      const keep = (name) => (node) => {
        const own = (parts.current[i] ||= { planets: [], tails: [] });
        if (name === "half") own[front ? "front" : "back"] = node;
        else own[name][front ? 1 : 0] = node;
      };
      const size = 5 + 5 * Math.sqrt(solved / (total || 1));
      return (
        <g key={id} stroke={`var(--color-${id})`} opacity={focus && focus !== id ? 0.22 : 1} className="transition-opacity" onPointerEnter={() => onFocus(id)} onPointerLeave={() => onFocus(null)}>
          <g ref={keep("half")}>
            <path strokeWidth="1" opacity="0.3" />
            <path strokeWidth="2.6" strokeLinecap="round" pathLength="1" />
          </g>
          <path ref={keep("tails")} strokeWidth={size * 0.7} strokeLinecap="round" strokeLinejoin="round" opacity="0.24" />
          <g ref={keep("planets")} stroke="none">
            <circle r={size + 7} fill="transparent" />
            <circle r={size} fill={`var(--color-${id})`} stroke="var(--bg-secondary)" strokeWidth="2" />
            <circle r={size * 0.28} cx={-size * 0.3} cy={-size * 0.32} fill="#fff" opacity="0.45" />
          </g>
          <title>{`${solved} of ${ofAll}`}</title>
        </g>
      );
    });

  return (
    <svg
      ref={frame} viewBox={`${-WIDTH / 2} ${-HEIGHT / 2} ${WIDTH} ${HEIGHT}`} fill="none" onPointerMove={tip} onPointerLeave={rest}
      role="img" aria-label={`${total} of ${all} problems solved: ${levels.map((l) => `${l.id} ${l.solved} of ${l.all}`).join(", ")}`} className="block w-full overflow-visible select-none"
    >
      {STARS.map(([x, y, r]) => <circle key={x} cx={(x - 0.5) * WIDTH} cy={(y - 0.5) * HEIGHT} r={r} fill="var(--text-tertiary)" opacity="0.4" />)}
      {layer(false)}
      <circle ref={glow} r="43" fill={shown ? `var(--color-${shown.id})` : "var(--brand-orange)"} opacity="0.16" className="transition-[fill] duration-300" />
      <circle r="36" fill={shown ? `var(--color-${shown.id})` : "var(--brand-orange)"} className="transition-[fill] duration-300" />
      <g textAnchor="middle" fill={shown ? "var(--text-inverse)" : "var(--brand-ink)"} pointerEvents="none">
        <text y="4" fontSize="23" fontWeight="800" letterSpacing="-0.6">{shown ? shown.solved.toLocaleString("en-IN") : <Count value={total} from={0} />}</text>
        <text y="18" fontSize="10.5" fontWeight="600">of {(shown ? shown.all : all).toLocaleString("en-IN")}</text>
      </g>
      {layer(true)}
    </svg>
  );
}

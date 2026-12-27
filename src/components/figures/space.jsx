import { Arrow, Dot, Line, Note, Ring, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, part, range, through, trace } from "./math";

const Planet = ({ x, y, r, children }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" />
    <Note x={x} y={y + 5} color={INK} size={13}>{children}</Note>
  </g>
);

/** The place on an ellipse, seen from the star, after `share` of the period. It starts at the closest point, on the right. */
function kepler(a, e, share) {
  const mean = TAU * share;
  let E = mean;
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - mean) / (1 - e * Math.cos(E));
  return [a * (Math.cos(E) - e), -a * Math.sqrt(1 - e * e) * Math.sin(E)];
}

export function Station({ done }) {
  return (
    <Scene label="A space station circles the Earth at a height of 400 km" seconds={6} height={236} done={done}>
      {(t) => {
        const angle = -(TAU * t) / 6;
        const at = (r) => [200 + r * Math.cos(angle), 118 + r * Math.sin(angle)];
        const [x, y] = at(106);
        return (
          <>
            <Ring x={200} y={118} r={106} dash w={1.5} />
            <Planet x={200} y={118} r={84}>Earth</Planet>
            <g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI + 90})`}><path d="M-20 -5H-8V5H-20ZM8 -5H20V5H8ZM-8 0H8" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><circle r="5.5" fill={INK} /></g>
            {done && <><Arrow from={at(98)} to={at(66)} color={GOOD} /><Note x={394} y={24} at="end" color={GOOD}>always falling</Note><Note x={394} y={222} at="end" color={GOOD}>g is still 8.7 m/s²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HigherOrbit({ done }) {
  return (
    <Scene label="A satellite on a circular orbit of radius r, and a second orbit of radius 3r" seconds={9.6} height={250} done={done}>
      {(t) => {
        // First the small circle, then half an ellipse that touches both circles, then the large one
        const r = 38;
        const [first, transfer] = [3, 1.41]; // The real ratio of the times
        let [x, y] = [0, 0];
        if (t < first) [x, y] = [r * Math.cos(TAU * t), -r * Math.sin(TAU * t)];
        else if (t < first + transfer) [x, y] = kepler(2 * r, 0.5, (t - first) / transfer / 2);
        else [x, y] = [-3 * r * Math.cos((TAU * (t - first - transfer)) / 5.2), 3 * r * Math.sin((TAU * (t - first - transfer)) / 5.2)];
        return (
          <g transform="translate(200 125)">
            <Ring x={0} y={0} r={r} dash w={1.5} /><Ring x={0} y={0} r={3 * r} dash w={1.5} />
            {t > first && <Line d={through(trace((s) => kepler(2 * r, 0.5, s), 0, Math.min(0.5, (t - first) / transfer / 2) + 0.001, 50))} color={HOT} w={1.8} />}
            <Planet x={0} y={0} r={18}>M</Planet>
            <Note x={r + 8} y={16} at="start">r</Note><Note x={3 * r + 8} y={16} at="start">3r</Note>
            <Dot x={x} y={y} r={7} color={HOT} />
            {done && <><Note x={-196} y={-98} at="start" color={GOOD}>−GMm/2r</Note><Note x={-196} y={-78} at="start" color={GOOD}>to −GMm/6r</Note></>}
          </g>
        );
      }}
    </Scene>
  );
}

export function QuickSatellite({ done }) {
  return (
    <Scene label="One satellite at the distance r from a planet and another one at r/4" seconds={8} height={236} done={done}>
      {(t) => {
        const place = (r, turns) => [200 + r * Math.cos(TAU * turns), 118 - r * Math.sin(TAU * turns)];
        const [outer, inner] = [place(104, t / 8), place(26, done ? t : 0.12)];
        return (
          <>
            <Ring x={200} y={118} r={104} dash w={1.5} /><Ring x={200} y={118} r={26} dash w={1.5} />
            <Planet x={200} y={118} r={11} />
            <Dot x={outer[0]} y={outer[1]} r={7} /><Dot x={inner[0]} y={inner[1]} r={6} color={HOT} />
            <Note x={90} y={40} at="end">24 h</Note><Note x={234} y={102} at="start" color={done ? GOOD : HOT}>{done ? "3 h" : "? h"}</Note>
            <Note x={90} y={62} at="end" size={13}>at r</Note><Note x={262} y={102} at="start" size={13}>at r/4</Note>
            {done && <Note x={392} y={226} at="end" color={GOOD}>8 turns in one</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Ellipse({ done }) {
  return (
    <Scene label="A planet on an elliptical orbit. Its smallest distance from the star is r, its largest 3r." seconds={7} height={225} done={done}>
      {(t) => {
        const [a, e] = [118, 0.5];
        const at = (share) => kepler(a, e, share);
        const [x, y] = at(t / 7);
        const next = at(t / 7 + 0.004);
        const v = [(next[0] - x) * 9, (next[1] - y) * 9];
        return (
          <g transform="translate(262 108)">
            <Line d={through(trace(at, 0, 1, 90))} dash w={1.5} />
            {done && [0, 0.5].map((start) => <path key={start} d={through([[0, 0], ...trace(at, start - 0.04, start + 0.04, 12)], true)} fill={GOOD} fillOpacity="0.25" />)}
            <Line d="M0 0H59M0 0H-177" w={1.4} color={SOFT} /><Note x={32} y={18}>r</Note><Note x={-96} y={18}>3r</Note>
            <Dot x={0} y={0} r={11} color={HOT} /><Note x={0} y={32} size={13}>M</Note>
            <Arrow from={[x, y]} to={[x + v[0], y + v[1]]} color={INK} w={1.8} /><Dot x={x} y={y} r={7} />
            {done && <><Note x={72} y={5} at="start" color={GOOD}>3v</Note><Note x={-186} y={5} at="end" color={GOOD}>v</Note><Note x={-59} y={112} color={GOOD} size={13}>equal areas in equal times</Note></>}
          </g>
        );
      }}
    </Scene>
  );
}

export function ComingDown({ done }) {
  const R = 34;
  return (
    <Scene label="A satellite on a circle of radius 3R is slowed down so that it just touches the Earth on the other side" seconds={6.6} height={228} done={done}>
      {(t) => {
        const circle = 4.4;
        const down = part(t, circle, circle + 1.2) / 2;
        const ellipse = (share) => kepler(2 * R, 0.5, 0.5 + share).map((v) => -v);
        const [x, y] = t < circle ? [3 * R * Math.cos((TAU * t) / circle), -3 * R * Math.sin((TAU * t) / circle)] : ellipse(down);
        return (
          <g transform="translate(200 114)">
            <Ring x={0} y={0} r={3 * R} dash w={1.5} />
            <Planet x={0} y={0} r={R}>R</Planet>
            {t > circle && <Line d={through(trace(ellipse, 0, down + 0.001, 50))} color={HOT} />}
            <Note x={3 * R + 10} y={22} at="start">3R</Note>
            {t > circle && t < circle + 0.7 && <Line d={range(3).map((i) => `M${3 * R - 6 + i * 6} ${-14}v-12`).join("")} color={HOT} />}
            <Dot x={x} y={y} r={7} color={HOT} />
            {done && t > circle && <><Note x={-196} y={-96} at="start" color={GOOD}>29.3 % slower</Note><Note x={-196} y={-76} at="start" color={GOOD}>at the start</Note></>}
          </g>
        );
      }}
    </Scene>
  );
}

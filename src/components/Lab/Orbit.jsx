import { useState } from "react";
import useTime from "./useRoom";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note, Ring } from "../figures/kit";
import { HOT, INK, SOFT, clamp, range, through } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";
import { orbitOf, orbitStep } from "./science";

const PLANET = 0.3; // Its radius, in units of the distance at the start
const SLICE = 0.55; // The time of one swept area
const STARS = range(26).map((i) => [(i * 0.618) % 1, (i * 0.377 + 0.13) % 1, 0.8 + ((i * 7) % 5) / 5]);
const WINDOW = 14; // How much time the graph shows
const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const begin = (v) => ({ x: 1, y: 0, vx: 0, vy: v });
const energies = ({ x, y, vx, vy }) => [(vx * vx + vy * vy) / 2, -1 / Math.hypot(x, y)];

export default function Orbit({ id }) {
  const [v, setV] = useState(0.6);
  const [running, setRunning] = useState(false);
  const [{ body, trail, time }, setFlight] = useState({ body: begin(0.6), trail: [], time: 0 });
  const orbit = orbitOf(v);
  const flown = trail.length > 0;
  const distance = Math.hypot(body.x, body.y);
  const crashed = distance <= PLANET;

  useTime(running, (passed) => {
    let next = body;
    const step = (passed * 1.25) / 12;
    for (let i = 0; i < 12 && Math.hypot(next.x, next.y) > PLANET; i++) next = orbitStep(next, step);
    const t = time + step * 12;
    setFlight({ body: next, time: t, trail: [...trail, { t, ...next }].slice(-900) });
    const r = Math.hypot(next.x, next.y);
    if (r <= PLANET || (r > 9 && orbit.energy >= 0)) setRunning(false);
  });
  const change = (value) => {
    setV(value);
    setRunning(false);
    setFlight({ body: begin(value), trail: [], time: 0 });
  };
  const launch = () => {
    if (!running && (crashed || distance > 9)) setFlight({ body: begin(v), trail: [], time: 0 });
    setRunning(!running);
  };
  const from = Math.max(0, time - WINDOW);
  const seen = trail.filter((p) => p.t >= from);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A satellite is launched sideways near a planet" ratio={0.6} high={440}>
          {(w, h) => {
            const p = view(w, h, [-3.1, 2], [-1.55, 1.55], { pad: [6, 6, 6, 6], equal: true });
            const [sx, sy] = p.at([body.x, body.y]);
            const long = 70;
            const slices = range(Math.floor(time / SLICE) + 1).filter((i) => i % 2 === 0).slice(-7).map((i) => trail.filter((q) => q.t >= i * SLICE && q.t <= (i + 1) * SLICE));
            return (
              <>
                <defs><radialGradient id="lab-planet" cx="34%" cy="30%" r="78%"><stop offset="0" stopColor="color-mix(in srgb, var(--accent-blue) 55%, white)" /><stop offset="1" stopColor="color-mix(in srgb, var(--accent-blue) 72%, black)" /></radialGradient></defs>
                {STARS.map(([sx0, sy0, r]) => <Dot key={sx0} x={sx0 * w} y={sy0 * h} r={r} color="var(--text-tertiary)" opacity="0.7" />)}
                {!crashed && slices.map((points) => points.length > 1 && <path key={points[0].t} d={through([p.at([0, 0]), ...points.map(({ x, y }) => p.at([x, y]))], true)} fill={HOT} opacity="0.17" />)}
                <Ring x={p.X(0)} y={p.Y(0)} r={p.sx} color={SOFT} dash w={1.5} />
                <circle cx={p.X(0)} cy={p.Y(0)} r={PLANET * p.sx} fill="url(#lab-planet)" />
                {flown && <Line d={through(trail.map(({ x, y }) => p.at([x, y])))} color={HOT} w={2.4} />}
                {flown && <Line d={`M${p.X(0)} ${p.Y(0)}L${sx} ${sy}`} w={1.4} dash />}
                {flown && !crashed && <Arrow from={[sx, sy]} to={[sx + body.vx * long * 0.7, sy - body.vy * long * 0.7]} color={PURPLE} />}
                <Dot x={sx} y={sy} r={7} />
                {crashed && <Note x={p.X(0)} y={p.Y(PLANET) - 12} color={HOT} size={15} clear>It hits the planet</Note>}
                {!flown && (
                  <>
                    <Arrow from={p.at([1, 0])} to={[p.X(1), p.Y(0) - v * long]} color={INK} />
                    <Note x={p.X(1) - 12} y={p.Y(0) - (v * long) / 2} at="end" clear>{num(v, 2)} v₀</Note>
                    <Handle x={p.X(1)} y={p.Y(0) - v * long} onMove={(_, y) => change(snap(clamp((p.Y(0) - y) / long, 0.5, 1.6), 0.01))} />
                  </>
                )}
                {flown && !crashed && time > 2 && <Note x={14} y={h - 14} at="start" size={13} clear>Every orange area belongs to the same time, and all are equally large.</Note>}
                {!flown && <Note x={p.X(0)} y={p.Y(-1) + 18} size={12.5} clear>v₀ is the speed for this circle</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Speed", `${num(Math.hypot(body.vx, body.vy), 2)} v₀`], ["Distance", `${num(distance, 2)} r`], ["Eccentricity", num(orbit.e, 2)], ["Opposite side", orbit.other === Infinity ? "none" : `${num(orbit.other, 2)} r`]]}
      controls={(
        <>
          <Slider name="Speed at the launch" value={v} set={change} min={0.5} max={1.6} step={0.01} show={`${num(v, 2)} v₀`} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={launch} className="btn btn-primary min-h-[44px]">{running ? "Stop" : flown && !crashed && distance <= 9 ? "Go on" : "Launch"}</button>
            <button type="button" disabled={!flown} onClick={() => change(v)} className="btn btn-secondary min-h-[44px]">Back to the start</button>
          </div>
        </>
      )}
      goals={[
        ["Launch it so that the path is a circle.", flown && time > 3 && Math.abs(v - 1) < 0.006, "$v_0=\\sqrt{\\dfrac{GM}{r}}$. Speed and distance then never change."],
        ["Make the launch point the farthest point of the path, without a crash.", flown && time > 3 && !crashed && v >= 0.69 && v < 0.98, "A bit slower than the circle, and it falls closer. It is fastest at the near end, because $v_1r_1=v_2r_2$."],
        ["Find the smallest speed with which it never comes back.", flown && time > 2 && v >= 1.41 && v <= 1.43, "$\\sqrt2\\,v_0$, whatever the mass of the satellite. Its total energy is then zero."],
      ]}
      graph={(
        <Graph label="Energies over time" x={[from, from + WINDOW]} y={[-3.5, 3]} xName="Time" yName="Energy" xTicks={[]} yTicks={[[0, "0"]]}>
          {(g) => {
            const now = seen.at(-1);
            const lines = [["Kinetic", HOT, (q) => energies(q)[0]], ["Potential", BLUE, (q) => energies(q)[1]], ["Total", INK, () => orbit.energy]];
            return lines.map(([name, color, f], i) => (
              <g key={name}>
                {now && <Line d={through(seen.map((q) => g.at([q.t, clamp(f(q), -3.5, 3)])))} color={color} w={2.2} />}
                {now && <Dot x={g.X(now.t)} y={g.Y(clamp(f(now), -3.5, 3))} r={4} color={color} />}
                <Line d={`M${g.X(from) + 60 + i * 92} 13h14`} color={color} w={3} />
                <Note x={g.X(from) + 80 + i * 92} y={17} at="start" size={13}>{name}</Note>
              </g>
            ));
          }}
        </Graph>
      )}
      formula={`$$E=\\frac{mv^2}{2}-\\frac{GMm}{r}\\;${orbit.energy < -0.006 ? "<0\\quad\\text{(it is bound)}" : orbit.energy > 0.006 ? ">0\\quad\\text{(it escapes)}" : "\\approx0\\quad\\text{(just escapes)}"}\\qquad \\frac{v}{v_0}=${tex(v, 2)}$$`}
    />
  );
}

import { useState } from "react";
import useTime from "./useRoom";
import { num, tex } from "../../utils/lab";
import { Dot, Floor, Line, Note, Spring } from "../figures/kit";
import { HOT, INK, clamp, through, trace } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";

const WINDOW = 8; // seconds in the graph
const BLUE = "var(--accent-blue)";
const period = (m, k) => 2 * Math.PI * Math.sqrt(m / k);
const FIRST = period(1, 10);

export default function SpringSwing({ id }) {
  const [mass, setMass] = useState(1);
  const [k, setK] = useState(10);
  const [pull, setPull] = useState(0.2); // The amplitude in metres, with its side
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [rub, setRub] = useState(0); // How much the air brakes, in kg/s
  const [swings, setSwings] = useState([]); // [mass, k, amplitude] of every start

  useTime(running, (passed) => setT(t + passed));
  const slower = rub / (2 * mass); // The swing gets smaller with e to the power of minus this times t
  const w = Math.sqrt(k / mass - slower * slower);
  const place = (s) => pull * Math.exp(-slower * s) * (Math.cos(w * s) + (slower / w) * Math.sin(w * s));
  const [x, speed] = [place(t), ((pull * k) / (mass * w)) * Math.exp(-slower * t) * Math.abs(Math.sin(w * t))];
  const first = (k * pull * pull) / 2;
  const stored = (k * x * x) / 2;
  const total = Math.min(first, stored + (mass * speed * speed) / 2);
  const change = (set) => (value) => {
    set(value);
    setT(0);
    setRunning(false);
  };
  const letGo = () => {
    setSwings([...swings, [mass, k, Math.abs(pull)]].slice(-30));
    setRunning(true);
  };
  const doubled = swings.some(([m1, k1, a]) => swings.some(([m2, k2, b]) => m1 === m2 && k1 === k2 && a > 0 && b >= 2 * a));
  const from = Math.max(0, t - WINDOW);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A block on a spring" ratio={0.42} low={230} high={330}>
          {(width, height) => {
            const [mid, floor, unit] = [width * 0.56, height - 92, width * 0.86];
            const size = 34 + mass * 7;
            const px = mid + x * unit;
            const bar = width - 48;
            return (
              <>
                <Line d={`M24 ${floor - 100}V${floor}`} color={INK} w={3} />
                <Floor y={floor} from={24} to={width - 16} />
                <Line d={`M${mid} ${floor - 112}V${floor}`} dash w={1.5} />
                <Note x={mid} y={floor - 118} size={13}>at rest</Note>
                <Spring from={[25, floor - size / 2]} to={[px - size / 2, floor - size / 2]} coils={12} r={9} />
                <Handle x={px} y={floor - size / 2} onMove={(to) => { change(setPull)(clamp(Math.round(((to - mid) / unit) * 100) / 100, -0.3, 0.3)); }} onDrop={letGo}>
                  <rect x={-size / 2 - 6} y={-size / 2 - 6} width={size + 12} height={size + 12} fill="transparent" />
                  <rect x={-size / 2} y={-size / 2} width={size} height={size} rx="6" fill={HOT} />
                  <text y="5" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--brand-ink)">{num(mass)} kg</text>
                </Handle>
                <g transform={`translate(24 ${height - 40})`}>
                  <rect width={bar} height="12" rx="6" fill="var(--bg-hover)" />
                  <rect width={first ? (bar * total) / first : 0} height="12" rx="6" fill={HOT} opacity="0.8" />
                  <rect width={first ? (bar * stored) / first : 0} height="12" rx="6" fill={BLUE} />
                  <Note x={0} y={30} at="start" size={13}>In the spring {num(stored * 1000, 0)} mJ</Note>
                  {rub > 0 && width > 480 && <Note x={bar / 2} y={30} size={13}>Heat {num((first - total) * 1000, 0)} mJ</Note>}
                  <Note x={bar} y={30} at="end" size={13}>In the motion {num((total - stored) * 1000, 0)} mJ</Note>
                </g>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Time for one swing", `${num(period(mass, k), 2)} s`], ["Place", `${num(x * 100, 0)} cm`], ["Speed", `${num(Math.abs(speed), 2)} m/s`]]}
      controls={(
        <>
          <Slider name="Pull" value={pull} set={change(setPull)} min={-0.3} max={0.3} step={0.01} show={`${num(pull * 100, 0)} cm`} />
          <Slider name="Mass" value={mass} set={change(setMass)} min={0.5} max={4} step={0.5} show={`${num(mass)} kg`} />
          <Slider name="Spring constant" value={k} set={change(setK)} min={2.5} max={40} step={2.5} show={`${num(k)} N/m`} />
          <Slider name="Brake of the air" value={rub} set={change(setRub)} min={0} max={1} step={0.05} show={rub ? `${num(rub, 2)} kg/s` : "none"} />
          <button type="button" disabled={!pull} onClick={() => (running ? setRunning(false) : t ? setRunning(true) : letGo())} className="btn btn-primary w-full min-h-[44px]">{running ? "Stop" : t ? "Go on" : "Let go"}</button>
        </>
      )}
      goals={[
        ["Let go twice, the second time from at least twice as far. Does one swing take longer?", doubled, "No. $T=2\\pi\\sqrt{m/k}$ does not contain the amplitude. The block goes farther, but also faster."],
        ["Make one swing take twice as long as at the start.", Math.abs(period(mass, k) / FIRST - 2) < 0.01, "You need 4 times the mass, or a quarter of the spring constant, because of the square root."],
        ["Stop the block where half of the energy is in the spring.", !running && t > 0 && total > 0 && Math.abs(stored / total - 0.5) < 0.08, "This is at $x=\\dfrac{A}{\\sqrt2}$, about 0.71 of the way. In the middle, at $\\frac A2$, the spring holds only a quarter."],
      ]}
      graph={(
        <Graph label="The place of the block over time" x={[from, from + WINDOW]} y={[-30, 30]} xName="Time in s" yName="Place in cm" yTicks={[-30, -15, 0, 15, 30].map((n) => [n, num(n, 0)])}>
          {(v) => (
            <>
              {rub > 0 && [1, -1].map((side) => <Line key={side} d={through(trace((s) => [s, side * pull * 100 * Math.exp(-slower * s)], from, from + WINDOW, 60).map(v.at))} dash w={1.4} />)}
              <Line d={through(trace((s) => [s, place(s) * 100], from, t, 160).map(v.at))} color={HOT} w={2.4} />
              <Dot x={v.X(t)} y={v.Y(x * 100)} r={6} />
            </>
          )}
        </Graph>
      )}
      formula={`$$T=2\\pi\\sqrt{\\frac mk}=2\\pi\\sqrt{\\frac{${tex(mass)}}{${tex(k)}}}=${tex(period(mass, k), 2)}\\text{ s}\\qquad ${rub ? `A(t)=A\\,e^{-bt/2m},\\quad \\frac b{2m}=${tex(slower, 2)}\\text{ s}^{-1}` : `E=\\frac{kA^2}{2}=${tex(first * 1000, 0)}\\text{ mJ}`}$$`}
    />
  );
}

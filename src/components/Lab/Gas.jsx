import { useEffect, useRef, useState } from "react";
import useTime from "./useRoom";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, range, through } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { gasStep, pressure } from "./science";

const BLUE = "var(--accent-blue)";
const START = { v: 30, t: 300 };
const [V, T, P_MAX] = [[8, 40], [100, 900], 500]; // litres, kelvin, kPa
const WAYS = [["temperature", "Same temperature"], ["heat", "No heat"], ["pressure", "Same pressure"], ["volume", "Same volume"]];
const LAWS = {
  temperature: ["W=RT\\ln\\frac{V_2}{V_1},\\quad \\Delta U=0", "The heat source keeps the temperature."],
  heat: ["TV^{2/3}=\\text{const},\\quad W=-\\Delta U", "The cylinder is wrapped up, so no heat gets in or out."],
  pressure: ["W=p\\,\\Delta V,\\quad Q=\\frac52R\\,\\Delta T", "The piston moves freely under a fixed weight."],
  volume: ["W=0,\\quad Q=\\frac32R\\,\\Delta T", "The piston is locked. Only the heat source works."],
};

/** The atoms of the gas. They bounce between the walls, faster when it is hot, and are moved without drawing the page again. */
function Atoms({ x, y, w, h, kelvin }) {
  const group = useRef(null);
  const atoms = useRef(null);
  const [moving] = useState(() => !lessMotion());
  const place = (passed) => {
    atoms.current ||= range(30).map((i) => ({ x: ((i * 0.618) % 1), y: ((i * 0.377 + 0.1) % 1), a: i * 2.4 }));
    const speed = 5.2 * Math.sqrt(kelvin) * passed;
    atoms.current.forEach((atom, i) => {
      atom.x += (Math.cos(atom.a) * speed) / w;
      atom.y += (Math.sin(atom.a) * speed) / h;
      if (atom.x < 0 || atom.x > 1) { atom.a = Math.PI - atom.a; atom.x = clamp(atom.x); }
      if (atom.y < 0 || atom.y > 1) { atom.a = -atom.a; atom.y = clamp(atom.y); }
      const dot = group.current.children[i];
      dot.setAttribute("cx", x + 5 + atom.x * (w - 10));
      dot.setAttribute("cy", y + 5 + atom.y * (h - 10));
    });
  };
  useTime(moving, place);
  useEffect(() => place(0));
  return <g ref={group}>{range(30).map((i) => <circle key={i} r="3.6" fill={INK} opacity="0.8" />)}</g>;
}

export default function Gas({ id }) {
  const [way, setWay] = useState("temperature");
  const [state, setState] = useState(START);
  const [work, setWork] = useState(0);
  const [heat, setHeat] = useState(0);
  const [last, setLast] = useState(0); // The heat of the last move, for the arrow
  const [path, setPath] = useState([[START.v, pressure(START)]]);
  const [ways, setWays] = useState([]); // The kinds of steps on the path so far

  const locked = way === "volume";
  const move = (to) => {
    // In small steps, so the path is smooth and stops at the edge of what the cylinder can take
    const [from, size] = locked ? [state.t, 5] : [state.v, 0.1];
    const steps = Math.ceil(Math.abs(to - from) / size - 1e-9);
    let [now, w, q] = [state, 0, 0];
    const points = [];
    for (let i = 1; i <= steps; i++) {
      const next = gasStep(way, now, from + ((to - from) * i) / steps);
      if (pressure(next) > P_MAX || next.t > T[1] + 1 || next.t < T[0] - 1) break;
      now = next;
      w += next.work;
      q += next.heat;
      if (i % 4 === 0 || i === steps) points.push([next.v, pressure(next)]);
    }
    if (now === state) return;
    setState({ v: now.v, t: now.t });
    setWork(work + w);
    setHeat(heat + q);
    setLast(q);
    setPath([...path, ...points, [now.v, pressure(now)]].slice(-3000));
    if (!ways.includes(way)) setWays([...ways, way]);
  };
  const reset = () => {
    setState(START);
    setPath([[START.v, pressure(START)]]);
    setWork(0);
    setHeat(0);
    setLast(0);
    setWays([]);
  };
  const p = pressure(state);
  const change = heat - work;
  const home = Math.abs(state.v - START.v) < 0.3 && Math.abs(state.t - START.t) < 6;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Gas in a cylinder with a piston" ratio={0.42} low={230} high={330}>
          {(w, h) => {
            const [x0, y0, tall] = [34, 40, h - 104];
            const unit = (w - 110) / V[1];
            const px = x0 + state.v * unit;
            const inward = last > 0;
            const flame = x0 + (V[0] * unit) / 2;
            return (
              <>
                <rect x={x0} y={y0} width={state.v * unit} height={tall} fill={HOT} fillOpacity={clamp((state.t - 100) / 1600, 0.02, 0.5)} />
                <Atoms x={x0} y={y0} w={state.v * unit - 6} h={tall} kelvin={state.t} />
                <Line d={`M${x0 + V[1] * unit + 10} ${y0}H${x0}V${y0 + tall}H${x0 + V[1] * unit + 10}`} color={INK} w={3} />
                {way === "heat" && <Line d={`M${x0 + V[1] * unit + 10} ${y0 - 8}H${x0 - 8}V${y0 + tall + 8}H${x0 + V[1] * unit + 10}`} color={BLUE} dash />}
                <Handle x={px} y={y0 + tall / 2} onMove={(x) => !locked && move(clamp((x - x0) / unit, V[0], V[1]))}>
                  <rect x="-20" y={-tall / 2} width="60" height={tall} fill="transparent" />
                  <rect x="-5" y={-tall / 2 + 2} width="10" height={tall - 4} rx="3" fill={locked ? "var(--text-tertiary)" : HOT} />
                  <path d="M5 0H34M34 -16V16" stroke={locked ? "var(--text-tertiary)" : HOT} strokeWidth="5" />
                </Handle>
                {locked && <Note x={px} y={y0 - 14} size={13}>locked</Note>}
                {way !== "heat" && last > 0.01 && <g transform={`translate(${flame} ${y0 + tall + 44})`} className="lab-flame"><path d="M0 -36C12 -22 15 -14 9 -5C5 0 -5 0 -9 -5C-15 -14 -6 -20 0 -36Z" fill={HOT} /><path d="M0 -19C6 -12 7 -8 4 -4C2 -1.500 -2 -1.500 -4 -4C-7 -8 -3 -11 0 -19Z" fill="#ffd56b" /></g>}
                {way !== "heat" && last < -0.01 && <Arrow from={[flame, y0 + tall + 8]} to={[flame, y0 + tall + 42]} color={BLUE} w={3} />}
                <Note x={way === "heat" ? x0 : flame + 14} y={y0 + tall + 32} at="start" size={13}>{way === "heat" ? "No heat gets through" : !last ? "Heat goes in or out here" : inward ? "Heat goes in" : "Heat goes out"}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Volume", `${num(state.v)} L`], ["Pressure", `${num(p, 0)} kPa`], ["Temperature", `${num(state.t, 0)} K`], ["Heat in, Q", `${num(heat, 0)} J`], ["Work done, W", `${num(work, 0)} J`], ["Internal energy, ΔU", `${num(change, 0)} J`]]}
      controls={(
        <>
          <Choice name="What stays the same" value={way} set={setWay} options={WAYS} />
          {locked
            ? <Slider name="Temperature" value={Math.round(state.t)} set={move} min={T[0]} max={T[1]} step={10} show={`${num(state.t, 0)} K`} />
            : <Slider name="Volume" value={Number(state.v.toFixed(1))} set={move} min={V[0]} max={V[1]} step={0.1} show={`${num(state.v)} L`} />}
          <p className="text-[13px] text-faint">{LAWS[way][1]} The cylinder takes up to {P_MAX} kPa and {T[1]} K.</p>
          <button type="button" onClick={reset} className="btn btn-secondary w-full min-h-[44px]">Back to the first state</button>
        </>
      )}
      goals={[
        ["Double the temperature from 300 K to 600 K without any heat.", ways.length === 1 && ways[0] === "heat" && state.t >= 598, "All the work you do on the gas stays in it: $\\Delta U=-W$. For single atoms $\\gamma=\\frac53$, so $TV^{2/3}$ stays the same."],
        ["Let the gas take in heat and still end up colder than at the start.", heat > 50 && state.t < START.t - 10, "Temperature follows $\\Delta U=Q-W$, not $Q$ alone. The gas gave away more work than it took in as heat."],
        ["Go round and come back to the start, with more than 100 J of work done by the gas.", home && work > 100, "$W$ is the area inside the loop, and clockwise is positive. After a full round $\\Delta U=0$, so $Q=W$."],
      ]}
      graph={(
        <Graph label="Pressure against volume" x={[0, 40]} y={[0, P_MAX]} xName="Volume in L" yName="Pressure in kPa">
          {(v) => (
            <>
              <Dot x={v.X(START.v)} y={v.Y(pressure(START))} r={4} color={BLUE} />
              {home && Math.abs(work) > 20 && <path d={through(path.map(v.at), true)} fill={work > 0 ? HOT : BLUE} opacity="0.22" />}
              <Line d={through(path.map(v.at))} color={HOT} w={2.4} />
              <Dot x={v.X(state.v)} y={v.Y(p)} r={6} />
            </>
          )}
        </Graph>
      )}
      formula={`$$pV=RT=${tex(p, 0)}\\times${tex(state.v)}\\text{ J}\\qquad ${LAWS[way][0]}$$`}
    />
  );
}

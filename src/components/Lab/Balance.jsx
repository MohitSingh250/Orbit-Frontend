import { useState } from "react";
import useSteps from "../../hooks/useSteps";
import { num, tex } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, range, through } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";
import { splitK, splitStep } from "./science";

const BLUE = "var(--accent-blue)";
const BROWN = "rgb(178 84 34)"; // NO2 is brown in both themes
const WINDOW = 16;
const L = [2, 10]; // litres
const settle = (state) => {
  let now = state;
  for (let i = 0; i < 800; i++) now = splitStep(now, 0.05);
  return now;
};
const START = settle({ a: 0.3, b: 0.2, litres: 6, kelvin: 298 });
const point = (t, s) => ({ t, a: s.a / s.litres, b: s.b / s.litres });

export default function Balance({ id }) {
  const [state, setState] = useState(START);
  const [argon, setArgon] = useState(0);
  const [time, setTime] = useState(0);
  const [past, setPast] = useState([point(0, START)]);
  const [did, setDid] = useState({}); // What was done so far: pressed, argon
  const [calm, setCalm] = useState(9); // Seconds without a push from outside

  const { a, b, litres, kelvin } = state;
  const [ca, cb] = [a / litres, b / litres];
  const [k, q] = [splitK(kelvin), (cb * cb) / ca];
  const off = Math.abs(Math.log(q / k));
  const resting = off < 0.01;

  useSteps(!resting || calm < 3, (passed) => {
    let next = state;
    for (let i = 0; i < 4; i++) next = splitStep(next, passed / 4);
    const t = time + passed;
    setState(next);
    setTime(t);
    setCalm(calm + passed);
    setPast([...past, point(t, next)].slice(-1400));
  });
  const push = (change, what) => {
    const next = { ...state, ...change };
    setState(next);
    setPast([...past, point(time, next)]);
    setCalm(0);
    if (what) setDid({ ...did, ...what });
  };
  const press = (to) => push({ litres: to }, to <= litres ? { from: did.from ?? litres, pressed: did.pressed || (did.from ?? litres) - to >= 2.5 } : { from: to });
  const from = Math.max(0, time - WINDOW);
  const top = Math.max(0.12, Math.ceil(Math.max(...past.filter((p) => p.t >= from).flatMap((p) => [p.a, p.b])) * 11) / 10);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A closed cylinder with N2O4 and NO2" ratio={0.42} low={230} high={330}>
          {(w, h) => {
            const [x0, y0, tall] = [34, 40, h - 92];
            const unit = (w - 110) / L[1];
            const wide = litres * unit;
            const dots = (count, seed) => range(count).map((i) => [x0 + 12 + (((i + seed) * 0.7548777) % 1) * (wide - 28), y0 + 12 + (((i + seed) * 0.5698403) % 1) * (tall - 24)]);
            const [pairs, single, noble] = [Math.round(a * 50), Math.round(b * 50), Math.round(argon * 25)];
            return (
              <>
                <rect x={x0} y={y0} width={wide} height={tall} fill={BROWN} fillOpacity={clamp(cb * 7, 0.03, 0.75)} />
                {dots(pairs, 3).map(([x, y], i) => <g key={i}><circle cx={x - 4} cy={y} r="4.5" fill={BLUE} stroke="var(--stage)" /><circle cx={x + 4} cy={y} r="4.5" fill={BLUE} stroke="var(--stage)" /></g>)}
                {dots(single, 200).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={HOT} stroke="var(--stage)" />)}
                {dots(noble, 500).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" stroke={INK} strokeWidth="1.5" />)}
                <Line d={`M${x0 + L[1] * unit + 10} ${y0}H${x0}V${y0 + tall}H${x0 + L[1] * unit + 10}`} color={INK} w={3} />
                <Handle x={x0 + wide} y={y0 + tall / 2} onMove={(x) => press(Math.round(clamp((x - x0) / unit, ...L) * 10) / 10)}>
                  <rect x="-20" y={-tall / 2} width="60" height={tall} fill="transparent" />
                  <rect x="-5" y={-tall / 2 + 2} width="10" height={tall - 4} rx="3" fill={HOT} />
                  <path d="M5 0H34M34 -16V16" stroke={HOT} strokeWidth="5" />
                </Handle>
                <Note x={x0} y={24} at="start" color={resting ? undefined : HOT} size={15}>{resting ? "In balance: both directions are equally fast" : q > k ? "Q > K: NO₂ pairs up into N₂O₄" : "Q < K: N₂O₄ splits into NO₂"}</Note>
                <g transform={`translate(${x0} ${h - 18})`}>
                  <circle cx="4" cy="-4" r="4.5" fill={BLUE} /><circle cx="12" cy="-4" r="4.5" fill={BLUE} /><Note x={24} y={1} at="start" size={13}>N₂O₄, colourless</Note>
                  <circle cx="150" cy="-4" r="4.5" fill={HOT} /><Note x={161} y={1} at="start" size={13}>NO₂, brown</Note>
                  {argon > 0 && <><circle cx="256" cy="-4" r="3" stroke={INK} strokeWidth="1.5" /><Note x={266} y={1} at="start" size={13}>Ar</Note></>}
                </g>
              </>
            );
          }}
        </Stage>
      )}
      values={[["[N₂O₄]", `${num(ca, 3)} M`], ["[NO₂]", `${num(cb, 3)} M`], ["Q", num(q * 1000, 2) + " × 10⁻³"], ["K", num(k * 1000, 2) + " × 10⁻³"]]}
      controls={(
        <>
          <Slider name="Volume" value={litres} set={press} min={L[0]} max={L[1]} step={0.1} show={`${num(litres)} L`} />
          <Slider name="Temperature" value={kelvin} set={(value) => push({ kelvin: value })} min={280} max={340} step={2} show={`${kelvin} K`} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={a + b / 2 > 0.95} onClick={() => push({ a: a + 0.1 })} className="btn btn-secondary min-h-[44px]">Add N₂O₄</button>
            <button type="button" disabled={argon >= 1} onClick={() => { setArgon(argon + 0.2); push({}, { argon: resting }); }} className="btn btn-secondary min-h-[44px]">Add argon</button>
          </div>
          <button
            type="button" onClick={() => { setState(START); setArgon(0); setTime(0); setPast([point(0, START)]); setDid({}); setCalm(9); }}
            className="btn btn-ghost w-full min-h-[44px]"
          >
            Back to the first state
          </button>
        </>
      )}
      goals={[
        ["Press the gas from 6 L to 3 L or less and wait. What happens to the brown colour?", Boolean(did.pressed) && resting, "It gets darker at once, then a little lighter: the reaction goes to the side with fewer molecules. But [NO₂] stays above its old value. The balance only takes back a part of the change."],
        ["Make K itself at least three times as large.", k > 3 * splitK(298), "Only the temperature changes $K$. Splitting takes up heat, so more heat means a larger $K$. Volume and amounts change $Q$, never $K$."],
        ["Add argon while everything is at rest. Which way does it go?", Boolean(did.argon) && calm > 1, "Nowhere. At the same volume the concentrations of the two gases stay the same, so $Q$ stays equal to $K$. It would be different at the same pressure."],
      ]}
      graph={(
        <Graph label="Both concentrations over time" x={[from, from + WINDOW]} y={[0, top]} xName="Time in s" yName="Concentration in mol/L">
          {(v) => {
            const shown = past.filter((p) => p.t >= from);
            const now = past.at(-1);
            return [["a", BLUE, "N₂O₄"], ["b", HOT, "NO₂"]].map(([key, color, words]) => (
              <g key={key}>
                <Line d={through([...shown, { ...now, t: time }].map((p) => v.at([p.t, p[key]])))} color={color} w={2.4} />
                <Dot x={v.X(time)} y={v.Y(now[key])} r={5} color={color} />
                <Note x={v.X(time) + 10} y={v.Y(now[key]) + 4.5} at="start" size={13} clear>{words}</Note>
              </g>
            ));
          }}
        </Graph>
      )}
      formula={`$$\\text{N}_2\\text{O}_4\\rightleftharpoons2\\,\\text{NO}_2\\qquad Q=\\frac{[\\text{NO}_2]^2}{[\\text{N}_2\\text{O}_4]}=\\frac{${tex(cb, 3)}^2}{${tex(ca, 3)}}=${tex(q * 1000, 1)}\\times10^{-3}$$`}
    />
  );
}

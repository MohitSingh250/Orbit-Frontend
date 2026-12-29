import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { vapour } from "./science";
import useTime from "./useRoom";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const KINDS = { ideal: ["Ideal", 0], more: ["They dislike each other", 1.2], less: ["They like each other", -1.2] };
const chance = (i) => { const x = Math.sin(i * 53.3 + 8.9) * 43758.5453; return x - Math.floor(x); };
/** A point that runs to and fro between 0 and 1. */
const bounce = (x) => { const s = ((x % 2) + 2) % 2; return s > 1 ? 2 - s : s; };

export default function Raoult({ id }) {
  const [x, setX] = useState(0.5);
  const [pA, setPA] = useState(40);
  const [pB, setPB] = useState(80);
  const [kind, setKind] = useState("ideal");
  const [t, setT] = useState(0);
  const [moving] = useState(() => !lessMotion());
  useTime(moving, (passed) => setT(t + passed));

  const odd = KINDS[kind][1];
  const now = vapour(x, pA, pB, odd);
  const top = Math.ceil(Math.max(...trace((at) => vapour(at, pA, pB, odd).total, 0, 1, 40), 100) / 20) * 20;
  const inside = x > 0 && x < 1;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A closed glass with two liquids and their vapour" ratio={0.52} low={300} high={390}>
          {(w, h) => {
            const wide = Math.min(w * 0.6, 330);
            const [x0, roof, floor] = [w * 0.4 - wide / 2, 20, h - 20];
            const level = h * 0.6;
            const count = Math.round(now.total / 3.4);
            const flying = range(count).map((i) => {
              const [vx, vy] = [0.1 + 0.16 * chance(i), 0.12 + 0.2 * chance(i + 40)];
              return [x0 + 12 + (wide - 24) * bounce(chance(i + 80) * 2 + vx * t), roof + 12 + (level - roof - 26) * bounce(chance(i + 120) * 2 + vy * t), (i + 0.5) / count < now.y];
            });
            const [columns, rows] = [Math.floor((wide - 14) / 19), Math.floor((floor - level - 8) / 17)];
            const liquid = range(columns * rows).map((i) => [x0 + 16 + (i % columns) * 19 + 2.5 * Math.sin(2.2 * t + i * 1.7), level + 15 + Math.floor(i / columns) * 17 + 2 * Math.cos(1.8 * t + i * 2.3), ((i * 0.618) % 1) < x]);
            const bar = (at, share, words) => (
              <g>
                <Note x={w * 0.84} y={at - 10} size={13}>{words}</Note>
                <rect x={w * 0.84 - 44} y={at} width="88" height="14" rx="4" fill={BLUE} />
                <rect x={w * 0.84 - 44 + 88 * (1 - share)} y={at} width={88 * share} height="14" rx="4" fill={HOT} />
                <Note x={w * 0.84} y={at + 32} color={INK}>B: {num(100 * share, 0)} %</Note>
              </g>
            );
            return (
              <>
                <rect x={x0} y={level} width={wide} height={floor - level} fill="color-mix(in srgb, var(--accent-blue) 14%, transparent)" />
                {[...flying, ...liquid].map(([cx, cy, isB], i) => <Dot key={i} x={cx} y={cy} r={i < count ? 5 : 6.4} color={isB ? HOT : BLUE} opacity={i < count ? 1 : 0.85} />)}
                <Line d={through(trace((s) => [x0 + s * wide, level + 1.6 * Math.sin(14 * s + 2 * t)], 0, 1, 40))} color={LINE} w={1.8} />
                <rect x={x0} y={roof} width={wide} height={floor - roof} rx="10" stroke={INK} strokeWidth="2.4" />
                {bar(roof + 40, now.y || 0, "in the vapour")}
                {bar(level + 30, x, "in the liquid")}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Pressure of A", `${num(now.a)} kPa`], ["Pressure of B", `${num(now.b)} kPa`], ["Together", `${num(now.total)} kPa`], ["B in the vapour", num(now.y, 3)]]}
      controls={(
        <>
          <Slider name="B in the liquid" value={x} set={setX} min={0} max={1} step={0.01} show={`x = ${num(x, 2)}`} />
          <Slider name="Pure A" value={pA} set={setPA} min={20} max={100} step={5} show={`${pA} kPa`} />
          <Slider name="Pure B" value={pB} set={setPB} min={20} max={100} step={5} show={`${pB} kPa`} />
          <Choice name="The two liquids" value={kind} set={setKind} options={Object.entries(KINDS).map(([key, [words]]) => [key, words])} />
        </>
      )}
      goals={[
        ["Ideal liquids, with B at least twice as volatile as A: make both partial pressures equal.", kind === "ideal" && pB >= 2 * pA && Math.abs(now.a - now.b) < 0.6, "$x_Ap_A^\\circ=x_Bp_B^\\circ$. The less volatile liquid must be there in a larger amount, but in the vapour both are 50 %."],
        ["Ideal liquids: let the vapour hold twice as large a part of B as the liquid.", kind === "ideal" && x >= 0.05 && Math.abs(now.y / x - 2) < 0.04, "The vapour is always richer in the more volatile liquid: $y_B=\\dfrac{x_Bp_B^\\circ}{p}$. Distillation lives from this."],
        ["Take liquids that are not ideal, and find a mixture whose vapour is the same as the liquid.", kind !== "ideal" && x >= 0.03 && x <= 0.97 && Math.abs(now.y - x) < 0.006, "An azeotrope. It boils like one substance, so distillation cannot part it. The total pressure has its highest or lowest point there."],
      ]}
      graph={(
        <Graph label="Pressure over the mixture" x={[0, 1]} y={[0, top]} xName="Part of B in the liquid" yName="Pressure in kPa">
          {(v) => {
            const line = (f) => through(trace((at) => [at, f(vapour(at, pA, pB, odd))], 0, 1, 60).map(v.at));
            return (
              <>
                {odd !== 0 && <Line d={through([[0, pA], [1, pB]].map(v.at))} dash />}
                <Line d={line((p) => p.a)} color={BLUE} /><Line d={line((p) => p.b)} color={HOT} /><Line d={line((p) => p.total)} color={PURPLE} w={2.8} />
                <Line d={`M${v.X(x)} ${v.Y(0)}V${v.Y(now.total)}`} color={LINE} dash />
                {[[now.a, BLUE], [now.b, HOT], [now.total, PURPLE]].map(([p, color]) => <Dot key={color} x={v.X(x)} y={v.Y(p)} r={5} color={color} />)}
                <Note x={v.X(clamp(x, 0.1, 0.9))} y={v.Y(now.total) - 12} size={13} clear>both together</Note>
              </>
            );
          }}
        </Graph>
      )}
      formula={kind === "ideal" ? `$$p=x_Ap_A^\\circ+x_Bp_B^\\circ=${tex(1 - x, 2)}\\cdot${pA}+${tex(x, 2)}\\cdot${pB}=${tex(now.total)}\\text{ kPa}\\qquad y_B=\\frac{x_Bp_B^\\circ}{p}=${inside || x === 1 ? tex(now.y, 3) : "0"}$$` : `$$${odd > 0 ? "\\text{Weaker forces between A and B: }p>x_Ap_A^\\circ+x_Bp_B^\\circ,\\quad\\Delta H_{mix}>0" : "\\text{Stronger forces between A and B: }p<x_Ap_A^\\circ+x_Bp_B^\\circ,\\quad\\Delta H_{mix}<0"}$$`}
    />
  );
}

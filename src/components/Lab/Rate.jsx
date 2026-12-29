import { useEffect, useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { GOOD, HOT, INK, LINE, clamp, range, soft, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { R, enough } from "./science";
import useTime from "./useRoom";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const HELP = 25; // What the catalyst takes from the hill, in kJ/mol
const DOWN = 30; // The energy that the reaction gives away
const BALLS = 34;
const chance = (i) => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
const small = (x) => { const ten = Math.floor(Math.log10(x)); return [x / 10 ** ten, ten]; };
const UP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const power = (n) => String(n).replace(/\d/g, (d) => UP[d]).replace("-", "⁻");

export default function Rate({ id }) {
  const [kelvin, setKelvin] = useState(300);
  const [hill, setHill] = useState(70);
  const [help, setHelp] = useState("no");
  const [plot, setPlot] = useState("energy");
  const [t, setT] = useState(0);
  const [marks, setMarks] = useState([]); // Every setup in which the student stayed: { kelvin, hill, help }
  const [moving] = useState(() => !lessMotion());
  useTime(moving, (passed) => setT(t + passed));

  const real = hill - (help === "yes" ? HELP : 0);
  const part = enough(real, kelvin);
  const [front, ten] = small(part);
  const gain = enough(real, kelvin + 10) / part;
  const faster = help === "yes" ? part / enough(hill, kelvin) : 1;
  useEffect(() => {
    const timer = setTimeout(() => setMarks((old) => [...old, { kelvin, hill, help }].slice(-40)), 600);
    return () => clearTimeout(timer);
  }, [kelvin, hill, help]);
  const heated = (low) => marks.some((a) => a.help === "no" && (low ? a.hill <= 40 : a.hill >= 80) && marks.some((b) => b.help === "no" && b.hill === a.hill && Math.abs(b.kelvin - a.kelvin) >= 100));

  // In the drawing one ball is far more likely to come over than a real molecule
  const share = clamp(0.03 + 0.9 * enough(real * 0.055, kelvin) ** 1.7, 0.02, 0.9);
  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Molecules run against a hill of energy" ratio={0.5} low={280} high={380}>
          {(w, h) => {
            const unit = (h - 88) / (100 + DOWN * 0.8); // Pixels for 1 kJ/mol
            const [low, end] = [46 + 100 * unit, w - 20];
            const profile = (top) => (x) => {
              const s = x / w;
              if (s < 0.3) return low;
              if (s < 0.5) return low - unit * top * soft((s - 0.3) / 0.2);
              if (s < 0.72) return low - unit * top + unit * (top + DOWN * 0.8) * soft((s - 0.5) / 0.22);
              return low + unit * DOWN * 0.8;
            };
            const ground = profile(real);
            const path = (top) => through(trace((x) => [x, profile(top)(x)], 0, w, 120));
            const pace = 0.16 * Math.sqrt(kelvin / 300);
            const balls = range(BALLS).map((i) => {
              const total = t * pace * (0.75 + 0.5 * chance(i)) + chance(i + 50) * 2;
              const [round, at] = [Math.floor(total), total % 1];
              const luck = chance(i * 31 + round * 7.3);
              const over = luck < share;
              const reach = over ? 1 : clamp(0.34 + 0.16 * (1 - luck) ** 0.6, 0.3, 0.49); // How far up the hill it gets
              const s = over ? at : at < 0.5 ? 2 * at * reach : 2 * (1 - at) * reach;
              return [s * w, over && s > 0.5];
            });
            const near = clamp((kelvin - 300) / 400);
            return (
              <>
                <path d={`${path(real)}L${w} ${h}L0 ${h}Z`} fill="var(--bg-tertiary)" />
                {help === "yes" && <Line d={path(hill)} dash color={LINE} />}
                <Line d={path(real)} color={INK} w={2.6} />
                {balls.map(([x, done], i) => <Dot key={i} x={x} y={ground(x) - 7 - 26 * chance(i + 9) * Math.abs(Math.sin(2.6 * t + i * 1.7))} r={5} color={done ? GOOD : near < 0.5 ? `color-mix(in srgb, ${PURPLE} ${Math.round(near * 200)}%, ${BLUE})` : `color-mix(in srgb, ${HOT} ${Math.round(near * 200 - 100)}%, ${PURPLE})`} />)}
                <Arrow from={[w * 0.5, low]} to={[w * 0.5, low - unit * real]} color={HOT} both />
                <Note x={w * 0.5 + 10} y={low - unit * real * 0.24 + 5} at="start" color={INK} clear>Eₐ = {real} kJ/mol</Note>
                <Note x={18} y={h - 14} at="start" size={13}>before</Note>
                <Note x={end} y={h - 14} at="end" size={13}>after</Note>
                {help === "yes" && <Note x={w * 0.5} y={low - unit * hill - 10} size={13} clear>without the catalyst</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["With enough energy", `${num(front, 1)} × 10${power(ten)}`], ["10 K more", `${num(gain, 2)} × faster`], ["With the catalyst", help === "yes" ? `${faster < 1e4 ? num(faster, 0) : `${num(small(faster)[0], 1)} × 10${power(small(faster)[1])}`} × faster` : "–"], ["Eₐ now", `${real} kJ/mol`]]}
      controls={(
        <>
          <Slider name="Temperature" value={kelvin} set={setKelvin} min={300} max={700} step={10} show={`${kelvin} K`} />
          <Slider name="Activation energy" value={hill} set={setHill} min={30} max={100} show={`${hill} kJ/mol`} />
          <Choice name="Catalyst" value={help} set={setHelp} options={[["no", "Without"], ["yes", "With"]]} />
          <Choice quiet name="Graph" value={plot} set={setPlot} options={[["energy", "Energies"], ["arrhenius", "ln k and 1/T"]]} />
          <p className="text-[13px] text-faint">In the drawing many more balls come over the hill than real molecules do. The numbers are the real ones.</p>
        </>
      )}
      goals={[
        ["Without the catalyst: find the activation energy with which 10 K more double the rate at 300 K.", help === "no" && kelvin === 300 && Math.abs(gain - 2) < 0.03, "About 53 kJ/mol. The rule “10 K more, twice as fast” is only true near this value and near room temperature."],
        ["Make the reaction at least 100 times faster without heating it.", help === "yes" && faster >= 100, "The catalyst opens a way with a lower hill: $\\dfrac{k'}{k}=e^{\\Delta E_a/RT}$. The start and the end do not move, so $\\Delta H$ and $K$ stay the same."],
        ["Without the catalyst: heat a reaction with at most 40 kJ/mol by 100 K, then one with at least 80. Watch the share with enough energy.", heated(true) && heated(false), "The higher the hill, the more a reaction gains from heat. In the graph of $\\ln k$ and $1/T$ its line is steeper: slope $=-E_a/R$."],
      ]}
      graph={plot === "energy" ? (
        <Graph label="How the energy is shared between the molecules" x={[0, 30]} y={[0, 0.4]} xName="Energy in kJ/mol" yName="Molecules" yTicks={[]}>
          {(v) => {
            const many = (T) => (e) => { const rt = (R * T) / 1000; return (2 / Math.sqrt(Math.PI)) * Math.sqrt(e / rt) * Math.exp(-e / rt) * (1 / rt); };
            const curve = (T) => trace((e) => [e, many(T)(e)], 0, 30, 120);
            const line = Math.min(30, real / 5);
            return (
              <>
                <path d={through([[line, 0], ...trace((e) => [e, many(kelvin)(e)], line, 30, 60), [30, 0]].map(v.at), true)} fill={HOT} opacity="0.35" />
                {kelvin !== 300 && <Line d={through(curve(300).map(v.at))} color={LINE} dash />}
                <Line d={through(curve(kelvin).map(v.at))} color={BLUE} w={2.4} />
                <Line d={`M${v.X(line)} ${v.Y(0)}V${v.Y(0.3)}`} color={HOT} />
                <Note x={v.X(line) + (line > 15 ? -8 : 8)} y={v.Y(0.3) + 5} at={line > 15 ? "end" : "start"} size={13} clear>drawn at one fifth of Eₐ</Note>
                {kelvin !== 300 && <Note x={v.X(30) - 4} y={v.Y(0.4) + 16} at="end" size={13} clear>dashed: 300 K</Note>}
              </>
            );
          }}
        </Graph>
      ) : (
        <Graph label="Logarithm of the rate constant over one divided by the temperature" x={[1.4, 3.4]} y={[-40, 0]} xName="1000 / T in 1/K" yName="ln k (A = 1)">
          {(v) => {
            const lnk = (e) => (x) => [x, (-e * x) / R];
            const inside = (e) => trace(lnk(e), 1.4, Math.min(3.4, (40 * R) / e), 2);
            return (
              <>
                {help === "yes" && <Line d={through(inside(hill).map(v.at))} color={LINE} dash />}
                <Line d={through(inside(real).map(v.at))} color={PURPLE} w={2.4} />
                <Dot x={v.X(1000 / kelvin)} y={v.Y(Math.max(-40, lnk(real)(1000 / kelvin)[1]))} r={6} color={HOT} />
                <Note x={v.X(3.4) - 4} y={v.Y(0) + 16} at="end" size={13} clear>slope −{num((real * 1000) / R, 0)} K</Note>
              </>
            );
          }}
        </Graph>
      )}
      formula={`$$k=A\\,e^{-E_a/RT}\\qquad\\frac{E_a}{RT}=\\frac{${real * 1000}}{8.314\\cdot${kelvin}}=${tex((real * 1000) / (R * kelvin), 1)}\\qquad\\ln\\frac{k_{${kelvin + 10}}}{k_{${kelvin}}}=\\frac{E_a}{R}\\left(\\frac1{${kelvin}}-\\frac1{${kelvin + 10}}\\right)=${tex(Math.log(gain), 2)}$$`}
    />
  );
}

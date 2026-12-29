import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, part, range, soft, through } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { fillD, lightColor } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const PAIR = 19500; // What it costs to put two electrons into one place, in 1/cm
const LIGANDS = [[8000, "I⁻"], [10000, "Br⁻"], [12000, "Cl⁻"], [14500, "F⁻"], [17500, "H₂O"], [21500, "NH₃"], [24000, "en"], [28000, "NO₂⁻"], [33000, "CN⁻, CO"]];
const ligand = (gap) => LIGANDS.reduce((best, one) => (Math.abs(one[0] - gap) < Math.abs(best[0] - gap) ? one : best))[1];
// The light that is taken away up to this wavelength, its colour, and the colour that is left
const SEEN = [[400, "ultraviolet", "no colour", null], [435, "violet", "yellow-green", "#b9d334"], [480, "blue", "yellow", "#f2c71d"], [490, "blue-green", "orange", "#f08a2c"], [500, "green", "red", "#e0483e"], [560, "green", "purple", "#a34bc7"], [580, "yellow-green", "violet", "#7a4fd0"], [595, "yellow", "blue", "#3f6fe0"], [650, "orange", "blue-green", "#2aa7b5"], [750, "red", "green", "#2fae77"], [Infinity, "infrared", "no colour", null]];
const ROUND = 3.2; // Seconds for one photon

export default function Splitting({ id }) {
  const [count, setCount] = useState(6);
  const [gap, setGap] = useState(17500);
  const [form, setForm] = useState("octa");
  const [t, setT] = useState(0);
  const [moving] = useState(() => !lessMotion());
  useTime(moving, (passed) => setT((t + passed) % ROUND));

  const tetra = form === "tetra";
  const delta = tetra ? Math.round((gap * 4) / 9) : gap;
  const strong = !tetra && gap > PAIR;
  const now = fillD(count, strong, tetra);
  const other = fillD(count, !strong, false);
  const jumps = now.low > 0 && now.high < (tetra ? 6 : 4) && !(now.unpaired === 5);
  const nm = 1e7 / delta;
  const [, taken, seen, paint] = SEEN.find(([end]) => nm <= end);
  const looks = !jumps ? (count === 10 ? "no colour" : "very pale") : seen;
  const [lowName, highName] = tetra ? ["e", <>t<tspan dy="4" fontSize="10">2</tspan></>] : [<>t<tspan dy="4" fontSize="10">2g</tspan></>, <>e<tspan dy="4" fontSize="10">g</tspan></>];

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="The split d levels with their electrons, and the colour of the solution" ratio={0.52} low={300} high={390}>
          {(w, h) => {
            const [low, high] = tetra ? [2, 3] : [3, 2];
            const mid = h / 2 + 8;
            const spread = 26 + (delta / 35000) * (h * 0.52);
            const [yLow, yHigh] = [mid + spread * (tetra ? 0.6 : 0.4), mid - spread * (tetra ? 0.4 : 0.6)];
            const [cx, box] = [w * 0.6, Math.min(48, w * 0.11)];
            const lift = jumps && moving ? soft(part(t, 1.1, 1.5)) - soft(part(t, 2.4, 2.8)) : 0;
            const electron = (x, y, down, moved) => <Arrow key={`${x}-${down}-${moved}`} from={[x, y + (down ? -15 : 15)]} to={[x, y + (down ? 15 : -15)]} color={moved ? HOT : INK} w={2.4} />;
            const spot = (rooms, i, y) => [cx + (i % rooms - (rooms - 1) / 2) * box + (i < rooms ? -6 : 6), y, i >= rooms];
            const level = (rooms, n, y, name) => (
              <g>
                {range(rooms).map((i) => <rect key={i} x={cx + (i - rooms / 2) * box + 2} y={y - 20} width={box - 4} height="40" rx="5" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="1.6" />)}
                <Note x={cx - 1.5 * box - 12} y={y + 5} at="end">{name}</Note>
                {range(n).map((i) => electron(...spot(rooms, i, y)))}
              </g>
            );
            const [fx, fy, fr] = [w * 0.2, h * 0.6, Math.min(58, w * 0.13)];
            const goes = now.low - 1;
            const [x1, , down] = spot(low, goes, yLow);
            const [x2] = spot(high, now.high, yHigh);
            const wave = jumps && moving && t < 1.1;
            const liquid = jumps && paint ? paint : "var(--text-tertiary)";
            return (
              <>
                <path d={`M${fx - 13} ${fy - fr * 1.5}h26M${fx - 9} ${fy - fr * 1.5}V${fy - fr * 0.92}A${fr} ${fr} 0 1 0 ${fx + 9} ${fy - fr * 0.92}V${fy - fr * 1.5}`} stroke={INK} strokeWidth="2.2" />
                <path d={`M${fx - fr * 0.98} ${fy - 6}A${fr - 3} ${fr - 3} 0 1 0 ${fx + fr * 0.98} ${fy - 6}Z`} fill={liquid} opacity={jumps && paint ? 0.85 : 0.18} className="lab-tint" />
                <Note x={fx} y={fy + fr + 24} size={14}>{looks}</Note>
                <Line d={`M${cx - 1.5 * box} ${mid}H${cx + 1.5 * box}`} dash w={1.2} />
                {level(low, now.low - (lift > 0 ? 1 : 0), yLow, lowName)}
                {level(high, now.high, yHigh, highName)}
                {lift > 0 && electron(x1 + (x2 - x1) * lift, yLow + (yHigh - yLow) * lift, down, true)}
                {wave && <Line d={through(range(30).map((i) => { const x = fx + fr + (t / 1.1) * (cx - 1.7 * box - fx - fr - 50) + i * 1.6; return [x, yLow + 34 + 6 * Math.sin(i * 0.9)]; }))} color={lightColor(nm) || LINE} w={2.6} />}
                <Arrow from={[cx + 1.5 * box + 20, yLow]} to={[cx + 1.5 * box + 20, yHigh]} color={HOT} both />
                <Note x={cx + 1.5 * box + 30} y={(yLow + yHigh) / 2 + 5} at="start" color={INK}>{tetra ? "Δₜ" : "Δ₀"}</Note>
                <Note x={cx} y={22} size={15} color={strong ? HOT : undefined}>{tetra ? "Tetrahedral: the gap is too small to pair" : strong ? "Strong field: pair first" : "Weak field: spread first"}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Unpaired", String(now.unpaired)], ["Magnetic moment", `${num(now.magnetism, 2)} µB`], ["Takes in", jumps ? `${num(nm, 0)} nm, ${taken}` : "almost nothing"], ["You see", looks]]}
      controls={(
        <>
          <Slider still name="d electrons" value={count} set={setCount} min={1} max={10} show={`d${"⁰¹²³⁴⁵⁶⁷⁸⁹"[count] || "¹⁰"}`} />
          <Slider name="Splitting" value={gap} set={setGap} min={8000} max={34000} step={500} show={`${gap.toLocaleString("en-IN")} cm⁻¹, ${ligand(gap)}`} />
          <Choice name="Shape of the complex" value={form} set={setForm} options={[["octa", "Octahedral, 6 ligands"], ["tetra", "Tetrahedral, 4 ligands"]]} />
          <p className="text-[13px] text-faint">Two electrons in one place cost 19,500 cm⁻¹ here. In real complexes it depends on the metal.</p>
        </>
      )}
      goals={[
        ["Take d⁶ and pair every electron.", count === 6 && now.unpaired === 0, "A strong field, $\\Delta_0>P$: $t_{2g}^6e_g^0$, as in $[\\text{Co(NH}_3)_6]^{3+}$. It is not magnetic. With $\\text{F}^-$ the same ion has 4 unpaired electrons."],
        ["In an octahedral strong field: find a number above 3 that a weak field would fill in the same way.", strong && count > 3 && other.low === now.low, "$d^8$, $d^9$ and $d^{10}$, like $d^1$ to $d^3$. Only $d^4$ to $d^7$ can be high spin or low spin."],
        ["Find the largest magnetic moment there is.", now.unpaired === 5, "$d^5$ in a weak field: $\\mu=\\sqrt{5\\cdot7}=5.92\\ \\mu_B$, for example $\\text{Mn}^{2+}$. No jump without turning a spin, so it is very pale."],
      ]}
      graph={(
        <Graph label="Magnetic moment for every number of d electrons" x={[0, 10.5]} y={[0, 7]} xName="Number of d electrons" yName="Magnetic moment in µB" xTicks={range(11).map((i) => [i, String(i)])}>
          {(v) => {
            const line = (isStrong) => range(11).map((i) => v.at([i, fillD(i, isStrong, false).magnetism]));
            return (
              <>
                <Line d={through(line(true))} color={HOT} w={2.4} />
                <Line d={through(line(false))} color={BLUE} w={2.4} />
                {line(true).map(([x, y], i) => <Dot key={i} x={x} y={y} r={3.4} color={HOT} />)}
                {line(false).map(([x, y], i) => <Dot key={i} x={x} y={y} r={3.4} color={BLUE} />)}
                <Dot x={v.X(count)} y={v.Y(now.magnetism)} r={7} color={INK} stroke="var(--stage)" strokeWidth="2" />
                <Note x={v.X(5)} y={v.Y(5.92) - 12} size={13} clear>weak field</Note>
                <Note x={v.X(6)} y={v.Y(1.7)} size={13} clear>strong field</Note>
                <Line d={`M${v.X(3)} ${v.Y(0)}V${v.Y(7)}M${v.X(8)} ${v.Y(0)}V${v.Y(7)}`} color={SOFT} dash />
              </>
            );
          }}
        </Graph>
      )}
      formula={`$$\\text{CFSE}=${tetra ? `(-0.6\\cdot${now.low}+0.4\\cdot${now.high})\\Delta_t` : `(-0.4\\cdot${now.low}+0.6\\cdot${now.high})\\Delta_0`}=${tex(now.gain)}\\,${tetra ? "\\Delta_t" : "\\Delta_0"}\\qquad\\mu=\\sqrt{n(n+2)}=\\sqrt{${now.unpaired}\\cdot${now.unpaired + 2}}=${tex(now.magnetism, 2)}\\ \\mu_B$$`}
    />
  );
}

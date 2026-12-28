import { useState } from "react";
import useSteps from "../../hooks/useSteps";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, range, through } from "../figures/math";
import { Bench, Choice, Graph, Handle, Stage } from "./parts";
import { jumpLight, level, lightColor } from "./science";

const FREE = Infinity;
const LEVELS = [1, 2, 3, 4, 5, 6, FREE];
const HEIGHTS = [0, 0.32, 0.51, 0.65, 0.76, 0.85, 1]; // In the picture. The real ones would put the upper levels on top of each other
const SERIES = { 1: "Lyman series, ultraviolet", 2: "Balmer series", 3: "Paschen series, infrared", 4: "Brackett series, infrared", 5: "Pfund series, infrared" };
const name = (n) => (n === FREE ? "free" : `n = ${n}`);
const kindOf = (nm) => (nm < 380 ? "ultraviolet" : nm > 750 ? "infrared" : "visible");
const log = Math.log10;
const [SHORT, LONG] = [80, 8000]; // nm on the strip

export default function Hydrogen({ id }) {
  const [n, setN] = useState(1);
  const [held, setHeld] = useState(null); // The level under the electron while it is dragged
  const [jumps, setJumps] = useState([]); // [from, to] of every jump, the newest at the end
  const [age, setAge] = useState(9); // Seconds since the last jump

  useSteps(age < 1.6, (passed) => setAge(age + passed));
  const jump = (to) => {
    setHeld(null);
    if (to === n) return;
    setJumps([...jumps, [n, to]].slice(-60));
    setN(to);
    setAge(lessMotion() ? 0.8 : 0);
  };
  const last = jumps.at(-1);
  const energy = last && Math.abs(level(last[0]) - level(last[1]));
  const nm = last && jumpLight(...last);
  const down = last && last[1] < last[0];
  const lines = [...new Map(jumps.map(([a, b]) => [[Math.min(a, b), Math.max(a, b)].join(), [Math.min(a, b), Math.max(a, b), jumpLight(a, b)]])).values()];
  const did = (a, b) => jumps.some(([from, to]) => from === a && to === b);
  const seen = [3, 4, 5, 6].filter((from) => did(from, 2)).length;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="The energy levels of a hydrogen atom" ratio={0.56} low={290} high={420}>
          {(w, h) => {
            const y = (k) => h - 40 - (h - 66) * HEIGHTS[LEVELS.indexOf(k)];
            const [left, right] = [64, w - 92];
            const x = left + (right - left) * 0.32;
            const near = (py) => LEVELS.reduce((best, k) => (Math.abs(y(k) - py) < Math.abs(y(best) - py) ? k : best), 1);
            const wave = (from, long) => through(range(61).map((i) => [from + (long * i) / 60, Math.sin(i / 2.4 + age * 18) * 6 * Math.sin((Math.PI * i) / 60)]));
            const color = nm && (lightColor(nm) || "var(--accent-purple)");
            const half = last && (y(last[0]) + y(last[1])) / 2;
            const middle = last && half + (LEVELS.some((k) => Math.abs(y(k) - half) < 12) ? 18 : 0); // Not on a line
            const go = clamp(age / 1.6);
            return (
              <>
                {LEVELS.map((k) => (
                  <g key={k}>
                    <Line d={`M${left} ${y(k)}H${right}`} color={k === (held ?? n) ? HOT : undefined} w={k === (held ?? n) ? 2.6 : 1.6} dash={k === FREE} />
                    <Note x={left - 10} y={y(k) + 4.5} at="end" size={13}>{name(k)}</Note>
                    <Note x={right + 10} y={y(k) + 4.5} at="start" size={13}>{num(level(k), 2)} eV</Note>
                  </g>
                ))}
                {last && <Arrow from={[x + 46, y(last[0])]} to={[x + 46, y(last[1])]} color={down ? color : INK} w={2.4} />}
                {last && age < 1.6 && (
                  <g transform={`translate(${down ? x + 60 + go * (right - x - 150) : x - 140 + go * 100} ${middle})`} opacity={down ? 1 - go ** 4 : 1 - go}>
                    <Line d={wave(0, 80)} color={color} w={2.4} />
                  </g>
                )}
                {last && <Note x={x + 60} y={middle + 5} at="start" clear>{num(energy, 2)} eV {down ? "given away" : "taken in"}</Note>}
                <Note x={w / 2} y={h - 10} size={12.5}>Not to scale: the upper levels are closer together.</Note>
                <Handle x={x} y={y(held ?? n)} r={9} onMove={(_, py) => setHeld(near(py))} onDrop={() => held !== null && jump(held)} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Electron", name(n)], ["Energy of the jump", last ? `${num(energy, 2)} eV` : "–"], ["Wavelength", last ? `${num(nm, 0)} nm` : "–"], ["Light", last ? kindOf(nm) : "–"]]}
      controls={(
        <>
          <p className="text-sm text-muted text-pretty">Drag the electron to another level and let go, or choose the level here.</p>
          <Choice name="Jump to" value={n} set={jump} options={LEVELS.map((k) => [k, name(k)])} />
          <button type="button" disabled={!jumps.length} onClick={() => setJumps([])} className="btn btn-secondary w-full min-h-[44px]">Clear the spectrum</button>
        </>
      )}
      goals={[
        ["Collect the four visible lines of hydrogen: jumps down to the same level from 3, 4, 5 and 6.", seen === 4, "This is the Balmer series, down to $n=2$: 656, 486, 434 and 410 nm. All jumps to $n=1$ are ultraviolet."],
        ["Find the jump down to n = 1 that has the longest wavelength.", did(2, 1), "Long wavelength means little energy, so it is the shortest jump, $2\\to1$ with 122 nm. The series limit, from far away, has the shortest wavelength."],
        ["Free the electron with the least energy that still starts from n = 2.", did(2, FREE), "3.4 eV, or 365 nm: a quarter of the 13.6 eV from $n=1$, because $E_n\\propto\\frac1{n^2}$."],
      ]}
      graph={(
        <Graph label="The lines you have made so far" x={[log(SHORT), log(LONG)]} y={[0, 1]} ratio={0.26} low={160} high={190} xName="Wavelength in nm" yName="Your spectrum" xTicks={[100, 200, 400, 700, 2000, 5000].map((k) => [log(k), String(k)])} yTicks={[]}>
          {(v) => (
            <>
              <rect x={v.X(log(380))} y={v.Y(1)} width={v.X(log(750)) - v.X(log(380))} height={v.Y(0) - v.Y(1)} fill="var(--text-tertiary)" fillOpacity="0.14" />
              <Note x={(v.X(log(380)) + v.X(log(750))) / 2} y={v.Y(1) - 7} size={12.5}>visible</Note>
              {lines.map(([a, b, long]) => <Line key={`${a}-${b}`} d={`M${v.X(log(long))} ${v.Y(0.02)}V${v.Y(0.98)}`} color={lightColor(long) || INK} w={2.6} strokeLinecap="butt" />)}
              {last && <Dot x={v.X(log(nm))} y={v.Y(0)} r={5} color={HOT} />}
            </>
          )}
        </Graph>
      )}
      formula={last && Number.isFinite(energy)
        ? `$$\\Delta E=13.6\\left(\\frac1{${Math.min(...last)}^2}-\\frac1{${Math.max(...last) === FREE ? "\\infty" : Math.max(...last)}^2}\\right)=${tex(energy, 2)}\\text{ eV}\\qquad \\lambda=\\frac{1240}{\\Delta E}=${tex(nm, 0)}\\text{ nm}$$\n\n${SERIES[Math.min(...last)]}`
        : "$$\\Delta E=13.6\\left(\\frac1{n_1^2}-\\frac1{n_2^2}\\right)\\text{ eV}\\qquad \\lambda=\\frac{1240}{\\Delta E}\\text{ nm}$$"}
    />
  );
}

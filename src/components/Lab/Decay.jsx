import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const ALL = 400;
const MOST = 6; // Half-lives until a run ends
const FLASH = 0.3;
/** For every nucleus the time at which it will decay, in half-lives. Nobody can know it before. */
const draw = () => range(ALL).map(() => -Math.log2(1 - Math.random()));
const leftOf = (lives, at) => lives.reduce((sum, life) => sum + (life > at ? 1 : 0), 0);

export default function Decay({ id }) {
  const [half, setHalf] = useState(4);
  const [lives, setLives] = useState(draw);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [plot, setPlot] = useState("left");
  const [runs, setRuns] = useState([]); // Earlier runs: { half, lives, until }

  useTime(running, (passed) => {
    const next = Math.min(MOST * half, t + passed);
    setT(next);
    if (next >= MOST * half) setRunning(false);
  });
  const fresh = () => {
    if (t > half / 2) setRuns([...runs, { half, lives, until: t / half }].slice(-3));
    setLives(draw());
    setT(0);
  };
  const at = t / half;
  const left = leftOf(lives, at);
  const law = ALL * 0.5 ** at;
  const lately = leftOf(lives, Math.max(0, t - 1) / half) - left;
  const same = runs.filter((run) => run.half === half && run.until >= 1);
  const steps = (one, until) => {
    const times = one.filter((life) => life <= until).sort((a, b) => a - b);
    return [[0, ALL], ...times.map((time, i) => [time * half, ALL - i - 1]), [until * half, ALL - times.length]];
  };
  const value = plot === "left" ? (n) => n : (n) => Math.log(Math.max(n, 1));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="400 nuclei" ratio={0.54} low={300} high={410}>
          {(w, h) => {
            const columns = w < 500 ? 20 : 25;
            const rows = ALL / columns;
            const gap = Math.min((w - 40) / columns, (h - 64) / rows);
            const [x0, y0] = [(w - gap * (columns - 1)) / 2, 22];
            const place = (i) => `M${(x0 + (i % columns) * gap).toFixed(1)} ${(y0 + Math.floor(i / columns) * gap).toFixed(1)}h0`;
            const pick = (f) => lives.map((life, i) => (f(life * half) ? place(i) : "")).join("");
            return (
              <>
                <Line d={pick((life) => life <= t)} color={SOFT} w={gap * 0.42} />
                <Line d={pick((life) => life > t)} color={BLUE} w={gap * 0.62} />
                <Line d={pick((life) => life <= t && life > t - FLASH && t > 0)} color={HOT} w={gap * 0.95} opacity="0.85" />
                <Note x={w / 2} y={h - 14} size={15} color={INK}>{t === 0 ? "400 nuclei, and not one of them has decayed yet" : `${left} left after ${num(at, 2)} half-lives`}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Time", `${num(t)} s`], ["Left", String(left)], ["The law says", num(law, 0)], ["In the last second", String(lately)]]}
      controls={(
        <>
          <Slider name="Half-life" value={half} set={(to) => { setHalf(to); setT(0); setRunning(false); setLives(draw()); }} min={1} max={6} step={0.5} show={`${num(half)} s`} />
          <button type="button" onClick={() => { if (t >= MOST * half) fresh(); setRunning(!running); }} className="btn btn-primary w-full min-h-[44px]">{running ? "Stop the clock" : t > 0 && t < MOST * half ? "Go on" : "Start the clock"}</button>
          <button type="button" onClick={fresh} disabled={t === 0} className="btn btn-secondary w-full min-h-[42px]">400 new nuclei</button>
          <Choice quiet name="Graph" value={plot} set={setPlot} options={[["left", "Nuclei left"], ["log", "ln of it"]]} />
        </>
      )}
      goals={[
        ["Wait two half-lives. How many of the 400 are left?", at >= 2, "About 100, not 0. In every half-life half of what is left decays, no matter how old it is: $N=N_0\\left(\\frac12\\right)^{t/T}$."],
        ["Stop the clock when one eighth is left, as well as you can.", !running && t > 0 && Math.abs(left - ALL / 8) <= 7, "$\\frac18=\\left(\\frac12\\right)^3$, so it takes three half-lives. Fractions such as $\\frac14,\\frac18,\\frac1{16}$ need no logarithm."],
        ["Take 400 new nuclei with the same half-life, let one half-life pass again, and compare.", at >= 1 && same.length > 0, "Other nuclei decay, and the numbers differ a little, but both runs follow the same curve. The fewer nuclei, the larger the scatter."],
      ]}
      graph={(
        <Graph label={plot === "left" ? "Nuclei left over time" : "Logarithm of the nuclei left over time"} x={[0, MOST * half]} y={plot === "left" ? [0, ALL] : [0, 6.2]} xName="Time in s" yName={plot === "left" ? "Nuclei left" : "ln (nuclei left)"}>
          {(v) => {
            const line = (points) => through(points.map(([x, n]) => v.at([x, value(n)])));
            return (
              <>
                {plot === "left" && range(4).map((i) => <Line key={i} d={`M${v.X((i + 1) * half)} ${v.Y(0)}V${v.Y(ALL * 0.5 ** (i + 1))}H${v.X(0)}`} color={LINE} w={1} dash />)}
                {same.map((run, i) => <Line key={i} d={line(steps(run.lives, run.until))} color={BLUE} w={1.4} opacity="0.4" />)}
                <Line d={line(trace((x) => [x, ALL * 0.5 ** (x / half)], 0, MOST * half, 80))} color={HOT} w={1.8} dash />
                {t > 0 && <Line d={line(steps(lives, at))} color={BLUE} w={2.6} />}
                <Dot x={v.X(t)} y={v.Y(value(left))} r={5} color={BLUE} />
                <Note x={v.X(MOST * half) - 6} y={plot === "left" ? v.Y(ALL) + 18 : v.Y(6.2) + 18} at="end" size={13} clear>dashed: the law</Note>
              </>
            );
          }}
        </Graph>
      )}
      formula={`$$N=N_0\\,e^{-\\lambda t}\\qquad\\lambda=\\frac{\\ln 2}{T_{1/2}}=\\frac{0.693}{${tex(half)}}=${tex(Math.LN2 / half, 3)}\\text{ s}^{-1}\\qquad\\tau=\\frac1\\lambda=${tex(half / Math.LN2, 2)}\\text{ s}$$`}
    />
  );
}

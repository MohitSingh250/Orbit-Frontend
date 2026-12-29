import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, range, through } from "../figures/math";
import { Bench, Graph, Slider, Stage } from "./parts";
import { choose } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const STEP = 0.13; // Seconds from one row of pins to the next
const NEXT = 0.035; // Seconds between two balls of a hundred

export default function Galton({ id }) {
  const [rows, setRows] = useState(8);
  const [p, setP] = useState(0.5);
  const [balls, setBalls] = useState([]); // On their way: { start, path } with 1 for a step to the right
  const [bins, setBins] = useState(() => range(9).map(() => 0));
  const [t, setT] = useState(0);

  const land = (list) => list.reduce((next, { path }) => { next[path.reduce((a, b) => a + b, 0)] += 1; return next; }, [...bins]);
  useTime(balls.length > 0, (passed) => {
    const next = t + passed;
    const [down, still] = [[], []];
    balls.forEach((ball) => (next - ball.start > (rows + 1) * STEP ? down : still).push(ball));
    if (down.length) setBins(land(down));
    setBalls(still);
    setT(still.length ? next : 0);
  });
  const drop = (count) => {
    const last = balls.length ? Math.max(t, balls[balls.length - 1].start + NEXT) : t;
    const more = range(count).map((i) => ({ start: last + i * NEXT, path: range(rows).map(() => (Math.random() < p ? 1 : 0)) }));
    if (lessMotion()) setBins(land(more));
    else setBalls([...balls, ...more]);
  };
  const empty = (n = rows) => {
    setBalls([]);
    setT(0);
    setBins(range(n + 1).map(() => 0));
  };
  const total = bins.reduce((a, b) => a + b, 0);
  const law = range(rows + 1).map((k) => choose(rows, k) * p ** k * (1 - p) ** (rows - k));
  const mean = total ? bins.reduce((sum, n, k) => sum + n * k, 0) / total : 0;
  const spread = total ? Math.sqrt(bins.reduce((sum, n, k) => sum + n * (k - mean) ** 2, 0) / total) : 0;
  const most = Math.max(...law, ...bins.map((n) => n / Math.max(total, 1)));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Balls fall through rows of pins into boxes" ratio={0.72} low={360} high={460}>
          {(w, h) => {
            const gap = Math.min(54, (w - 36) / (rows + 1));
            const [top, floor] = [34, h - 40];
            const down = Math.min(26, (h * 0.52 - top) / rows);
            const base = top + rows * down + 8; // Where the boxes begin
            const X = (row, right) => w / 2 + (right - row / 2) * gap;
            const room = floor - base - 16;
            return (
              <>
                {range(rows).map((row) => range(row + 1).map((i) => <Dot key={`${row}-${i}`} x={X(row, i)} y={top + row * down} r={3.2} color={LINE} />))}
                {range(rows + 2).map((i) => <Line key={i} d={`M${X(rows, i - 0.5)} ${base}V${floor}`} color={LINE} w={1.6} />)}
                <Line d={`M${X(rows, -0.5)} ${floor}H${X(rows, rows + 0.5)}`} color={INK} />
                {bins.map((n, k) => {
                  const high = total ? (n / total / most) * room : 0;
                  return (
                    <g key={k}>
                      <rect x={X(rows, k - 0.5) + 2} y={floor - high} width={gap - 4} height={high} rx="3" fill={BLUE} opacity="0.75" />
                      <Line d={`M${X(rows, k - 0.5) + 3} ${floor - (law[k] / most) * room}h${gap - 6}`} color={HOT} w={2.6} />
                      <Note x={X(rows, k)} y={floor + 16} size={13} color={INK}>{k}</Note>
                      <Note x={X(rows, k)} y={floor + 32} size={gap < 34 ? 11 : 12.5}>{choose(rows, k)}</Note>
                    </g>
                  );
                })}
                {balls.filter((ball) => t >= ball.start).map((ball) => {
                  const age = (t - ball.start) / STEP;
                  const row = clamp(Math.floor(age), 0, rows);
                  const s = clamp(age - row);
                  const right = ball.path.slice(0, row).reduce((a, b) => a + b, 0);
                  const next = right + (ball.path[row] || 0);
                  const [x1, x2] = [X(row, right), row < rows ? X(row + 1, next) : X(row, right)];
                  const y = top + row * down - 7 + (row < rows ? down * s * s : s * room * 0.8) - (row < rows ? 7 * 4 * s * (1 - s) * 0.6 : 0);
                  return <Dot key={ball.start} x={x1 + (x2 - x1) * s} y={y} r={5} color={HOT} />;
                })}
                <Note x={12} y={floor + 32} at="start" size={12}>{w > 620 ? "Ways to it" : ""}</Note>
                <Note x={12} y={floor + 16} at="start" size={12}>{w > 620 ? "Box" : ""}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Balls", String(total)], ["Average box", total ? num(mean, 2) : "–"], ["The law says", num(rows * p, 2)], ["Spread", total ? num(spread, 2) : "–"]]}
      controls={(
        <>
          <Slider still name="Rows of pins" value={rows} set={(n) => { setRows(n); empty(n); }} min={4} max={10} />
          <Slider name="Chance to go right" value={p} set={(to) => { setP(to); empty(); }} min={0.2} max={0.8} step={0.05} show={num(p, 2)} />
          <button type="button" onClick={() => drop(100)} disabled={balls.length > 300} className="btn btn-primary w-full min-h-[44px]">Drop 100 balls</button>
          <div className="flex gap-2">
            <button type="button" onClick={() => drop(1)} className="btn btn-secondary flex-1 min-h-[42px]">Drop one</button>
            <button type="button" onClick={() => empty()} disabled={!total && !balls.length} className="btn btn-secondary flex-1 min-h-[42px]">Empty it</button>
          </div>
        </>
      )}
      goals={[
        ["Drop at least 200 balls and compare the blue boxes with the orange lines.", total >= 200, "Nobody can say where one ball goes. But the shares come closer and closer to $P(k)=\\binom nk p^kq^{n-k}$."],
        ["With 10 rows: bring the average to 6, with 100 balls or more.", rows === 10 && total >= 100 && p === 0.6 && Math.abs(mean - 6) < 0.6, "The average is $np$, so $p=0.6$. The spread is $\\sqrt{npq}=\\sqrt{10\\cdot0.6\\cdot0.4}=1.55$."],
        ["Find the number of rows for which 20 ways lead to the box in the middle.", rows === 6, "$\\binom63=20$. The numbers under the boxes are a row of Pascal's triangle, the coefficients of $(q+p)^6$."],
      ]}
      graph={(
        <Graph label="Share of the balls in every box" x={[-0.6, rows + 0.6]} y={[0, Math.max(0.3, Math.ceil(most * 10) / 10)]} xName="Box" yName="Share" xTicks={range(rows + 1).map((k) => [k, String(k)])}>
          {(v) => (
            <>
              {bins.map((n, k) => total > 0 && <rect key={k} x={v.X(k - 0.36)} y={v.Y(n / total)} width={v.X(0.36) - v.X(-0.36)} height={v.Y(0) - v.Y(n / total)} rx="3" fill={BLUE} opacity="0.7" />)}
              <Line d={through(law.map((share, k) => v.at([k, share])))} color={HOT} w={1.6} opacity="0.7" />
              {law.map((share, k) => <Dot key={k} x={v.X(k)} y={v.Y(share)} r={4.5} color={HOT} />)}
              <Note x={v.X(rows + 0.6) - 4} y={18} at="end" size={13} clear>orange: the law, blue: your balls</Note>
            </>
          )}
        </Graph>
      )}
      formula={`$$P(k)=\\binom{${rows}}{k}\\,${tex(p, 2)}^k\\cdot${tex(1 - p, 2)}^{${rows}-k}\\qquad\\mu=np=${tex(rows * p, 2)}\\qquad\\sigma=\\sqrt{npq}=${tex(Math.sqrt(rows * p * (1 - p)), 2)}$$`}
    />
  );
}

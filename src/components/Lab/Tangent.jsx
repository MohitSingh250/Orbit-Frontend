import { useState } from "react";
import useRested from "../../hooks/useRested";
import { num, snap, view } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, SOFT, clamp, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";

const BLUE = "var(--accent-blue)";
const STEP = 0.02;
const FLAT = [-1, 1]; // Where x³ − 3x is flat
// Name, f, f', the ends of x and y, the ends of f', and the formulas
const CURVES = {
  cubic: ["x³ − 3x", (x) => x ** 3 - 3 * x, (x) => 3 * x * x - 3, 2.3, 4, [-4, 12], "x^3-3x", "3x^2-3"],
  cube: ["x³", (x) => x ** 3, (x) => 3 * x * x, 1.6, 4, [-1, 8], "x^3", "3x^2"],
  sine: ["sin x", Math.sin, Math.cos, 6.3, 1.7, [-1.2, 1.2], "\\sin x", "\\cos x"],
  corner: ["|x² − 1|", (x) => Math.abs(x * x - 1), (x) => (Math.abs(x) > 1 ? 2 * x : -2 * x), 2.1, 3.4, [-4.4, 4.4], "|x^2-1|", "\\pm2x"],
};

export default function Tangent({ id }) {
  const [curve, setCurve] = useState("cubic");
  const [x, setX] = useState(-1.8);
  const [seen, setSeen] = useState([-1.8, -1.8]); // The part of the derivative that has been drawn
  const flat = useRested(curve === "cubic" ? x : null, FLAT);
  const [, f, slope, wide, tall, ends, name, derived] = CURVES[curve];
  const corner = curve === "corner" && Math.abs(Math.abs(x) - 1) < STEP / 2;
  const k = slope(x);
  const move = (to) => {
    const next = snap(clamp(to, -wide, wide), STEP);
    setX(next);
    setSeen([Math.min(seen[0], next), Math.max(seen[1], next)]);
  };
  const choose = (key) => {
    const start = snap(-CURVES[key][3] * 0.78, STEP);
    setCurve(key);
    setX(start);
    setSeen([start, start]);
  };
  const parts = curve === "corner" ? [[-wide, -1.0001], [-0.9999, 0.9999], [1.0001, wide]] : [[-wide, wide]];

  return (
    <Bench
      id={id}
      stage={(
        <Stage label={`The graph of ${CURVES[curve][0]} with a tangent`} ratio={0.58} low={260} high={430}>
          {(w, h) => {
            const v = view(w, h, [-wide, wide], [curve === "corner" ? -1 : -tall, tall], { pad: [14, 14, 14, 14] });
            const [px, py] = v.at([x, f(x)]);
            // The line is always equally long on the screen, however steep it is
            const line = (m) => { const angle = Math.atan2(m * v.sy, v.sx); return [Math.cos(angle) * 110, Math.sin(angle) * 110]; };
            const [tx, ty] = line(k);
            const run = wide > 4 ? 1 : 0.5;
            return (
              <>
                <Line d={`M8 ${v.Y(0)}H${w - 8}M${v.X(0)} 8V${h - 8}`} color={SOFT} w={1.6} />
                <Note x={w - 12} y={v.Y(0) - 8} at="end" size={13}>x</Note>
                <Line d={parts.map(([a, b]) => through(trace((q) => [q, f(q)], a, b, 140).map(v.at))).join("")} color={INK} w={2.4} />
                {corner
                  ? [[-2 * x, -1], [2 * x, 1]].map(([m, side]) => { const [dx, dy] = line(m * (Math.sign(x) || 1) * Math.sign(x)); return <Line key={side} d={`M${px} ${py}L${px + side * dx} ${py - side * dy}`} color={side < 0 ? BLUE : HOT} w={2.6} />; })
                  : <Line d={`M${px - tx} ${py + ty}L${px + tx} ${py - ty}`} color={HOT} w={2.6} />}
                {!corner && Math.abs(k) > 0.15 && Math.abs(k * run * v.sy) < h * 0.45 && (
                  <>
                    <Line d={`M${px} ${py}h${run * v.sx}V${py - k * run * v.sy}`} dash w={1.6} />
                    <Note x={px + run * v.sx + 8} y={py - (k * run * v.sy) / 2 + 5} at="start" size={13} clear>{num(k * run, 2)}</Note>
                    <Note x={px + (run * v.sx) / 2} y={py + (k > 0 ? 17 : -8)} size={13} clear>{run}</Note>
                  </>
                )}
                <Handle x={px} y={py} onMove={(to) => move(v.back(to, 0)[0])} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["x", num(x, 2)], ["f(x)", num(f(x), 2)], ["Slope, f′(x)", corner ? "none" : num(k, 2)], ["The curve", corner ? "has a corner" : Math.abs(k) < 0.05 ? "is flat" : k > 0 ? "goes up" : "goes down"]]}
      controls={(
        <>
          <Choice name="Curve" value={curve} set={choose} options={Object.entries(CURVES).map(([key, [words]]) => [key, words])} />
          <Slider name="Place of the tangent, x" value={x} set={move} min={-snap(wide, STEP)} max={snap(wide, STEP)} step={STEP} show={num(x, 2)} />
        </>
      )}
      goals={[
        ["On x³ − 3x, find both points where the tangent is flat.", flat.length === 2, "$x=-1$ and $x=1$. The slope goes from + to − at a maximum and from − to + at a minimum."],
        ["On x³, find a flat point that is neither a maximum nor a minimum.", curve === "cube" && Math.abs(x) < 0.03, "At $x=0$ the slope is zero, but it is positive on both sides. So $f'(x)=0$ alone does not give a maximum or a minimum."],
        ["On |x² − 1|, find a point without a slope.", corner, "At $x=\\pm1$ the slope from the left and from the right are $-2$ and $+2$. The curve is continuous there, but not differentiable."],
      ]}
      graph={(
        <Graph key={curve} label="The derivative, as far as you have been" x={[-wide, wide]} y={ends} xName="x" yName="Slope, f′(x)">
          {(v) => (
            <>
              {parts.map(([a, b]) => [Math.max(a, seen[0]), Math.min(b, seen[1])]).filter(([a, b]) => b > a).map(([a, b]) => <Line key={a} d={through(trace((q) => [q, slope(q)], a, b, 100).map(v.at))} color={HOT} w={2.4} />)}
              {corner ? [-2, 2].map((m) => <circle key={m} cx={v.X(x)} cy={v.Y(m)} r="5" stroke={INK} strokeWidth="2" fill="var(--stage)" />) : <Dot x={v.X(x)} y={v.Y(k)} r={6} />}
              {seen[1] - seen[0] < wide * 0.5 && <Note x={(v.X(-wide) + v.X(wide)) / 2} y={v.Y(ends[1]) + 18} size={13} clear>Move the point, and the derivative draws itself</Note>}
            </>
          )}
        </Graph>
      )}
      formula={`$$f(x)=${name}\\qquad f'(x)=${derived}\\qquad f'(${num(x, 2).replace("−", "-")})=${corner ? "\\text{not defined}" : num(k, 2).replace("−", "-")}$$`}
    />
  );
}

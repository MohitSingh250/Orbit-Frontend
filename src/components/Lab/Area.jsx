import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, SOFT, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";

const BLUE = "var(--accent-blue)";
const STEP = 0.05;
// Name, f, an antiderivative, the ends of x, the ends of y, the start of a and b, and the formulas
const CURVES = {
  hill: ["4 − x²", (x) => 4 - x * x, (x) => 4 * x - x ** 3 / 3, [-3, 3], [-5.5, 4.8], [-2, 0], "(4-x^2)", "4x-\\frac{x^3}3"],
  sine: ["sin x", Math.sin, (x) => -Math.cos(x), [0, 6.3], [-1.3, 1.3], [0, 2], "\\sin x", "-\\cos x"],
  root: ["√x", (x) => Math.sqrt(Math.max(0, x)), (x) => (2 / 3) * Math.max(0, x) ** 1.5, [0, 9], [-0.4, 3.4], [0, 4], "\\sqrt x", "\\frac23x^{3/2}"],
};

export default function Area({ id }) {
  const [curve, setCurve] = useState("hill");
  const [[a, b], setEnds] = useState(CURVES.hill[5]);
  const [strips, setStrips] = useState(0);
  const [, f, F, [x0, x1], ys, , inside, whole] = CURVES[curve];
  const total = F(b) - F(a);
  const size = (from, to) => trace((x) => [x, Math.abs(f(x))], from, to, 400).reduce((sum, [, y], i) => sum + y * (i % 400 ? 1 : 0.5), 0) * (Math.abs(to - from) / 400);
  const plain = size(a, b);
  const step = strips && (b - a) / strips;
  const rough = strips ? range(strips).reduce((sum, i) => sum + f(a + i * step) * step, 0) : null;
  const off = strips && Math.abs(total) > 0.01 ? Math.abs(rough / total - 1) * 100 : null;
  const place = (which, to) => {
    const x = snap(clamp(to, x0, x1), STEP);
    setEnds(which ? [a, x] : [x, b]);
  };
  const choose = (key) => {
    setCurve(key);
    setEnds(CURVES[key][5]);
    setStrips(0);
  };
  const reach = [Math.min(...trace((x) => [x, F(x) - F(a)], x0, x1, 80).map((p) => p[1]), 0), Math.max(...trace((x) => [x, F(x) - F(a)], x0, x1, 80).map((p) => p[1]), 0)];
  const room = (reach[1] - reach[0]) * 0.08;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label={`The area under ${CURVES[curve][0]}`} ratio={0.54} low={260} high={410}>
          {(w, h) => {
            const v = view(w, h, [x0, x1], ys, { pad: [22, 22, 12, 12] });
            const zero = v.Y(0);
            const [low, high] = [Math.min(a, b), Math.max(a, b)];
            // Areas over the axis are orange, areas under it are blue
            const piece = (over) => through([[low, 0], ...trace((x) => [x, over ? Math.max(0, f(x)) : Math.min(0, f(x))], low, high, 160), [high, 0]].map(v.at), true);
            return (
              <>
                {strips > 0
                  ? range(strips).map((i) => { const [left, y] = [a + i * step, f(a + i * step)]; const [p, q] = [v.X(left), v.X(left + step)]; return <rect key={i} x={Math.min(p, q)} y={Math.min(zero, v.Y(y))} width={Math.max(0.5, Math.abs(q - p) - 1)} height={Math.abs(v.Y(y) - zero)} fill={y >= 0 ? HOT : BLUE} fillOpacity="0.5" />; })
                  : [[true, HOT], [false, BLUE]].map(([over, color]) => <path key={color} d={piece(over)} fill={color} fillOpacity="0.38" />)}
                <Line d={`M8 ${zero}H${w - 8}${x0 < 0 ? `M${v.X(0)} 8V${h - 8}` : ""}`} color={SOFT} w={1.6} />
                <Line d={through(trace((x) => [x, f(x)], x0, x1, 160).map(v.at))} color={INK} w={2.4} />
                {[[a, "a"], [b, "b"]].map(([x, words], which) => (
                  <g key={words}>
                    <Line d={`M${v.X(x)} ${zero}V${v.Y(f(x))}`} w={1.8} color={INK} />
                    <Note x={v.X(x)} y={zero + (f(x) >= 0 ? 30 : -18)} color={INK} clear>{words}</Note>
                    <Handle x={v.X(x)} y={zero} onMove={(px) => place(which, v.back(px, 0)[0])} />
                  </g>
                ))}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Integral from a to b", num(total, 3)], ["Area without signs", num(plain, 3)], ...(strips ? [["Sum of the strips", num(rough, 3)], ["Off by", off === null ? "–" : `${num(off)} %`]] : [])]}
      controls={(
        <>
          <Choice name="Curve" value={curve} set={choose} options={Object.entries(CURVES).map(([key, [words]]) => [key, words])} />
          <Slider name="Lower limit, a" value={a} set={(x) => place(0, x)} min={x0} max={x1} step={STEP} show={num(a, 2)} />
          <Slider name="Upper limit, b" value={b} set={(x) => place(1, x)} min={x0} max={x1} step={STEP} show={num(b, 2)} />
          <Slider name="Strips" value={strips} set={setStrips} min={0} max={80} show={strips || "off"} />
        </>
      )}
      goals={[
        ["On sin x, make the integral zero with a and b far apart.", curve === "sine" && Math.abs(b - a) > 2 && Math.abs(total) < 0.02, "The parts over and under the axis cancel. The area between the curve and the axis is not zero, so read a question twice: does it ask for the integral or for the area?"],
        ["On 4 − x², start at a = −2 and make the integral as large as possible.", curve === "hill" && a === -2 && b === 2, "At $b=2$ it is $\\frac{32}3$. It grows as long as $f(b)>0$, because $\\dfrac{d}{db}\\displaystyle\\int_a^b f(x)\\,dx=f(b)$."],
        ["Use strips and come closer than 1 % to the integral.", off !== null && off < 1 && Math.abs(b - a) >= 1 && strips >= 2, "The thinner the strips, the closer the sum: $\\displaystyle\\int_a^b f(x)\\,dx=\\lim_{n\\to\\infty}\\sum f(x_i)\\,\\Delta x$. JEE turns such sums back into integrals."],
      ]}
      graph={(
        <Graph key={curve} label="The integral for each upper limit" x={[x0, x1]} y={[reach[0] - room, reach[1] + room]} xName="Upper limit, b" yName="Integral from a to b">
          {(v) => (
            <>
              <Line d={through(trace((x) => [x, F(x) - F(a)], x0, x1, 120).map(v.at))} color={HOT} w={2.4} />
              <Dot x={v.X(b)} y={v.Y(total)} r={6} />
            </>
          )}
        </Graph>
      )}
      formula={`$$\\int_{${tex(a, 2)}}^{${tex(b, 2)}}${inside}\\,dx=\\left[${whole}\\right]_{${tex(a, 2)}}^{${tex(b, 2)}}=${tex(total, 3)}$$`}
    />
  );
}

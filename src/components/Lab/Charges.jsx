import { useMemo, useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, TAU, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { fieldAt } from "./science";

const BLUE = "var(--accent-blue)";
const [WIDE, HIGH] = [3.6, 2]; // Metres from the middle to the edge
const paint = (q) => (q > 0 ? HOT : q < 0 ? BLUE : LINE);
const LEVELS = [4, 8, 16, 32, 64].flatMap((v) => [v, -v]).concat(0);

/** Field lines in metres. Their number grows with the charge. */
function fieldLines(charges) {
  const [a, b] = charges;
  const from = a[0] * b[0] > 0 ? charges : [Math.abs(a[0]) >= Math.abs(b[0]) ? a : b];
  return from.filter(([q]) => q).flatMap(([q, cx, cy]) => {
    const [count, way] = [Math.abs(q) * 3, Math.sign(q)];
    return range(count).map((i) => {
      const turn = ((i + 0.5) / count) * TAU;
      const points = [[cx + 0.08 * Math.cos(turn), cy + 0.08 * Math.sin(turn)]];
      for (let n = 0; n < 600; n++) {
        const [x, y] = points[n];
        const { ex, ey, size } = fieldAt(charges, x, y);
        if (size < 1e-6 || Math.abs(x) > 6 || Math.abs(y) > 4) break;
        const half = fieldAt(charges, x + (way * 0.015 * ex) / size, y + (way * 0.015 * ey) / size);
        if (!half.size) break;
        points.push([x + (way * 0.03 * half.ex) / half.size, y + (way * 0.03 * half.ey) / half.size]);
        if (charges.some(([p, px, py]) => p * q < 0 && Math.hypot(points[n + 1][0] - px, points[n + 1][1] - py) < 0.07)) break;
      }
      return way > 0 ? points : points.reverse();
    });
  });
}

/** Lines of the same potential, as short pieces in metres: [volts, [[x1, y1, x2, y2], …]] */
function levelLines(charges) {
  const step = 0.08;
  const [columns, rows] = [Math.ceil((2 * WIDE + 1.6) / step), Math.ceil((2 * HIGH + 1.6) / step)];
  const [x0, y0] = [-(columns * step) / 2, -(rows * step) / 2];
  const volts = range(rows + 1).map((r) => range(columns + 1).map((c) => fieldAt(charges, x0 + c * step, y0 + r * step).volts));
  return LEVELS.map((level) => {
    const pieces = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const corners = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]].map(([i, j]) => [x0 + i * step, y0 + j * step, volts[j][i] - level]);
        const cuts = corners.flatMap(([x, y, v], i) => {
          const [nx, ny, next] = corners[(i + 1) % 4];
          return v > 0 === next > 0 ? [] : [[x + ((nx - x) * v) / (v - next), y + ((ny - y) * v) / (v - next)]];
        });
        for (let i = 0; i + 1 < cuts.length; i += 2) pieces.push([...cuts[i], ...cuts[i + 1]]);
      }
    }
    return [level, pieces];
  });
}

export default function Charges({ id }) {
  const [qa, setQa] = useState(4);
  const [qb, setQb] = useState(-2);
  const [apart, setApart] = useState(2);
  const [px, setPx] = useState(0);
  const [py, setPy] = useState(1);
  const [show, setShow] = useState("field");

  const charges = useMemo(() => [[qa, -apart / 2, 0], [qb, apart / 2, 0]], [qa, qb, apart]);
  const lines = useMemo(() => (show === "field" ? fieldLines(charges) : levelLines(charges)), [show, charges]);
  const [one, two] = charges.map((charge) => fieldAt([charge], px, py));
  const now = fieldAt(charges, px, py);
  const most = Math.max(one.size, two.size, now.size, 0.001);
  const free = now.size < 0.1 * Math.max(one.size, two.size);
  const [ra, rb] = charges.map(([, x]) => Math.hypot(px - x, py));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Two charges and a point to measure at" ratio={0.56} low={260} high={440}>
          {(w, h) => {
            const v = view(w, h, [-WIDE, WIDE], [-HIGH, HIGH], { pad: [0, 0, 0, 0], equal: true });
            const [X, Y] = [v.X(px), v.Y(py)];
            const tip = ({ ex, ey }) => [X + (ex / most) * 78, Y - (ey / most) * 78];
            return (
              <>
                <Line d={`M0 ${v.Y(0)}H${w}`} color={SOFT} w={1.2} dash />
                {show === "field"
                  ? lines.map((points, i) => <Line key={i} d={through(points.filter((_, n) => n % 3 === 0 || n === points.length - 1).map(v.at))} color="var(--text-tertiary)" w={1.5} opacity="0.75" className="lab-flow" />)
                  : lines.map(([level, pieces]) => pieces.length > 0 && <Line key={level} d={pieces.map(([x1, y1, x2, y2]) => `M${v.X(x1).toFixed(1)} ${v.Y(y1).toFixed(1)}L${v.X(x2).toFixed(1)} ${v.Y(y2).toFixed(1)}`).join("")} color={level ? paint(level) : INK} w={level ? 1.5 : 2.2} opacity={level ? 0.75 : 1} />)}
                {charges.map(([q, x], i) => (
                  <Handle key={i} x={v.X(x)} y={v.Y(0)} onMove={(to) => setApart(snap(clamp(Math.abs(v.back(to, 0)[0]) * 2, 0.6, 5), 0.1))}>
                    <circle r="26" fill="transparent" />
                    <circle r={13 + Math.abs(q)} fill={`color-mix(in srgb, ${paint(q)} 30%, var(--stage))`} stroke={paint(q)} strokeWidth="2.4" />
                    <Note x={0} y={5} size={15} color={INK}>{"AB"[i]}{q > 0 ? "+" : q < 0 ? "−" : ""}</Note>
                  </Handle>
                ))}
                <Arrow from={[X, Y]} to={tip(one)} color={paint(qa)} w={1.8} />
                <Arrow from={[X, Y]} to={tip(two)} color={paint(qb)} w={1.8} />
                {!free && <Arrow from={[X, Y]} to={tip(now)} color={INK} w={3.4} />}
                <Handle x={X} y={Y} color={INK} r={6} onMove={(x, y) => { const [nx, ny] = v.back(x, y); setPx(snap(clamp(nx, -3.4, 3.4), 0.05)); setPy(snap(clamp(ny, -1.8, 1.8), 0.05)); }} />
                {free && <Note x={X} y={Y - 22} color={INK} clear>no field here</Note>}
                {show === "volts" && <Note x={14} y={h - 12} at="start" size={13} clear>From line to line the potential doubles: 4, 8, 16, 32, 64 V</Note>}
                {show === "field" && <Note x={14} y={h - 12} at="start" size={13} clear>Thick: the field. Thin: the part of each charge.</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Field", `${num(now.size)} N/C`], ["Potential", `${num(now.volts)} V`], ["Distance to A", `${num(ra, 2)} m`], ["Distance to B", `${num(rb, 2)} m`]]}
      controls={(
        <>
          <Slider name="Charge A" value={qa} set={setQa} min={-6} max={6} show={`${num(qa, 0)} nC`} />
          <Slider name="Charge B" value={qb} set={setQb} min={-6} max={6} show={`${num(qb, 0)} nC`} />
          <Slider name="Distance A to B" value={apart} set={setApart} min={0.6} max={5} step={0.1} show={`${num(apart)} m`} />
          <Slider name="Point, across" value={px} set={setPx} min={-3.4} max={3.4} step={0.05} show={`${num(px, 2)} m`} />
          <Slider name="Point, up" value={py} set={setPy} min={-1.8} max={1.8} step={0.05} show={`${num(py, 2)} m`} />
          <Choice quiet name="Show" value={show} set={setShow} options={[["field", "Field lines"], ["volts", "Lines of equal potential"]]} />
        </>
      )}
      goals={[
        ["Take two charges with the same sign and find the point without a field.", qa * qb > 0 && free, "It lies between them, closer to the smaller one: $\\dfrac{q_A}{r_A^2}=\\dfrac{q_B}{r_B^2}$. The potential there is not zero."],
        ["Now one plus and one minus, not equally strong. Find the point without a field again.", qa * qb < 0 && Math.abs(qa) !== Math.abs(qb) && free, "It lies outside, on the side of the weaker charge. Between them both fields point the same way and can never cancel."],
        ["Find a point where the potential is zero but the field is not.", qa * qb < 0 && Math.abs(now.volts) < 0.35 && !free, "Potentials are numbers and only need $\\dfrac{q_A}{r_A}=-\\dfrac{q_B}{r_B}$. Fields are arrows and must also point the right way."],
      ]}
      graph={(
        <Graph label="Potential along a line through the point" x={[-WIDE, WIDE]} y={[-80, 80]} xName={`Place in m, ${num(py, 2)} m up`} yName="Potential in V">
          {(v) => (
            <>
              <Line d={through(trace((x) => [x, clamp(fieldAt(charges, x, py).volts, -80, 80)], -WIDE, WIDE, 200).map(v.at))} color={INK} w={2.2} />
              <Dot x={v.X(px)} y={v.Y(clamp(now.volts, -80, 80))} r={6} color={HOT} />
            </>
          )}
        </Graph>
      )}
      formula={`$$V=k\\left(\\frac{q_A}{r_A}+\\frac{q_B}{r_B}\\right)=9\\left(\\frac{${qa}}{${tex(ra, 2)}}+\\frac{${qb}}{${tex(rb, 2)}}\\right)=${tex(now.volts)}\\text{ V}$$\n\n$$E_A=\\frac{k|q_A|}{r_A^2}=${tex(one.size)}\\text{ N/C}\\qquad E_B=\\frac{k|q_B|}{r_B^2}=${tex(two.size)}\\text{ N/C}$$`}
    />
  );
}

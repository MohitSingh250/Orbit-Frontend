import { useState } from "react";
import useRested from "../../hooks/useRested";
import { num, view } from "../../utils/lab";
import { Dot, Line, Note, Ring } from "../figures/kit";
import { HOT, INK, LINE, rad, through, trace } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
// The exact values of the angles that JEE uses
const SINE = { 0: "0", 30: "\\frac12", 45: "\\frac1{\\sqrt2}", 60: "\\frac{\\sqrt3}2", 90: "1" };
const TANGENT = { 0: "0", 30: "\\frac1{\\sqrt3}", 45: "1", 60: "\\sqrt3" };
const signed = (table, angle, value) => (table[angle] ? `${value < -1e-9 ? "-" : ""}${table[angle]}` : null);
/** The angle to the horizontal axis, from 0 to 90. */
const sharp = (d) => { const half = d % 180; return half > 90 ? 180 - half : half; };
const exact = {
  sin: (d) => signed(SINE, sharp(d), Math.sin(rad(d))) || Math.sin(rad(d)).toFixed(3),
  cos: (d) => signed(SINE, 90 - sharp(d), Math.cos(rad(d))) || Math.cos(rad(d)).toFixed(3),
  tan: (d) => (d % 180 === 90 ? "\\text{not defined}" : signed(TANGENT, sharp(d), Math.tan(rad(d))) || Math.tan(rad(d)).toFixed(3)),
};
const WANTED = [30, 150, 120, 300]; // The angles of two goals
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const inPi = (d) => {
  if (!d) return "0";
  const g = gcd(d, 180);
  return `${d / g === 1 ? "" : d / g}\\pi${180 / g === 1 ? "" : `/${180 / g}`}`;
};

export default function UnitCircle({ id }) {
  const [angle, setAngle] = useState(65);
  const held = useRested(angle, WANTED);
  const move = (to) => {
    const d = ((Math.round(to) % 360) + 360) % 360;
    const near = Math.round(d / 15) * 15;
    setAngle((Math.abs(d - near) <= 1 && (near % 30 === 0 || near % 45 === 0) ? near : d) % 360);
  };
  const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  const quarter = angle % 90 === 0 ? null : Math.floor(angle / 90);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A point on a circle with radius 1" ratio={0.62} low={300} high={460}>
          {(w, h) => {
            const v = view(w, h, [-1.25, 1.75], [-1.4, 1.4], { pad: [12, 12, 8, 8], equal: true });
            const [ox, oy] = [v.X(0), v.Y(0)];
            const [px, py] = v.at([c, s]);
            const tangent = angle % 180 === 90 ? null : Math.tan(rad(angle));
            const outside = (1 - Math.abs(c)) * v.sx > 40; // Room for the word on the other side of the line
            const shown = tangent !== null && Math.abs(tangent) < 1.36;
            return (
              <>
                <Line d={`M${v.X(-1.25)} ${oy}H${v.X(1.6)}M${ox} ${v.Y(-1.35)}V${v.Y(1.35)}`} w={1.3} />
                <Ring x={ox} y={oy} r={v.sx} color={INK} w={2} />
                {[[0.62, 1.18, "all +"], [-0.62, 1.18, "sin +"], [-0.62, -1.26, "tan +"], [0.62, -1.26, "cos +"]].map(([x, y, words], i) => <Note key={words} x={v.X(x)} y={v.Y(y)} size={13} color={quarter === i ? HOT : undefined}>{words}</Note>)}
                <path d={`M${ox + 26} ${oy}A26 26 0 ${angle > 180 ? 1 : 0} 0 ${ox + 26 * c} ${oy - 26 * s}`} stroke={LINE} strokeWidth="2" />
                {shown && <Line d={`M${ox} ${oy}L${v.X(1)} ${v.Y(tangent)}`} dash w={1.5} />}
                <Line d={`M${v.X(1)} ${v.Y(-1.35)}V${v.Y(1.35)}`} dash w={1.2} />
                {shown && <Line d={`M${v.X(1)} ${oy}V${v.Y(tangent)}`} color={PURPLE} w={4.5} />}
                {shown && Math.abs(tangent) > 0.1 && <Note x={v.X(1) + 10} y={v.Y(tangent / 2) + 5} at="start" clear>tan</Note>}
                <Line d={`M${ox} ${oy}L${px} ${py}`} color={INK} w={2} />
                <Line d={`M${ox} ${oy}H${px}`} color={BLUE} w={4.5} />
                <Line d={`M${px} ${oy}V${py}`} color={HOT} w={4.5} />
                {Math.abs(c) > 0.2 && <Note x={(ox + px) / 2} y={oy + (s >= 0 ? 20 : -10)} clear>cos</Note>}
                {Math.abs(s) > 0.15 && <Note x={px + (c >= 0 === outside ? 9 : -9)} y={(oy + py) / 2 + 5} at={c >= 0 === outside ? "start" : "end"} clear>sin</Note>}
                <Handle x={px} y={py} onMove={(x, y) => move((Math.atan2(oy - y, x - ox) * 180) / Math.PI)} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Angle", `${angle}°`], ["sin θ", num(s, 3)], ["cos θ", num(c, 3)], ["tan θ", angle % 180 === 90 ? "not defined" : num(s / c, 3)]]}
      controls={(
        <>
          <Slider name="Angle" value={angle} set={move} min={0} max={359} show={`${angle}°`} />
          <ul className="space-y-1.5 text-sm text-muted">
            {[[HOT, "sin θ is the height of the point."], [BLUE, "cos θ is how far it is to the right."], [PURPLE, "tan θ is cut off on the line that touches the circle."]].map(([color, words]) => <li key={words} className="flex items-baseline gap-2.5"><i aria-hidden="true" className="shrink-0 w-3.5 h-1 rounded-full -translate-y-[3px]" style={{ backgroundColor: color }} />{words}</li>)}
          </ul>
        </>
      )}
      goals={[
        ["Find both angles with sin θ = 1/2.", held.includes(30) && held.includes(150), "30° and 150°: the same height on both sides, so $\\sin(180^\\circ-\\theta)=\\sin\\theta$. All solutions are $n\\pi+(-1)^n\\frac\\pi6$."],
        ["Find an angle between 180° and 270° with sin θ = cos θ.", angle === 225, "225°. Both are negative there, and $\\tan\\theta=1$ comes back after every 180°: $\\theta=n\\pi+\\frac\\pi4$."],
        ["Find both angles with tan θ = −√3.", held.includes(120) && held.includes(300), "120° and 300° are on one line through the middle. That is why the tangent repeats after $\\pi$, and sine and cosine only after $2\\pi$."],
      ]}
      graph={(
        <Graph label="Sine and cosine for all angles" x={[0, 360]} y={[-1, 1]} xName="Angle in degrees" yName="" xTicks={[0, 90, 180, 270, 360].map((n) => [n, String(n)])} yTicks={[-1, 0, 1].map((n) => [n, num(n, 0)])} low={190} high={240}>
          {(v) => (
            <>
              {[["cos θ", BLUE, Math.cos, c], ["sin θ", HOT, Math.sin, s]].map(([name, color, f, now], i) => (
                <g key={name}>
                  <Line d={through(trace((d) => [d, f(rad(d))], 0, 360, 120).map(v.at))} color={color} w={2.2} />
                  <Dot x={v.X(angle)} y={v.Y(now)} r={5.5} color={color} />
                  <Line d={`M${v.X(0) + i * 78} 14h14`} color={color} w={3} />
                  <Note x={v.X(0) + 20 + i * 78} y={18} at="start" size={13}>{name}</Note>
                </g>
              ))}
              <Line d={`M${v.X(angle)} ${v.Y(-1)}V${v.Y(1)}`} dash w={1.4} />
            </>
          )}
        </Graph>
      )}
      formula={`$$\\theta=${inPi(angle)}\\qquad \\sin\\theta=${exact.sin(angle)}\\qquad \\cos\\theta=${exact.cos(angle)}\\qquad \\tan\\theta=${exact.tan(angle)}$$`}
    />
  );
}

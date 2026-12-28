import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, rad, through, trace } from "../figures/math";
import { Bench, Handle, Slider, Stage } from "./parts";

const BLUE = "var(--accent-blue)";
const kindOf = (e) => (e < 0.005 ? "Circle" : e < 0.995 ? "Ellipse" : e <= 1.005 ? "Parabola" : "Hyperbola");
const EQUATIONS = { Circle: "x^2+y^2=a^2", Ellipse: "\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1", Parabola: "y^2=4ax", Hyperbola: "\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1" };

/**
 * All conics from one rule. The focus S is the origin, and the half of the chord through it is 1, so r = 1 / (1 - e cos θ).
 * The directrix is the line x = -1/e. A negative r gives the other branch of a hyperbola.
 */
export default function Conic({ id }) {
  const [e, setE] = useState(0.6);
  const [turn, setTurn] = useState(110); // Where the point P is, seen from S
  const kind = kindOf(e);
  const open = e >= 1 ? (Math.acos(1 / Math.max(e, 1)) * 180) / Math.PI + 14 : 0; // The curve goes to infinity in this direction
  const angle = clamp(turn, open, 360 - open);
  const at = (d) => { const r = 1 / (1 - e * Math.cos(rad(d))); return [r * Math.cos(rad(d)), r * Math.sin(rad(d))]; };
  const p = at(angle);
  const sp = Math.hypot(...p);
  const pm = e < 0.005 ? Infinity : p[0] + 1 / e;
  const a = kind === "Parabola" ? null : 1 / Math.abs(1 - e * e);
  const b = kind === "Parabola" ? null : 1 / Math.sqrt(Math.abs(1 - e * e));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label={`A conic with the eccentricity ${num(e, 2)}`} ratio={0.62} low={260} high={460}>
          {(w, h) => {
            const v = view(w, h, [-3.4, 5.2], [-2.6, 2.6], { pad: [6, 6, 6, 6], equal: true });
            const inView = (points) => points.map((q) => v.at(q.map((n) => clamp(n, -60, 60))));
            const line = -1 / Math.max(e, 0.001);
            const gap = e >= 1 ? (Math.acos(1 / Math.max(e, 1)) * 180) / Math.PI + 0.6 : 0;
            const centre = kind === "Hyperbola" ? -a * e : null;
            const [px, py] = v.at(p);
            const visible = line > -3.4 - (w / v.sx - 8.6) / 2;
            return (
              <>
                <Line d={`M8 ${v.Y(0)}H${w - 8}`} w={1.2} dash />
                {visible && <><Line d={`M${v.X(line)} 8V${h - 8}`} color={BLUE} w={2.4} /><Note x={v.X(line) - 8} y={h - 14} at="end" size={13} clear>directrix</Note></>}
                {centre !== null && [1, -1].map((side) => <Line key={side} d={through([-40, 40].map((x) => v.at([centre + x, (side * x * b) / a])))} dash w={1.4} />)}
                <Line d={through(inView(trace(at, gap, 360 - gap, 260)))} color={INK} w={2.6} />
                {gap > 0.7 && <Line d={through(inView(trace(at, -gap + 1.2, gap - 1.2, 160)))} color={INK} w={2.6} />}
                <Line d={`M${v.X(0)} ${v.Y(0)}L${px} ${py}`} color={HOT} w={3} />
                {visible && <Line d={`M${px} ${py}H${v.X(line)}`} color={BLUE} w={3} />}
                {visible && <Note x={(px + v.X(line)) / 2} y={py + (p[1] >= 0 ? -9 : 19)} size={13} clear>PM</Note>}
                <Dot x={v.X(0)} y={v.Y(0)} r={5} />
                <Note x={v.X(0) + 9} y={v.Y(0) + 19} at="start" clear>S</Note>
                {(kind === "Ellipse" || kind === "Hyperbola") && <circle cx={v.X(kind === "Ellipse" ? 2 * a * e : -2 * a * e)} cy={v.Y(0)} r="4.5" stroke={INK} strokeWidth="2" />}
                <Handle x={px} y={py} onMove={(x, y) => { const [qx, qy] = v.back(x, y); setTurn((((Math.atan2(qy, qx) * 180) / Math.PI) + 360) % 360); }} />
                <Note x={px + (p[0] / sp) * 26} y={py - (p[1] / sp) * 26 + 5} clear>P</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Curve", kind], ["SP, to the focus", num(sp, 2)], ["PM, to the line", Number.isFinite(pm) ? num(pm, 2) : "∞"], ["SP / PM", Number.isFinite(pm) ? num(sp / pm, 2) : num(0, 2)]]}
      controls={(
        <>
          <Slider name="Eccentricity, e" value={e} set={setE} min={0} max={2.5} step={0.01} show={num(e, 2)} />
          <Slider name="Place of the point P" value={Math.round(angle)} set={setTurn} min={Math.ceil(open)} max={Math.floor(360 - open)} show={`${num(angle, 0)}°`} />
          <p className="text-[13px] text-faint text-pretty">Move P along the curve: both lengths change, but SP divided by PM is always e.</p>
        </>
      )}
      goals={[
        ["Make SP and PM equally long for every point.", kind === "Parabola", "That is a parabola, $e=1$. Its distance to the focus is the distance to a line, which makes focal lengths easy: $SP=x+a$ for $y^2=4ax$."],
        ["Make a hyperbola whose two dashed lines cross at a right angle.", Math.abs(e - Math.SQRT2) < 0.008, "$e=\\sqrt2$, the rectangular hyperbola. Then $a=b$, and $x^2-y^2=a^2$ is the same curve as $xy=c^2$, turned by 45°."],
        ["Make an ellipse that is twice as long as it is high.", kind === "Ellipse" && Math.abs(snap(a / b, 0.01) - 2) < 0.05, "$b^2=a^2(1-e^2)$ with $b=\\frac a2$ gives $e=\\frac{\\sqrt3}2\\approx0.87$. An ellipse with $e=0.5$ still looks almost like a circle."],
      ]}
      formula={`$$\\frac{SP}{PM}=e=${tex(e, 2)}\\qquad ${EQUATIONS[kind]}${a === null ? "" : `\\qquad ${kind === "Circle" ? "" : `\\frac ba=\\sqrt{${kind === "Ellipse" ? "1-e^2" : "e^2-1"}}=${tex(b / a, 2)}`}`}$$`}
    />
  );
}

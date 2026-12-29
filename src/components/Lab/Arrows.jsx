import { useEffect, useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, clamp, range, through, trace } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const [WIDE, HIGH] = [6, 4];

export default function Arrows({ id }) {
  const [ax, setAx] = useState(4);
  const [ay, setAy] = useState(1);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(3);
  const [seen, setSeen] = useState([]); // Every pair on which the student stayed: { a, b, dot }

  const [a, b] = [`${ax},${ay}`, `${bx},${by}`];
  const [la, lb] = [Math.hypot(ax, ay), Math.hypot(bx, by)];
  const [dot, cross] = [ax * bx + ay * by, ax * by - ay * bx];
  const real = la > 0 && lb > 0;
  const angle = real ? (Math.acos(clamp(dot / la / lb, -1, 1)) * 180) / Math.PI : 0;
  const along = lb ? dot / lb : 0; // The shadow of a on b
  useEffect(() => {
    const timer = setTimeout(() => setSeen((old) => [...old, { a, b, dot }].slice(-60)), 500);
    return () => clearTimeout(timer);
  }, [a, b, dot]);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Two arrows on a grid" ratio={0.62} low={270} high={430}>
          {(w, h) => {
            const v = view(w, h, [-WIDE, WIDE], [-HIGH, HIGH], { pad: [16, 16, 16, 16], equal: true });
            const [ox, oy] = v.at([0, 0]);
            const [pa, pb, pc] = [v.at([ax, ay]), v.at([bx, by]), v.at([ax + bx, ay + by])];
            const foot = lb ? v.at([(along * bx) / lb, (along * by) / lb]) : [ox, oy];
            const place = (set1, set2) => (x, y) => {
              const [nx, ny] = v.back(x, y);
              set1(snap(clamp(nx, -WIDE, WIDE), 0.5));
              set2(snap(clamp(ny, -HIGH, HIGH), 0.5));
            };
            const net = range(2 * WIDE + 1).map((i) => `M${v.X(i - WIDE)} ${v.Y(-HIGH)}V${v.Y(HIGH)}`).join("") + range(2 * HIGH + 1).map((i) => `M${v.X(-WIDE)} ${v.Y(i - HIGH)}H${v.X(WIDE)}`).join("");
            const bisect = Math.atan2(ay / (la || 1) + by / (lb || 1), ax / (la || 1) + bx / (lb || 1));
            const corner = [36, h - 58];
            return (
              <>
                <Line d={net} color={SOFT} w={1} opacity="0.6" />
                <Line d={`M${v.X(-WIDE)} ${oy}H${v.X(WIDE)}M${ox} ${v.Y(-HIGH)}V${v.Y(HIGH)}`} w={1.3} />
                <path d={through([[ox, oy], pa, pc, pb], true)} fill={cross >= 0 ? BLUE : PURPLE} fillOpacity="0.16" stroke={LINE} strokeWidth="1.2" strokeDasharray="4 5" />
                {real && <><Line d={through([pa, foot])} dash color={LINE} w={1.6} /><Line d={through([[ox, oy], foot])} color={dot >= 0 ? "var(--color-success)" : "var(--color-error)"} w={9} opacity="0.5" /></>}
                <Arrow from={[ox, oy]} to={pa} color={HOT} w={3.2} />
                <Arrow from={[ox, oy]} to={pb} color={BLUE} w={3.2} />
                {real && Math.abs(cross) > 0.01 && <Note x={ox + 34 * Math.cos(bisect)} y={oy - 34 * Math.sin(bisect) + 5} size={13} color={INK} clear>{num(angle, 0)}°</Note>}
                <Handle x={pa[0]} y={pa[1]} onMove={place(setAx, setAy)} />
                <Handle x={pb[0]} y={pb[1]} color={BLUE} onMove={place(setBx, setBy)} />
                <Note x={pa[0] + (ax < 0 ? -16 : 16)} y={pa[1] - 12} color={INK} size={17} clear>a</Note>
                <Note x={pb[0] + (bx < 0 ? -16 : 16)} y={pb[1] - 12} color={INK} size={17} clear>b</Note>
                <g>
                  <circle cx={corner[0]} cy={corner[1]} r="17" fill="var(--stage)" stroke={cross >= 0 ? BLUE : PURPLE} strokeWidth="2.4" />
                  {cross > 0 ? <Dot x={corner[0]} y={corner[1]} r={5} color={BLUE} /> : cross < 0 ? <Line d={`M${corner[0] - 9} ${corner[1] - 9}l18 18m0 -18l-18 18`} color={PURPLE} w={2.6} /> : <Note x={corner[0]} y={corner[1] + 5}>0</Note>}
                  <Note x={corner[0] - 18} y={corner[1] + 38} at="start" size={13} clear>a × b {cross > 0 ? "comes to you" : cross < 0 ? "goes away" : "is zero"}</Note>
                </g>
              </>
            );
          }}
        </Stage>
      )}
      values={[["a · b", num(dot, 2)], ["Size of a × b", num(Math.abs(cross), 2)], ["Angle", real ? `${num(angle)}°` : "–"], ["Shadow of a on b", num(along, 2)]]}
      controls={(
        <>
          <Slider name="a, across" value={ax} set={setAx} min={-WIDE} max={WIDE} step={0.5} show={num(ax)} />
          <Slider name="a, up" value={ay} set={setAy} min={-HIGH} max={HIGH} step={0.5} show={num(ay)} />
          <Slider name="b, across" value={bx} set={setBx} min={-WIDE} max={WIDE} step={0.5} show={num(bx)} />
          <Slider name="b, up" value={by} set={setBy} min={-HIGH} max={HIGH} step={0.5} show={num(by)} />
        </>
      )}
      goals={[
        ["Give both arrows a length and make their dot product zero.", real && dot === 0, "They stand at right angles, and the shadow of one on the other has no length: $\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos90^\\circ=0$."],
        ["Make the dot product and the size of the cross product equal.", real && dot > 0 && Math.abs(Math.abs(cross) - dot) < 0.01, "At 45°, because then $\\sin\\theta=\\cos\\theta$. In general $\\tan\\theta=\\dfrac{|\\vec a\\times\\vec b|}{\\vec a\\cdot\\vec b}$."],
        ["Keep b and find two different arrows a with the same dot product. Zero does not count.", real && dot !== 0 && seen.some((p) => p.b === b && p.a !== a && p.dot === dot), "All such arrows end on one line at right angles to b. That is why $\\vec r\\cdot\\vec n=d$ describes a line here and a plane in space."],
      ]}
      graph={(
        <Graph label="Both products when a turns around" x={[0, 180]} y={[-Math.max(1, la * lb), Math.max(1, la * lb)]} xName="Angle between them in degrees" yName="Product" xTicks={[0, 45, 90, 135, 180].map((d) => [d, String(d)])}>
          {(v) => (
            <>
              <Line d={through(trace((d) => [d, la * lb * Math.cos((d * Math.PI) / 180)], 0, 180).map(v.at))} color={HOT} w={2.4} />
              <Line d={through(trace((d) => [d, la * lb * Math.sin((d * Math.PI) / 180)], 0, 180).map(v.at))} color={BLUE} w={2.4} />
              <Line d={`M${v.X(angle)} ${v.Y(Math.max(1, la * lb))}V${v.Y(-Math.max(1, la * lb))}`} dash />
              <Dot x={v.X(angle)} y={v.Y(dot)} r={6} color={HOT} /><Dot x={v.X(angle)} y={v.Y(Math.abs(cross))} r={6} color={BLUE} />
              {real && <><Note x={v.X(12)} y={v.Y(la * lb) + 20} at="start" size={13} clear>dot</Note><Note x={v.X(168)} y={v.Y(0) - 26} at="end" size={13} clear>cross</Note></>}
            </>
          )}
        </Graph>
      )}
      formula={`$$\\vec a\\cdot\\vec b=(${tex(ax)})(${tex(bx)})+(${tex(ay)})(${tex(by)})=${tex(dot, 2)}\\qquad(\\vec a\\times\\vec b)_z=(${tex(ax)})(${tex(by)})-(${tex(ay)})(${tex(bx)})=${tex(cross, 2)}$$`}
    />
  );
}

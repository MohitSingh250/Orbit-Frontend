import { useState } from "react";
import useSteps from "../../hooks/useSteps";
import { num, tex } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, rad, through, trace } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";
import { G, onSlope } from "./science";

const BLUE = "var(--accent-blue)";
const TOP = 0.82; // Where the block starts, as a part of the slope

export default function Slope({ id }) {
  const [angle, setAngle] = useState(12);
  const [mu, setMu] = useState(0.5);
  const [mass, setMass] = useState(2);
  const [{ place, speed }, setBlock] = useState({ place: TOP, speed: 0 });

  const at = onSlope(mass, angle, mu);
  const moving = speed > 0 || (at.slips && place > 0.12);
  const friction = moving ? at.sliding * at.normal : at.slips ? at.limit : at.friction;
  const acceleration = moving ? (at.pull - friction) / mass : 0;
  const slipAngle = (Math.atan(mu) * 180) / Math.PI;

  useSteps(moving, (passed) => {
    const next = Math.max(0, speed + acceleration * passed);
    const to = place - (next * passed) / 9; // The slope is 9 m long
    setBlock(to <= 0.12 ? { place: 0.12, speed: 0 } : { place: to, speed: next });
  });
  const tilt = (value) => {
    setAngle(value);
    if (place <= 0.12) setBlock({ place: TOP, speed: 0 });
  };

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A block on a board that can be tilted" ratio={0.6} high={440}>
          {(w, h) => {
            const long = Math.min(w - 60, (h - 60) / Math.sin(rad(60)));
            const [x0, y0] = [(w - long) / 2, h - 34];
            const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
            const on = (part) => [x0 + long * part * c, y0 - long * part * s];
            const [bx, by] = on(place);
            const size = 34 + mass * 4;
            const mid = [bx - (s * size) / 2, by - (c * size) / 2];
            const scale = 3;
            const to = (n, dx, dy) => [mid[0] + n * scale * dx, mid[1] + n * scale * dy];
            const end = on(1);
            return (
              <>
                <Line d={`M20 ${y0}H${w - 20}`} />
                <path d={`M${x0} ${y0}L${end[0]} ${end[1]}V${y0}Z`} fill="var(--bg-tertiary)" />
                <Line d={`M${x0} ${y0}L${end[0]} ${end[1]}`} color={INK} w={3} />
                <path d={`M${x0 + 46} ${y0}A46 46 0 0 0 ${x0 + 46 * c} ${y0 - 46 * s}`} stroke={HOT} strokeWidth="2" />
                <Note x={x0 + 46} y={y0 + 20} clear>{angle}°</Note>
                <rect x={-size / 2} y={-size} width={size} height={size} rx="4" transform={`translate(${bx} ${by}) rotate(${-angle})`} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
                <Arrow from={mid} to={to(mass * G, 0, 1)} color={INK} />
                <Note x={mid[0] + 9} y={to(mass * G, 0, 1)[1] + 4} at="start" clear>mg</Note>
                <Arrow from={mid} to={to(at.normal, -s, -c)} color={BLUE} />
                <Note x={to(at.normal, -s, -c)[0] - 9} y={to(at.normal, -s, -c)[1] + 2} at="end" clear>N</Note>
                <Arrow from={mid} to={to(friction, c, -s)} color={HOT} />
                {friction > 5 && <Note x={to(friction, c, -s)[0] + 6} y={to(friction, c, -s)[1] - 8} at="start" clear>f</Note>}
                {moving && <Note x={w / 2} y={24} color={HOT} size={15}>It slips</Note>}
                <Handle x={end[0]} y={end[1]} onMove={(x, y) => tilt(clamp(Math.round((Math.atan2(y0 - y, x - x0) * 180) / Math.PI), 0, 60))} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Pull down the slope", `${num(at.pull)} N`], ["Friction", `${num(friction)} N`], ["Largest friction at rest", `${num(at.limit)} N`], ["Acceleration", `${num(acceleration)} m/s²`]]}
      controls={(
        <>
          <Slider name="Angle" value={angle} set={tilt} min={0} max={60} show={`${angle}°`} />
          <Slider name="Friction μ at rest" value={mu} set={setMu} min={0.1} max={1} step={0.05} show={num(mu, 2)} />
          <Slider name="Mass" value={mass} set={setMass} min={1} max={4} step={0.5} show={`${num(mass)} kg`} />
          <button type="button" onClick={() => setBlock({ place: TOP, speed: 0 })} className="btn btn-secondary w-full min-h-[44px]">Block back to the top</button>
        </>
      )}
      goals={[
        ["Tilt the board until the block just slips.", at.slips && angle - slipAngle <= 1, "It slips when $\\tan\\theta>\\mu$. Change the mass and try again: the angle stays the same."],
        ["Let the block rest with as much friction as possible.", !at.slips && !moving && slipAngle - angle <= 1, "At rest, friction is only as large as it has to be, $mg\\sin\\theta$. It is $\\mu N$ only at the moment before it slips."],
        ["Let it slide with half of g, 4.9 m/s².", moving && Math.abs(acceleration - G / 2) < 0.16, "$a=g(\\sin\\theta-\\mu_k\\cos\\theta)$. Friction while sliding is smaller, so the block starts with a jerk."],
      ]}
      graph={(
        <Graph label="Friction for each angle" x={[0, 60]} y={[0, Math.ceil((mass * G * 0.8) / 5) * 5]} xName="Angle in degrees" yName="Friction in N">
          {(v) => {
            const rest = trace((a) => [a, mass * G * Math.sin(rad(a))], 0, Math.min(60, slipAngle));
            const slide = slipAngle < 60 ? trace((a) => [a, at.sliding * mass * G * Math.cos(rad(a))], slipAngle, 60) : [];
            return (
              <>
                <Line d={through([...rest, ...slide].map(v.at))} color={HOT} w={2.4} />
                {slipAngle < 57 && <><Line d={`M${v.X(slipAngle)} ${v.Y(0)}V${v.Y(rest.at(-1)[1])}`} dash w={1.5} color={LINE} /><Note x={v.X(slipAngle) + 8} y={v.Y(rest.at(-1)[1]) + 2} at="start" size={13} clear>tan θ = μ</Note></>}
                <Dot x={v.X(angle)} y={v.Y(friction)} r={6} />
              </>
            );
          }}
        </Graph>
      )}
      formula={moving ? `$$f=\\mu_k N=${tex(at.sliding, 2)}\\times ${tex(at.normal)}=${tex(friction)}\\text{ N}$$` : `$$f=mg\\sin\\theta=${tex(mass)}\\times9.8\\times${tex(Math.sin(rad(angle)), 2)}=${tex(friction)}\\text{ N}\\;\\le\\;\\mu_s N=${tex(at.limit)}\\text{ N}$$`}
    />
  );
}

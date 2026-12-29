import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { Dot, Line, Note, Wheel } from "../figures/kit";
import { HOT, INK, rad, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { rollDown } from "./science";
import useTime from "./useRoom";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const LONG = 4; // metres
// The name, and I/(m r²) as a number and as a formula
const SHAPES = { ring: ["Ring", 1, "1"], shell: ["Hollow ball", 2 / 3, "\\frac23"], disc: ["Disc", 0.5, "\\frac12"], ball: ["Solid ball", 0.4, "\\frac25"], block: ["Block without friction", 0, "0"] };
const OPTIONS = Object.entries(SHAPES).map(([key, [name]]) => [key, name]);

function Body({ shape, x, y, r, turn, color, tilt }) {
  if (shape === "block") return <rect x={-r} y={-r} width={2 * r} height={2 * r} rx="4" transform={`translate(${x} ${y}) rotate(${tilt})`} fill={color} fillOpacity="0.3" stroke={color} strokeWidth="2.4" />;
  const thick = { ring: 5, shell: 3, disc: 2, ball: 2 }[shape];
  return (
    <>
      <Wheel x={x} y={y} r={r - thick / 2} turn={turn} color={color} w={thick} spokes={shape === "ring" || shape === "shell" ? 1 : 2} fill={shape === "ring" ? "none" : `color-mix(in srgb, ${color} ${shape === "shell" ? 14 : 38}%, var(--stage))`} />
      <circle cx={x + (r - thick - 3) * Math.cos(rad(turn))} cy={y + (r - thick - 3) * Math.sin(rad(turn))} r="3" fill={HOT} />
    </>
  );
}

export default function Rolling({ id }) {
  const [a, setA] = useState("ring");
  const [b, setB] = useState("disc");
  const [size, setSize] = useState(1);
  const [angle, setAngle] = useState(20);
  const [mu, setMu] = useState(0.4);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [last, setLast] = useState(null);

  const [one, two] = [a, b].map((shape) => rollDown(SHAPES[shape][1], angle, mu));
  const time = (body) => Math.sqrt((2 * LONG) / body.a);
  const end = Math.max(time(one), time(two));
  const gone = (body) => Math.min(LONG, (body.a * t * t) / 2);
  useTime(running, (passed) => {
    const next = Math.min(end, t + passed);
    setT(next);
    if (next < end) return;
    setRunning(false);
    setLast({ a, b, size, one, two });
  });
  const change = (set) => (value) => {
    set(value);
    setT(0);
    setRunning(false);
  };
  const raced = (x, y) => last && [last.a, last.b].includes(x) && [last.a, last.b].includes(y);
  const [ring, ball] = last ? (last.a === "ring" ? [last.one, last.two] : [last.two, last.one]) : [];
  const over = t >= end;
  const difference = time(one) - time(two);
  const word = Math.abs(difference) < 0.005 ? "Both at the same time" : `${difference < 0 ? "A" : "B"} wins by ${num(Math.abs(difference), 2)} s`;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Two bodies race down two equal slopes" ratio={0.62} low={330} high={460}>
          {(w, h) => {
            const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
            const lane = h / 2 - 14;
            const long = Math.min((w - 70) / c, (lane - 62) / Math.max(s, 0.05));
            const left = (w - long * c) / 2;
            return (
              <>
                {[[a, one, BLUE, 15 * size, "A"], [b, two, PURPLE, 15, "B"]].map(([shape, body, color, r, name], i) => {
                  const top = 52 + i * (h / 2 - 4);
                  const way = gone(body);
                  const at = (part) => [left + long * part * c, top + long * part * s];
                  const start = r / long; // It starts with its edge at the top
                  const [px, py] = at(start + (way / LONG) * (1 - 2 * start));
                  const spin = shape === "block" ? 0 : (body.slips ? (body.turning / body.a) * way : way) / (0.22 * (r / 15));
                  const [bottom, base] = at(1);
                  return (
                    <g key={name}>
                      <path d={`M${left} ${top}L${bottom} ${base}H${left}Z`} fill="var(--bg-tertiary)" />
                      <Line d={`M${left} ${top}L${bottom} ${base}`} color={INK} w={2.6} />
                      <Line d={`M${left} ${base}H${bottom}`} w={1.4} />
                      <Line d={`M${bottom} ${base}v-34`} color={HOT} dash />
                      <Body shape={shape} x={px + s * r} y={py - c * r} r={r} turn={(spin * 180) / Math.PI} color={color} tilt={angle} />
                      <Note x={12} y={top - 28} at="start" color={INK} size={15}>{name}: {SHAPES[shape][0]}</Note>
                      <Note x={w - 12} y={top - 28} at="end" size={13} color={body.slips ? HOT : undefined}>{body.slips ? "It slips" : shape === "block" ? "It slides" : "It rolls"}</Note>
                      {shape !== "block" && <g transform={`translate(${left + 8} ${base - 16})`}><rect width="92" height="9" rx="4" fill="var(--bg-hover)" /><rect width={92 * (body.slips ? (body.turns * body.turning) / body.a : body.turns)} height="9" rx="4" fill={color} />{lane > 130 && s * long > 56 && <Note x={0} y={-7} at="start" size={12}>energy of turning</Note>}</g>}
                    </g>
                  );
                })}
                {over && <Note x={w / 2} y={h - 8} size={16} color={HOT} clear>{word}</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["A speeds up with", `${num(one.a, 2)} m/s²`], ["B speeds up with", `${num(two.a, 2)} m/s²`], ["A needs", over ? `${num(time(one), 2)} s` : "–"], ["B needs", over ? `${num(time(two), 2)} s` : "–"]]}
      controls={(
        <>
          <Choice name="A" value={a} set={change(setA)} options={OPTIONS} />
          <Choice name="B" value={b} set={change(setB)} options={OPTIONS} />
          <Slider name="Size of A" value={size} set={change(setSize)} min={0.5} max={1.5} step={0.25} show={`${num(size, 2)} × B`} />
          <Slider name="Angle" value={angle} set={change(setAngle)} min={5} max={45} show={`${angle}°`} />
          <Slider name="Friction μ" value={mu} set={change(setMu)} min={0.05} max={1} step={0.05} show={num(mu, 2)} />
          <button type="button" onClick={() => { if (!running) setT(0); setRunning(!running); }} className="btn btn-primary w-full min-h-[44px]">{running ? "Stop" : "Start the race"}</button>
        </>
      )}
      goals={[
        ["Of the four round bodies, let the fastest race against the slowest. Both must roll.", Boolean(raced("ring", "ball")) && !last.one.slips && !last.two.slips, "The solid ball wins and the ring is last. The farther out the mass is, the more energy goes into turning: $a=\\dfrac{g\\sin\\theta}{1+I/mr^2}$."],
        ["Let a round body race against the same shape in half the size.", Boolean(last) && last.a === last.b && last.a !== "block" && last.size === 0.5, "Both arrive together. Neither the mass nor the radius is in the formula, only the shape."],
        ["Let a ring slip in a race in which a solid ball still rolls.", Boolean(raced("ring", "ball")) && ring.slips && !ball.slips, "Rolling needs $\\mu\\ge\\dfrac{k}{1+k}\\tan\\theta$ with $k=I/mr^2$: that is $\\frac12\\tan\\theta$ for the ring, but only $\\frac27\\tan\\theta$ for the ball."],
      ]}
      graph={(
        <Graph label="How far both have come" x={[0, Math.ceil(end * 2) / 2]} y={[0, LONG]} xName="Time in s" yName="Way in m">
          {(v) => [[one, BLUE, "A"], [two, PURPLE, "B"]].map(([body, color, name]) => {
            const until = Math.min(t, time(body));
            return (
              <g key={name}>
                {t > 0 && <Line d={through(trace((at) => [at, (body.a * at * at) / 2], 0, until, 40).map(v.at))} color={color} w={2.4} />}
                <Dot x={v.X(until)} y={v.Y(gone(body))} r={5} color={color} />
                {t > 0 && <Note x={v.X(until) - 9} y={v.Y(gone(body)) + (name === "A" ? -6 : 18)} at="end" clear>{name}</Note>}
              </g>
            );
          })}
        </Graph>
      )}
      formula={`$$${[one, two].map((body, i) => `a_${"AB"[i]}=${body.slips ? "g(\\sin\\theta-\\mu\\cos\\theta)" : `\\frac{g\\sin\\theta}{1+${SHAPES[i ? b : a][2]}}`}=${tex(body.a, 2)}\\text{ m/s}^2`).join("\\qquad ")}$$`}
    />
  );
}

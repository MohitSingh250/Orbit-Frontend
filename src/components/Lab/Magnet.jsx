import { useState } from "react";
import useSteps from "../../hooks/useSteps";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Handle, Slider, Stage } from "./parts";
import { inField } from "./science";

const BLUE = "var(--accent-blue)";
const PURPLE = "var(--accent-purple)";
const KINDS = { proton: ["Proton", 1, 1, "p"], deuteron: ["Deuteron", 2, 1, "d"], alpha: ["Alpha particle", 4, 2, "α"] };
const [X, Y] = [[-0.26, 0.46], [-0.25, 0.25]]; // metres
const LONG = 62; // The arrow for 10^6 m/s in pixels

export default function Magnet({ id }) {
  const [kind, setKind] = useState("proton");
  const [v, setV] = useState(1);
  const [b, setB] = useState(0.15);
  const [e, setE] = useState(0);
  const [run, setRun] = useState(null); // The flight: its settings and the time in µs
  const [flying, setFlying] = useState(false);
  const [rounds, setRounds] = useState([]); // Speeds that made a full circle, as [particle, field, speed]

  const [, mass, charge, sign] = KINDS[kind];
  const now = inField({ v, b, e, mass, charge });
  useSteps(flying, (passed) => {
    const t = run.t + passed * 0.3;
    const [x, y] = now.at(t);
    setRun({ t });
    if (e === 0 && t >= now.round) {
      setRounds([...rounds, [kind, b, v]].slice(-20));
      setFlying(false);
    } else if (x > X[1] + 0.2 || x < X[0] - 0.2 || Math.abs(y) > 0.45 || t > 6) setFlying(false);
  });
  const change = (set) => (value) => {
    set(value);
    setRun(null);
    setFlying(false);
  };
  const t = run?.t || 0;
  const place = now.at(t);
  const [vx, vy] = now.speed(t);
  const straight = e > 0 && b > 0 && Math.abs(now.drift / v - 1) < 0.02;
  const compared = rounds.some(([k1, b1, v1]) => rounds.some(([k2, b2, v2]) => k1 === k2 && b1 === b2 && Math.abs(v1 - v2) >= 0.2));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A charged particle in a magnetic field" ratio={0.64} low={260} high={450}>
          {(w, h) => {
            const p = view(w, h, X, Y, { pad: [4, 4, 4, 4], equal: true });
            const [px, py] = p.at(place);
            const across = Math.floor(w / 44);
            const down = Math.floor(h / 44);
            const [gx, gy] = [w / across, h / down];
            const strength = 0.25 + Math.abs(b) * 3;
            return (
              <>
                {b !== 0 && range(across * down).map((i) => {
                  const [x, y] = [gx * ((i % across) + 0.5), gy * (Math.floor(i / across) + 0.5)];
                  if (i < across && x < 215) return null; // The words are there
                  return b > 0 ? <circle key={i} cx={x} cy={y} r="2.4" fill={BLUE} opacity={strength} /> : <path key={i} d={`M${x - 3.5} ${y - 3.5}l7 7m0 -7l-7 7`} stroke={BLUE} strokeWidth="1.6" opacity={strength} />;
                })}
                {e > 0 && range(across - 1).filter((i) => i % 2).map((i) => <g key={i} opacity="0.55"><Arrow from={[gx * (i + 1), h - 16]} to={[gx * (i + 1), h - 24 - e * 0.22]} color={PURPLE} w={2} /></g>)}
                {run && <Line d={through(trace(now.at, 0, t, Math.max(2, Math.ceil(t * 160))).map(p.at))} color={HOT} w={2.6} />}
                {run && <Arrow from={[px, py]} to={[px + vx * 40, py - vy * 40]} color={INK} />}
                {!run && <Arrow from={p.at([0, 0])} to={[p.X(0) + v * LONG, p.Y(0)]} color={INK} />}
                <Dot x={px} y={py} r={11} color={INK} />
                <text x={px} y={py + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--stage)">{sign}</text>
                {!run && <Handle x={p.X(0) + v * LONG} y={p.Y(0)} onMove={(x) => change(setV)(snap(clamp((x - p.X(0)) / LONG, 0.4, 2), 0.05))} />}
                <Note x={12} y={22} at="start" size={13} clear>{b > 0 ? "Magnetic field: out of the page" : b < 0 ? "Magnetic field: into the page" : "No magnetic field"}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Radius", Number.isFinite(now.radius) && !e ? `${num(now.radius * 100)} cm` : "–"], ["Time for one round", Number.isFinite(now.round) ? `${num(now.round, 2)} µs` : "–"], ["Speed", `${num(Math.hypot(vx, vy), 2)} × 10⁶ m/s`]]}
      controls={(
        <>
          <Choice name="Particle" value={kind} set={change(setKind)} options={Object.entries(KINDS).map(([key, [words]]) => [key, words])} />
          <Slider name="Speed at the start" value={v} set={change(setV)} min={0.4} max={2} step={0.05} show={`${num(v, 2)} × 10⁶ m/s`} />
          <Slider name="Magnetic field" value={b} set={change(setB)} min={-0.25} max={0.25} step={0.01} show={`${num(b, 2)} T`} />
          <Slider name="Electric field, upwards" value={e} set={change(setE)} min={0} max={200} step={5} show={e ? `${e} kV/m` : "off"} />
          <button type="button" onClick={() => { if (!flying) setRun({ t: 0 }); setFlying(!flying); }} className="btn btn-primary w-full min-h-[44px]">{flying ? "Stop" : "Launch"}</button>
        </>
      )}
      goals={[
        ["Let a proton go round in a circle with a radius of 10 cm.", kind === "proton" && !e && t >= now.round && Math.abs(now.radius - 0.1) < 0.003, "$r=\\dfrac{mv}{qB}$. At the same speed, a deuteron and an alpha particle both need twice the radius, because $m/q$ is twice as large."],
        ["Let the same particle go round twice in the same field, slowly and fast. Which one is back first?", compared, "Both need the same time, $T=\\dfrac{2\\pi m}{qB}$. The faster one has a larger circle. A cyclotron works because of this."],
        ["Switch on the electric field and let the particle go straight on.", straight && t > 0.25, "Both forces cancel when $v=\\dfrac EB$. Charge and mass are not in it: try an alpha particle with the same numbers."],
      ]}
      formula={e
        ? `$$\\vec F=q(\\vec E+\\vec v\\times\\vec B)\\qquad \\frac EB=${b ? `${tex(now.drift, 2)}\\times10^6\\text{ m/s}` : "\\text{no magnetic field}"}\\qquad v=${tex(v, 2)}\\times10^6\\text{ m/s}$$`
        : `$$r=\\frac{mv}{qB}=${Number.isFinite(now.radius) ? `${tex(now.radius * 100)}\\text{ cm}` : "\\infty"}\\qquad T=\\frac{2\\pi m}{qB}=${Number.isFinite(now.round) ? `${tex(now.round, 2)}\\,\\mu\\text{s}` : "\\infty"}$$`}
    />
  );
}

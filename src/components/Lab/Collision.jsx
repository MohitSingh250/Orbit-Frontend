import { useState } from "react";
import { num, snap, tex } from "../../utils/lab";
import { Arrow, Dot, Floor, Line, Note } from "../figures/kit";
import { HOT, INK, clamp, range, through } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";
import { crash } from "./science";
import useTime from "./useRoom";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const LONG = 10; // metres of track
const [FIRST, SECOND] = [2, 6]; // Where the middles of the carts start
const half = (mass) => 0.42 + mass * 0.07;

export default function Collision({ id }) {
  const [m1, setM1] = useState(2);
  const [u1, setU1] = useState(4);
  const [m2, setM2] = useState(2);
  const [u2, setU2] = useState(-1);
  const [e, setE] = useState(0.5);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [last, setLast] = useState(null); // The last crash with its settings

  const now = crash(m1, u1, m2, u2, e);
  const gap = SECOND - FIRST - half(m1) - half(m2);
  const meet = u1 > u2 ? gap / (u1 - u2) : Infinity;
  const hit = t >= meet;
  const place = (from, before, after, at) => (at < meet ? from + before * at : from + before * meet + after * (at - meet));
  const [x1, x2] = [place(FIRST, u1, now.v1, t), place(SECOND, u2, now.v2, t)];
  const [w1, w2] = hit ? [now.v1, now.v2] : [u1, u2];
  const lost = hit ? now.before - now.after : 0;
  const middle = (m1 * x1 + m2 * x2) / (m1 + m2); // The centre of mass

  useTime(running, (passed) => {
    const next = t + passed;
    setT(next);
    if (next >= meet && !hit) setLast({ m1, u1, m2, u2, e, ...now });
    const away = [place(FIRST, u1, now.v1, next), place(SECOND, u2, now.v2, next)].every((x) => x < -1 || x > LONG + 1);
    if (away || next > (meet === Infinity ? 4 : meet + 3)) setRunning(false);
  });
  const change = (set) => (value) => {
    set(value);
    setT(0);
    setRunning(false);
  };
  const go = () => {
    if (!running) setT(0);
    setRunning(!running);
  };

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Two carts on a track" ratio={0.52} low={320} high={416}>
          {(w, h) => {
            const unit = (w - 24) / LONG;
            const X = (x) => 12 + x * unit;
            const floor = h - 158;
            const step = w < 480 ? 11 : 26; // Pixels of an arrow for 1 m/s
            const carts = [[x1, m1, w1, BLUE, setU1, 1], [x2, m2, w2, PURPLE, setU2, 2]];
            const flash = hit && t - meet < 0.3 ? 1 - (t - meet) / 0.3 : 0;
            const touch = X(FIRST + u1 * Math.min(meet, 99) + half(m1));
            const p = (w / 2 - 30) / Math.max(4, m1 * u1 + Math.abs(m2 * u2), Math.abs(m1 * now.v1) + Math.abs(m2 * now.v2)); // Pixels for 1 kg m/s
            const zero = w / 2;
            const tip = zero + m1 * w1 * p;
            const bar = (w - 48) / Math.max(now.before, 1);
            const [k1, k2] = [(m1 * w1 * w1) / 2, (m2 * w2 * w2) / 2];
            return (
              <>
                <Floor y={floor} from={12} to={w - 12} />
                {carts.map(([x, m, v, color, set, name]) => {
                  const [mid, wide, tall] = [X(x), half(m) * unit, Math.min(34 + m * 11, floor - 74)];
                  const top = floor - 12 - tall;
                  return (
                    <g key={name}>
                      <rect x={mid - wide} y={top} width={2 * wide} height={tall} rx="7" fill={color} fillOpacity="0.24" stroke={color} strokeWidth="2" />
                      {[-0.55, 0.55].map((s) => <g key={s} transform={`translate(${mid + s * wide} ${floor - 7}) rotate(${(x * unit) / 7 * 57.3})`}><circle r="7" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><path d="M-5 0H5" stroke={INK} strokeWidth="1.5" /></g>)}
                      <Note x={mid} y={top + tall / 2 + 5} color={INK}>{num(m, 1)} kg</Note>
                      <Arrow from={[mid, top - 20]} to={[mid + v * step, top - 20]} color={color} />
                      <Note x={mid} y={top - 44} size={13} clear>{num(v, 2)} m/s</Note>
                      {t === 0 && <Handle x={mid + v * step + (v < 0 ? -9 : 9)} y={top - 20} onMove={(to) => change(set)(name === 1 ? snap(clamp((to - 9 - mid) / step, 0, 5), 0.5) : snap(clamp((to + (v < 0 ? 9 : -9) - mid) / step, -5, 3), 0.5))} />}
                    </g>
                  );
                })}
                {middle > 0 && middle < LONG && <><path d={`M${X(middle)} ${floor + 3}l-7 11h14Z`} fill={HOT} />{t === 0 && <Note x={X(middle)} y={floor + 28} size={12.5} clear>centre of mass</Note>}</>}
                {flash > 0 && range(8).map((i) => <Line key={i} d="M10 0H26" color={HOT} w={3} opacity={flash} transform={`translate(${touch} ${floor - 34}) rotate(${i * 45}) scale(${2 - flash})`} />)}
                <Note x={24} y={floor + 50} at="start" size={13}>Momentum of both, tip to tail</Note>
                <Line d={`M${zero} ${floor + 58}v26`} w={1.4} />
                <Arrow from={[zero, floor + 66]} to={[tip, floor + 66]} color={BLUE} w={4} />
                <Arrow from={[tip, floor + 66]} to={[tip + m2 * w2 * p, floor + 66]} color={PURPLE} w={4} />
                <Arrow from={[zero, floor + 79]} to={[zero + now.momentum * p, floor + 79]} color={HOT} w={4} />
                <Note x={24} y={floor + 108} at="start" size={13}>{lost > 0.005 ? `Energy: ${num((100 * lost) / now.before, 0)} % is heat now` : "Energy of the motion"}</Note>
                <rect x="24" y={floor + 116} width={w - 48} height="13" rx="6" fill="var(--bg-hover)" />
                <rect x="24" y={floor + 116} width={k1 * bar} height="13" rx="3" fill={BLUE} />
                <rect x={24 + k1 * bar} y={floor + 116} width={k2 * bar} height="13" rx="3" fill={PURPLE} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Cart 1 after", hit ? `${num(now.v1, 2)} m/s` : "–"], ["Cart 2 after", hit ? `${num(now.v2, 2)} m/s` : "–"], ["Momentum", `${num(now.momentum, 1)} kg m/s`], ["Energy", `${num(hit ? now.after : now.before, 1)} J`]]}
      controls={(
        <>
          <Slider name="Mass of cart 1" value={m1} set={change(setM1)} min={1} max={6} step={0.5} show={`${num(m1)} kg`} />
          <Slider name="Speed of cart 1" value={u1} set={change(setU1)} min={0} max={5} step={0.5} show={`${num(u1)} m/s`} />
          <Slider name="Mass of cart 2" value={m2} set={change(setM2)} min={1} max={6} step={0.5} show={`${num(m2)} kg`} />
          <Slider name="Velocity of cart 2" value={u2} set={change(setU2)} min={-5} max={3} step={0.5} show={`${num(u2)} m/s`} />
          <Slider name="Bounce, e" value={e} set={change(setE)} min={0} max={1} step={0.05} show={num(e, 2)} />
          <button type="button" onClick={go} className="btn btn-primary w-full min-h-[44px]">{running ? "Stop" : "Let them go"}</button>
          {meet === Infinity && <p className="text-[13px] text-muted">Cart 1 has to be faster than cart 2, or they never meet.</p>}
        </>
      )}
      goals={[
        ["Let two equal carts crash with full bounce, e = 1, the second one at rest.", Boolean(last) && last.m1 === last.m2 && last.e === 1 && last.u2 === 0, "They swap their velocities: the first one stops, the second one goes on. This is only so for equal masses and $e=1$."],
        ["Make both carts stand still after the crash.", Boolean(last) && Math.abs(last.v1) < 0.005 && Math.abs(last.v2) < 0.005, "The total momentum must be zero, $m_1u_1=-m_2u_2$, and $e=0$. All the energy is lost, but the momentum is not."],
        ["Let cart 1 stop dead at a cart 2 that was at rest and is heavier.", Boolean(last) && last.u2 === 0 && last.m2 > last.m1 && Math.abs(last.v1) < 0.02, "$v_1=\\dfrac{(m_1-e\\,m_2)u_1}{m_1+m_2}$ is zero when $e=\\dfrac{m_1}{m_2}$."],
      ]}
      graph={(
        <Graph label="Place of both carts over time" x={[0, 5]} y={[0, LONG]} xName="Time in s" yName="Place in m">
          {(v) => {
            const ends = [...new Set([0, Math.min(meet, t), t])];
            const centre = (at) => (m1 * place(FIRST, u1, now.v1, at) + m2 * place(SECOND, u2, now.v2, at)) / (m1 + m2);
            const path = (f) => through(ends.map((at) => v.at([Math.min(at, 5), clamp(f(at), 0, LONG)])));
            return (
              <>
                <Line d={path(centre)} dash color={HOT} />
                <Line d={path((at) => place(FIRST, u1, now.v1, at))} color={BLUE} w={2.4} />
                <Line d={path((at) => place(SECOND, u2, now.v2, at))} color={PURPLE} w={2.4} />
                {[[x1, BLUE], [x2, PURPLE], [middle, HOT]].map(([x, color]) => x >= 0 && x <= LONG && t <= 5 && <Dot key={color} x={v.X(t)} y={v.Y(x)} r={5} color={color} />)}
                <Note x={v.X(5) - 4} y={v.Y(0) - 8} at="end" size={13} color={HOT} clear>dashed: centre of mass, never bends</Note>
              </>
            );
          }}
        </Graph>
      )}
      formula={`$$v_1=\\frac{m_1u_1+m_2u_2-e\\,m_2(u_1-u_2)}{m_1+m_2}=${tex(now.v1, 2)}\\text{ m/s}\\qquad v_2=v_1+e(u_1-u_2)=${tex(now.v2, 2)}\\text{ m/s}$$`}
    />
  );
}

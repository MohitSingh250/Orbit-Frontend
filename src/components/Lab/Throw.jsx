import { useState } from "react";
import useTime from "./useRoom";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Floor, Line, Note } from "../figures/kit";
import { HOT, INK, SOFT, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { flight } from "./science";

const FLAG = 35; // metres
const DUST = 0.6; // Seconds
const BEAT = 0.4; // The ball leaves a mark after equal times
const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const bestAngle = (speed, height) => (Math.atan(speed / Math.sqrt(speed * speed + 2 * 9.8 * height)) * 180) / Math.PI;

export default function Throw({ id }) {
  const [speed, setSpeed] = useState(20);
  const [angle, setAngle] = useState(40);
  const [height, setHeight] = useState(0);
  const [air, setAir] = useState(null); // The ball on its way: { speed, angle, height, t }
  const [landed, setLanded] = useState([]); // The last throws, the newest at the end
  const [curve, setCurve] = useState(false);
  const [dust, setDust] = useState(DUST); // Seconds since the last ball landed

  useTime(Boolean(air), (passed) => {
    const t = air.t + passed * 1.5;
    if (t < flight(air.speed, air.angle, air.height).time) return setAir({ ...air, t });
    setLanded([...landed, air].slice(-6));
    setAir(null);
    setDust(0);
  });
  useTime(dust < DUST, (passed) => setDust(dust + passed));

  const last = landed.at(-1);
  const shown = last && flight(last.speed, last.angle, last.height);
  const onFlag = (steep) => landed.some((p) => p.height === 0 && Math.abs(flight(p.speed, p.angle).range - FLAG) < 1 && p.angle > 45 === steep);
  const same = landed.filter((p) => p.speed === speed && p.height === height);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A ball is thrown over flat ground with a flag" ratio={0.56} high={440}>
          {(w, h) => {
            const v = view(w, h, [-4, 58], [0, 36], { pad: [8, 8, 14, 30], equal: true });
            const start = v.at([0, height]);
            const long = 34 + speed * 2.6;
            const tip = [start[0] + long * Math.cos((angle * Math.PI) / 180), start[1] - long * Math.sin((angle * Math.PI) / 180)];
            const path = (p, until) => { const f = flight(p.speed, p.angle, p.height); return through(trace(f.at, 0, until ?? f.time, 50).map(v.at)); };
            const now = air && flight(air.speed, air.angle, air.height);
            const ball = now && v.at(now.at(air.t));
            const fast = 1.9;
            return (
              <>
                <Floor y={v.Y(0)} from={8} to={w - 8} />
                {[10, 20, 30, 40, 50].map((m) => <Note key={m} x={v.X(m)} y={v.Y(0) + 24} size={12.5} clear>{m} m</Note>)}
                {height > 0 && <path d={`M${v.X(-4)} ${v.Y(0)}V${start[1] + 6}H${start[0] + 8}V${v.Y(0)}Z`} fill="var(--bg-tertiary)" stroke={SOFT} strokeWidth="1.5" />}
                <Line d={`M${v.X(FLAG)} ${v.Y(0)}v-34`} color={INK} />
                <path d={`M${v.X(FLAG)} ${v.Y(0) - 34}l18 6l-18 6Z`} fill={HOT} />
                {landed.map((p, i) => <g key={i} opacity={0.35 + (0.65 * (i + 1)) / landed.length}><Line d={path(p)} dash w={1.8} color={i === landed.length - 1 ? HOT : undefined} /><Dot x={v.X(flight(p.speed, p.angle, p.height).range)} y={v.Y(0)} r={3.5} color={HOT} /></g>)}
                {air && (
                  <>
                    <Line d={path(air, air.t)} color={HOT} w={2.6} />
                    <Arrow from={ball} to={[ball[0] + now.vx * fast, ball[1]]} color={BLUE} />
                    <Arrow from={ball} to={[ball[0], ball[1] - (now.vy - 9.8 * air.t) * fast]} color={PURPLE} />
                    {range(Math.floor(air.t / BEAT) + 1).map((i) => { const [x, y] = v.at(now.at(i * BEAT)); return <Dot key={i} x={x} y={y} r={3.4} color={HOT} />; })}
                    <Dot x={ball[0]} y={ball[1]} r={7} />
                  </>
                )}
                {!air && last && range(Math.floor(shown.time / BEAT) + 1).map((i) => { const [x, y] = v.at(shown.at(i * BEAT)); return <Dot key={i} x={x} y={y} r={3} color={HOT} opacity="0.75" />; })}
                {dust < DUST && last && range(9).map((i) => { const s = dust / DUST; return <Dot key={i} x={v.X(shown.range) + (i - 4) * 9 * s} y={v.Y(0) - 4 - (18 - Math.abs(i - 4) * 3) * 4 * s * (1 - s)} r={3.4 * (1 - s)} color="var(--text-secondary)" />; })}
                {!air && (
                  <>
                    <Arrow from={start} to={tip} color={INK} />
                    <path d={`M${start[0] + 30} ${start[1]}A30 30 0 0 0 ${start[0] + 30 * Math.cos((angle * Math.PI) / 180)} ${start[1] - 30 * Math.sin((angle * Math.PI) / 180)}`} stroke={HOT} strokeWidth="2" />
                    <Note x={start[0] + 38} y={start[1] - 8} at="start" clear>{angle}°</Note>
                    <Dot x={start[0]} y={start[1]} r={7} />
                    <Handle
                      x={tip[0]} y={tip[1]}
                      onMove={(x, y) => {
                        const [dx, dy] = [x - start[0], start[1] - y];
                        setAngle(clamp(Math.round((Math.atan2(dy, dx) * 180) / Math.PI), 0, 89));
                        setSpeed(clamp(Math.round((Math.hypot(dx, dy) - 34) / 2.6), 8, 20));
                      }}
                    />
                  </>
                )}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Range", shown ? `${num(shown.range)} m` : "–"], ["Time in the air", shown ? `${num(shown.time, 2)} s` : "–"], ["Highest point", shown ? `${num(shown.top)} m` : "–"]]}
      controls={(
        <>
          <Slider name="Angle" value={angle} set={setAngle} min={0} max={89} show={`${angle}°`} />
          <Slider name="Speed" value={speed} set={setSpeed} min={8} max={20} show={`${speed} m/s`} />
          <Slider name="Height of the roof" value={height} set={setHeight} min={0} max={15} show={`${height} m`} />
          <button type="button" disabled={Boolean(air)} onClick={() => setAir({ speed, angle, height, t: 0 })} className="btn btn-primary w-full min-h-[44px]">Throw</button>
        </>
      )}
      goals={[
        [`Hit the flag at ${FLAG} m from the ground twice: with a flat throw and with a steep one.`, onFlag(true) && onFlag(false), "The two angles add up to 90°, because $\\sin 2\\theta$ is the same for $\\theta$ and $90^\\circ-\\theta$."],
        ["Throw from a roof of 15 m and find the angle that goes farthest.", Boolean(last) && last.height === 15 && Math.abs(last.angle - bestAngle(last.speed, 15)) <= 1, "It is less than 45° when you start above the ground: $\\tan\\theta=\\dfrac{u}{\\sqrt{u^2+2gh}}$."],
        ["Throw from the ground so that the highest point is as high as the range is long.", Boolean(last) && last.height === 0 && last.angle === 76, "$\\dfrac{H}{R}=\\dfrac{\\tan\\theta}{4}$, so $\\tan\\theta=4$ and $\\theta\\approx76^\\circ$. The speed does not matter."],
      ]}
      graph={(
        <>
          <Graph label="Range for each angle" x={[0, 90]} y={[0, 60]} xName="Angle in degrees" yName="Range in m" xTicks={[0, 15, 30, 45, 60, 75, 90].map((n) => [n, String(n)])}>
            {(v) => (
              <>
                {curve && <Line d={through(trace((a) => [a, flight(speed, a, height).range], 0, 90, 90).map(v.at))} color={HOT} w={2.2} />}
                {same.map((p, i) => <Dot key={i} x={v.X(p.angle)} y={v.Y(flight(speed, p.angle, height).range)} r={5} />)}
              </>
            )}
          </Graph>
          <div className="px-5 pb-4"><Choice quiet name="Every throw with this speed and height is a dot." value={curve} set={setCurve} options={[[false, "Only my throws"], [true, "The whole curve"]]} /></div>
        </>
      )}
      formula={height ? `$$R=\\frac{u\\cos\\theta}{g}\\left(u\\sin\\theta+\\sqrt{u^2\\sin^2\\theta+2gh}\\right)$$` : `$$R=\\frac{u^2\\sin2\\theta}{g}=\\frac{${speed}^2\\times${tex(Math.sin((angle * Math.PI) / 90), 2)}}{9.8}=${tex(snap(flight(speed, angle).range, 0.1))}\\text{ m}$$`}
    />
  );
}

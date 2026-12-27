import { Arrow, Block, Dot, Floor, Line, Note, Ring, Scene, Wheel } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, follow, mix, part, soft, through, trace } from "./math";

const turned = (angle) => (angle * 180) / Math.PI;

export function Balance({ done }) {
  return (
    <Scene label="Masses of 1 kg and 3 kg on a light rod 4 m long" height={165} done={done} later={false}>
      {() => (
        <>
          <Line d="M70 80H330" color={INK} w={3} />
          <Ring x={70} y={80} r={15} color={INK} fill="var(--bg-tertiary)" /><Ring x={330} y={80} r={24} color={INK} fill="var(--bg-tertiary)" />
          <Note x={70} y={52}>1 kg</Note><Note x={330} y={44}>3 kg</Note>
          <Line d="M70 124V134M330 124V134M70 129H330" w={1.5} /><Note x={150} y={150}>4 m</Note>
          {done && <><path d="M265 82L254 102H276Z" fill={GOOD} /><Note x={258} y={66} color={GOOD}>centre of mass</Note><Arrow from={[265, 112]} to={[330, 112]} color={GOOD} both w={1.8} /><Note x={298} y={150} color={GOOD}>1 m</Note></>}
        </>
      )}
    </Scene>
  );
}

export function RollingPoint({ done }) {
  const r = 48;
  const point = (angle) => [78 + r * angle + r * Math.cos(angle), 140 + r * Math.sin(angle)];
  const long = done ? Math.PI : 5.6; // Solved, it stops when the point is at the height of the centre again
  return (
    <Scene label="A wheel rolls, with a point marked on its rim" seconds={4} height={212} done={done}>
      {(t) => {
        const angle = Math.min(long, (long * t) / 3.2);
        const x = 78 + r * angle;
        const [px, py] = point(angle);
        const end = done && angle === long;
        return (
          <>
            <Floor y={188} />
            <Line d={through(trace(point, 0, angle || 0.001, 60))} color={HOT} dash w={1.8} />
            <Wheel x={x} y={140} r={r} turn={turned(angle)} color={LINE} spokes={3} />
            <Dot x={x} y={140} r={4} color={LINE} /><Dot x={px} y={py} r={7} color={HOT} />
            <Arrow from={[x, 140]} to={[x + 46, 140]} color={INK} /><Note x={x + 36} y={158} color={INK}>v</Note>
            {end && <><Arrow from={[px, py]} to={[px + 46, py]} color={LINE} w={1.6} /><Arrow from={[px, py]} to={[px, py - 46]} color={LINE} w={1.6} /><Arrow from={[px, py]} to={[px + 46, py - 46]} color={GOOD} /><Note x={px + 54} y={py - 48} at="start" color={GOOD} size={15}>√2 v</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const pull = (t) => mix(80, 80 / Math.sqrt(3), soft(part(t, 1.6, 2.6)));
const spin = follow([0, 0], ([angle, t], dt) => [angle + 2.4 * (80 / pull(t)) ** 2 * dt, t + dt], 5);
export function Skater({ done }) {
  return (
    <Scene label="A skater turns freely and pulls in the arms, seen from above" seconds={4.6} height={205} done={done}>
      {(t) => {
        const [angle] = spin(t);
        const r = pull(t);
        return (
          <>
            <Ring x={200} y={102} r={80} dash w={1.4} color={SOFT} />
            <g transform={`translate(200 102) rotate(${turned(angle)})`}>
              <path d={`M${-r} 0H${r}`} stroke={INK} strokeWidth="6" /><circle cx={-r} r="8" fill={HOT} /><circle cx={r} r="8" fill={HOT} />
              <ellipse rx="24" ry="15" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" /><circle r="9" fill={INK} />
            </g>
            <Note x={318} y={62} at="start">{t < 2.1 ? "I" : "I / 3"}</Note>
            {done && t > 2.6 && <><Note x={318} y={104} at="start" color={GOOD}>3 ω</Note><Note x={318} y={128} at="start" color={GOOD}>3 times the</Note><Note x={318} y={146} at="start" color={GOOD}>energy</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HoleInDisc({ done }) {
  return (
    <Scene label="A disc of radius 12 cm with a round hole of radius 6 cm that touches its edge" height={210} done={done}>
      {() => (
        <>
          <path d="M104 104A96 96 0 0 1 296 104A96 96 0 0 1 104 104ZM200 104A48 48 0 0 0 296 104A48 48 0 0 0 200 104Z" fill="var(--bg-hover)" fillRule="evenodd" stroke={INK} strokeWidth="2" />
          <Line d="M104 104H200" dash w={1.5} /><Note x={140} y={96}>12 cm</Note>
          <Line d="M248 104H296" dash w={1.5} /><Note x={266} y={96} size={13}>6 cm</Note>
          <Dot x={200} y={104} r={4} /><Dot x={248} y={104} r={3} color={LINE} />
          {done && <><Dot x={184} y={104} r={6} color={GOOD} /><Line d="M184 114V160H176" color={GOOD} w={1.6} /><Note x={170} y={165} at="end" color={GOOD}>2 cm</Note></>}
        </>
      )}
    </Scene>
  );
}

export function SlopeRace({ done }) {
  const place = (y, s) => [68 + 0.92 * s, y + 0.39 * s]; // The middle of a body after the way `s`
  const lanes = [["sphere", 22, 5 / 7], ["ring", 108, 1 / 2]];
  const k = (2 * 268) / ((5 / 7) * 2.6 ** 2);
  return (
    <Scene label="A solid sphere and a thin ring at the top of two equal slopes" seconds={done ? 3.6 : 0} height={240} done={done} later>
      {(t) => (
        <>
          {lanes.map(([name, y, a]) => {
            const s = done ? Math.min(268, 0.5 * a * k * Math.min(t, 2.6) ** 2) : 0;
            const [x, cy] = place(y, s);
            return (
              <g key={name}>
                <Line d={`M56 ${y + 12}L330 ${y + 128}`} />
                <Wheel x={x} y={cy} r={15} turn={turned(s / 15)} color={HOT} fill={name === "sphere" ? "var(--bg-hover)" : undefined} spokes={name === "sphere" ? 1 : 2} w={name === "sphere" ? 2 : 4} />
                <Note x={150} y={y + 78} at="end">{name}</Note>
                {done && t > 2.6 && <Note x={x + 24} y={cy - 6} at="start" color={GOOD}>{name === "sphere" ? "10 parts" : "7 parts"}</Note>}
              </g>
            );
          })}
        </>
      )}
    </Scene>
  );
}

const topple = follow([0.09, 0], ([angle, speed], dt) => (angle >= Math.PI / 2 ? [Math.PI / 2, speed] : [angle + speed * dt, speed + 3.4 * Math.sin(angle) * dt]), 4);
export function FallingPole({ done }) {
  return (
    <Scene label="An upright pole falls over without its foot slipping" seconds={3.4} height={215} done={done}>
      {(t) => {
        const [angle] = topple(t);
        const tip = (a) => [130 + 160 * Math.sin(a), 188 - 160 * Math.cos(a)];
        const [x, y] = tip(angle);
        return (
          <>
            <Floor y={194} />
            <Line d={through(trace(tip, 0.09, Math.max(0.1, angle), 40))} color={HOT} dash w={1.6} />
            <Line d={`M130 188L${x} ${y}`} color={INK} w={7} /><Dot x={130} y={188} r={5} color={LINE} />
            <Note x={112} y={110} at="end">1.5 m</Note>
            {done && angle > 1.57 && <><Arrow from={[300, 130]} to={[300, 182]} color={GOOD} /><Note x={310} y={158} at="start" color={GOOD} size={15}>6.71 m/s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HeavyPulley({ done }) {
  return (
    <Scene label="Blocks of 5 kg and 3 kg hang from a string over a heavy pulley" seconds={3} height={250} done={done}>
      {(t) => {
        const s = 11 * Math.min(t, 2.6) ** 2;
        return (
          <>
            <Line d="M150 10H250" w={3} /><Line d="M200 10V58" />
            <Wheel x={200} y={58} r={36} turn={turned(-s / 36)} spokes={3} fill="var(--bg-tertiary)" /><Note x={246} y={42} at="start">4 kg</Note>
            <Line d={`M164 58V${104 + s}M236 58V${190 - s}`} color={HOT} />
            <Block x={164} y={122 + s} w={50} h={38}>5 kg</Block><Block x={236} y={206 - s} w={44} h={32}>3 kg</Block>
            {done && <><Arrow from={[126, 110 + s]} to={[126, 144 + s]} color={GOOD} /><Note x={116} y={132 + s} at="end" color={GOOD}>2 m/s²</Note><Arrow from={[270, 218 - s]} to={[270, 184 - s]} color={GOOD} /></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Spool({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 3.2 : 0} height={222} done={done} later>
      {(t) => {
        const s = done ? 9 * Math.min(t, 2.8) ** 2 : 0;
        const x = 130 + s;
        return (
          <>
            <Floor y={196} />
            <Wheel x={x} y={112} r={84} turn={turned(s / 84)} spokes={0} fill="var(--bg-tertiary)" />
            <Wheel x={x} y={112} r={42} turn={turned(s / 84)} color={HOT} spokes={2} />
            <Line d={`M${x} 112V28`} dash w={1.5} /><Note x={x + 8} y={58} at="start">0.2 m</Note>
            <Line d={`M${x} 112L${x - 36} 133`} dash w={1.5} /><Note x={x - 41} y={148} at="end" size={13}>0.1 m</Note>
            <Arrow from={[x, 154]} to={[x + 142, 154]} /><Note x={x + 148} y={159} at="start" color={HOT}>7 N</Note>
            {done && <><Arrow from={[x, 14]} to={[x + 44, 14]} color={GOOD} /><Note x={x + 52} y={19} at="start" color={GOOD}>1 m/s²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlideToRoll({ done }) {
  // v falls from v₀ to 5/7 v₀ while the spin grows. After that the sphere rolls.
  const [v0, until, r] = [120, 1.5, 28];
  const brake = (2 / 7) * v0 / until;
  return (
    <Scene label="A sphere slides on a rough floor and begins to roll" seconds={3.2} height={170} done={done}>
      {(t) => {
        const a = Math.min(t, until);
        const x = 40 + v0 * a - (brake * a * a) / 2 + (5 / 7) * v0 * (t - a);
        const angle = (1.25 * brake * a * a + (5 / 7) * v0 * (t - a)) / r;
        const slides = t < until;
        return (
          <>
            <Floor y={134} />
            <Line d={`M40 131H${Math.min(x, 40 + v0 * until - (brake * until * until) / 2)}`} color={HOT} w={3} />
            <Wheel x={x} y={106} r={r} turn={turned(angle)} fill="var(--bg-tertiary)" />
            <Arrow from={[x, 62]} to={[x + 0.45 * (v0 - brake * a), 62]} /><Note x={x + 4} y={50} at="start" color={HOT}>{slides ? "v" : done ? "5/7 v₀" : "v"}</Note>
            {slides && <Arrow from={[x, 148]} to={[x - 34, 148]} color={LINE} />}
            <Note x={200} y={164} size={13}>{slides ? "slides: friction slows it and turns it" : "rolls"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function ClayAndRod({ done }) {
  const [hit, unit, slow] = [1.3, 110, 9]; // 110 pixels for 1 m, and the drawing runs 9 times as slow
  return (
    <Scene label="Clay flies at right angles towards one end of a rod on a smooth table, seen from above" seconds={done ? 4.2 : 1.8} height={210} done={done}>
      {(t) => {
        const after = done ? Math.max(0, t - hit) / slow : 0;
        const angle = 6.857 * after;
        const cx = 180 + 2 * unit * after; // The common centre of mass, 1/8 m from the middle of the rod
        const cy = 105 - unit / 8;
        const end = (d) => [cx + d * unit * Math.sin(angle), cy - d * unit * Math.cos(angle)];
        const clay = t < hit ? [180 - ((hit - t) / slow) * 8 * unit - 6, 50] : end(0.375);
        return (
          <>
            <Line d={through([end(0.375), end(-0.625)])} color={INK} w={8} />
            <Line d={`M20 ${cy}H380`} dash color={SOFT} w={1.5} />
            {done && after > 0 && <Dot x={cx} y={cy} r={4} color={GOOD} />}
            <Dot x={clay[0]} y={clay[1]} r={9} color={HOT} />
            {t < hit && <><Arrow from={[clay[0] + 12, 50]} to={[clay[0] + 48, 50]} /><Note x={clay[0] + 6} y={32} color={HOT}>8 m/s</Note></>}
            {after === 0 && <><Note x={194} y={150} at="start">3 kg, 1 m</Note>{t < hit && <Note x={clay[0]} y={76} color={HOT}>1 kg</Note>}</>}
            {done && after > 0 && <Note x={320} y={200} color={GOOD} size={15}>6.86 rad/s</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Step({ done }) {
  const [r, h] = [50, 20];
  const near = Math.sqrt(r * r - (r - h) ** 2); // How far the centre is from the edge when they touch
  const edge = 230;
  return (
    <Scene label="A sphere of radius 0.2 m rolls towards a step 0.08 m high" seconds={done ? 4.2 : 2.4} height={185} done={done}>
      {(t) => {
        const start = 60;
        const roll = part(t, 0, 1.6) * (edge - near - start);
        const tilt = Math.asin(near / r) * (1 - soft(part(t, 1.6, 3)));
        const on = done && t > 1.6;
        const past = done ? 70 * part(t, 3, 4) : 0;
        const [x, y] = on ? [edge - r * Math.sin(tilt) + past, 140 - r * Math.cos(tilt)] : [start + roll, 160 - r];
        const angle = roll / r + (on ? Math.asin(near / r) - tilt : 0) + past / r;
        return (
          <>
            <path d={`M10 160H${edge}V${160 - h}H390V176H10Z`} fill="var(--bg-tertiary)" /><Line d={`M10 160H${edge}V${160 - h}H390`} />
            <Wheel x={x} y={y} r={r} turn={turned(angle)} />
            <Dot x={edge} y={160 - h} r={4} color={HOT} />
            <Note x={edge + 14} y={157} at="start" size={13}>0.08 m</Note>
            {!on && t < 1.6 && <Arrow from={[x, y]} to={[x + 40, y]} />}
            {done && t > 3 && <Note x={90} y={60} color={GOOD} size={15}>1.50 m/s is enough</Note>}
            {!done && t >= 1.6 && <Note x={120} y={40} color={HOT}>enough speed?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

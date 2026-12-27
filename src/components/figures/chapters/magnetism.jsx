import { Arrow, Axes, Dot, Flow, Line, Note, Resistor, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, follow, mix, part, range, soft, through, trace } from "../math";
import { Charge, Field, Joints, Round } from "./kit-physics-b";

export function AlongTheField({ done }) {
  return (
    <Scene label="An electron flies along the lines of a uniform magnetic field" seconds={done ? 4 : 0} height={176} done={done} later>
      {(t) => {
        const x = 46 + (done ? 300 * part(t, 0.2, 3.6) : 0);
        return (
          <>
            {[40, 72, 104, 136].map((y) => <Arrow key={y} from={[16, y]} to={[384, y]} color={y === 72 || y === 104 ? LINE : SOFT} w={1.6} />)}<Note x={384} y={28} at="end">B</Note>
            {done && <Line d={`M46 88H${x}`} color={GOOD} w={2.4} />}<Charge x={x} y={88} r={9} />{x < 320 && <Arrow from={[x + 12, 88]} to={[x + 54, 88]} />}
            {done ? x > 340 && <Note x={200} y={164} color={GOOD}>No force along the field: straight on, same speed</Note> : <><Note x={108} y={93} at="start" color={HOT} clear>v</Note><Note x={200} y={164} color={HOT}>Where does it go?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** A wire that comes out of the page. */
const WireEnd = ({ x, y, r = 11, color = HOT }) => <><circle cx={x} cy={y} r={r} fill="var(--stage)" stroke={color} strokeWidth="2.4" /><Dot x={x} y={y} r={3} color={color} /></>;
/** A ring of the field around a wire that comes out of the page. Its arrows go round against the clock. */
const Loop = ({ x, y, r, t, n = 4, color = LINE, w = 1.6 }) => (
  <g>
    <Ring x={x} y={y} r={r} color={color} w={w} />
    {range(n).map((i) => { const a = (i * TAU) / n + (26 * t) / r; return <path key={i} d="M5 0L-5 4.6V-4.6Z" fill={color} transform={`translate(${x + r * Math.cos(a)} ${y - r * Math.sin(a)}) rotate(${-90 - (a * 360) / TAU})`} />; })}
  </g>
);

export function NearAWire({ done }) {
  const [x, y] = [130, 112];
  return (
    <Scene label="A long wire that carries 5 A out of the page, with rings of its field, and a point 10 cm away" seconds={5} height={224} done={done}>
      {(t) => (
        <>
          {[24, 98].map((r) => <Loop key={r} x={x} y={y} r={r} t={t} color={SOFT} />)}<Loop x={x} y={y} r={56} t={t} color={done ? GOOD : LINE} w={2} />
          <Line d={`M${x + 11} ${y}H${x + 56}`} w={1.5} color={INK} /><Note x={x + 36} y={y - 8} size={13} clear>10 cm</Note><WireEnd x={x} y={y} /><Note x={x} y={y + 30} color={HOT} clear>5 A</Note>
          <Dot x={x + 56} y={y} r={4.5} /><Arrow from={[x + 56, y]} to={[x + 56, y - 46]} color={done ? GOOD : HOT} w={2.8} />
          {done ? <><Note x={250} y={84} at="start" color={GOOD} size={15}>B = 10 µT</Note><Note x={250} y={112} at="start">half of it at 20 cm,</Note><Note x={250} y={130} at="start">double at 5 cm</Note></> : <Note x={250} y={84} at="start" color={HOT}>B = ?</Note>}
        </>
      )}
    </Scene>
  );
}

export function NoWork({ done }) {
  const [x, y, r] = [130, 112, 66];
  return (
    <Scene label="A proton moves at right angles to a magnetic field that points into the page" seconds={done ? 5 : 0} height={224} done={done} later>
      {(t) => {
        const a = -Math.PI / 2 + (done ? TAU * part(t, 0.2, 4.6) : 0); // It starts at the bottom, to the right
        const [px, py] = [x + r * Math.cos(a), y - r * Math.sin(a)];
        const [c, s] = [-Math.sin(a), Math.cos(a)];
        return (
          <>
            <Field x1={26} x2={234} y1={22} y2={204} step={26} />
            {done && <Ring x={x} y={y} r={r} color={LINE} dash w={1.5} />}
            <Arrow from={[px, py]} to={[px + 52 * c, py - 52 * s]} color={INK} w={2.6} />{done && <Arrow from={[px, py]} to={[mix(px, x, 0.64), mix(py, y, 0.64)]} color={GOOD} w={2.6} />}
            <Charge x={px} y={py} r={9} plus /><Note x={px + 64 * c} y={py - 64 * s + 5} color={INK} clear>v</Note>{done && <Note x={mix(px, x, 0.84)} y={mix(py, y, 0.84) + 5} color={GOOD} clear>F</Note>}
            <Note x={258} y={30} at="start" size={13}>B into the page</Note>
            {done ? <><Note x={258} y={92} at="start" color={GOOD}>F is always at a</Note><Note x={258} y={110} at="start" color={GOOD}>right angle to v:</Note><Note x={258} y={134} at="start" color={GOOD}>no work, and the</Note><Note x={258} y={152} at="start" color={GOOD}>speed stays</Note></> : <Note x={258} y={112} at="start" color={HOT}>Does it get faster?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function MoreTurns({ done }) {
  const long = TAU * 66;
  const coil = (n, x, y) => trace((s) => { const r = long / (TAU * n) + (n > 1 ? (s - 0.5) * 15 : 0); return [x + r * Math.cos(TAU * n * s), y - r * Math.sin(TAU * n * s)]; }, 0, 1, 160);
  return (
    <Scene label="A wire bent into one circular turn, and the same wire bent into three turns" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => {
        const n = done ? 1 + 2 * soft(part(t, 0.5, 3)) : 3;
        const strength = Math.round(n * n);
        return (
          <>
            <Line d={through(coil(1, 100, 92))} color={INK} w={3} /><Dot x={100} y={92} r={3.5} color={LINE} /><Note x={100} y={80} color={INK}>B</Note><Note x={100} y={186}>1 turn</Note>
            {done ? <Line d={through(coil(n, 278, 92))} color={HOT} w={2.4} /> : <Ring x={278} y={92} r={40} dash color={HOT} />}
            {done && range(strength).map((i) => { const far = 3.6 * Math.sqrt(i); return <Dot key={i} x={278 + far * Math.cos(i * 2.4)} y={92 + far * Math.sin(i * 2.4)} r={2} color={GOOD} />; })}
            <Note x={278} y={186}>{done && n < 3 ? "the same length of wire" : "3 turns, same length and current"}</Note>
            {done ? n === 3 && <><Note x={326} y={86} at="start" color={GOOD}>3 turns,</Note><Note x={326} y={104} at="start" color={GOOD}>r / 3</Note><Note x={278} y={144} color={GOOD} size={16}>9 B</Note></> : <Note x={278} y={97} color={HOT}>B = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoWires({ done }) {
  const [a, b, y] = [150, 250, 104];
  return (
    <Scene label="Two long parallel wires, 2 cm apart, with 10 A and 15 A out of the page" seconds={done ? 5 : 0} height={204} done={done} later>
      {(t) => {
        const push = part(t, 1.6, 2.4);
        return (
          <>
            {done && <><Loop x={a} y={y} r={b - a} t={t} n={6} color={SOFT} /><Arrow from={[b, y - 13]} to={[b, y - 66]} color={INK} w={2.2} /><Note x={b + 10} y={y - 58} at="start" color={INK} size={13}>field of the first wire</Note></>}
            {done && push > 0 && <><Arrow from={[a + 14, y]} to={[a + 14 + 31 * push, y]} color={GOOD} w={3.2} /><Arrow from={[b - 16, y]} to={[b - 16 - 31 * push, y]} color={GOOD} w={3.2} /></>}
            <WireEnd x={a} y={y} /><WireEnd x={b} y={y} r={13} /><Note x={a} y={y + 34} color={HOT} clear>10 A</Note><Note x={b} y={y + 36} color={HOT} clear>15 A</Note>
            <Arrow from={[a, 160]} to={[b, 160]} color={LINE} both w={1.5} /><Note x={200} y={178} clear>2 cm</Note>
            {done ? push === 1 && <Note x={200} y={198} color={GOOD} clear>1.5 mN on each metre, the same for both</Note> : <Note x={200} y={y + 5} color={HOT}>force = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Shunt({ done }) {
  return (
    <Scene label="A galvanometer of 99 ohm with a shunt beside it that takes 90 percent of the current" seconds={5} height={200} done={done}>
      {(t) => (
        <>
          <Line d="M16 100H96M304 100H384M96 52H304V148H96Z" />
          <Flow on={[[16, 100], [96, 100]]} t={t} rate={5} gap={8} /><Flow on={[[304, 100], [384, 100]]} t={t} rate={5} gap={8} />
          <Flow on={[[96, 100], [96, 52], [304, 52], [304, 100]]} t={t} rate={0.5} gap={76} r={3} /><Flow on={[[96, 100], [96, 148], [304, 148], [304, 100]]} t={t} rate={4.75} gap={8.4} />
          <Round x={200} y={52} r={17} letter="G" /><Note x={226} y={42} at="start">99 Ω</Note><Resistor x={200} y={148} note={[0, 29]} color={done ? GOOD : HOT}>{done ? "" : "S = ?"}</Resistor>
          <Joints at={[[96, 100], [304, 100]]} /><Note x={50} y={86}>all</Note><Note x={150} y={42}>10%</Note><Note x={130} y={138} at="start">90%</Note>
          {done && <><Note x={200} y={178} color={GOOD} size={15}>S = 11 Ω</Note><Note x={200} y={96} color={GOOD}>same voltage,</Note><Note x={200} y={114} color={GOOD}>9 times the current</Note></>}
        </>
      )}
    </Scene>
  );
}

/* A hysteresis loop. `c` is half its width. */
const branch = (c, side) => (h) => Math.tanh((h - side * c) * 2.1);
const loop = (c) => { const end = branch(c, 1)(1.5) - branch(c, -1)(1.5); return [...trace((h) => [h, branch(c, 1)(h) - (end / 2) * (h / 1.5)], -1.5, 1.5, 50), ...trace((h) => [h, branch(c, -1)(h) + (end / 2) * (h / 1.5)], 1.5, -1.5, 50)]; };
export function Materials({ done }) {
  const loops = [[250, 0.12, "soft iron"], [345, 0.62, "steel"]];
  return (
    <Scene label="A diamagnetic body in a field that is stronger on one side, and two hysteresis loops" seconds={done ? 5 : 0} height={210} done={done} later>
      {(t) => {
        const x = 78 + (done ? 58 * soft(part(t, 0.4, 3)) : 0);
        return (
          <>
            {[-2, -1, 0, 1, 2].map((k) => <Line key={k} d={`M14 ${96 + k * 9}Q90 ${96 + k * 13} 186 ${96 + k * 34}`} w={1.6} />)}
            <Note x={14} y={24} at="start" size={13}>strong field</Note><Note x={186} y={196} at="end" size={13}>weak field</Note>
            <Dot x={x} y={96} r={14} color="var(--bg-hover)" stroke={HOT} strokeWidth="2.4" />{done ? x < 134 ? <Arrow from={[x + 17, 96]} to={[x + 44, 96]} color={GOOD} w={3} /> : <Note x={104} y={160} color={GOOD} size={13} clear>pushed to the weak side</Note> : <Note x={78} y={132} color={HOT} size={13} clear>diamagnetic</Note>}
            <Line d="M198 14V200" color={SOFT} w={1.4} />
            {loops.map(([cx, c, name], i) => {
              const place = ([h, m]) => [cx + h * 27, 96 - m * 50];
              const points = loop(c).map(place);
              const [px, py] = points[Math.floor((done ? (t / 2.5) % 1 : 0.2) * points.length)];
              return (
                <g key={name}>
                  <Line d={`M${cx - 44} 96H${cx + 44}M${cx} 36V156`} color={SOFT} w={1.4} /><path d={through(points, true)} fill={HOT} fillOpacity={done ? 0.3 : 0} stroke={i ? INK : HOT} strokeWidth="2.2" />{done && <Dot x={px} y={py} r={4.5} />}
                  <Note x={cx} y={176}>{name}</Note>{done ? <Note x={cx} y={196} size={13} color={i ? undefined : GOOD}>{i ? "much heat" : "little heat"}</Note> : null}
                </g>
              );
            })}
            {!done && <Note x={298} y={24} color={HOT} size={13}>What does the area cost?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ChargedRod({ done }) {
  const [x, y, long] = [112, 112, 88];
  return (
    <Scene label="A rod with 6 microcoulomb spread along it turns about one end" seconds={6} height={224} done={done}>
      {(t) => {
        const a = (TAU * t) / 6;
        const at = (s) => [x + s * long * Math.cos(a), y - s * long * Math.sin(a)];
        const bar = (s) => [240 + s * 128, 172 - 112 * s * s];
        return (
          <>
            {[0.25, 0.5, 0.75, 1].map((s) => <Ring key={s} x={x} y={y} r={s * long} dash w={1.2} color={done && s === 1 ? GOOD : SOFT} />)}
            <Line d={through([at(0), at(1)])} color={INK} w={5} />{range(6).map((i) => <Charge key={i} x={at((i + 0.7) / 6)[0]} y={at((i + 0.7) / 6)[1]} r={5} plus />)}<Dot x={x} y={y} r={4} color={LINE} />
            <Note x={x} y={216} size={13}>100 rad/s, 0.5 m long</Note>
            {done ? (
              <>
                <Axes x={240} y={172} right={146} up={142} low xName="along the rod" yName="share of M" />
                <path d={`${through(trace(bar, 0, Math.max(0.01, part(t, 0.3, 4)), 40))}V172H240Z`} fill={GOOD} fillOpacity="0.3" /><Line d={through(trace(bar, 0, Math.max(0.01, part(t, 0.3, 4)), 40))} color={GOOD} w={2.6} />
                {t > 4 && <Note x={388} y={216} at="end" color={GOOD}>QωL²/6 = 25 × 10⁻⁶ A m²</Note>}
              </>
            ) : <><Note x={234} y={92} at="start">6 µC, evenly spread</Note><Note x={234} y={118} at="start" color={HOT}>Each piece is a ring</Note><Note x={234} y={136} at="start" color={HOT}>of current. M = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

// Lengths in metres. The speed is 1, and the direction turns at the rate x / (0.1 · 0.2).
const deep = follow([0, 0, 1, 0], ([x, y, vx, vy], dt) => { const w = 50 * Math.max(0, x) * dt; const [c, s] = [Math.cos(w), Math.sin(w)]; return [x + vx * dt, y + vy * dt, vx * c - vy * s, vx * s + vy * c]; }, 0.8, 0.0005);
const TURN = range(1600).reduce((best, i) => (deep(i * 0.0005)[0] > deep(best * 0.0005)[0] ? i : best), 0) * 0.0005;
export function GrowingField({ done }) {
  const at = ([x, y]) => [112 + x * 900, 174 - y * 900];
  return (
    <Scene label="A charged particle flies into a field into the page that gets stronger with the distance" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const time = done ? TURN * part(t, 0.3, 3.4) : 0;
        const [x, y] = at(deep(time));
        return (
          <>
            {range(9).map((i) => range(5).map((j) => <path key={`${i}${j}`} d={`M${126 + i * 30 - 1.6 - i * 0.42} ${26 + j * 35 - 1.6 - i * 0.42}l${3.2 + i * 0.84} ${3.2 + i * 0.84}m0 ${-3.2 - i * 0.84}l${-3.2 - i * 0.84} ${3.2 + i * 0.84}`} stroke={LINE} strokeWidth={0.8 + i * 0.16} opacity={0.3 + i * 0.07} />))}
            <Line d="M112 10V206" dash w={1.5} /><Note x={102} y={24} at="end" size={13}>x = 0</Note><Line d="M20 174H112" color={HOT} w={2.4} />
            {done && <Line d={through(trace((s) => at(deep(s)), 0, time || 0.0005, 90))} color={HOT} w={2.6} />}
            <Charge x={done ? x : 40} y={done ? y : 174} r={8} plus />{!done && <><Arrow from={[52, 174]} to={[96, 174]} /><Note x={58} y={160} color={HOT} at="end">v</Note><Note x={240} y={101} color={HOT} clear>How deep does it get?</Note></>}
            {done && t > 3.4 && <><Arrow from={[x, y - 12]} to={[x, y - 48]} color={INK} /><Line d={`M${x} 10V206`} color={GOOD} dash w={1.6} /><Arrow from={[112, 196]} to={[x, 196]} color={GOOD} both w={1.8} /><Note x={202} y={215} color={GOOD}>20 cm</Note><Note x={x + 10} y={y + 26} at="start" color={GOOD} clear>all of v</Note><Note x={x + 10} y={y + 43} at="start" color={GOOD} clear>is sideways</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

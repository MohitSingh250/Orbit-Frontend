import { Dot, Line, Note } from "../kit";
import { Angle, Ball, Force, Size } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, follow, kepler, mix, range, soft, through, trace } from "../math";

/** A planet. */
const planet = (x, y, r, words, color = LINE) => <g><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2.2" fill="var(--bg-tertiary)" />{words && <Note x={x} y={y + 5} size={13} color={INK}>{words}</Note>}</g>;
const orbit = (x, y, r, color = SOFT) => <circle cx={x} cy={y} r={r} stroke={color} strokeWidth="1.6" strokeDasharray="4 5" />;
const spot = (x, y, r, a) => [x + r * Math.cos(a), y - r * Math.sin(a)];
// Through a hollow shell: the place in units of the radius
const shell = follow([2, 0], ([x, v], dt) => { const w = v - (Math.abs(x) > 1 ? Math.sign(x) / (x * x) : 0) * dt * 1.8; return [x + w * dt * 1.8, w]; }, 6);
/** How far a body still is after the share `s` of its fall from rest into a sun, from 1 to 0. */
const fallen = (s) => { let u = Math.PI; for (let i = 0; i < 20; i++) u -= (u - Math.sin(u) - Math.PI - s * Math.PI) / (1 - Math.cos(u) || 1); return (1 - Math.cos(u)) / 2; };

export default {
  "where-do-you-weigh-the-most": (p) => (
    <Stage {...p} label="The turning Earth, flatter at the poles, with a mountain, sea level and an aeroplane" seconds={5} live height={196} answer="At sea level at a pole: nearest to the centre, no turning">
      {(t, done) => (
        <>
          <Line d="M200 8V190" color={SOFT} dash /><ellipse cx="200" cy="100" rx="92" ry="80" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" />
          {range(4).map((i) => { const a = ((t * 0.5 + i / 4) % 1) * Math.PI; return <ellipse key={i} cx="200" cy="100" rx={Math.abs(92 * Math.cos(a))} ry="80" stroke={SOFT} strokeWidth="1.3" />; })}
          <path d="M290 112L306 98L292 88" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={312} y={103} at="start" size={13}>mountain</Note><Note x={102} y={105} at="end" size={13}>equator</Note>
          <Dot x={200} y={20} r={5} color={done ? GOOD : INK} /><Note x={212} y={16} at="start" size={13} color={done ? GOOD : undefined}>pole</Note><path d="M140 24l22 -4l-6 -7M150 22l-4 8M140 24l-5 -6" stroke={INK} strokeWidth="2" />
        </>
      )}
    </Stage>
  ),
  "same-density-twice-the-size": (p) => (
    <Stage {...p} label="A stone thrown up on the Earth rises 20 m. The same throw on a planet with twice the radius and the same density." seconds={3} height={196} answer="g grows with R: twice as strong, half as high, 10 m">
      {(t, done) => [[100, 50, "Earth", 80, 1], [280, 100, "planet", 40, 2]].map(([x, r, name, h, k]) => {
        const s = done ? Math.max(0, 1 - (1 - t * 0.7 * k) ** 2) : 0;
        return <g key={name}><path d={`M${x - r} 196A${r} ${r * 0.7} 0 0 1 ${x + r} 196`} stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={x} y={188} size={13}>{name}</Note>{(done || k === 1) && <Line d={`M${x - 20} ${196 - r * 0.7 - h}h40`} color={k === 2 ? GOOD : SOFT} dash />}{k === 1 ? <Note x={x + 26} y={200 - r * 0.7 - h} at="start" size={13}>20 m</Note> : done && <Note x={x + 26} y={200 - r * 0.7 - h} at="start" size={13} color={GOOD}>10 m</Note>}<Ball x={x} y={190 - r * 0.7 - h * s} r={6} /></g>;
      })}
    </Stage>
  ),
  "a-second-moon": (p) => (
    <Stage {...p} label="A planet with two moons. The outer orbit has four times the radius of the inner one." seconds={8} live height={206} answer="T² grows with r³: 8 · 4^(3/2) = 64 days">
      {(t) => {
        const [a, b] = [spot(200, 103, 24, t * 3), spot(200, 103, 96, (t * 3) / 8)];
        return <>{orbit(200, 103, 24)}{orbit(200, 103, 96)}{planet(200, 103, 9, "", HOT)}<Dot x={a[0]} y={a[1]} r={4} /><Dot x={b[0]} y={b[1]} r={6} /><Note x={200} y={146} size={13}>8 days</Note><Note x={320} y={40} at="start" size={13}>r and 4r</Note></>;
      }}
    </Stage>
  ),
  "as-deep-as-high": (p) => (
    <Plot {...p} label="The strength of gravity against the distance from the centre of the Earth" x={[0, 2]} y={[0, 1]} names={["r", "g"]} xt={[[1, "R"]]} yt={[]} box={[60, 24, 330, 156]} curves={[[(r) => r, { from: 0, to: 1 }], [(r) => 1 / r / r, { from: 1, to: 2 }]]} drop={[[1, 1]]} height={182} answer="1 − 2h/R = 1 − d/R: h = d/2 = 240 km" then={{ curves: [[() => 0.925, { from: 0.8, to: 1.1, color: GOOD, dash: true }]], dots: [[0.925, 0.925, "", 0, 0, "end", GOOD], [1.0398, 0.925, "h = d/2", 12, 0, "start", GOOD]] }}>
      {(at) => <><Note x={at([0.45, 0.5])[0] - 10} y={at([0.45, 0.5])[1]} at="end" size={13}>inside</Note><Note x={at([1.5, 0.5])[0] + 6} y={at([1.5, 0.5])[1]} at="start" size={13}>outside</Note></>}
    </Plot>
  ),
  "where-the-scale-shows-more": (p) => (
    <Stage {...p} label="The Earth turns faster and faster. A body at the pole and a body at the equator." seconds={5} height={200} answer="Pole: the same. Equator: g − ω²R becomes smaller">
      {(t, done) => {
        const w = done ? 0.4 + t * 0.35 : 0.4;
        const turn = done ? 0.4 * t + 0.175 * t * t : 0.3;
        return (
          <>
            <Line d="M200 6V194" color={SOFT} dash />{planet(200, 102, 74)}
            {range(4).map((i) => <ellipse key={i} cx="200" cy="102" rx={Math.abs(74 * Math.cos(turn + (i * Math.PI) / 4))} ry="74" stroke={SOFT} strokeWidth="1.3" />)}
            <Ball x={200} y={20} r={8} /><Ball x={282} y={102} r={8} /><Force at={[214, 20]} dir={-90} len={36} color={INK} /><Force at={[270, 102]} dir={180} len={done ? 44 - w * w * 5 : 40} color={INK} />
            {done && <Force at={[292, 102]} dir={0} len={4 + w * w * 9} color={GOOD} size={13}>ω²R</Force>}<Note x={226} y={18} at="start" size={13}>pole</Note><Note x={286} y={128} at="start" size={13}>equator</Note>
          </>
        );
      }}
    </Stage>
  ),
  "half-the-speed-to-escape": (p) => (
    <Stage {...p} label="A body is shot straight up from a planet of radius 6000 km with half of the escape speed" seconds={3.6} height={206} answer="1 − 1/4 = R/(R + h): h = R/3 = 2000 km">
      {(t, done) => {
        const s = done ? clamp(t / 3) : 0;
        const h = 62 * (1 - (1 - s) ** 1.6);
        return <>{planet(200, 210, 118)}<Note x={200} y={150} size={13}>R = 6000 km</Note><Ball x={200} y={84 - h} r={7} />{done ? <><Line d="M150 22H250" color={GOOD} dash /><Size from={[262, 92]} to={[262, 22]} gap={9} color={GOOD}>2000 km</Size></> : <Force at={[200, 78]} dir={90} len={34}>half of the escape speed</Force>}</>;
      }}
    </Stage>
  ),
  "from-one-orbit-to-a-higher-one": (p) => (
    <Stage {...p} label="A satellite on a circular orbit of radius r, and the orbit of radius 3r" seconds={5} height={210} answer="E goes from −6 to −2 GJ: 4 GJ more">
      {(t, done) => {
        // Half an ellipse from r to 3r, e = 1/2
        const s = done ? clamp((t - 0.8) / 2.6) : 0;
        const k = kepler(0.5)(s / 2);
        const [x, y] = !done || t < 0.8 ? spot(200, 104, 32, done ? t * 2.6 - 2.08 : 2.4) : s < 1 ? [200 + k[0] * 64, 104 - k[1] * 64] : spot(200, 104, 96, Math.PI + (t - 3.4) * 0.6);
        return <>{orbit(200, 104, 32)}{orbit(200, 104, 96)}{planet(200, 104, 9, "", HOT)}{done && <Line d={through(trace((v) => { const q = kepler(0.5)(v / 2); return [200 + q[0] * 64, 104 - q[1] * 64]; }, 0, s))} color={GOOD} />}<Dot x={x} y={y} r={6} /><Note x={222} y={84} at="start" size={13}>r</Note><Note x={288} y={46} at="start" size={13}>3r</Note></>;
      }}
    </Stage>
  ),
  "a-ball-with-a-hole": (p) => (
    <Stage {...p} label="A ball of radius R with a hollow of radius R/2 on the side of a small body at the distance 2R" height={196} answer="Hollow: (1/8)/(1.5)² of GMm/R² = 8 N, so 36 − 8 = 28 N">
      {(t, done) => <>{planet(120, 96, 78)}<circle cx="159" cy="96" r="39" stroke={LINE} strokeWidth="2.2" fill="var(--stage)" strokeDasharray={done ? "4 5" : undefined} /><Dot x={120} y={96} r={3} color={LINE} /><Ball x={276} y={96} r={7} /><Line d="M120 96H269" color={SOFT} dash /><Size from={[120, 182]} to={[276, 182]} gap={-1}>2R</Size>{done && <><Force at={[268, 78]} dir={180} len={60} color={INK} /><Note x={210} y={64} at="start" color={INK} size={13}>36 N, whole ball</Note><Force at={[284, 96]} dir={0} len={22} color={GOOD}>8 N</Force></>}</>}
    </Stage>
  ),
  "inside-two-shells": (p) => (
    <Stage {...p} label="Two thin shells with the same centre: mass M at R, mass 3M at 2R" height={206} answer="0 · 4/9 · 1 · 1/4: only the mass inside counts">
      {(t, done) => <>{[[88, "3M, 2R"], [44, "M, R"]].map(([r]) => <circle key={r} cx="130" cy="103" r={r} stroke={LINE} strokeWidth="3" />)}<Note x={130} y={52} size={13}>M</Note><Note x={130} y={28} size={13}>3M</Note>{[[22, "P", "0"], [66, "Q", "4/9"], [92, "R", "1"], [176, "S", "1/4"]].map(([r, name, v]) => <g key={name}><Dot x={130 + r} y={103} r={5} color={done ? GOOD : HOT} /><Note x={130 + r + (name === "R" ? 10 : 0)} y={125} size={13} color={INK}>{name}</Note>{done && <Note x={130 + r + (name === "R" ? 12 : 0)} y={92} size={13} color={GOOD}>{v}</Note>}</g>)}<Dot x={130} y={103} r={2.5} color={LINE} /></>}
    </Stage>
  ),
  "the-point-of-no-pull": (p) => (
    <Stage {...p} label="Two planets with the masses M and 9M, 40 000 km apart. A probe flies from one to the other." seconds={3.4} height={150} answer="1/x² = 9/(40 − x)²: x = 10 thousand km">
      {(t, done) => {
        const x = done ? 80 + 60 * (1 - (1 - clamp(t / 1.8)) ** 2) + 140 * clamp((t - 1.9) / 1.5) ** 2 : 100;
        return <>{planet(80, 72, 15, "M")}{planet(320, 72, 40, "9M")}<Line d="M96 72H280" color={SOFT} dash /><path d={`M${x + 8} 72L${x - 7} 66V78Z`} fill={HOT} /><Size from={[80, 130]} to={[320, 130]} gap={0}>40 000 km</Size>{done && <><Line d="M140 56v32" color={GOOD} /><Note x={140} y={48} color={GOOD}>no pull</Note></>}</>;
      }}
    </Stage>
  ),
  "three-stars-on-a-circle": (p) => (
    <Stage {...p} label="Three equal stars at the corners of a triangle with equal sides, on a common circle" seconds={6} live height={206} answer="ω² = 3Gm/a³ against 2Gm/a³: 6·√(2/3) = 4.9 years">
      {(t) => { const at = range(3).map((k) => spot(200, 106, 78, t * 1.05 + (k * TAU) / 3 + Math.PI / 2)); return <>{orbit(200, 106, 78)}<Line d={through(at, true)} color={LINE} w={1.5} />{at.map(([x, y], k) => <Dot key={k} x={x} y={y} r={9} color={HOT} />)}<Note x={200} y={111}>a</Note></>; }}
    </Stage>
  ),
  "closest-and-farthest": (p) => (
    <Stage {...p} label="A comet on a long ellipse round the Sun: 40 km/s at the nearest point, 5 km/s at the farthest" seconds={6} live height={206} answer="40·1 = 5·r, so r = 8 AU">
      {(t, done) => {
        const [k, e] = [150, 7 / 9];
        const f = (s) => { const q = kepler(e)(s); return [322 + q[0] * k, 103 - q[1] * k]; };
        const [x, y] = f((t / 6) % 1);
        return <><Line d={through(trace((u) => [322 + (Math.cos(u) - e) * k, 103 - Math.sqrt(1 - e * e) * Math.sin(u) * k], 0, TAU, 90), true)} color={SOFT} dash /><Dot x={322} y={103} r={10} color={HOT} /><Dot x={x} y={y} r={5} />{[0, 0.06, 0.12].map((d) => { const [a, b] = f((((t / 6 - d * 0.12) % 1) + 1) % 1); return <Dot key={d} x={a} y={b} r={3 - d * 14} color={LINE} />; })}<Note x={366} y={99} at="start" size={13}>1 AU</Note><Note x={366} y={119} at="start" size={13}>40</Note><Note x={48} y={99} at="end" size={13} color={done ? GOOD : undefined}>{done ? "8 AU" : "?"}</Note><Note x={48} y={119} at="end" size={13}>5 km/s</Note></>;
      }}
    </Stage>
  ),
  "the-tunnel-through-the-earth": (p) => (
    <Stage {...p} label="A planet with two straight tunnels, one through its centre and one beside it" seconds={6} height={210} answer="Along every tunnel the same oscillation: 42 minutes">
      {(t, done) => {
        const s = Math.cos(done ? (t / 6) * TAU : 0);
        return <>{planet(200, 104, 90)}{[[0, INK], [54, HOT]].map(([d, color]) => { const half = Math.sqrt(8100 - d * d); return <g key={d}><Line d={`M${200 - half} ${104 + d}H${200 + half}`} color="var(--stage)" w={12} /><Line d={`M${200 - half} ${98 + d}H${200 + half}M${200 - half} ${110 + d}H${200 + half}`} color={SOFT} w={1.4} /><Ball x={200 - half * s} y={104 + d} r={6} color={color} /></g>; })}<Dot x={200} y={104} r={3} color={LINE} /><Note x={200} y={146} size={13}>42 min</Note><Note x={200} y={90} size={13} color={done ? GOOD : undefined}>{done ? "42 min" : "?"}</Note></>;
      }}
    </Stage>
  ),
  "a-satellite-in-thin-air": (p) => (
    <Stage {...p} label="A satellite loses a little energy to the thin air and slowly comes down" seconds={6} live height={206} answer="P, Q, S: faster, lower, shorter rounds">
      {(t) => {
        const r = (s) => 92 - s * 6;
        const a = (s) => 1.4 * s + 0.11 * s * s;
        return <>{planet(200, 104, 46)}<Line d={through(trace((s) => spot(200, 104, r(s), a(s)), 0, t, 120))} color={SOFT} /><Dot x={spot(200, 104, r(t), a(t))[0]} y={spot(200, 104, r(t), a(t))[1]} r={6} color={HOT} /></>;
      }}
    </Stage>
  ),
  "the-orbit-that-stands-still": (p) => (
    <Stage {...p} label="A satellite that always stays above the same point of the equator, seen from above the pole" seconds={6} live height={210} answer="T/8 means r/4: 6.6/4 = 1.65 R">
      {(t, done) => {
        const w = done ? 4 : 0.8;
        const [x, y] = spot(200, 105, done ? 26 : 92, t * w);
        const [px, py] = spot(200, 105, 16, t * w);
        return <>{done && orbit(200, 105, 26, GOOD)}{orbit(200, 105, 92)}{planet(200, 105, 16)}<Line d={`M${px} ${py}L${x} ${y}`} color={SOFT} /><Dot x={px} y={py} r={3} color={HOT} /><Dot x={x} y={y} r={5.5} /><Note x={278} y={30} at="start" size={13}>6.6R, one day</Note>{done && <Note x={278} y={180} at="start" size={13} color={GOOD}>⅛ day</Note>}</>;
      }}
    </Stage>
  ),
  "meeting-again-in-the-sky": (p) => (
    <Stage {...p} label="Two satellites in the same direction, 3 h and 8 h for a round. They start above each other." seconds={5} height={206} answer="1/T = 1/3 − 1/8 = 5/24, so T = 4.8 h">
      {(t, done) => {
        const h = done ? Math.min(4.8, t * 1.08) : 0;
        const [a, b] = [spot(200, 104, 48, (h / 3) * TAU + 0.6), spot(200, 104, 92, (h / 8) * TAU + 0.6)];
        return <>{orbit(200, 104, 48)}{orbit(200, 104, 92)}{planet(200, 104, 18)}{(h === 0 || h === 4.8) && <Line d={`M200 104L${b[0]} ${b[1]}`} color={h ? GOOD : SOFT} dash />}<Dot x={a[0]} y={a[1]} r={6} color={HOT} /><Dot x={b[0]} y={b[1]} r={6} /><Note x={200} y={172} size={13}>3 h</Note><Note x={306} y={32} at="start" size={13}>8 h</Note>{done && <Note x={376} y={196} at="end" color={GOOD}>{h.toFixed(1)} h</Note>}</>;
      }}
    </Stage>
  ),
  "launched-from-the-equator": (p) => (
    <Stage {...p} label="A body on a planet of radius 5000 km, and a circular orbit 5000 km above the ground" seconds={4} height={206} answer="mgR − mgR/4 = ¾·4 GJ = 3 GJ">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2)) : 0;
        const a = Math.PI / 2 - s * 1.4 - Math.max(0, t - 2) * (done ? 0.8 : 0);
        const [x, y] = spot(200, 104, mix(46, 92, s), a);
        return <>{orbit(200, 104, 92)}{planet(200, 104, 46, "5000 km")}{done && <Line d={through(trace((v) => spot(200, 104, mix(46, 92, soft(v)), Math.PI / 2 - soft(v) * 1.4), 0, clamp(t / 2)))} color={GOOD} dash />}<Ball x={x} y={y} r={6} /><Note x={300} y={36} at="start" size={13}>5000 km up</Note><Note x={64} y={36} size={13}>100 kg</Note></>;
      }}
    </Stage>
  ),
  "ring-and-point": (p) => (
    <Stage {...p} label="A small body on the axis of a thin heavy ring" seconds={4} live height={190} answer="x/(R² + x²)^(3/2) is largest at x = R/√2">
      {(t, done) => {
        const x = done ? 170 * clamp(t / 3.6) : 95 + 75 * Math.sin(t * 1.57);
        const f = (v) => v / (70 * 70 + v * v) ** 1.5;
        return <><ellipse cx="80" cy="96" rx="20" ry="70" stroke={INK} strokeWidth="4" /><Line d="M80 96H376" color={SOFT} dash /><Line d="M80 96V26" color={SOFT} /><Note x={90} y={66} at="start" size={13}>R</Note>{done && <><Line d={through(trace((v) => [80 + v, 186 - f(v) * 2.4e5 * 0.9], 0, Math.max(1, x)))} /><Line d={`M${80 + 49.5} 88v90`} color={GOOD} dash /><Note x={134} y={84} at="start" color={GOOD} size={13}>R/√2</Note></>}<Ball x={80 + x} y={96} r={8} /><Force at={[70 + x, 96]} dir={180} len={f(x) * 6e5 * 0.4} /></>;
      }}
    </Stage>
  ),
  "two-bodies-fall-together": (p) => (
    <Stage {...p} label="Two bodies of 1 kg and 3 kg attract each other. The lighter one has 6 cm/s." seconds={3} height={130} answer="3 kg moves with 2 cm/s: together 8 cm/s">
      {(t, done) => {
        const s = done ? Math.min(1, t / 2.7) ** 2 : 0.12;
        const [a, b] = [70 + s * 150, 330 - s * 50];
        return <><Line d="M40 64H360" color={SOFT} dash /><Ball x={a} y={64} r={13} size={11}>1</Ball><Ball x={b} y={64} r={20} color={INK}>3</Ball><Force at={[a + 16, 40]} dir={0} len={20 + s * 40}>{s < 0.2 ? "6 cm/s" : ""}</Force><Force at={[b - 20, 34]} dir={180} len={done ? 8 + s * 14 : 16} color={done ? GOOD : INK}>{done ? "2 cm/s" : "?"}</Force><Line d="M257 58v12" color={done ? GOOD : "none"} /></>;
      }}
    </Stage>
  ),
  "gravity-on-a-hill-of-ore": (p) => (
    <Stage {...p} label="A ball of ore with a radius of 300 m, its centre 500 m under level ground. A point on the ground lies 1200 m to the side." height={196} answer="50·(500/1300)³ = 2.84 units">
      {(t, done) => <><Line d="M20 40H384" w={2.6} />{planet(100, 130, 48, "ore")}<Line d="M100 130V40" color={SOFT} dash /><Dot x={100} y={40} r={5} /><Dot x={316} y={40} r={5} color={HOT} /><Line d="M100 130L316 40" color={done ? GOOD : SOFT} dash /><Size from={[112, 22]} to={[308, 22]} gap={0}>1200 m</Size><Note x={108} y={72} at="start" size={13}>500 m</Note><Note x={100} y={24} size={13}>50</Note>{done && <><Note x={222} y={104} at="start" color={GOOD}>1300 m</Note><Force at={[316, 44]} dir={-90} len={30} color={GOOD}>2.84</Force></>}</>}
    </Stage>
  ),
  "jumping-off-for-good": (p) => (
    <Stage {...p} label="Somebody jumps 0.5 m high on the Earth, and jumps off a small asteroid" seconds={3.4} height={190} answer="√10 m/s = 11.2 km/s · R/6400: R = 1.81 km">
      {(t, done) => {
        const s = done ? t : 0;
        const person = (x, y, h) => <g stroke={INK} strokeWidth="2.2"><circle cx={x} cy={y - h * 0.88} r={h * 0.12} fill={INK} stroke="none" /><path d={`M${x} ${y - h * 0.74}V${y - h * 0.42}M${x - 5} ${y}L${x} ${y - h * 0.42}L${x + 5} ${y}M${x - 9} ${y - h * 0.9}L${x} ${y - h * 0.68}L${x + 9} ${y - h * 0.9}`} /></g>;
        const up = Math.max(0, 1 - (1 - (s % 1.6) / 0.8) ** 2) * 18;
        return <><Line d="M20 160H170" w={2.4} />{person(95, 158 - up, 44)}<Size from={[134, 158]} to={[134, 138]} gap={9}>0.5 m</Size><Note x={95} y={182} size={13}>Earth</Note><path d="M246 140Q240 112 274 106Q306 98 332 116Q352 136 330 158Q296 176 262 164Q246 156 246 140Z" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" />{person(290 + s * 10, 103 - s * 15 + (s ? 0 : 1), 34)}<Note x={292} y={142} size={13}>R = ?</Note></>;
      }}
    </Stage>
  ),
  "which-way-to-aim": (p) => (
    <Stage {...p} label="Two bodies leave a planet with the escape speed, one straight up and one at an angle" seconds={4} height={200} answer="I: false, only the speed counts. II: true, v ~ R√ρ">
      {(t, done) => {
        const s = done ? t * 24 : 0;
        return <>{planet(200, 214, 90)}<Ball x={200} y={117 - s} r={6} /><Ball x={234 + s * 0.98} y={126 - s * 0.34 + s * s * 0.0006} r={6} color={INK} />{!done ? <><Force at={[200, 112]} dir={90} len={44} /><Force at={[236, 122]} dir={30} len={44} color={INK} /></> : <><Line d={`M200 117V${117 - s}`} color={GOOD} dash /><Line d={through(trace((v) => [234 + v * 0.98, 126 - v * 0.34 + v * v * 0.0006], 0, s))} color={GOOD} dash /></>}</>;
      }}
    </Stage>
  ),
  "a-short-push-forwards": (p) => (
    <Stage {...p} label="A satellite on a circular orbit of radius r gets a short push forwards" seconds={6} height={216} answer="A and C: farthest point 3r, slowest there: v/√6">
      {(t, done) => {
        // v² = 3/2 of the circle: a = 2r, e = 1/2
        const [cx, cy, r] = [250, 108, 52];
        const s = done ? clamp((t - 0.4) / 5.4) : 0;
        const f = (v) => { const q = kepler(0.5)(v); return [cx + q[0] * 2 * r, cy - q[1] * 2 * r]; };
        const [x, y] = f(s);
        return <>{orbit(cx, cy, r)}{planet(cx, cy, 13, "", HOT)}{done && <Line d={through(trace(f, 0, s, 90))} color={GOOD} />}<Dot x={x} y={y} r={6} />{!done && <Force at={[cx + r, cy]} dir={90} len={50}>push</Force>}<Note x={cx + 24} y={cy + 18} size={13}>r</Note>{done && s > 0.5 && <Note x={cx - 3 * r + 12} y={cy + 5} at="start" color={GOOD}>3r</Note>}</>;
      }}
    </Stage>
  ),
  "falling-into-the-sun": (p) => (
    <Stage {...p} label="The Earth is stopped on its orbit and falls straight into the Sun" seconds={5} height={206} answer="Half a round on a flat ellipse: 365/(4√2) = 64.5 days">
      {(t, done) => {
        const s = done ? clamp(t / 4.6) : 0;
        const x = 134 + 74 * fallen(s);
        return <>{orbit(120, 104, 88)}<Line d="M120 104H208" color={SOFT} dash /><Dot x={120} y={104} r={14} color={HOT} /><Ball x={x} y={104} r={7} color={INK} />{done && <Note x={300} y={60} at="start" color={GOOD}>{(64.5 * s).toFixed(0)} days</Note>}<Note x={120} y={190} size={13}>one round: 365 days</Note></>;
      }}
    </Stage>
  ),
  "a-planet-with-a-dense-core": (p) => (
    <Plot {...p} label="A planet whose density falls with the distance: ρ = k/r" x={[0, 2]} y={[0, 1.15]} box={[190, 28, 340, 150]} names={["r", "field"]} xt={[[1, "R"]]} yt={[]} height={176} answer="A, B, C: mass grows with r², so the field is constant" then={{ curves: [[() => 1, { from: 0, to: 1, color: GOOD }], [(r) => 1 / r / r, { from: 1, to: 2 }]] }}>
      {() => <>{range(26).map((i) => <circle key={i} cx="92" cy="92" r={3 + i * 2.6} stroke={HOT} strokeWidth="2.7" strokeOpacity={Math.min(0.9, 1.7 / (i + 1.6))} />)}<circle cx="92" cy="92" r="70" stroke={LINE} strokeWidth="2" /></>}
    </Plot>
  ),
  "just-missing-the-planet": (p) => (
    <Stage {...p} label="A meteorite comes from far away at 6 km/s. Without gravity it would pass the centre at the distance b." seconds={3.6} height={200} answer="6·b = 10·5000, so b = 8333 km">
      {(t, done) => {
        // e = 1 + 2(v∞/ve)² = 2.125: a hyperbola that touches the ground at its nearest point
        const e = 2.125;
        const R = 42;
        const turn = Math.PI - Math.acos(1 / e);
        const f = (a) => { const r = (R * (1 + e)) / (1 + e * Math.cos(a)); const b = turn - a; return [270 - r * Math.cos(b), 116 - r * Math.sin(b)]; };
        const s = mix(turn - 0.32, 0, clamp(t / 3.2) ** 0.8);
        const start = f(turn - 0.32);
        return <><Line d="M20 116H380" color={SOFT} dash /><Line d={`M20 ${116 - R * 1.667}H380`} color={SOFT} dash />{planet(270, 116, R, "5000 km")}{done && <Line d={through(trace(f, turn - 0.32, s, 80))} color={GOOD} />}<Ball x={done ? f(s)[0] : start[0]} y={done ? f(s)[1] : 116 - R * 1.667} r={6} />{!done && <Force at={[start[0] + 8, 116 - R * 1.667]} dir={0} len={38} dy={-13} dx={-36}>6 km/s</Force>}<Size from={[196, 116]} to={[196, 116 - R * 1.667]} gap={9}>b</Size></>;
      }}
    </Stage>
  ),
  "when-a-star-blows-up": (p) => (
    <Stage {...p} label="Two stars circle round each other, one three times as heavy as the other. The heavy one explodes." seconds={5} live height={206} answer="More than half of 4 parts must go: 2 of 3 = 66.7 %">
      {(t, done) => {
        const a = Math.min(t, done ? 2 : 99) * 1.6;
        const gone = done ? Math.max(0, t - 2) : 0;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const one = [200 + 78 * c - s * 78 * 1.6 * gone * 0.3, 104 - 78 * s - c * 78 * 1.6 * gone * 0.3];
        const two = [200 - 26 * c + s * 26 * 1.6 * gone * 0.3, 104 + 26 * s + c * 26 * 1.6 * gone * 0.3];
        return <>{!gone && orbit(200, 104, 78)}{!gone && orbit(200, 104, 26)}{gone > 0 && gone < 2.6 && <circle cx={200 - 26 * c} cy={104 + 26 * s} r={gone * 80} stroke={HOT} strokeWidth="2" strokeOpacity={Math.max(0, 1 - gone / 2.4)} />}<Ball x={one[0]} y={one[1]} r={10} size={11} color={INK}>1</Ball><Ball x={two[0]} y={two[1]} r={gone ? 10 : 17} size={gone ? 11 : 13}>{gone ? "1" : "3"}</Ball></>;
      }}
    </Stage>
  ),
  "the-hollow-planet": (p) => (
    <Stage {...p} label="A thin shell with two small holes. A body is let go at the distance 2R from its centre." seconds={6} height={176} answer="A, B, C: no force inside, so the same speed there">
      {(t, done) => {
        const x = done ? shell(Math.min(5.9, t))[0] : 2;
        return <><Line d="M40 88H360" color={SOFT} dash /><Line d={`M${200 + 72 * Math.cos(0.12)} ${88 - 72 * Math.sin(0.12)}A72 72 0 0 0 ${200 - 72 * Math.cos(0.12)} ${88 - 72 * Math.sin(0.12)}M${200 + 72 * Math.cos(0.12)} ${88 + 72 * Math.sin(0.12)}A72 72 0 0 1 ${200 - 72 * Math.cos(0.12)} ${88 + 72 * Math.sin(0.12)}`} w={4} /><Dot x={200} y={88} r={3} color={LINE} /><Ball x={200 + x * 72} y={88} r={7} />{!done && <Size from={[200, 170]} to={[344, 170]} gap={0}>2R</Size>}<Note x={200} y={50} size={13}>M, R</Note></>;
      }}
    </Stage>
  ),
  "from-the-pole-to-the-equator": (p) => (
    <Stage {...p} label="A body is shot from the pole at 45° to the ground and lands on the equator" seconds={4} height={206} answer="The ellipse has the half axis R: v = √(gR) = 8 km/s">
      {(t, done) => {
        // At 45° with v² = gR the half axis is R and the path is an ellipse with e = 1/√2
        const R = 74;
        const [cx, cy] = [180, 128];
        const e = Math.SQRT1_2;
        const f = (a) => { const r = (R * (1 - e * e)) / (1 - e * Math.cos(a)); return spot(cx, cy, r, Math.PI / 4 + a); };
        const s = done ? mix(Math.PI / 4, -Math.PI / 4, clamp(t / 3.6)) : Math.PI / 4;
        const [x, y] = f(s);
        return <>{planet(cx, cy, R)}<Line d={`M${cx} ${cy}V${cy - R}M${cx} ${cy}H${cx + R}`} color={SOFT} dash />{done ? <Line d={through(trace(f, Math.PI / 4, s))} color={GOOD} /> : <><Line d={`M${cx - 40} ${cy - R}H${cx + 70}`} color={SOFT} /><Force at={[cx, cy - R]} dir={45} len={48} /><Angle at={[cx, cy - R]} from={0} to={45} r={24}>45°</Angle></>}<Ball x={x} y={y} r={6} color={INK} /><Note x={cx + R + 10} y={cy + 20} at="start" size={13}>equator</Note><Note x={cx - 12} y={cy - R - 8} at="end" size={13}>pole</Note></>;
      }}
    </Stage>
  ),
  "a-rope-between-two-satellites": (p) => (
    <Stage {...p} label="Two satellites joined by a rope that always points to the centre of the Earth" seconds={6} live height={200} answer="T = 3mω²·100 m = 0.0432 N = 43.2 mN">
      {(t) => {
        const a = 2.3 - t * 0.27;
        const [p1, p2] = [spot(200, 240, 136, a), spot(200, 240, 206, a)];
        return <>{orbit(200, 240, 171)}{planet(200, 240, 96)}<Line d={through([p1, p2])} color={HOT} w={2.4} />{[p1, p2].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${90 - (a * 360) / TAU})`}><rect x="-8" y="-6" width="16" height="12" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><path d="M-20 0H-8M8 0H20M-20 -4v8M20 -4v8" stroke={INK} strokeWidth="2" /></g>)}<Note x={24} y={30} at="start" size={13}>200 m, 100 kg each</Note></>;
      }}
    </Stage>
  ),
};

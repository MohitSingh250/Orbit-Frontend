import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Angle, Ball, Charge, Field, Force, Magnet, Size, Slope, Wire } from "../things";
import { Graph, Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, follow, mix, onSlope, rad, range, soft, through, trace } from "../math";

const { sin, cos, PI, exp, max, min, floor } = Math;
/** A screw line along the picture: `z` gives the way after `n` turns. */
const screw = (z, r, turns, y = 92, tilt = 0.3) => trace((n) => [z(n) + r * tilt * sin(n * TAU), y - r * cos(n * TAU)], 0, max(0.02, turns), Math.ceil(max(4, turns * 40)));
// The electron beside the long wire: ln r = sin φ, lengths in cm
const beside = follow([0, 0], ([phi, z], d) => [phi + d, z + exp(sin(phi)) * sin(phi) * d], PI, 0.01);

export default {
  "what-a-magnetic-field-cannot-do": (p) => (
    <Stage {...p} label="A proton flies into an even magnetic field, at right angles to it" seconds={4} height={196} answer="Always at right angles to v: only the direction turns">
      {(t, done) => { const a = done ? max(0, t - 0.6) * 2.1 : 0; const [x, y] = !done || t < 0.6 ? [done ? 40 + 160 * (t / 0.6) : 60, 166] : [200 + 66 * sin(a), 100 + 66 * cos(a)]; return <><Field x={110} y={10} w={270} h={176} nx={9} ny={6} />{done && t > 0.6 && <Line d={through(trace((b) => [200 + 66 * sin(b), 100 + 66 * cos(b)], 0, min(a, TAU), 60))} color={GOOD} />}<Charge x={x} y={y} r={9} /><Force at={[x + 11 * cos(a), y - 11 * sin(a)]} dir={(a * 180) / PI} len={38} color={INK}>v</Force>{done && t > 0.6 && <Force at={[x - 11 * sin(a), y - 11 * cos(a)]} dir={90 + (a * 180) / PI} len={26} color={HOT} />}</>; }}
    </Stage>
  ),
  "one-turn-or-two": (p) => (
    <Stage {...p} label="A piece of wire bent into one turn, and the same piece bent into two turns" height={170} answer="Twice the turns, half the radius: 4 times, 8 µT">
      {(t, done) => <><Ring x={120} y={82} r={62} color={HOT} w={3} /><Ring x={286} y={82} r={32} color={HOT} w={3} /><Ring x={290} y={78} r={32} color={HOT} w={3} /><Dot x={120} y={82} r={4} /><Dot x={288} y={80} r={4} /><Note x={120} y={108} color={INK}>2 µT</Note><Note x={288} y={136} color={done ? GOOD : INK}>{done ? "8 µT" : "?"}</Note></>}
    </Stage>
  ),
  "proton-and-alpha-particle": (p) => (
    <Stage {...p} label="A proton and an alpha particle with the same energy in the same field" seconds={4} height={190} answer="r = √(2mE)/(qB): √4/2 = 1, so 10 cm too">
      {(t, done) => <>{[[110, 1, "p", 9], [290, 0.5, "α", 14]].map(([x, w, name, r], i) => { const a = done ? t * 2.4 * w : 0; return <g key={name}><Field x={x - 82} y={14} w={164} h={156} nx={5} ny={5} />{(done || !i) && <Ring x={x} y={92} r={58} color={i ? GOOD : SOFT} dash={!i} w={1.6} />}<Charge x={x + 58 * sin(a)} y={92 + 58 * cos(a)} r={r} /><Force at={[x + 58 * sin(a) + (r + 2) * cos(a), 92 + 58 * cos(a) - (r + 2) * sin(a)]} dir={(a * 180) / PI} len={30} color={INK} />{!done && <Note x={x + 6} y={136} color={INK}>{name}</Note>}{!i && <Note x={x} y={96} size={13} clear>10 cm</Note>}</g>; })}</>}
    </Stage>
  ),
  "the-line-without-a-field": (p) => (
    <Stage {...p} label="Two long wires 10 cm apart with 10 A and 15 A in the same direction" seconds={3.4} height={170} answer="10/x = 15/(10 − x), so x = 4 cm">
      {(t, done) => { const s = done ? mix(1.6, 4, soft(clamp(t / 2.8))) : 0; const x = 70 + s * 26; return <><Line d="M70 80H330" color={SOFT} dash /><Wire x={70} y={80} r={13} /><Wire x={330} y={80} r={16} /><Note x={70} y={46} color={INK}>10 A</Note><Note x={330} y={46} color={INK}>15 A</Note>{done ? <><Force at={[x, 80]} dir={90} len={min(58, 130 / s)} color={HOT} /><Force at={[x, 80]} dir={-90} len={min(58, 195 / (10 - s))} color={INK} /><Dot x={x} y={80} color={GOOD} /><Size from={[70, 142]} to={[x, 142]} gap={-13} color={GOOD}>{s.toFixed(s === 4 ? 0 : 1)} cm</Size></> : <Size from={[70, 130]} to={[330, 130]} gap={-13}>10 cm</Size>}</>; }}
    </Stage>
  ),
  "straight-through": (p) => (
    <Stage {...p} label="Electrons fly to the right through an electric field that points up" seconds={4} height={176} answer="E pulls them down, B out of the page lifts them: +z">
      {(t, done) => <><Line d="M90 24H330" color={INK} w={5} /><Line d="M90 152H330" color={HOT} w={5} />{range(6).map((i) => <Arrow key={i} from={[110 + i * 40, 146]} to={[110 + i * 40, 32]} color={SOFT} w={1.6} />)}{done && <Field x={90} y={30} w={240} h={116} nx={6} ny={3} out color={GOOD} />}{range(done ? 6 : 1).map((i) => { const x = done ? 30 + ((t * 70 + i * 60) % 350) : 50; return <g key={i}><Charge x={x} y={88} sign={-1} r={8} />{done && i === 0 && x > 95 && x < 320 && <><Force at={[x, 98]} dir={-90} len={26} color={INK} /><Force at={[x, 78]} dir={90} len={26} color={GOOD} /></>}</g>; })}<Note x={346} y={60} at="start" size={13}>E</Note>{!done && <Force at={[60, 88]} dir={0} len={34} color={INK}>v</Force>}<Arrow from={[22, 166]} to={[52, 166]} color={LINE} w={1.4} /><Arrow from={[22, 166]} to={[22, 136]} color={LINE} w={1.4} /><Note x={58} y={170} at="start" size={12}>x</Note><Note x={22} y={130} size={12}>y</Note></>}
    </Stage>
  ),
  "a-bent-magnet": (p) => (
    <Stage {...p} label="A thin straight bar magnet is bent into a half circle" seconds={3.4} height={170} answer="The poles are 2/π as far apart: 3.14·2/π = 2">
      {(t, done) => { const s = done ? soft(clamp(t / 2.6)) : 0; const L = 260; const half = max(0.001, (PI / 2) * s); const r = L / 2 / half; const at = (u) => (s < 0.01 ? [200 + (u * L) / 2, 120] : [200 + r * sin(u * half), 120 - 70 * s + (r - r * cos(u * half)) - 0]); const pts = trace(at, -1, 1, 60).map(([x, y]) => [x, y]); return <><Line d={through(pts.slice(0, 31))} color={INK} w={9} strokeLinecap="butt" /><Line d={through(pts.slice(30))} color={HOT} w={9} strokeLinecap="butt" /><Note x={pts[0][0]} y={pts[0][1] + 24} color={INK}>S</Note><Note x={pts[60][0]} y={pts[60][1] + 24} color={HOT}>N</Note>{done && s === 1 && <Size from={[pts[0][0] + 12, pts[0][1]]} to={[pts[60][0] - 12, pts[0][1]]} color={GOOD}>2/π of the length</Size>}</>; }}
    </Stage>
  ),
  "a-wire-like-a-u": (p) => (
    <Stage {...p} label="A long wire bent into a U: two straight parts and a half circle of 10 cm around O" seconds={4} live height={186} answer="½ ring 15.7 µT + two half wires 10 µT = 25.7 µT">
      {(t, done) => { const path = [[20, 28], [210, 28], ...trace((a) => [210 + 64 * sin(a), 92 - 64 * cos(a)], 0, PI, 30), [20, 156]]; return <><Line d={through(path)} color={LINE} w={4} />{range(14).map((i) => { const s = ((i / 14 + t * 0.06) % 1) * 581; const [x, y] = s < 190 ? [20 + s, 28] : s < 391 ? [210 + 64 * sin((s - 190) / 64), 92 - 64 * cos((s - 190) / 64)] : [210 - (s - 391), 156]; return <Dot key={i} x={x} y={y} r={3} color={HOT} />; })}<Dot x={210} y={92} r={4.5} color={done ? GOOD : INK} /><Note x={200} y={88} at="end" color={INK}>O</Note><Line d="M210 92H274" color={SOFT} dash /><Note x={242} y={84} size={13}>10 cm</Note><Note x={90} y={50} size={13}>5 A</Note>{done && <Wire x={210} y={92} out={false} r={9} color={GOOD} />}</>; }}
    </Stage>
  ),
  "square-instead-of-circle": (p) => (
    <Stage {...p} label="A wire ring with a current, and the same wire bent into a square" height={176} answer="8√2/π² = 1.15 times: 115 µT">
      {(t, done) => <><Ring x={110} y={88} r={64} color={HOT} w={3} /><rect x={290 - 50.3} y={88 - 50.3} width="100.6" height="100.6" stroke={HOT} strokeWidth="3" /><Dot x={110} y={88} r={4} /><Dot x={290} y={88} r={4} /><Note x={110} y={112} color={INK}>100 µT</Note><Note x={290} y={112} color={done ? GOOD : INK}>{done ? "115 µT" : "?"}</Note></>}
    </Stage>
  ),
  "a-short-visit-to-the-field": (p) => (
    <Stage {...p} label="A particle flies at right angles into a strip of field 5 cm wide. The radius of its path is 10 cm." seconds={3.6} height={196} answer="sin θ = 5/10: 30° at 5·10⁵ rad/s take 1.05 µs">
      {(t, done) => { const w = 110; const R = 220; const s = done ? t * 100 : 0; const arc = R * rad(30); const [x, y] = s < 110 ? [50 + s, 150] : s < 110 + arc ? [160 + R * sin((s - 110) / R), 150 - R + R * cos((s - 110) / R)] : [270 + (s - 110 - arc) * cos(rad(30)), 150 - R * (1 - cos(rad(30))) - (s - 110 - arc) * 0.5]; return <><rect x="160" y="10" width={w} height="176" fill={HOT} fillOpacity="0.07" stroke={SOFT} strokeWidth="1.6" /><Field x={160} y={12} w={w} h={172} nx={4} ny={6} />{done && <Line d={`M50 150H${min(160, x)}${s > 110 ? through(trace((a) => [160 + R * sin(a), 150 - R + R * cos(a)], 0, min(rad(30), (s - 110) / R), 20)) : ""}${s > 110 + arc ? `L${x} ${y}` : ""}`} color={GOOD} />}<Charge x={x} y={y} r={8} />{!done && <Force at={[60, 150]} dir={0} len={44} color={INK} />}<Size from={[160, 176]} to={[270, 176]} gap={12}>5 cm</Size></>; }}
    </Stage>
  ),
  "along-the-screw": (p) => (
    <Stage {...p} label="A proton on a screw line with a radius of 4 cm. Each turn takes it 6π cm along the field." seconds={4} height={176} answer="4·10⁵ round, 3·10⁵ along: 5·10⁵ m/s">
      {(t, done) => { const n = done ? 3 * clamp(t / 3.6) : 3; const pts = screw((k) => 40 + k * 104, 46, n, 92, 0.55); const [x, y] = pts[pts.length - 1]; return <>{[30, 154].map((v) => <Arrow key={v} from={[20, v]} to={[384, v]} color={SOFT} w={1.6} />)}<Line d="M20 92H384" color={SOFT} dash /><Line d={through(pts)} color={HOT} />{done && <Charge x={x} y={y} r={8} />}{(!done || n === 3) && <Size from={[40, 146]} to={[144, 146]} gap={-3}>6π cm</Size>}<Note x={376} y={22} at="end" size={13}>B</Note></>; }}
    </Stage>
  ),
  "a-wire-with-a-curve": (p) => (
    <Stage {...p} label="A wire on a curve from (0, 0) to (3, 4) with 2 A in an even field" height={200} answer="Only the straight way counts: 0.5·2·5 = 5 N">
      {(t, done) => { const at = (x, y) => [130 + x * 40, 180 - y * 40]; return <><Field x={90} y={6} w={250} h={186} nx={8} ny={6} />{range(5).map((i) => <g key={i}><Line d={`M${at(i, 0).join(" ")}v5M${at(0, i).join(" ")}h-5`} /></g>)}<Line d="M130 14V180H330" w={1.5} /><path d={`M130 180C${at(2.4, -0.4).join(" ")} ${at(-0.6, 3.6).join(" ")} ${at(3, 4).join(" ")}`} stroke={HOT} strokeWidth="3" /><Dot x={130} y={180} r={4} /><Dot x={at(3, 4)[0]} y={at(3, 4)[1]} r={4} /><Note x={at(3, 4)[0] + 10} y={at(3, 4)[1] + 4} at="start" color={INK} clear>(3, 4)</Note>{done && <><Line d={through([at(0, 0), at(3, 4)])} color={GOOD} dash /><Note x={at(1.7, 2)[0] + 8} y={at(1.7, 2)[1] + 6} at="start" color={GOOD} clear>5 m</Note></>}</>; }}
    </Stage>
  ),
  "a-square-next-to-a-wire": (p) => (
    <Stage {...p} label="A long wire with 20 A and a square loop of 10 cm with 10 A, 10 cm away" height={196} answer="40 µN on the near side − 20 µN on the far side = 20 µN">
      {(t, done) => <><Line d="M90 10V186" color={HOT} w={4} /><Arrow from={[90, 60]} to={[90, 40]} color={HOT} w={4} /><Note x={78} y={56} at="end" color={HOT}>20 A</Note><rect x="180" y="53" width="90" height="90" stroke={INK} strokeWidth="3" /><Arrow from={[180, 104]} to={[180, 84]} color={INK} w={3} /><Note x={225} y={102} color={INK}>10 A</Note>{done ? <><Force at={[178, 116]} dir={180} len={54} color={GOOD}>{""}</Force><Force at={[272, 98]} dir={0} len={27} color={HOT} /><Note x={134} y={136} color={GOOD} size={13}>40 µN</Note><Note x={306} y={102} at="start" color={HOT} size={13}>20 µN</Note></> : <><Size from={[90, 166]} to={[180, 166]} gap={-13}>10 cm</Size><Size from={[180, 166]} to={[270, 166]} gap={-13}>10 cm</Size></>}</>}
    </Stage>
  ),
  "a-cable-with-a-jacket": (p) => (
    <Stage {...p} label="A solid wire of radius 1 cm inside a thin tube of radius 3 cm. The tube carries the current back." height={190} answer="¼, 1, ½ and 0 times B₀">
      {(t, done) => <><circle cx="86" cy="95" r="24" stroke={HOT} strokeWidth="2.2" fill={HOT} fillOpacity="0.3" /><Ring x={86} y={95} r={72} color={INK} w={4} /><circle cx="86" cy="95" r="3" fill={HOT} />{range(8).map((i) => { const [x, y] = [86 + 72 * cos(i * 0.785), 95 + 72 * sin(i * 0.785)]; return <Line key={i} d={`M${x - 2.6} ${y - 2.6}l5.2 5.2M${x + 2.6} ${y - 2.6}l-5.2 5.2`} color="var(--stage)" w={1.6} />; })}<Graph x={[0, 4.4]} y={[0, 1.15]} box={[206, 30, 350, 154]} names={["r (cm)", done ? "B / B₀" : "B"]} xt={[1, 2, 3, 4]} yt={done ? [[0.25, "¼"], [0.5, "½"], 1] : []} curves={done ? [[(r) => r, { to: 1 }], [(r) => 1 / r, { from: 1, to: 3 }], [[[3, 1 / 3], [3, 0], [4.4, 0]]]] : []} dots={done ? [[0.25, 0.25, "P", 8, 4, "start", GOOD], [1, 1, "Q", 8, -4, "start", GOOD], [2, 0.5, "R", 8, -4, "start", GOOD], [4, 0, "S", 0, -9, "middle", GOOD]] : []} /></>}
    </Stage>
  ),
  "the-charged-disc-turns": (p) => (
    <Stage {...p} label="A thin charged disc of radius 10 cm turns about its axis" seconds={4} live height={176} answer="m = ¼·QωR² = 10⁻⁶ A m²">
      {(t, done) => <><Line d="M200 12V166" color={SOFT} dash /><ellipse cx="200" cy="110" rx="120" ry="36" stroke={INK} strokeWidth="2.4" fill="var(--bg-tertiary)" />{range(4).flatMap((k) => range(4 + k * 4).map((i) => { const a = t * 1.8 + (i / (4 + k * 4)) * TAU; const r = 22 + k * 28; const [x, y] = [200 + r * cos(a), 110 + r * 0.3 * sin(a)]; return <Line key={`${k}${i}`} d={`M${x - 3.4} ${y}h6.8M${x} ${y - 3.4}v6.8`} color={HOT} w={1.5} />; }))}{done && <Force at={[200, 108]} dir={90} len={72} color={GOOD} w={3}>m</Force>}</>}
    </Stage>
  ),
  "a-wire-with-a-tunnel": (p) => (
    <Stage {...p} label="Cross-section of a thick wire with a round tunnel. The axes are 2 cm apart." height={206} answer="½µ₀J·d is the same everywhere in it: 6.28 mT">
      {(t, done) => <><circle cx="190" cy="103" r="92" stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity="0.16" /><Field x={104} y={18} w={172} h={170} nx={7} ny={7} out color={HOT} /><circle cx="232" cy="103" r="36" stroke={LINE} strokeWidth="2" fill="var(--stage)" /><Dot x={190} y={103} r={3.5} /><Dot x={232} y={103} r={3.5} />{done ? range(3).map((i) => <Arrow key={i} from={[215 + i * 17, 103 + (i === 1 ? 30 : 24)]} to={[215 + i * 17, 103 - (i === 1 ? 30 : 24)]} color={GOOD} />) : <Size from={[190, 103]} to={[232, 103]} gap={12}>2 cm</Size>}</>}
    </Stage>
  ),
  "the-frame-leans-over": (p) => (
    <Stage {...p} label="Three wires of 10 cm form a frame that hangs from its open ends and leans over by 45 degrees in an upright field" seconds={3.4} height={200} answer="B·I·L = 2mg, so I = 0.2/(0.5·0.1) = 4 A">
      {(t, done) => { const a = rad(done ? 45 * (1 - exp(-t * 1.6) * cos(t * 5)) : 45); const at = (x, l) => [150 + x + l * 1.1 * sin(a), 40 + l * cos(a) + x * -0.12]; const [A, B, C, D] = [at(0, 0), at(0, 110), at(100, 110), at(100, 0)]; return <>{range(6).map((i) => <Arrow key={i} from={[40 + i * 62, 190]} to={[40 + i * 62, 14]} color={SOFT} w={1.6} />)}<Line d={`M${A.join(" ")}V160`} color={SOFT} dash /><Line d={through([A, B, C, D])} color={HOT} w={4} /><Dot x={A[0]} y={A[1]} r={5} /><Dot x={D[0]} y={D[1]} r={5} /><Line d={`M${A[0] - 24} ${A[1] + 3}L${D[0] + 24} ${D[1] - 3}`} color={SOFT} dash /><Angle at={A} from={-90} to={-90 + (a * 180) / PI} r={40}>{done ? "" : "45°"}</Angle>{done && <><Force at={[(B[0] + C[0]) / 2, (B[1] + C[1]) / 2]} dir={0} len={56} color={GOOD}>BIL</Force><Force at={[(B[0] + C[0]) / 2, (B[1] + C[1]) / 2]} dir={-90} len={34} color={INK}>2mg</Force></>}</>; }}
    </Stage>
  ),
  "three-kinds-of-materials": (p) => (
    <Stage {...p} label="Rods of a diamagnetic, a paramagnetic and a ferromagnetic material beside a magnet" seconds={3.4} height={190} answer="Dia is pushed out at every temperature: P, Q, R">
      {(t, done) => <>{["dia", "para", "ferro"].map((name, i) => { const s = done ? clamp(t / 3) ** 2 : 0; const x = [170 + 40 * s, 170 - 14 * s, 170 - 62 * clamp(s * 3)][i]; return <g key={name}><Magnet x={66} y={34 + i * 60} w={76} h={24} /><rect x={x} y={24 + i * 60} width="60" height="20" rx="3" stroke={i === 0 && done ? GOOD : LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={294} y={39 + i * 60} at="start" size={13}>{name}magnetic</Note></g>; })}</>}
    </Stage>
  ),
  "two-layers-of-wire": (p) => (
    <Stage {...p} label="A long coil with two layers of wire of 1 mm, cut open" height={170} answer="2000 turns per metre: µ₀·2000·2 A = 5.03 mT">
      {(t, done) => <>{range(20).map((i) => <g key={i}><Wire x={30 + i * 18} y={24} r={8} /><Wire x={30 + i * 18} y={41} r={8} /><Wire x={30 + i * 18} y={129} r={8} out={false} /><Wire x={30 + i * 18} y={146} r={8} out={false} /></g>)}{done ? [70, 85, 100].map((y) => <Arrow key={y} from={[372, y]} to={[28, y]} color={GOOD} />) : <Note x={200} y={90}>2 A in both layers</Note>}</>}
    </Stage>
  ),
  "longer-and-longer-turns": (p) => (
    <Stage {...p} label="A charged particle in an electric and a magnetic field that point the same way. Its first turn takes it 2 cm along." seconds={4.4} height={176} answer="z ~ t²: 1, 4, 9, so the third turn takes 9 − 4 = 5·2 cm">
      {(t, done) => { const n = done ? 3 * clamp(t / 4) : 1; const pts = screw((k) => 34 + k * k * 36, 44, n, 92, 0.5); const [x, y] = pts[pts.length - 1]; return <>{[26, 156].map((v) => <Arrow key={v} from={[14, v]} to={[386, v]} color={SOFT} w={1.6} />)}<Line d={through(pts)} color={HOT} /><Charge x={x} y={y} r={7} />{range(done ? floor(n) : 1).map((i) => <Size key={i} from={[34 + i * i * 36, 148]} to={[34 + (i + 1) ** 2 * 36, 148]} gap={-3} color={i === 2 ? GOOD : LINE}>{[2, 6, 10][i]} cm</Size>)}<Note x={380} y={18} at="end" size={13}>E, B</Note></>; }}
    </Stage>
  ),
  "two-beams-side-by-side": (p) => (
    <Stage {...p} label="Two parallel beams of protons with the same speed" seconds={4} live height={176} answer="Pushed apart: the magnetic pull is v²/c² of the push">
      {(t, done) => <>{[62, 114].map((y) => <g key={y}>{range(8).map((i) => <Charge key={i} x={20 + ((t * 50 + i * 48) % 370)} y={y} r={8} />)}</g>)}<Force at={[362, 88]} dir={0} len={0} />{done && [[62, 1], [114, -1]].map(([y, k]) => <g key={y}><Force at={[180, y - k * 11]} dir={90 * k} len={40} color={GOOD} /><Force at={[230, y + k * 11]} dir={-90 * k} len={12} color={INK} /></g>)}{done && <><Note x={170} y={34} at="end" color={GOOD} size={13}>electric</Note><Note x={244} y={93} at="start" color={INK} size={13} clear>magnetic</Note></>}</>}
    </Stage>
  ),
  "what-can-a-magnetic-field-do": (p) => (
    <Stage {...p} label="A charge at rest in a steady magnetic field, and two parallel wires with currents in the same direction" seconds={3.6} height={176} answer="No force on a charge at rest, and the wires attract">
      {(t, done) => { const s = done ? clamp(t / 3) ** 2 * 22 : 0; return <><Field x={20} y={20} w={150} h={130} nx={5} ny={4} /><Charge x={95} y={85} r={11} /><Note x={95} y={170} size={13}>at rest</Note>{[260 + s, 330 - s].map((x, i) => <g key={i}><Line d={`M${x} 18V152`} color={HOT} w={4} /><Arrow from={[x, 60]} to={[x, 38]} color={HOT} w={4} />{done && <Force at={[x + (i ? -4 : 4), 100]} dir={i ? 180 : 0} len={20} color={GOOD} />}</g>)}</>; }}
    </Stage>
  ),
  "let-go-in-crossed-fields": (p) => (
    <Stage {...p} label="A proton is let go in an electric field that points up and a magnetic field into the page" seconds={5} height={176} answer="A cycloid: up to 2E/B, 2 cm high, at rest again: C">
      {(t, done) => { const a = done ? (t / 4.8) * 2.5 * TAU : 0; const r = 22; const at = (u) => [40 + r * (u - sin(u)), 140 - r * 1.6 * (1 - cos(u))]; const [x, y] = at(a); return <><Field x={20} y={16} w={370} h={140} nx={11} ny={4} />{range(6).map((i) => <Arrow key={i} from={[30 + i * 66, 164]} to={[30 + i * 66, 24]} color={SOFT} w={1.6} />)}{done && <Line d={through(trace(at, 0, max(0.1, a), 140))} color={GOOD} />}<Charge x={x} y={y} r={8} /><Note x={384} y={22} at="end" size={13}>E</Note></>; }}
    </Stage>
  ),
  "zigzag-along-a-border": (p) => (
    <Stage {...p} label="Above a level border the field is B, below it 2B, both into the page. A particle starts at the border." seconds={5} height={196} answer="r along for 1.5πr of way: 1/(1.5π) = 21.2%">
      {(t, done) => {
        const r = 44;
        const s = done ? (t / 4.8) * 5 * 1.5 * PI * r : 0;
        const at = (v) => { const n = floor(v / (1.5 * PI * r)); const u = v - n * 1.5 * PI * r; const x0 = 330 - n * r; return u < PI * r ? [x0 - r + r * cos(u / r), 98 - r * sin(u / r)] : [x0 - 2 * r + (r / 2) * (1 - cos((u - PI * r) / (r / 2))), 98 + (r / 2) * sin((u - PI * r) / (r / 2))]; };
        const [x, y] = at(s);
        return <><rect x="14" y="98" width="372" height="86" fill={HOT} fillOpacity="0.08" /><Field x={14} y={10} w={372} h={84} nx={9} ny={2} /><Field x={14} y={100} w={372} h={84} nx={18} ny={4} /><Line d="M14 98H386" color={LINE} />{done && <Line d={through(trace(at, 0, max(1, s), 260))} color={GOOD} />}<Charge x={x} y={y} r={7} />{!done && <Force at={[330, 88]} dir={90} len={36} color={INK} />}<Note x={34} y={56} color={INK} clear>B</Note><Note x={34} y={146} color={INK} clear>2B</Note></>;
      }}
    </Stage>
  ),
  "the-floating-ring": (p) => (
    <Stage {...p} label="A ring with a current floats above the pole of a magnet. The field makes 30 degrees with the upright direction." seconds={4} height={200} answer="I·2πr·B·sin 30° = mg, so I = 2 A">
      {(t, done) => { const y = done ? 88 + 4 * sin(t * 2.6) * exp(-t * 0.5) : 88; return <><rect x="160" y="132" width="80" height="62" rx="2" stroke={HOT} strokeWidth="2.2" fill={HOT} fillOpacity="0.3" /><Note x={200} y={168} color={INK}>N</Note>{[-1, 1].map((k) => <g key={k}><Arrow from={[200 + k * 58, 132]} to={[200 + k * 104, 52]} color={LINE} w={1.6} /><Arrow from={[200 + k * 30, 128]} to={[200 + k * 52, 46]} color={SOFT} w={1.6} /><Line d={`M${200 + k * 84} ${y}V30`} color={SOFT} dash /></g>)}<Arrow from={[200, 128]} to={[200, 42]} color={SOFT} w={1.6} /><ellipse cx="200" cy={y} rx="84" ry="15" stroke={INK} strokeWidth="4" />{done && [-1, 1].map((k) => <Force key={k} at={[200 + k * 84, y]} dir={90} len={34} color={GOOD} />)}<Note x={292} y={34} at="start" size={13}>30°</Note></>; }}
    </Stage>
  ),
  "lifting-off-the-slope": (p) => (
    <Stage {...p} label="A charged body slides from rest down a smooth slope of 53 degrees in a level magnetic field" seconds={4} height={200} answer="qvB = mg·cos 53° at 4 m/s: s = 16/(2·8) = 1 m">
      {(t, done) => { const u = done ? min(1.22, t / 2.4) : 0; const s = 100 * u * u; const lift = u > 1 ? 500 * (u - 1) ** 2 : 0; const place = onSlope(330, 186, 53, true); const at = place(150 - s * 0.95, 12 + lift); return <><Slope x={330} y={186} w={130} angle={53} flip r={24}>53°</Slope><Field x={14} y={14} w={150} h={100} nx={4} ny={3} /><Ball x={at[0]} y={at[1]} r={11} color={HOT} />{done && u > 0.1 && u <= 1.2 && <Force at={place(150 - s * 0.95, 26 + lift)} dir={37} len={36 * u} color={GOOD} />}{done && u > 1 && <><Dot x={place(55, 0)[0]} y={place(55, 0)[1]} r={5} color={GOOD} /><Note x={place(55, 0)[0] - 12} y={place(55, 0)[1] + 16} at="end" color={GOOD}>1 m</Note></>}</>; }}
    </Stage>
  ),
  "on-the-axis-of-a-ring": (p) => (
    <Plot {...p} label="The field on the axis of a ring with a current, against the distance from its centre" x={[-3, 3]} y={[0, 1.15]} names={["x / R", "B"]} xt={p.done ? [-2, -1, [0.5, "½"], [1.732, "√3"]] : [-2, -1, 1, 2]} curves={[[(x) => (1 + x * x) ** -1.5]]} answer="⅛ at √3 R, steepest at R/2, area µ₀I: A, B, D" then={{ area: [[(x) => (1 + x * x) ** -1.5, -3, 3]], dots: [[0.5, 1.25 ** -1.5, "steepest", 10, -4, "start", GOOD], [1.732, 0.125, "⅛", 4, -10, "start", GOOD]] }} />
  ),
  "the-jumping-wire": (p) => (
    <Stage {...p} label="A wire bracket of 10 g dips into mercury. Its level part is 20 cm long and lies in a field of 0.5 T." seconds={3} height={196} answer="v = 2 m/s, and q = mv/(BL) = 0.2 C">
      {(t, done) => { const u = done ? clamp((t - 0.3) / 2) * 0.4 : 0; const y = 128 - 460 * (2 * u - 5 * u * u); return <><Field x={90} y={14} w={220} h={110} nx={7} ny={3} />{[110, 250].map((x) => <g key={x}><rect x={x} y="150" width="40" height="34" fill={INK} fillOpacity="0.45" /><Line d={`M${x} 140V184H${x + 40}V140`} /></g>)}<Line d={`M130 ${y + 44}V${y}H270V${y + 44}`} color={HOT} w={4} />{done && t < 0.5 && <Force at={[200, y - 4]} dir={90} len={40} color={GOOD} />}{done ? <Size from={[330, 128]} to={[330, 36]} gap={-9}>20 cm</Size> : <Size from={[130, 112]} to={[270, 112]}>20 cm</Size>}</>; }}
    </Stage>
  ),
  "how-far-from-the-wire": (p) => (
    <Stage {...p} label="An electron starts 1 cm from a long wire with 10 A and flies straight away from it" seconds={4} height={200} answer="ln(r/1 cm) = 1 at the turning point: r = 2.72 cm">
      {(t, done) => { const a = done ? min(PI, t * 0.9) : 0; const at = ([phi, z]) => [70 + exp(sin(phi)) * 74, 178 - z * 24]; const now = beside(a); const [x, y] = at(now); return <><Line d="M70 6V194" color={HOT} w={5} /><Arrow from={[70, 60]} to={[70, 36]} color={HOT} w={5} /><Note x={56} y={52} at="end" color={HOT}>10 A</Note>{done && <Line d={through(trace((u) => at(beside(u)), 0, max(0.02, a), 90))} color={GOOD} />}<Charge x={x} y={y} sign={-1} r={8} />{!done && <><Force at={[156, 178]} dir={0} len={48} color={INK} /><Size from={[72, 158]} to={[144, 158]}>1 cm</Size></>}{done && a > 1.58 && (() => { const [fx, fy] = at(beside(PI / 2)); return <><Line d={`M70 ${fy}H${fx}`} color={GOOD} dash /><Note x={(70 + fx) / 2} y={fy - 8} color={GOOD}>2.72 cm</Note></>; })()}</>; }}
    </Stage>
  ),
  "stopped-in-a-thick-liquid": (p) => (
    <Stage {...p} label="A charged ball is shot into a thick liquid: without a field it stops after 10 cm, with a field 6 cm away" seconds={4} height={206} answer="10/√(1 + k²): k = 4/3 gives 6, k = 2/3 gives 8.32 cm">
      {(t, done) => { const u = done ? t * 1.3 : 9; const path = (k) => (v) => { const e = exp(-v); const d = 1 + k * k; const [c, s] = [cos(k * v), sin(k * v)]; return [60 + (280 * (1 - e * (c - k * s))) / d, 186 - (280 * (k - e * (k * c + s))) / d]; }; return <><rect x="60" y="10" width="330" height="190" fill={HOT} fillOpacity="0.08" /><Line d="M60 10V200" color={LINE} />{[[0, INK, "10 cm"], [4 / 3, HOT, "6 cm"], ...(done ? [[2 / 3, GOOD, "8.32 cm"]] : [])].map(([k, color, words]) => { const pts = trace(path(k), 0, u, 80); const [x, y] = pts[80]; return <g key={k}><Line d={through(pts)} color={color} /><Dot x={x} y={y} r={5} color={color} />{u > 3.5 && <Note x={x + (k > 1 ? -9 : k ? 9 : 0)} y={y + (k ? 0 : -10)} at={k > 1 ? "end" : k ? "start" : "middle"} color={color} size={13}>{words}</Note>}</g>; })}</>; }}
    </Stage>
  ),
  "more-turns-less-voltage": (p) => (
    <Stage {...p} label="A galvanometer coil: a quarter more turns, twice the resistance" height={160} answer="Per volt: 1.25/2 = 0.625">
      {(t, done) => <>{[["turns", 1, 1.25, HOT], ["resistance", 1, 2, INK], ...(done ? [["per volt", 1, 0.625, GOOD]] : [])].map(([words, a, b, color], i) => <g key={words}><rect x={60 + i * 110} y={132 - a * 50} width="26" height={a * 50} fill={LINE} fillOpacity="0.3" stroke={LINE} strokeWidth="1.6" /><rect x={94 + i * 110} y={132 - b * 50} width="26" height={b * 50} fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.8" /><Note x={107 + i * 110} y={132 - b * 50 - 8} color={color}>{b}</Note><Note x={90 + i * 110} y={152} color={color}>{words}</Note></g>)}<Line d="M44 132H372" /></>}
    </Stage>
  ),
};

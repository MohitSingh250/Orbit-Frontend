import { Arrow, Battery, Dot, Flow, Line, Note, Ring, Spring } from "../kit";
import { Angle, Ball, Charge, Earth, Force, Size, Wall } from "../things";
import { Graph, Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, fieldLine, follow, mix, part, rad, range, soft, through, trace } from "../math";

const { sin, cos, PI, sqrt, abs, max, min, hypot, floor } = Math;
/** Lines of a field with an arrow in the middle of each. */
const lines = (list, color = LINE) => list.map((points, i) => { const m = floor(points.length / 2); return points.length > 6 && <g key={i}><Line d={through(points)} color={color} w={1.4} /><Arrow from={points[m - 3]} to={points[m + 2]} color={color} w={1.4} /></g>; });
/** Two level plates of a capacitor with `n` signs on each. */
const plates = (x, y, w, gap, n = 0) => <g><Line d={`M${x} ${y}h${w}`} color={HOT} w={5} /><Line d={`M${x} ${y + gap}h${w}`} color={INK} w={5} />{range(n).map((i) => { const u = x + ((i + 0.5) * w) / n; return <Line key={i} d={`M${u - 4} ${y - 11}h8M${u} ${y - 15}v8M${u - 4} ${y + gap + 11}h8`} color={LINE} w={1.6} />; })}</g>;
// A charge flies past another one that repels it: lengths in cm, the speed far away is 1
const miss = follow([-30, 4, 1, 0], ([x, y, u, v], dt) => { const r3 = hypot(x, y) ** 3; const [a, b] = [u + ((3 * x) / r3) * dt, v + ((3 * y) / r3) * dt]; return [x + a * dt, y + b * dt, a, b]; }, 70, 0.02);

export default {
  "attracted-then-thrown-away": (p) => (
    <Stage {...p} label="A light metal ball on a silk thread and a strongly charged rod beside it" seconds={4.4} height={190} answer="Pulled by its near side, then it has the same charge">
      {(t, done) => {
        const a = !done ? 0.03 : t < 1.2 ? 0.03 + 0.36 * (t / 1.2) ** 2 : t < 1.5 ? 0.39 : -0.34 + 0.73 * Math.exp(-(t - 1.5) * 4) + 0.06 * sin((t - 1.5) * 6);
        const touched = done && t > 1.5;
        const [x, y] = [190 + 130 * sin(a), 14 + 130 * cos(a)];
        return <><Wall x={190} y={14} w={90} /><Line d={`M190 14L${x} ${y}`} color={INK} /><Ball x={x} y={y} r={14} color={touched ? HOT : INK} /><rect x="256" y="66" width="22" height="116" rx="11" stroke={HOT} strokeWidth="2.2" fill="var(--bg-tertiary)" />{range(5).map((i) => <Line key={i} d={`M262 ${82 + i * 21}h10M267 ${77 + i * 21}v10`} color={HOT} w={1.8} />)}{done && (touched ? <Line d={`M${x - 8} ${y}h6M${x - 5} ${y - 3}v6M${x + 2} ${y}h6M${x + 5} ${y - 3}v6`} color={HOT} w={1.6} /> : <Line d={`M${x + 4} ${y - 4}h6M${x + 4} ${y + 4}h6M${x - 10} ${y - 4}h6M${x - 7} ${y - 7}v6M${x - 10} ${y + 5}h6M${x - 7} ${y + 2}v6`} color={INK} w={1.4} />)}</>;
      }}
    </Stage>
  ),
  "where-the-field-is-zero": (p) => (
    <Stage {...p} label="Charges of 4 and 9 microcoulomb, 50 cm apart" seconds={3.4} height={150} answer="4/x² = 9/(50 − x)²: 2 : 3, so x = 20 cm">
      {(t, done) => {
        const x = done ? mix(8, 20, soft(clamp(t / 2.8))) : 0;
        const [a, b] = [4 / x ** 2, 9 / (50 - x) ** 2].map((e) => min(90, e * 5200));
        const px = 50 + x * 6;
        return <><Line d="M50 70H350" color={SOFT} dash /><Charge x={50} y={70} r={14} /><Charge x={350} y={70} r={19} /><Note x={50} y={38} color={INK}>+4 µC</Note><Note x={350} y={38} color={INK}>+9 µC</Note>{done ? <><Dot x={px} y={70} r={5} color={GOOD} /><Force at={[px, 58]} dir={0} len={a} color={HOT} /><Force at={[px, 82]} dir={180} len={b} color={INK} /><Size from={[50, 116]} to={[px, 116]} gap={-13} color={GOOD}>{Math.round(x)} cm</Size></> : <Size from={[50, 116]} to={[350, 116]} gap={-13}>50 cm</Size>}</>;
      }}
    </Stage>
  ),
  "touch-and-part": (p) => (
    <Stage {...p} label="Two equal metal balls with +6 and −2 microcoulomb" seconds={4} height={130} answer="6·2 = 12 before, 2·2 = 4 after: 3 times smaller">
      {(t, done) => {
        const s = done ? (t < 1.4 ? soft(t / 1.4) : t < 1.9 ? 1 : 1 - soft(part(t, 1.9, 3.4))) : 0;
        const same = done && t > 1.6;
        const d = mix(110, 23, s);
        return <>{[-1, 1].map((side, i) => <g key={side}><Charge x={200 + side * d} y={66} r={22} sign={same || !i ? 1 : -1} /><Note x={200 + side * d} y={30} color={same ? GOOD : INK}>{same ? "+2 µC" : i ? "−2 µC" : "+6 µC"}</Note></g>)}{s === 0 && <><Force at={[200 - 110 + (same ? -26 : 26), 66]} dir={same ? 180 : 0} len={same ? 16 : 48} color={same ? GOOD : INK} /><Force at={[310 + (same ? 26 : -26), 66]} dir={same ? 0 : 180} len={same ? 16 : 48} color={same ? GOOD : INK} /></>}</>;
      }}
    </Stage>
  ),
  "the-inner-shell-is-earthed": (p) => (
    <Stage {...p} label="Two thin shells with the same centre. The outer one carries +6 microcoulomb, the inner one is joined to the earth." seconds={3} height={210} answer="q/10 + 6/30 = 0, so q = −2 µC">
      {(t, done) => <><Ring x={180} y={104} r={94} color={HOT} w={3} /><Ring x={180} y={104} r={31} color={INK} w={3} /><Line d="M211 104H330V160" color={LINE} /><path d="M270 98h8v12h-8z" fill="var(--stage)" /><Line d="M268 104H280" /><Earth x={330} y={172} /><Note x={180} y={34} color={HOT}>+6 µC</Note>{done && <>{range(4).map((i) => { const u = clamp(t / 2 - i * 0.14); return u < 1 && <g key={i}><Dot x={330 - 118 * u} y={104} r={6} /><Line d={`M${327 - 118 * u} 104h6`} color="var(--stage)" w={2} /></g>; })}</>}<Note x={180} y={109} color={done && t > 2.4 ? GOOD : INK}>{done && t > 2.4 ? "−2 µC" : "?"}</Note><Line d="M180 104m0 31V168" color={SOFT} dash /></>}
    </Stage>
  ),
  "a-charge-on-the-edge": (p) => (
    <Stage {...p} label="A charge at the middle of one edge of a cube" seconds={3} height={200} answer="4 such cubes surround it: a quarter, q/(4ε₀)">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2.4)) : 0;
        const at = (x, y, z) => [200 + x * 62 + z * 30, 100 - y * 62 - z * 20 + 14];
        const cube = (ox, oy, color, o) => { const q = (x, y, z) => at(ox + x, oy + y, z); return <g key={`${ox}${oy}`} opacity={o}><Line d={`${through([q(0, 0, 0), q(1, 0, 0), q(1, 1, 0), q(0, 1, 0)], true)}${through([q(0, 1, 0), q(0, 1, 1), q(1, 1, 1), q(1, 1, 0)])}${through([q(1, 1, 1), q(1, 0, 1), q(1, 0, 0)])}`} color={color} /><Line d={`${through([q(0, 0, 0), q(0, 0, 1), q(1, 0, 1)])}${through([q(0, 0, 1), q(0, 1, 1)])}`} color={color} w={1.3} dash /></g>; };
        const [x, y] = at(0, 0, 0.5);
        return <>{done && [[-1, 0], [0, -1], [-1, -1]].map(([a, b]) => cube(a, b, LINE, s))}{cube(0, 0, INK, 1)}<Dot x={x} y={y} r={6} color={HOT} /><Note x={x + 12} y={y - 8} at="start" color={HOT} clear>q</Note></>;
      }}
    </Stage>
  ),
  "joined-the-wrong-way-round": (p) => (
    <Stage {...p} label="A capacitor of 2 µF with 100 V and one of 3 µF with 50 V are joined plus to minus" seconds={3.6} height={190} answer="200 − 150 = 50 µC stay: 13.75 − 0.25 = 13.5 mJ">
      {(t, done) => {
        const s = done ? soft(clamp((t - 0.4) / 2.6)) : 0;
        const n = [Math.round(mix(8, 1, s)), Math.round(mix(6, 1, s))];
        return <>{[[110, "2 µF", "100 V", 1], [290, "3 µF", "50 V", -1]].map(([x, c, v, side], i) => <g key={x}><Line d={`M${x} 24V76M${x} 104V160`} />{[78, 102].map((y, k) => <Line key={y} d={`M${x - 30} ${y}h60`} color={(k ? -side : side) > 0 ? HOT : INK} w={4} />)}{range(n[i]).map((k) => { const u = x + (k - (n[i] - 1) / 2) * 7; const up = side > 0; return <g key={k}><Line d={`M${u - 2.4} ${up ? 68 : 112}h4.8M${u} ${up ? 65.6 : 109.6}v4.8`} color={HOT} w={1.4} /><Line d={`M${u - 2.4} ${up ? 112 : 68}h4.8`} color={INK} w={1.4} /></g>; })}<Note x={x + (i ? 42 : -42)} y={86} at={i ? "start" : "end"} color={INK}>{c}</Note><Note x={x + (i ? 42 : -42)} y={106} at={i ? "start" : "end"} color={done && s === 1 ? GOOD : undefined}>{done && s === 1 ? "10 V" : v}</Note></g>)}<Line d="M110 24H180M220 24H290M110 160H290" />{done ? <><Line d="M180 24H220" color={HOT} /><Flow on={[[110, 60], [110, 24], [290, 24], [290, 60]]} t={s < 1 ? t * 2 : 0} /></> : <Line d="M182 24L214 8" color={HOT} w={2.6} />}</>;
      }}
    </Stage>
  ),
  "an-electron-between-plates": (p) => (
    <Stage {...p} label="An electron with 400 eV flies into the middle between two plates that are 4 cm long and 1 cm apart" seconds={3.6} height={164} answer="V·4²/(4·1·400) = ½ cm, so V = 50 V">
      {(t, done) => {
        const s = done ? clamp(t / 3) : 0;
        const x = 40 + 300 * s;
        const y = (u) => 80 - (u > 100 ? 37 * ((u - 100) / 240) ** 2 : 0);
        return <>{plates(100, 40, 240, 80)}{done && <Line d={through(trace((u) => [u, y(u)], 40, max(41, x), 60))} color={GOOD} />}<Line d="M40 80H352" color={SOFT} dash /><Charge x={x} y={y(x)} sign={-1} r={7} />{!done && <Force at={[50, 80]} dir={0} len={36} color={INK} />}<Note x={48} y={62} size={13}>400 eV</Note><Size from={[100, 142]} to={[340, 142]} gap={-13}>4 cm</Size><Size from={[362, 118]} to={[362, 42]} gap={-8}>1 cm</Size></>;
      }}
    </Stage>
  ),
  "twenty-seven-drops-become-one": (p) => (
    <Stage {...p} label="Twenty-seven equally charged drops join to one" seconds={3.4} height={170} answer="27 q on 3 r: potential 9 times, field 3 times">
      {(t, done) => {
        const s = done ? soft(clamp((t - 0.3) / 2.2)) : 0;
        return s < 0.97 ? range(27).map((i) => { const [x, y] = [200 + ((i % 9) - 4) * 32 * (1 - s), 85 + (floor(i / 9) - 1) * 40 * (1 - s)]; return <Charge key={i} x={x} y={y} r={11} />; }) : <Charge x={200} y={85} r={33} />;
      }}
    </Stage>
  ),
  "the-same-angle-in-oil": (p) => (
    <Stage {...p} label="Two equal charged balls hang from one point. Then oil is poured in." seconds={3.8} height={196} answer="2·(1 − 1/5) = 1.6 g/cm³">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3)) : 0;
        const a = rad(26);
        return <><Wall x={200} y={16} w={80} /><path d={`M91 ${182 - 130 * s}H309V182H91Z`} fill={HOT} fillOpacity={s ? 0.14 : 0} /><Line d="M90 44V183H310V44" w={2.4} />{[-1, 1].map((k) => <g key={k}><Line d={`M200 16L${200 + k * 130 * sin(a)} ${16 + 130 * cos(a)}`} color={INK} /><Charge x={200 + k * 130 * sin(a)} y={16 + 130 * cos(a)} r={13} /></g>)}<Angle at={[200, 16]} from={-116} to={-64} r={42}>{done ? "the same" : ""}</Angle><Note x={330} y={130} at="start" color={INK}>{done && s === 1 ? "ε = 5" : ""}</Note></>;
      }}
    </Stage>
  ),
  "a-swinging-dumbbell": (p) => (
    <Stage {...p} label="Two balls with +1 and −1 microcoulomb on a light rod of 4 cm in a uniform field" seconds={5} height={176} answer="ω² = pE/I = 8·10⁻⁴/8·10⁻⁶ = 100, so 10 rad/s">
      {(t, done) => {
        const a = 0.42 * (done ? cos(t * 3.77) : 1);
        const [x, y] = [90 * cos(a), -90 * sin(a)];
        return <>{range(5).map((i) => <Arrow key={i} from={[30, 20 + i * 34]} to={[372, 20 + i * 34]} color={SOFT} w={1.6} />)}<Line d={`M${200 - x} ${88 - y}L${200 + x} ${88 + y}`} color={INK} w={3} /><Charge x={200 + x} y={88 + y} r={14} /><Charge x={200 - x} y={88 - y} r={14} sign={-1} /><Force at={[200 + x + 15, 88 + y]} dir={0} len={40} /><Force at={[200 - x - 15, 88 - y]} dir={180} len={40} color={INK} /><Note x={352} y={12} size={13}>E</Note></>;
      }}
    </Stage>
  ),
  "a-slab-that-fills-half-the-gap": (p) => (
    <Stage {...p} label="A charged plate capacitor and a slab that is half as thick as the gap" seconds={3.4} height={186} answer="100·(1/2 + 1/2·1/4) = 62.5 V">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2.8)) : 0;
        return <>{plates(90, 40, 170, 90, 8)}<rect x={mix(280, 92, s)} y="83" width={mix(100, 166, s)} height="43" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={mix(330, 175, s)} y={110} color={INK} size={13}>{s > 0.5 ? "field ¼" : "ε = 4"}</Note><Note x={74} y={90} at="end" color={s === 1 ? GOOD : INK} size={16}>{done ? (100 - 37.5 * s).toFixed(s === 1 ? 1 : 0) : 100} V</Note><Note x={175} y={174} size={13}>no battery</Note></>;
      }}
    </Stage>
  ),
  "four-plates-in-a-row": (p) => (
    <Stage {...p} label="Four parallel plates. A wire joins plates 1 and 4. The terminals are at plates 2 and 3." height={186} answer="4 straight, and 4 with 4 round the outside: 4 + 2 = 6 µF">
      {(t, done) => <>{[1, 2, 3, 4].map((n, i) => { const x = 100 + i * 66; return <g key={n}><Line d={`M${x} 54V126`} color={n === 2 || n === 3 ? HOT : INK} w={5} /><Note x={x + (n > 2 ? 16 : -14)} y={122} color={INK}>{n}</Note></g>; })}<Line d="M100 54V24H298V54" /><Line d="M166 126V160M232 126V160" /><Dot x={166} y={163} r={4} color={HOT} /><Dot x={232} y={163} r={4} color={HOT} />{done && ["4", "4", "4"].map((c, i) => <Note key={i} x={133 + i * 66} y={88} color={i === 1 ? GOOD : INK} size={16}>{c}</Note>)}</>}
    </Stage>
  ),
  "reading-the-field-from-the-potential": (p) => (
    <Plot {...p} label="The potential along x: up to 20 V at 2 m, level until 5 m, down to 0 at 6 m" x={[0, 6.4]} y={[0, 24]} names={["x (m)", "V (volt)"]} xt={[2, 5, 6]} yt={[10, 20]} curves={[[[[0, 0], [2, 20], [5, 20], [6, 0]]]]} answer="B: 10 V/m to −x, zero, then 20 V/m to +x" height={200}>
      {(at, now, done) => done && <>{[[0.5, -1, 22], [1.4, -1, 22], [5.35, 1, 44], [5.35, 1, 44]].map(([x, way, len], i) => <Force key={i} at={[at([x, 0])[0] - (way * len) / 2, at([0, i === 3 ? 3 : 6])[1]]} dir={way > 0 ? 0 : 180} len={len} color={GOOD} />)}<Note x={at([3.5, 0])[0]} y={at([0, 5])[1]} color={GOOD} size={13}>E = 0</Note></>}
    </Plot>
  ),
  "through-the-middle-of-a-ring": (p) => (
    <Stage {...p} label="A charged ring of radius 3 cm seen from the side, a particle on its axis 4 cm from the centre" seconds={5} height={186} answer="kQq(1/3 − 1/5 cm) = 0.12 mJ = ½mv²: 2 m/s">
      {(t, done) => {
        const k = 24;
        const u = done ? cos((t / 5) * TAU * 1.25) : 1;
        const x = 200 + 4 * k * Math.sign(u) * abs(u) ** 0.8;
        return <><Line d="M30 92H370" color={SOFT} dash /><path d={`M200 ${92 - 3 * k}A12 ${3 * k} 0 0 0 200 ${92 + 3 * k}`} stroke={INK} strokeWidth="3.4" /><Ball x={x} y={92} r={8} /><path d={`M200 ${92 - 3 * k}A12 ${3 * k} 0 0 1 200 ${92 + 3 * k}`} stroke={INK} strokeWidth="3.4" />{!done && <><Size from={[200, 118]} to={[200 + 4 * k, 118]} gap={-13}>4 cm</Size><Size from={[176, 92]} to={[176, 92 - 3 * k]}>3 cm</Size></>}{done && <Note x={214} y={30} at="start" color={GOOD}>2 m/s in the middle</Note>}<Note x={226} y={174} at="start" size={13}>−1 nC</Note></>;
      }}
    </Stage>
  ),
  "a-hole-in-the-charge": (p) => (
    <Stage {...p} label="A solid charged ball with a round hole. The centres are the distance a apart." height={206} answer="ρ/(3ε₀)·(r − r′) = ρa/(3ε₀), everywhere the same">
      {(t, done) => <><circle cx="180" cy="103" r="92" stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity="0.2" /><circle cx="222" cy="85" r="38" stroke={LINE} strokeWidth="2" fill="var(--stage)" /><Dot x={180} y={103} r={3.5} /><Dot x={222} y={85} r={3.5} />{done ? [-22, -7, 8, 23].map((d) => { const [ux, uy] = [0.919, -0.394]; const half = sqrt(33 * 33 - d * d); return <Arrow key={d} from={[222 - ux * half - uy * d, 85 - uy * half + ux * d]} to={[222 + ux * half - uy * d, 85 + uy * half + ux * d]} color={GOOD} />; }) : <><Line d="M180 103L222 85" color={INK} /><Note x={196} y={86} color={INK}>a</Note></>}<Note x={120} y={150} color={INK}>ρ</Note></>}
    </Stage>
  ),
  "holding-four-charges-in-place": (p) => (
    <Stage {...p} label="Four equal charges at the corners of a square and a fifth one in the middle" height={206} answer="q/4 + q/√2 = 0.957 µC">
      {(t, done) => <><path d="M140 44H260V164H140Z" stroke={SOFT} strokeWidth="1.8" strokeDasharray="4 5" />{[[140, 44], [260, 44], [140, 164], [260, 164]].map(([x, y], i) => <Charge key={i} x={x} y={y} r={13} />)}<Charge x={200} y={104} r={13} sign={done ? -1 : 0} color={done ? GOOD : LINE} />{!done && <Note x={200} y={109}>?</Note>}{done && <><Force at={[260, 30]} dir={90} len={22} color={HOT} /><Force at={[275, 44]} dir={0} len={34} color={HOT} /><Force at={[270, 34]} dir={45} len={18} color={HOT} /><Force at={[250, 54]} dir={225} len={34} color={GOOD} /></>}<Note x={120} y={34} at="end">+1 µC</Note></>}
    </Stage>
  ),
  "a-wire-from-inside-to-outside": (p) => (
    <Stage {...p} label="A metal ball of radius 10 cm with 2 microcoulomb inside a thin shell of radius 20 cm, joined by a wire" seconds={3.6} height={206} answer="All of it goes out: ½kq²(1/0.1 − 1/0.2) = 0.09 J">
      {(t, done) => {
        const s = done ? clamp((t - 0.3) / 2.8) : 0;
        return <><circle cx="200" cy="103" r="46" stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity={0.32 * (1 - s)} /><Ring x={200} y={103} r={86} color={LINE} w={3} /><Line d="M246 103H286" color={INK} />{range(12).map((i) => { const a = (i / 12) * TAU; const u = clamp(s * 2.2 - i * 0.1); const from = [200 + 36 * cos(a), 103 + 36 * sin(a)]; const to = [200 + 96 * cos(a), 103 + 96 * sin(a)]; const [x, y] = u < 0.35 ? [mix(from[0], 246, u / 0.35), mix(from[1], 103, u / 0.35)] : u < 0.65 ? [mix(246, 286, (u - 0.35) / 0.3), 103] : [200 + 96 * cos(a * ((u - 0.65) / 0.35)), 103 + 96 * sin(a * ((u - 0.65) / 0.35))]; return <Line key={i} d={`M${(u === 1 ? to[0] : x) - 4} ${u === 1 ? to[1] : y}h8M${u === 1 ? to[0] : x} ${(u === 1 ? to[1] : y) - 4}v8`} color={HOT} w={1.8} />; })}<Note x={200} y={108} color={INK}>{s > 0.9 ? "0" : "2 µC"}</Note></>;
      }}
    </Stage>
  ),
  "the-slab-is-pulled-in": (p) => (
    <Stage {...p} label="A capacitor on a 12 volt battery and a slab that slides between its plates" seconds={3.6} height={186} answer="½·(15 − 5) µF·12² = 720 µJ">
      {(t, done) => {
        const s = done ? clamp(t / 3) ** 2 : 0;
        const x = mix(292, 142, s);
        return <>{plates(140, 50, 150, 70)}<Line d="M215 50V20H50V76M50 94V160H215V120" />{done && s < 1 && <Flow on={[[50, 76], [50, 20], [215, 20], [215, 50]]} t={t} />}<Battery x={50} y={85}>12 V</Battery><rect x={x} y="54" width="92" height="62" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done && s === 1 && <rect x="142" y="54" width="146" height="62" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />}<Note x={s === 1 ? 215 : x + 46} y={90} color={INK} size={13}>ε = 3</Note>{s < 1 && <Force at={[x - 4, 85]} dir={180} len={34} color={done ? GOOD : HOT} />}</>;
      }}
    </Stage>
  ),
  "a-field-that-grows-with-x": (p) => (
    <Stage {...p} label="A cube of 2 m between x = 1 m and x = 3 m in a field that grows along x" height={196} answer="(300 − 100)·4 m² = 800, times ε₀: 7.08 nC">
      {(t, done) => { const k = 88; return <><Arrow from={[40, 170]} to={[384, 170]} color={LINE} w={1.5} />{[0, 1, 2, 3].map((v) => <g key={v}><Line d={`M${40 + v * k} 166v8`} /><Note x={40 + v * k} y={190} size={13}>{v}</Note></g>)}<Note x={388} y={160} at="end" size={13}>x (m)</Note><path d={`M${40 + k} 160V44H${40 + 3 * k}V160ZM${40 + k} 44l24 -20h${2 * k}l-24 20M${40 + 3 * k} 160l24 -20V24`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{[1, 2, 3].map((v) => range(3).map((i) => <Force key={`${v}${i}`} at={[40 + v * k, 66 + i * 36]} dir={0} len={v * 18} color={done && v !== 2 ? GOOD : HOT} />))}{done && <><Note x={40 + k - 8} y={106} at="end" color={GOOD} size={13}>100 in</Note><Note x={40 + 3 * k + 58} y={128} at="middle" color={GOOD} size={13} clear>300 out</Note></>}</>; }}
    </Stage>
  ),
  "five-but-only-four-work": (p) => (
    <Stage {...p} label="Two branches of 3 and 6 microfarad in series between P and Q. A capacitor of 7 microfarad joins their middles." height={196} answer="No voltage over the 7: 2 + 2 = 4 µF">
      {(t, done) => {
        const c = (x, y, words, up, color = INK) => <g key={`${x}${y}`}><path d={`M${x - 5} ${y - 14}h10v28h-10z`} fill="var(--stage)" /><Line d={`M${x - 5} ${y - 14}v28M${x + 5} ${y - 14}v28`} color={color} w={3.4} /><Note x={x} y={y + (up ? -22 : 34)} color={color === INK ? undefined : color}>{words}</Note></g>;
        return <><Line d="M50 98H80V46H320V98H350M80 98V150H320V98M200 46V150" /><Dot x={50} y={98} color={HOT} /><Dot x={350} y={98} color={HOT} /><Note x={34} y={103} color={INK}>P</Note><Note x={366} y={103} color={INK}>Q</Note>{c(140, 46, "3 µF", true)}{c(260, 46, "6 µF", true)}{c(140, 150, "3 µF")}{c(260, 150, "6 µF")}<g opacity={done ? 0.45 : 1}><path d="M186 93h28v10h-28z" fill="var(--stage)" /><Line d="M186 93h28M186 103h28" color={INK} w={3.4} /></g><Note x={222} y={103} at="start">7 µF</Note>{done && <><Dot x={200} y={46} color={GOOD} /><Dot x={200} y={150} color={GOOD} /><Note x={210} y={70} at="start" color={GOOD} size={13}>⅔ V</Note><Note x={210} y={136} at="start" color={GOOD} size={13}>⅔ V</Note></>}</>;
      }}
    </Stage>
  ),
  "half-plus-half-minus": (p) => (
    <Stage {...p} label="A ring with a radius of 10 cm: plus on the upper half, minus on the lower half" height={206} answer="2kλ/R from each half: 4·9·10⁹·10⁻⁸/0.1 = 3600">
      {(t, done) => { const [x, y, r] = [200, 103, 80]; return <><path d={`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}`} stroke={HOT} strokeWidth="5" /><path d={`M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}`} stroke={INK} strokeWidth="5" />{range(7).map((i) => { const a = rad(18 + i * 24); const [u, v] = [cos(a) * (r + 15), sin(a) * (r + 15)]; return <g key={i}><Line d={`M${x + u - 4} ${y - v}h8M${x + u} ${y - v - 4}v8`} color={HOT} w={1.8} /><Line d={`M${x + u - 4} ${y + v}h8`} color={INK} w={1.8} /></g>; })}<Dot x={x} y={y} r={4} />{done ? <Force at={[x, y]} dir={-90} len={52} color={GOOD} w={3} /> : <><Line d={`M${x} ${y}H${x + r}`} color={SOFT} dash /><Note x={x + 40} y={y - 8} size={13}>10 cm</Note></>}</>; }}
    </Stage>
  ),
  "zero-here-zero-there": (p) => (
    <Stage {...p} label="A positive and a negative charge of the same size and the point midway between them" height={190} answer="Midway V = 0, but the field is not zero: Q, R, S">
      {(t, done) => { const q = [[120, 95, 1], [280, 95, -1]]; return <>{done && lines(range(12).map((i) => { const a = rad(15 + i * 30); return fieldLine(q, [120 + 14 * cos(a), 95 + 14 * sin(a)]); }))}{done && <Line d="M200 6V184" color={GOOD} dash />}<Charge x={120} y={95} r={14} /><Charge x={280} y={95} r={14} sign={-1} /><Dot x={200} y={95} r={5} color={done ? GOOD : INK} />{done && <Force at={[204, 95]} dir={0} len={40} color={GOOD} w={3} />}</>; }}
    </Stage>
  ),
  "a-charged-pear-made-of-metal": (p) => (
    <Stage {...p} label="A charged pear-shaped piece of metal" height={176} answer="More charge at the thin end, the same potential: B">
      {(t, done) => {
        const at = (a) => { const r = 62 * (1 - 0.28 * cos(a)) ; return [180 + r * cos(a) * (cos(a) > 0 ? 2.1 : 1), 88 + r * sin(a) * (cos(a) > 0 ? 1 - 0.55 * cos(a) : 1)]; };
        return <><path d={through(trace(at, 0, TAU, 90), true)} stroke={INK} strokeWidth="2.4" fill="var(--bg-tertiary)" />{done && [0, 9, -9, 18, -18, 28, -28, 41, -41, 60, -60, 85, -85, 115, -115, 148, -148, 180].map((d) => { const [x, y] = at(rad(d)); const [ux, uy] = [x - 180, (y - 88) * 2.4]; const l = hypot(ux, uy); return <Line key={d} d={`M${x + (12 * ux) / l - 4} ${y + (12 * uy) / l}h8M${x + (12 * ux) / l} ${y + (12 * uy) / l - 4}v8`} color={HOT} w={1.8} />; })}<Note x={190} y={93} color={done ? GOOD : INK}>{done ? "V the same everywhere" : ""}</Note></>;
      }}
    </Stage>
  ),
  "three-shells-the-middle-one-earthed": (p) => (
    <Stage {...p} label="Three thin shells with the radii a, 2a and 3a. A carries q, C carries 3q, B is joined to the earth." height={206} answer="(q + Q)/2 + 3q/3 = 0, so B carries −3q: A and B">
      {(t, done) => <>{[[32, "A", HOT], [64, "B", INK], [96, "C", HOT]].map(([r, name, color]) => <g key={name}><Ring x={170} y={103} r={r} color={color} w={2.8} /><Note x={170 - r * 0.707 - 5} y={103 - r * 0.707 - 4} at="end" color={color}>{name}</Note></g>)}<Line d="M234 103H330V150" /><Earth x={330} y={162} /><Note x={170} y={108} color={HOT}>q</Note><Note x={170} y={194} color={HOT} clear>3q</Note><Note x={170} y={162} color={done ? GOOD : INK} clear>{done ? "−3q" : "?"}</Note></>}
    </Stage>
  ),
  "a-near-miss": (p) => (
    <Stage {...p} label="A small charge flies towards a heavy one that repels it, on a line that passes 4 cm beside it" seconds={4.4} height={206} answer="6/r + (4/r)² = 1, so r = 8 cm">
      {(t, done) => {
        const at = ([x, y]) => [230 + x * 9, 170 - y * 9];
        const s = done ? clamp(t / 4) : 0;
        const now = miss(mix(8, 58, s));
        return <><Line d={`M20 ${at([0, 4])[1]}H384`} color={SOFT} dash /><Line d="M20 170H384" color={SOFT} dash />{done && <Line d={through(trace((u) => at(miss(u)), 8, mix(8.1, 58, s), 90))} color={HOT} />}<Charge x={230} y={170} r={16} /><Charge x={at(now)[0]} y={at(now)[1]} r={8} />{!done && <Force at={[at(now)[0] + 12, at(now)[1]]} dir={0} len={40} color={INK} />}<Size from={[120, 170]} to={[120, 134]} gap={9}>4 cm</Size>{done && s === 1 && (() => { const near = trace((u) => miss(u), 20, 50, 300).reduce((a, b) => (hypot(b[0], b[1]) < hypot(a[0], a[1]) ? b : a)); return <><Line d={`M230 170L${at(near).join(" ")}`} color={GOOD} dash /><Note x={at(near)[0] - 6} y={at(near)[1] - 10} at="end" color={GOOD}>8 cm</Note></>; })()}</>;
      }}
    </Stage>
  ),
  "two-large-plates": (p) => (
    <Stage {...p} label="Two large metal plates X and Y close together. X carries 3Q, Y carries −Q." seconds={5} height={190} answer="Outside Q and Q, inside ±2Q. Earthed: ±3Q">
      {(t, done) => {
        const earth = done && t > 2.4;
        const words = !done ? ["", "", "", ""] : earth ? ["0", "3Q", "−3Q", "0"] : ["Q", "2Q", "−2Q", "Q"];
        return <>{[[140, "X", "3Q"], [236, "Y", "−Q"]].map(([x, name, q], i) => <g key={x}><rect x={x} y="40" width="24" height="112" rx="3" stroke={i ? INK : HOT} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Note x={x + 12} y={28} color={i ? INK : HOT}>{name}: {i && earth ? "−3Q" : q}</Note></g>)}{[[132, "end"], [170, "start"], [230, "end"], [268, "start"]].map(([x, side], i) => <Note key={x} x={x} y={102} at={side} color={earth ? GOOD : INK} size={13}>{words[i]}</Note>)}{earth && <><Line d="M248 152V170H320V172" /><Earth x={320} y={178} /></>}</>;
      }}
    </Stage>
  ),
  "racing-across-a-cavity": (p) => (
    <Stage {...p} label="A charged ball with a round hole of radius b. The centres are a apart. A particle sits at the wall of the hole nearest to the centre." seconds={3.4} height={206} answer="a = qρa/(3ε₀m) all the way over 2b: A and B">
      {(t, done) => {
        const s = done ? (clamp(t / 3)) ** 2 : 0;
        return <><circle cx="170" cy="103" r="94" stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity="0.2" /><circle cx="214" cy="103" r="36" stroke={LINE} strokeWidth="2" fill="var(--stage)" /><Dot x={170} y={103} r={3.5} /><Dot x={214} y={103} r={2.5} color={LINE} />{done && range(3).map((i) => <Arrow key={i} from={[188 + abs(i - 1) * 6, 86 + i * 17]} to={[242 - abs(i - 1) * 6, 86 + i * 17]} color={SOFT} w={1.6} />)}<Dot x={184 + 60 * s} y={103} r={6} color={done ? GOOD : INK} />{!done && <><Line d="M170 103V152M214 103V152" color={SOFT} dash /><Size from={[170, 150]} to={[214, 150]} gap={-13}>a</Size><Line d="M214 103L234 73" color={LINE} /><Note x={218} y={86} at="end">b</Note></>}</>;
      }}
    </Stage>
  ),
  "through-the-disc-from-both-sides": (p) => (
    <Stage {...p} label="A circle of radius 3 cm seen from the side, with +q 4 cm to the left and −q 4 cm to the right" height={196} answer="(1 − 4/5)/2 = 10% of each, both the same way: 20%">
      {(t, done) => { const q = [[90, 98, 1], [310, 98, -1]]; const r = 82; return <>{done && lines([[0], [9], [-9], [18], [-18], [27], [-27]].map(([d]) => fieldLine(q, [90 + 14 * cos(rad(d)), 98 + 14 * sin(rad(d))])), GOOD)}<ellipse cx="200" cy="98" rx="12" ry={r} stroke={INK} strokeWidth="2.6" /><Line d="M90 98H310" color={SOFT} dash /><Charge x={90} y={98} r={14} /><Charge x={310} y={98} r={14} sign={-1} />{!done && <><Size from={[104, 120]} to={[186, 120]} gap={-13}>4 cm</Size><Size from={[214, 120]} to={[296, 120]} gap={-13}>4 cm</Size><Size from={[224, 98]} to={[224, 98 - r]} gap={-8}>3 cm</Size></>}</>; }}
    </Stage>
  ),
  "denser-on-the-outside": (p) => (
    <Stage {...p} label="A charged ball whose charge density grows evenly from the centre to the surface" height={196} answer="Charge ~ r⁴, field ~ r²: a quarter at R/2: B and C">
      {(t, done) => <><circle cx="100" cy="98" r="76" stroke={HOT} strokeWidth="2.2" />{range(8).map((i) => <circle key={i} cx="100" cy="98" r={4.75 + i * 9.5} stroke={HOT} strokeWidth="9.5" strokeOpacity={0.05 + i * 0.07} />)}<Graph x={[0, 1.1]} y={[0, 1.15]} box={[230, 28, 350, 160]} names={["r", done ? "E" : "ρ"]} xt={[[1, "R"]]} curves={done ? [[(r) => r * r, { to: 1, color: GOOD }]] : [[(r) => r, { to: 1 }]]} drop={done ? [[0.5, 0.25], [1, 1]] : []} yt={done ? [[0.25, "¼"], [1, "1"]] : []} /></>}
    </Stage>
  ),
  "splitting-a-charged-drop": (p) => (
    <Stage {...p} label="A charged drop splits into two equal drops that fly apart" seconds={3.6} height={150} answer="2·(½)²·2¹ᐟ³ = 0.63 stay, so 37% are set free">
      {(t, done) => {
        const s = done ? clamp((t - 0.5) / 2.6) : 0;
        const d = s * 130;
        return s > 0 ? [-1, 1].map((k) => <Charge key={k} x={200 + k * (20 + d)} y={75} r={32} />) : <g transform={`translate(200 75) scale(${done ? 1 + 0.2 * part(t, 0, 0.5) : 1} 1)`}><Charge x={0} y={0} r={40} /></g>;
      }}
    </Stage>
  ),
  "lines-of-equal-voltage": (p) => (
    <Stage {...p} label="Three parallel lines of 10, 20 and 30 volts that rise at 30 degrees and cut the x axis at 4, 8 and 12 cm" height={200} answer="10 V on 4·sin 30° = 2 cm: 500 V/m at 120°">
      {(t, done) => <><Arrow from={[20, 150]} to={[384, 150]} color={LINE} w={1.5} /><Note x={384} y={142} at="end" size={13}>x</Note>{[4, 8, 12].map((v, i) => { const x = 40 + v * 18; return <g key={v}><Line d={`M${x - 46} ${150 + 26.6}L${x + 118} ${150 - 68}`} color={HOT} /><Note x={x + 112} y={74} color={HOT} size={13}>{(i + 1) * 10} V</Note><Note x={x + 6} y={168} at="start" size={13}>{v} cm</Note></g>; })}{done && <><Force at={[214, 134]} dir={120} len={76} color={GOOD} w={3}>E</Force><Line d="M214 134H262" color={SOFT} dash /><Angle at={[214, 134]} from={0} to={120} r={20} color={GOOD}>{""}</Angle></>}</>}
    </Stage>
  ),
  "the-plate-that-snaps-shut": (p) => (
    <Stage {...p} label="The upper plate of a capacitor hangs on a spring, 3 mm above the lower one. The voltage is raised slowly." seconds={4.4} height={200} answer="V² ~ x²(3 − x) is greatest at x = 2 mm">
      {(t, done) => {
        // V² grows evenly up to its greatest value at a gap of 2 mm, then the plate falls
        const goal = 4 * clamp(t / 3.2);
        let x = 3;
        if (done) for (let i = 0; i < 1000 && x > 2 && x * x * (3 - x) < goal; i++) x -= 0.001;
        const snap = done ? part(t, 3.6, 3.75) : 0;
        const y = 168 - (x * (1 - snap) + 0.12 * snap) * 28;
        return <><Wall x={200} y={12} w={80} /><Spring from={[200, 12]} to={[200, y - 4]} r={11} /><Line d={`M130 ${y}H270`} color={HOT} w={6} /><Line d="M130 170H270" color={INK} w={6} />{snap === 0 && <Size from={[290, 167]} to={[290, y]} gap={-9} color={done && x < 2.02 ? GOOD : LINE}>{x.toFixed(x < 2.99 && x > 2.01 ? 1 : 0)} mm</Size>}{done && x < 2.99 && <Force at={[160, y + 4]} dir={-90} len={snap ? 0 : 16 + (3 - x) * 14} color={INK} />}</>;
      }}
    </Stage>
  ),
  "two-halves-of-a-charged-shell": (p) => (
    <Stage {...p} label="A thin charged shell of radius 30 cm, cut into two halves that just touch" seconds={3} height={196} answer="σ²/(2ε₀)·πR² = kQ²/(8R²) = 0.8 N">
      {(t, done) => {
        const d = done ? 3 + 28 * soft(clamp(t / 2.4)) : 1.5;
        return <>{[-1, 1].map((k) => <g key={k}><path d={`M${200 + k * d} 22A76 76 0 0 ${k > 0 ? 1 : 0} ${200 + k * d} 174`} stroke={HOT} strokeWidth="4" />{range(6).map((i) => { const a = rad(-75 + i * 30); const [x, y] = [200 + k * (d + 90 * cos(a)), 98 + 90 * sin(a)]; return <Line key={i} d={`M${x - 4} ${y}h8M${x} ${y - 4}v8`} color={HOT} w={1.8} />; })}{done && <Force at={[200 + k * (d + 104), 98]} dir={k > 0 ? 0 : 180} len={26} color={GOOD} />}</g>)}<Note x={200} y={103}>{done ? "" : "8 µC"}</Note></>;
      }}
    </Stage>
  ),
};

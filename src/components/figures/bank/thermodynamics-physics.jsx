import { Arrow, Dot, Floor, Line, Note, Spring } from "../kit";
import { Ball, Cylinder, Engine, Flame, Force, Gas, Thermometer } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, along, clamp, mix, part, range, soft, through, trace } from "../math";

const { sin, cos, sqrt, exp, abs, min, max } = Math;
/** A bar that grows from the left, with its words behind it. */
const bar = (x, y, w, words, color = HOT) => <g key={y}><rect x={x} y={y} width={max(0, w)} height="14" rx="2" fill={color} fillOpacity="0.6" /><Note x={x + max(0, w) + 8} y={y + 12} at="start" size={13} color={INK}>{words}</Note></g>;
/** A point that runs round a closed path of corners in a graph. */
const loop = (at, corners, t, round) => { const points = [...corners, corners[0]].map(at); const all = points.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - points[i][0], y - points[i][1]), 0); const [x, y] = along(points, (((t / round) % 1) + 1) % 1 * all); return <Dot x={x} y={y} r={5.5} color={GOOD} />; };
const pv = [[1, 1], [1, 3], [3, 1]];

export default {
  "free-space-for-a-gas": (p) => (
    <Stage {...p} label="An insulated box with a gas in its left half and nothing in its right half" seconds={4.4} height={170} answer="No heat, no work: the temperature stays the same">
      {(t, done) => {
        const s = done ? soft(clamp((t - 0.7) / 1.4)) : 0;
        return <><rect x="56" y="22" width="288" height="126" rx="6" stroke={SOFT} strokeWidth="9" /><rect x="60" y="26" width="280" height="118" rx="3" stroke={LINE} strokeWidth="2.4" /><Gas x={62} y={28} w={136 + 140 * s} h={114} n={26} s={t * 70} color={HOT} />{s < 1 && <Line d={`M200 ${27 - 130 * part(t, 0.4, 1) * (done ? 1 : 0)}V${143 - 130 * part(t, 0.4, 1) * (done ? 1 : 0)}`} color={INK} w={3.4} opacity={done ? 1 - part(t, 0.7, 1) : 1} />}{!done && <Note x={270} y={90}>empty</Note>}</>;
      }}
    </Stage>
  ),
  "where-the-heat-goes": (p) => (
    <Stage {...p} label="Helium under a piston is heated at constant pressure" seconds={3.6} height={190} answer="W = 2/5 of the heat: 200 J">
      {(t, done) => {
        const s = done ? clamp(t / 3) : 0;
        return <><Cylinder x={110} y={150} gas={64 + 34 * s} s={t * 60} n={12} load={16} /><Flame x={90} y={180} s={0.9} /><Flame x={112} y={180} s={1.05} /><Flame x={134} y={180} s={0.9} />{bar(200, 60, 120 * (done ? s : 1), `${done ? Math.round(500 * s) : 500} J in`)}{done && <>{bar(200, 88, 72 * s, `${Math.round(300 * s)} J warmer`, INK)}{bar(200 + 72 * s, 116, 48 * s, `${Math.round(200 * s)} J work`, GOOD)}</>}</>;
      }}
    </Stage>
  ),
  "heating-with-the-cold-outside": (p) => (
    <Stage {...p} label="A house at 27 °C, outside it is −3 °C. A heat pump uses 1 kW." seconds={4} height={186} answer="At best 300/(300 − 270) = 10 times 1 kW">
      {(t, done) => <><path d="M190 88L280 32L370 88M206 80V166H354V80" stroke={INK} strokeWidth="2.4" fill="none" /><Floor y={166} /><Note x={280} y={112} color={INK} size={16}>27 °C</Note><Note x={64} y={60} color={INK} size={16}>−3 °C</Note><rect x="124" y="124" width="46" height="42" rx="4" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" /><circle cx="147" cy="145" r="13" stroke={LINE} strokeWidth="1.8" />{range(3).map((i) => <Line key={i} d={`M147 145L${147 + 12 * cos(i * 2.09 + (done ? t * 6 : 0))} ${145 + 12 * sin(i * 2.09 + (done ? t * 6 : 0))}`} color={HOT} />)}<Force at={[147, 88]} dir={-90} len={30} color={HOT} /><Note x={147} y={80} color={HOT}>1 kW</Note>{done && <><Force at={[40, 145]} dir={0} len={74} color={INK} /><Note x={76} y={134} size={13}>9 kW</Note><Force at={[176, 145]} dir={0} len={76} color={GOOD} w={4} /><Note x={262} y={150} at="start" color={GOOD}>10 kW</Note></>}</>}
    </Stage>
  ),
  "pressed-to-an-eighth": (p) => (
    <Stage {...p} label="Helium in an insulated cylinder is slowly pressed to an eighth of its volume" seconds={4} height={190} answer="T = 300·8²ᐟ³ = 300·4 = 1200 K">
      {(t, done) => {
        const v = done ? mix(1, 1 / 8, soft(clamp(t / 3.4))) : 1;
        const T = 300 * v ** (-2 / 3);
        return <><Cylinder x={140} y={172} w={100} h={140} gas={118 * v} s={t * 60} n={12} thick /><Force at={[172, 24 + 118 * (1 - v)]} dir={-90} len={24} /><Thermometer x={270} y={174} h={150} level={T / 1250} color={done && v < 0.13 ? GOOD : INK}>{Math.round(T)} K</Thermometer></>;
      }}
    </Stage>
  ),
  "warmer-or-colder": (p) => (
    <Plot {...p} label="A gas expands so that p times V squared stays constant" x={[0, 3]} y={[0, 1.15]} names={["V", "p"]} curves={[[(v) => 1 / v ** 2, { from: 0.95, name: [1.35, "pV² = constant", -8, 26, "end"] }]]} dots={[[1, 1]]} run={(v) => 1 / v ** 2} runs={[1, 3]} answer="Colder with 1/V: C = 1.5R − R = 4.16" then={{ curves: [[(v) => 1 / v, { from: 0.95, color: LINE, dash: true, name: [2.2, "always as warm"] }]] }} />
  ),
  "three-ways-to-twice-the-volume": (p) => (
    <Plot {...p} label="A gas starts at p and V and expands to twice its volume" x={[0, 2.3]} y={[0, 1.2]} names={["V", "p"]} xt={[[1, "V"], [2, "2V"]]} dots={[[1, 1]]} seconds={4} curves={[[[[2, 0], [2, 1.15]], { color: SOFT, dash: true }]]} answer="The higher the curve, the larger the area: W₁ > W₂ > W₃" then={(now, t) => { const to = 1 + clamp(t / 3); return { curves: [[() => 1, { from: 1, to: max(1.01, to) }], [(v) => 1 / v, { from: 1, to: max(1.01, to), color: INK }], [(v) => v ** (-5 / 3), { from: 1, to: max(1.01, to), color: LINE }]], area: [[() => 1, 1, to], [(v) => 1 / v, 1, to], [(v) => v ** (-5 / 3), 1, to]], dots: to === 2 ? [[2, 1, "p constant", 9, 5, "start", HOT], [2, 0.5, "T constant", 9, 5], [2, 2 ** (-5 / 3), "no heat", 9, 8]] : [] }; }} />
  ),
  "twenty-five-rounds-a-second": (p) => (
    <Plot {...p} label="A cycle in a p-V graph: A at 1 litre and 1 bar, B at 1 litre and 3 bar, C at 3 litres and 1 bar" live seconds={4} x={[0, 3.4]} y={[0, 3.3]} names={["V (L)", "p (bar)"]} xt={[1, 2, 3]} yt={[1, 2, 3]} curves={[[[...pv, pv[0]]]]} dots={[[1, 1, "A", -8, 18, "end"], [1, 3, "B", -8, 0, "end"], [3, 1, "C", 9, 5]]} answer="Area 200 J, 25 times a second: 5 kW" then={{ area: [[(v) => 4 - v, 1, 3, () => 1, GOOD]] }}>
      {(at, now) => loop(at, pv, now - 0.001, 3.4)}
    </Plot>
  ),
  "helium-with-oxygen": (p) => (
    <Stage {...p} label="One mole of helium and one mole of oxygen in one vessel" seconds={4} live height={170} answer="Cᵥ = (1.5R + 2.5R)/2 = 2R, γ = 3/2">
      {(t) => <><rect x="40" y="20" width="200" height="130" rx="4" stroke={LINE} strokeWidth="2.4" /><Gas x={42} y={22} w={196} h={126} n={10} s={t * 70} color={HOT} r={3.4} /><Gas x={42} y={22} w={196} h={126} n={10} s={t * 28} seed={13} pair r={4.4} /><Dot x={272} y={62} r={3.6} color={HOT} /><Note x={288} y={67} at="start">1 mol He</Note><Dot x={268} y={104} r={4.4} /><Dot x={276} y={104} r={4.4} /><Note x={288} y={109} at="start">1 mol O₂</Note></>}
    </Stage>
  ),
  "a-spring-behind-the-piston": (p) => (
    <Stage {...p} label="Helium in a cylinder pushes a piston that is held by a spring" seconds={3.4} height={150} answer="600 J warmer and 150 J of work: 750 J">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2.8)) : 0;
        const x = 140 + 60 * s;
        return <><Line d="M20 34H340M20 114H340M20 34V114" w={2.4} /><Line d="M340 26V122" w={4} /><Gas x={22} y={36} w={x - 26} h={76} n={13} s={t * (50 + 40 * s)} color={HOT} /><rect x={x - 2} y="35.5" width="10" height="77" rx="2" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" /><Spring from={[x + 8, 74]} to={[338, 74]} coils={10} r={14} /><Flame x={60} y={144} /><Flame x={96} y={144} s={0.9} /><Note x={210} y={140} size={13} color={done && s === 1 ? GOOD : undefined}>{done && s > 0.5 ? "3 L, 2·10⁵ Pa" : "2 L, 1·10⁵ Pa"}</Note></>;
      }}
    </Stage>
  ),
  "press-first-cool-later": (p) => (
    <Plot {...p} label="A gas at 300 K is pressed to a quarter of its volume without heat, then cooled to 300 K at constant volume" x={[0, 4.4]} y={[0, 8.6]} names={["V", "p"]} xt={[[1, "V/4"], [4, "V"]]} dots={[[4, 1, "300 K", 6, -8]]} seconds={4} curves={[[(v) => 4 / v, { from: 0.55, color: SOFT, dash: true }]]} answer="600 K → 300 K with Cᵥ = 2R: 4.99 kJ" then={(now, t) => { const v = mix(4, 1, part(t, 0, 2)); const y = mix(8, 4, part(t, 2.2, 3.4)); return { curves: [[(x) => (4 / x) ** 1.5, { from: v, to: 4.001 }], ...(y < 8 ? [[[[1, 8], [1, y]], { color: GOOD }]] : [])], dots: [...(v === 1 ? [[1, 8, "600 K"]] : []), ...(y === 4 ? [[1, 4, "300 K", 10, 5, "start", GOOD]] : [])] }; }} />
  ),
  "a-petrol-engine-on-paper": (p) => (
    <Plot {...p} label="The cycle of a petrol engine: pressed to an eighth, burnt at constant volume, expanded, cooled at constant volume" live seconds={5} x={[0, 8.6]} y={[0, 33]} names={["V", "p"]} xt={[[1, "V/8"], [8, "V"]]} height={204} curves={[[(v) => 16 * v ** (-4 / 3), { from: 1, to: 8 }], [(v) => 32 * v ** (-4 / 3), { from: 1, to: 8 }], [[[1, 16], [1, 32]]], [[[8, 1], [8, 2]]]]} answer="T is halved by the expansion: 1 − (1/8)¹ᐟ³ = 50%" then={{ area: [[(v) => 32 * v ** (-4 / 3), 1, 8, (v) => 16 * v ** (-4 / 3), GOOD]] }}>
      {(at, now) => { const s = ((now / 8.6) * 2) % 1; const [v, y] = s < 0.4 ? [mix(8, 1, s / 0.4), 0] : s < 0.5 ? [1, (s - 0.4) * 10] : s < 0.9 ? [mix(1, 8, (s - 0.5) / 0.4), 1] : [8, 1 - (s - 0.9) * 10]; const [x, z] = at([v, 16 * (1 + y) * v ** (-4 / 3)]); const w = v * 13; return <><Dot x={x} y={z} r={5.5} color={GOOD} /><Line d="M226 40V92H338M226 40H338" w={2.2} />{y > 0 && <rect x="227" y="41" width={w} height="50" fill={HOT} fillOpacity={0.15 + 0.4 * y * (1 - (v - 1) / 9)} />}<rect x={227 + w} y="41" width="8" height="50" fill={INK} /><Line d={`M${235 + w} 66H${270 + w}`} color={INK} w={3} /></>; }}
    </Plot>
  ),
  "heating-a-room": (p) => (
    <Stage {...p} label="A room with a gap at the window. Its air is heated from 7 °C to 27 °C at the same pressure." seconds={5} height={190} answer="U = f/2 · pV: the same p and V, the same energy">
      {(t, done) => {
        const s = done ? clamp(t / 4.4) : 0;
        return <><path d="M60 170V24H290V70M290 82V170Z" stroke={LINE} strokeWidth="2.6" /><Line d="M54 170H350" w={2.6} /><Gas x={62} y={26} w={226} h={142} n={26 - Math.floor(3.5 * s)} s={t * (46 + 6 * s)} color={HOT} />{done && range(3).map((i) => { const u = part(t, 1 + i * 1.2, 2.4 + i * 1.2); return u > 0 && u < 1 && <Dot key={i} x={288 + u * 90} y={76 - u * 24} r={2.6} color={HOT} opacity={1 - u} />; })}{range(5).map((i) => <rect key={i} x={80 + i * 11} y="136" width="7" height="28" rx="3" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" />)}<Note x={176} y={60} color={INK} size={16} clear>{(7 + 20 * s).toFixed(0)} °C</Note><Note x={326} y={100} size={13}>window</Note></>;
      }}
    </Stage>
  ),
  "air-rushes-into-a-bottle": (p) => (
    <Stage {...p} label="An empty insulated bottle is opened for a moment in air of 300 K" seconds={3.6} height={200} answer="The outer air does work on it: T = γ·300 = 420 K">
      {(t, done) => {
        const s = done ? clamp((t - 0.5) / 2) : 0;
        return <><path d="M170 34V58Q130 70 130 96V170Q130 180 140 180H240Q250 180 250 170V96Q250 70 210 58V34" stroke={LINE} strokeWidth="3" fill="none" /><rect x="168" y={done ? 26 - 40 * part(t, 0, 0.5) : 26} width="44" height="10" rx="3" fill={INK} opacity={done ? 1 - part(t, 0.3, 0.6) : 1} /><Gas x={20} y={16} w={96} h={160} n={14} s={t * 40} color={LINE} /><Gas x={264} y={16} w={116} h={160} n={16} s={t * 40} seed={9} color={LINE} />{done && range(16).map((i) => { const u = clamp((s * 1.4 - (i / 16) * 0.8) / 0.5); const k = (i * 0.618) % 1; const [ex, ey] = [142 + k * 96, 92 + ((i * 0.755) % 1) * 78]; return u > 0 && <Dot key={i} x={(u < 0.4 ? mix(190 + (k - 0.5) * 120, 190, u / 0.4) : mix(190, ex, (u - 0.4) / 0.6)) + (u === 1 ? 5 * sin(t * 14 + i) : 0)} y={(u < 0.4 ? mix(6, 50, u / 0.4) : mix(50, ey, (u - 0.4) / 0.6)) + (u === 1 ? 5 * cos(t * 13 + 2 * i) : 0)} r={2.8} color={HOT} />; })}<Note x={190} y={134} color={done && s === 1 ? GOOD : INK} size={16} clear>{done && s === 1 ? "420 K" : done ? "" : "empty"}</Note><Note x={320} y={196} size={13}>300 K</Note></>;
      }}
    </Stage>
  ),
  "four-paths-of-helium": (p) => (
    <Plot {...p} label="Four paths of a gas from one state: P with constant pressure, Q with the pressure proportional to the volume, R without heat, S with p times V squared constant" x={[0, 2.4]} y={[0, 2.2]} names={["V", "p"]} height={196} dots={[[1, 1]]} curves={[[() => 1, { from: 1, to: 2.2, name: [2.2, "P", 8, 5] }], [(v) => v, { from: 1, to: 2.05, name: [2.05, "Q", 8, 5] }], [(v) => v ** (-5 / 3), { from: 1, to: 2.2, color: INK, name: [2.2, "R", 8, 1] }], [(v) => v ** -2, { from: 1, to: 2.2, color: LINE, name: [2.2, "S", 8, 11] }]]} answer="P 5/2 R · Q 2R · R 0 · S 1/2 R" />
  ),
  "two-engines-one-after-the-other": (p) => (
    <Stage {...p} label="Two engines one after the other between 900 K, T and 400 K" seconds={4} live height={206} answer="T/900 = 400/T, so T = 600 K">
      {(t, done) => <>{[[14, 1], [94, 2]].map(([y, i]) => <g key={i}><Line d={`M200 ${y + 26}v54`} color={SOFT} w={9} /><Line d={`M218 ${y + 53}h64`} color={SOFT} w={9} />{range(3).map((k) => { const s = (t * 0.6 + k / 3) % 1; return <g key={k}><Dot x={200} y={y + 26 + 54 * s} r={2.8} color={HOT} /><Dot x={218 + 64 * s} y={y + 53} r={2.8} color={HOT} /></g>; })}<circle cx="200" cy={y + 53} r="15" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={200} y={y + 58} color={INK} size={13}>{i}</Note><Note x={292} y={y + 58} at="start" size={13}>work</Note></g>)}{[[14, "900 K", HOT], [94, done ? "600 K" : "T", done ? GOOD : INK], [174, "400 K", LINE]].map(([y, words, color]) => <g key={y}><rect x="140" y={y} width="120" height="26" rx="4" stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={200} y={y + 18} color={color === LINE ? INK : color}>{words}</Note></g>)}</>}
    </Stage>
  ),
  "making-ice": (p) => (
    <Stage {...p} label="A refrigerator takes 336 kJ from water at 0 °C and gives heat to a room at 27 °C" seconds={4} live height={180} answer="336·(300 − 273)/273 = 33.2 kJ">
      {(t, done) => <><Engine x={200} y={14} back t={t} hot="room, 27 °C" cold="1 kg water → ice, 0 °C" q2="336 kJ" w={done ? "33.2 kJ" : "W = ?"} q1={done ? "369 kJ" : ""} w0={176} /></>}
    </Stage>
  ),
  "the-hottest-point": (p) => (
    <Plot {...p} label="A straight line in a p-V graph from B at 1 litre and 3 bar to C at 3 litres and 1 bar" x={[0, 3.4]} y={[0, 3.3]} names={["V (L)", "p (10⁵ Pa)"]} xt={[1, 2, 3]} yt={[1, 2, 3]} curves={[[[[1, 3], [3, 1]]]]} dots={[[1, 3, "B, 300 K"], [3, 1, "C, 300 K", -6, 18, "end"]]} run={(v) => 4 - v} runs={[1, 3]} answer="Hottest in the middle: 2·2 = 4 instead of 3, 400 K" then={{ curves: [[(v) => 3 / v, { from: 0.95, to: 3.3, color: SOFT, dash: true }], [(v) => 4 / v, { from: 1.25, to: 3.3, color: SOFT, dash: true }]], dots: [[2, 2, "400 K", 9, -9, "start", GOOD]] }}>
      {(at, now, done) => done && <Thermometer x={56 + 290} y={110} h={86} level={(now * (4 - now)) / 4.4}>{Math.round(100 * now * (4 - now))}</Thermometer>}
    </Plot>
  ),
  "not-from-the-p-v-graph": (p) => (
    <Plot {...p} label="A cycle in a V-T graph: A at 300 K and V, B at 600 K and 2V, C at 600 K and V" live seconds={5} x={[0, 700]} y={[0, 2.3]} box={[40, 26, 158, 160]} names={["T (K)", ""]} xt={[300, 600]} yt={[[1, "V"], [2, "2V"]]} height={190} curves={[[[[0, 0], [300, 1]], { color: SOFT, dash: true }], [[[300, 1], [600, 2], [600, 1], [300, 1]]]]} dots={[[300, 1, "A", -6, -8, "end"], [600, 2, "B", 8, 0], [600, 1, "C", 8, 6]]} answer="4986·ln 2 − 2493 = 963 J on the gas">
      {(at, now, done) => {
        const s = ((now / 700) * 2) % 1;
        const [T, V] = s < 0.4 ? [mix(300, 600, s / 0.4), mix(1, 2, s / 0.4)] : s < 0.7 ? [600, mix(2, 1, (s - 0.4) / 0.3)] : [mix(600, 300, (s - 0.7) / 0.3), 1];
        const q = (v, y) => [232 + v * 56, 160 - y * 56];
        const pts = trace((v) => q(v, 2 / v), 1, 2, 24);
        return <><Dot x={at([T, V])[0]} y={at([T, V])[1]} r={5.5} color={GOOD} />{done && <><Arrow from={[232, 160]} to={[372, 160]} color={LINE} w={1.5} /><Arrow from={[232, 160]} to={[232, 14]} color={LINE} w={1.5} /><Note x={376} y={152} at="end" size={13}>V</Note><Note x={241} y={21} at="start" size={13}>p</Note><path d={through([...pts, q(1, 1)], true)} fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="2.2" /><Note x={q(1, 1)[0] - 7} y={q(1, 1)[1] + 6} at="end" size={13} color={INK}>A</Note><Note x={q(2, 1)[0] + 8} y={q(2, 1)[1] + 6} at="start" size={13} color={INK}>B</Note><Note x={q(1, 2)[0] - 7} y={q(1, 2)[1] + 2} at="end" size={13} color={INK}>C</Note><Dot x={q(V, 0)[0]} y={q(0, T / V / 300)[1]} r={5.5} color={GOOD} /></>}</>;
      }}
    </Plot>
  ),
  "half-heat-half-work": (p) => (
    <Stage {...p} label="Nitrogen takes in heat, half of it becomes work" seconds={3.4} height={186} answer="5/2·ΔT = ΔT/(1 − n), so n = 0.6">
      {(t, done) => {
        const s = done ? clamp(t / 3) : 0.5;
        return <><Cylinder x={110} y={150} gas={58 + 40 * (done ? s : 0)} s={t * 60} n={12} load={16} color={INK} /><Flame x={94} y={180} /><Flame x={126} y={180} />{bar(210, 60, 110 * s, "heat")}{bar(210, 88, 55 * s, "work", GOOD)}{bar(210, 116, 55 * s, "warmer", INK)}</>;
      }}
    </Stage>
  ),
  "out-free-back-slowly": (p) => (
    <Stage {...p} label="Helium at 300 K in the left half of an insulated cylinder. The right half is empty, a piston stands at its end." seconds={5} height={176} answer="Out: still 300 K. Back: 300·2²ᐟ³ = 476 K">
      {(t, done) => {
        const out = done ? soft(part(t, 0.4, 1.4)) : 0;
        const back = done ? soft(part(t, 2, 4.6)) : 0;
        const wall = 330 - 135 * back;
        const T = 300 * (2 / (2 - back)) ** (2 / 3);
        return <><rect x="54" y="30" width="286" height="92" rx="4" stroke={SOFT} strokeWidth="9" /><Line d="M336 34H58V118H336" w={2.4} /><Gas x={60} y={36} w={done ? min(134 + 134 * out, wall - 62) : 134} h={80} n={16} s={t * 70 + back * 60} color={HOT} />{(!done || t < 0.4) && <Line d="M196 35V117" color={INK} w={3} />}<rect x={wall} y="35" width="9" height="82" rx="2" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" /><Line d={`M${wall + 9} 76h34`} color={INK} w={3} />{!done && <Note x={262} y={80}>empty</Note>}<Note x={196} y={152} size={16} color={done && back === 1 ? GOOD : INK}>{Math.round(T)} K</Note></>;
      }}
    </Stage>
  ),
  "statements-about-one-gas": (p) => (
    <Plot {...p} label="Three paths of a gas between the curves of the temperatures T1 and T2" x={[0, 4]} y={[0, 3.6]} names={["V", "p"]} height={196} seconds={3.4} curves={[[(v) => 1.5 / v, { from: 0.45, to: 3.7, color: LINE, name: [3.7, "T₁", 6, 6] }], [(v) => 4.4 / v, { from: 1.25, to: 3.7, color: INK, name: [3.7, "T₂", 6, 4] }], [[[1.5, 1], [1.5, 2.93]]], [[[1.5, 1], [3.4, 1.294]]], [[[1.5, 1], [0.75, 2.6], [1.4, 3.143]]]]} dots={[[1.5, 1]]} answer="Q − W = ΔU = Cᵥ(T₂ − T₁) on every path: P and R">
      {(at, now, done) => done && [[[1.5, 1], [1.5, 2.93]], [[1.5, 1], [3.4, 1.294]], [[1.5, 1], [0.75, 2.6], [1.4, 3.143]]].map((path, i) => { const pts = path.map(at); const all = pts.slice(1).reduce((s, [x, y], k) => s + Math.hypot(x - pts[k][0], y - pts[k][1]), 0); const [x, y] = along(pts, (now / 4 || 1) * all); return <Dot key={i} x={x} y={y} r={5} color={GOOD} />; })}
    </Plot>
  ),
  "all-heat-into-work": (p) => (
    <Stage {...p} label="A gas that expands at constant temperature, and an engine that works in cycles" seconds={4} height={190} answer="Once: all. In cycles a part must go to the cold side">
      {(t, done) => <><Cylinder x={90} y={150} w={80} gas={done ? 46 + 46 * clamp(t / 3.4) : 46} s={t * 60} n={10} load={14} /><Flame x={76} y={178} s={0.9} /><Flame x={104} y={178} s={0.9} /><Engine x={270} y={14} t={t} hot="hot" cold="cold" q1="heat" w="work" q2={done ? "rest" : "?"} w0={90} /></>}
    </Stage>
  ),
  "where-heat-turns-round": (p) => (
    <Plot {...p} label="A cycle in a p-V graph: A at 1 litre and 1 bar, B at 1 litre and 3 bar, C at 3 litres and 1 bar" live seconds={5} x={[0, 3.4]} y={[0, 3.3]} names={["V (L)", "p (bar)"]} xt={p.done ? [1, 2.5, 3] : [1, 2, 3]} yt={[1, 2, 3]} curves={[[[...pv, pv[0]]]]} dots={[[1, 1, "A", -8, 18, "end"], [1, 3, "B", -8, 0, "end"], [3, 1, "C", 9, 5]]} answer="Heat goes in up to 2.5 L: 200 J of 750 J, 26.7%" then={{ curves: [[[[1, 1], [1, 3], [2.5, 1.5]], { color: GOOD, w: 4 }]], dots: [[2.5, 1.5, "heat turns round", 9, -8, "start", GOOD]] }}>
      {(at, now) => loop(at, pv, now - 0.001, 3.4)}
    </Plot>
  ),
  "two-blocks-drive-an-engine": (p) => (
    <Stage {...p} label="An engine between two equal blocks of 900 K and 400 K" seconds={4.4} height={180} answer="Both end at √(900·400) = 600 K: 100·100 J = 10 kJ">
      {(t, done) => {
        const s = done ? clamp(t / 4) : 0;
        const hot = 900 - 300 * s;
        const cold = 360000 / hot;
        return <><Line d="M100 80H300" color={SOFT} w={9} /><Line d="M200 100V146" color={SOFT} w={9} />{done && s < 1 && range(5).map((i) => { const u = (t * 0.6 + i / 5) % 1; return <g key={i}><Dot x={124 + 150 * u} y={80} r={2.8} color={HOT} /><Dot x={200} y={100 + 46 * u} r={2.8} color={HOT} /></g>; })}<rect x="40" y="46" width="82" height="68" rx="4" stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity={(hot / 900) * 0.6} /><rect x="278" y="46" width="82" height="68" rx="4" stroke={LINE} strokeWidth="2.4" fill={HOT} fillOpacity={(cold / 900) * 0.6 - 0.1} /><circle cx="200" cy="80" r="21" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={81} y={86} size={16} color={done && s === 1 ? GOOD : INK}>{Math.round(hot)} K</Note><Note x={319} y={86} size={16} color={done && s === 1 ? GOOD : INK}>{Math.round(cold)} K</Note><Note x={200} y={166} color={done && s === 1 ? GOOD : INK}>{done ? `${(100 * (1300 - hot - cold) / 1000).toFixed(1)} kJ` : "work = ?"}</Note></>;
      }}
    </Stage>
  ),
  "the-sudden-weight": (p) => (
    <Stage {...p} label="Helium at 300 K under a piston in an insulated cylinder. Suddenly the force is doubled." seconds={4} height={196} answer="1.5(T − 300) = 2·300 − T, so T = 420 K">
      {(t, done) => {
        const u = max(0, t - 0.7);
        const v = done && t > 0.7 ? 0.7 + 0.3 * exp(-u * 1.5) * cos(u * 7) : 1;
        const T = 300 * (1 + 0.4 * (done ? 1 - exp(-u * 1.8) : 0));
        return <><Cylinder x={150} y={178} w={100} h={140} gas={90 * v} s={t * 60} n={13} thick load={18} />{done && <rect x="134" y={(t < 0.7 ? 20 + 31 * (t / 0.7) ** 2 : 178 - 90 * v - 9 - 36)} width="32" height="18" rx="2" stroke={HOT} strokeWidth="1.8" fill="var(--bg-tertiary)" />}<Thermometer x={270} y={180} h={140} level={(T - 200) / 260} color={done && T > 419 ? GOOD : INK}>{Math.round(T)} K</Thermometer></>;
      }}
    </Stage>
  ),
  "a-ball-on-a-bottle-neck": (p) => (
    <Stage {...p} label="A steel ball that fits into the neck of a bottle and moves up and down on the air" seconds={4.4} height={206} answer="ω² = γpA²/(mV) = 100: T = 2π/10 = 0.628 s">
      {(t, done) => {
        const y = done ? 62 + 20 * cos(t * 4.3) : 62;
        return <><path d="M182 14V104Q120 116 120 144V182Q120 194 132 194H268Q280 194 280 182V144Q280 116 218 104V14" stroke={LINE} strokeWidth="2.6" fill={HOT} fillOpacity="0.07" /><Line d="M172 62H228" color={SOFT} dash /><Ball x={200} y={y} r={17} color={INK} size={12}>160 g</Ball><Note x={200} y={158}>1.4 L of air</Note><Note x={240} y={26} at="start" size={13}>4 cm²</Note>{done && <Force at={[250, 62]} dir={y > 62 ? 90 : -90} len={abs(y - 62) * 1.4} color={GOOD} />}</>;
      }}
    </Stage>
  ),
  "an-engine-with-constant-volumes": (p) => (
    <Plot {...p} label="The cycle of an engine between the curves for 600 K and 300 K and the volumes V and 2V" live seconds={5} x={[0, 2.6]} y={[0, 2.3]} names={["V", "p"]} xt={[[1, "V"], [2, "2V"]]} curves={[[(v) => 2 / v, { from: 1, to: 2, name: [1.5, "600 K"] }], [(v) => 1 / v, { from: 1, to: 2, color: INK, name: [1.45, "300 K", -4, 20, "end"] }], [[[1, 1], [1, 2]], { color: LINE }], [[[2, 0.5], [2, 1]], { color: LINE }]]} answer="A, B, C: 1.73 kJ of work, 24% or 50%" then={{ area: [[(v) => 2 / v, 1, 2, (v) => 1 / v, GOOD]] }}>
      {(at, now) => { const s = ((now / 2.6) * 2) % 1; const [v, T] = s < 0.35 ? [1 + s / 0.35, 2] : s < 0.5 ? [2, 2 - (s - 0.35) / 0.15] : s < 0.85 ? [2 - (s - 0.5) / 0.35, 1] : [1, 1 + (s - 0.85) / 0.15]; const [x, y] = at([v, T / v]); return <Dot x={x} y={y} r={5.5} color={GOOD} />; }}
    </Plot>
  ),
  "the-path-of-least-pressure": (p) => (
    <Plot {...p} label="The temperature of a gas grows with the square of its volume from T0 on" x={[0, 3]} y={[0, 5]} names={["V", p.done ? "" : "T"]} yt={p.done ? [] : [[0.8, "T₀"]]} seconds={4} curves={p.done ? [] : [[(v) => 0.8 + 0.42 * v * v, { from: 0.15, to: 3 }]]} run={p.done ? (v) => 1.2 / v + 1.2 * v : undefined} runs={[0.32, 3]} answer="p = R(T₀/V + aV) is least at T = 2T₀: B and C" then={{ curves: [[(v) => 1.2 / v + 1.2 * v, { from: 0.27, name: [2.7, "p", 6, 14] }], [(v) => 0.8 + 0.8 * v * v, { to: 2.25, color: LINE, name: [2.1, "T", -10, -2, "end"] }]], drop: [[1, 2.4]], dots: [[1, 2.4, "T = 2T₀", -2, -14, "middle", GOOD]] }} />
  ),
  "colder-on-the-mountain": (p) => (
    <Stage {...p} label="Dry air rises along a mountain and expands" seconds={4.4} height={200} answer="Mg/Cₚ = 0.29/29.1 K per metre: 9.97 K per km">
      {(t, done) => {
        const s = done ? clamp(t / 4) : 0;
        const [x, y] = [mix(60, 190, s), mix(166, 36, s)];
        return <><path d="M80 184L150 110L176 124L244 40L300 116L326 100L384 184Z" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Line d="M226 62L244 40L262 65L252 60L244 68L236 58Z" color={INK} /><Line d="M16 184H384" w={2.4} /><circle cx={x} cy={y} r={14 + 12 * s} stroke={HOT} strokeWidth="2" fill={HOT} fillOpacity={0.35 - 0.25 * s} /><Gas x={x - 9 - 7 * s} y={y - 9 - 7 * s} w={18 + 14 * s} h={18 + 14 * s} n={7} s={t * 20} r={1.8} />{done ? <Note x={x + 34} y={y - 4} at="start" color={s === 1 ? GOOD : INK} clear>{`−${(19.94 * s).toFixed(1)} K`}</Note> : <Arrow from={[70, 142]} to={[92, 106]} color={HOT} />}{done && <><Line d="M12 101H40M12 36H40M12 166H40" color={SOFT} /><Note x={26} y={96} size={13}>1 km</Note><Note x={26} y={31} size={13}>2 km</Note></>}</>;
      }}
    </Stage>
  ),
  "hotter-than-all-three": (p) => (
    <Stage {...p} label="Three equal bodies with 300 K, 300 K and 100 K" seconds={4} height={196} answer="400 + 150 + 150 = 700 and 400·150·150 = 300·300·100">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3.4)) : 0;
        const cold = mix(100, 150, s);
        // Energy and entropy both stay: two numbers with the sum 700 − cold and the product 9·10⁶ / cold
        const sum = 700 - cold;
        const d = sqrt(max(0, sum * sum - 36e6 / cold));
        return <>{[(sum + d) / 2, (sum - d) / 2, cold].map((T, i) => <g key={i}><rect x={70 + i * 100} y={170 - T * 0.34} width="60" height={T * 0.34} rx="3" stroke={i ? LINE : HOT} strokeWidth="2.2" fill={HOT} fillOpacity={0.1 + T / 900} /><Note x={100 + i * 100} y={160 - T * 0.34} color={done && s === 1 && !i ? GOOD : INK} size={16}>{Math.round(T)} K</Note></g>)}<Line d="M40 170H360" w={2.4} /></>;
      }}
    </Stage>
  ),
  "what-stays-in-the-bottle": (p) => (
    <Stage {...p} label="A bottle with helium at 32 times the pressure of the air. Its valve is opened." seconds={4} height={196} answer="(1/32)³ᐟ⁵ = 1/8, so 12.5% stay">
      {(t, done) => {
        const s = done ? clamp((t - 0.4) / 2.8) : 0;
        const pressure = 32 ** (1 - s);
        const left = Math.round(40 * (pressure / 32) ** 0.6);
        return <><rect x="110" y="52" width="110" height="130" rx="18" stroke={LINE} strokeWidth="3" /><Line d="M150 52V34H180V52M142 28H188" w={3} /><Gas x={114} y={56} w={102} h={122} n={left} s={t * 60} color={HOT} />{done && s > 0 && s < 1 && range(8).map((i) => { const u = (t * 1.6 + i / 8) % 1; return <Dot key={i} x={165 + (i % 2 ? 1 : -1) * u * 30 * ((i * 0.37) % 1)} y={34 - u * 34} r={2.6} color={HOT} opacity={1 - u} />; })}<Note x={258} y={92} at="start" color={INK}>{pressure.toFixed(0)} times the air</Note><Note x={258} y={122} at="start" color={done && s === 1 ? GOOD : INK}>{done ? `${(100 * (pressure / 32) ** 0.6).toFixed(1)}% inside` : "100% inside"}</Note></>;
      }}
    </Stage>
  ),
};

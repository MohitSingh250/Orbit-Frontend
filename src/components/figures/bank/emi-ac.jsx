import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Circuit, Level, Part } from "../circuit";
import { Charge, Field, Force, Magnet, Size } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, soft, through } from "../math";

const { sin, cos, PI, exp, max, min, sqrt } = Math;
/** An AC source: a circle with a wave in it. */
const source = (x, y) => <g><circle cx={x} cy={y} r="15" fill="var(--stage)" stroke={LINE} strokeWidth="2" /><path d={`M${x - 8} ${y}q4 -9 8 0q4 9 8 0`} stroke={HOT} strokeWidth="2" /></g>;
/** Two level rails with a rod across, seen from above. */
const rails = (y, h, x0, x1) => <Line d={`M${x0} ${y}H${x1}M${x0} ${y + h}H${x1}`} color={LINE} w={3} />;
const rod = (x, y, h, color = INK) => <rect x={x - 4} y={y - 8} width="8" height={h + 16} rx="4" fill={color} />;

export default {
  "the-magnet-and-the-ring": (p) => (
    <Stage {...p} label="A bar magnet falls through a closed copper ring that is held fixed" seconds={4} height={206} answer="The ring always works against the motion: a < g twice">
      {(t, done) => { const s = done ? clamp(t / 3.8) : 0; const y = done ? 24 + 124 * mix(s, s * s, 0.5) : 30; return <><path d="M150 106A50 13 0 0 1 250 106" stroke={HOT} strokeWidth="4" /><Magnet x={200} y={y} w={52} h={20} turn={90} /><path d="M150 106A50 13 0 0 0 250 106" stroke={HOT} strokeWidth="4" /><Line d="M250 106H300M300 90V122" />{done ? <Force at={[166, y]} dir={90} len={12 + 26 * exp(-(((Math.abs(y - 106) - 34) / 26) ** 2))} color={GOOD} /> : null}<Force at={[234, y]} dir={-90} len={34} color={INK}>g</Force></>; }}
    </Stage>
  ),
  "half-a-turn": (p) => (
    <Stage {...p} label="A flat coil at right angles to a magnetic field is turned round by 180 degrees" seconds={3.6} height={186} answer="The flux goes from +NBA to −NBA: q = 2NBA/R = 2 mC">
      {(t, done) => { const a = done ? PI * soft(clamp(t / 3)) : 0; const c = cos(a); return <>{range(5).map((i) => <Arrow key={i} from={[60, 26 + i * 33]} to={[340, 26 + i * 33]} color={SOFT} w={1.6} />)}<ellipse cx="200" cy="92" rx={max(1.5, 14 + 40 * sin(a))} ry="62" stroke={HOT} strokeWidth="5" fill={HOT} fillOpacity="0.12" /><Force at={[200, 92]} dir={(-a * 180) / PI} len={66} color={done ? GOOD : INK} w={3} /><Line d="M200 14V170" color={SOFT} dash /><Note x={350} y={62} at="start" size={13}>B</Note>{c < -0.99 && <Note x={120} y={82} color={GOOD}>turned</Note>}</>; }}
    </Stage>
  ),
  "from-220-to-11": (p) => (
    <Stage {...p} label="A transformer from 220 V to 11 V with a lamp of 44 W" seconds={4} live height={186} answer="The same 44 W: 44/220 = 0.2 A">
      {(t, done) => <><path d="M130 30H270V156H130ZM162 60V126H238V60Z" fillRule="evenodd" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" />{range(8).map((i) => <path key={i} d={`M126 ${58 + i * 9}C120 ${66 + i * 9} 172 ${54 + i * 9} 166 ${64 + i * 9}`} stroke={HOT} strokeWidth="2.6" />)}{range(3).map((i) => <path key={i} d={`M234 ${78 + i * 12}C228 ${86 + i * 12} 280 ${74 + i * 12} 274 ${84 + i * 12}`} stroke={INK} strokeWidth="3.4" />)}<Line d="M126 58H50V130H126V124M274 80H346V108H274" /><circle cx="50" cy="94" r="22" fill="var(--stage)" />{source(50, 94)}<Part part={["L", 346, 94, "", { on: 0.7 + 0.3 * sin(t * 12) ** 2 }]} /><Note x={62} y={48} at="start" color={INK}>220 V</Note><Note x={330} y={70} color={INK}>11 V</Note><Note x={346} y={132}>44 W</Note>{done && <Note x={86} y={152} color={GOOD}>0.2 A</Note>}</>}
    </Stage>
  ),
  "why-the-voltage-is-raised": (p) => (
    <Stage {...p} label="A power station sends 60 kW through a line of 2 Ω" seconds={4} height={186} answer="A tenth of the current, a hundredth of the loss: 200 W">
      {(t, done) => <>{[[56, "600 V", "100 A", 20, HOT], [140, "6000 V", "10 A", 0.2, GOOD]].map(([y, v, i, loss, color], k) => (k === 0 || done) && <g key={y}><path d={`M20 ${y + 20}V${y - 8}L32 ${y - 16}V${y - 8}L44 ${y - 16}V${y - 30}H54V${y + 20}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><path d={`M330 ${y + 20}V${y - 8}L350 ${y - 24}L370 ${y - 8}V${y + 20}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d={`M54 ${y}H330`} w={2.4} />{range(k ? 2 : 9).map((n) => <Dot key={n} x={54 + ((t * 40 + n * (k ? 138 : 30.6)) % 276)} y={y} r={3} color={color} />)}<Note x={120} y={y - 12} color={INK}>{v}, {i}</Note><Note x={246} y={y - 12} color={color}>{loss === 20 ? "20 kW lost" : "200 W lost"}</Note></g>)}{!done && <Note x={200} y={140} size={16}>6000 V: ?</Note>}</>}
    </Stage>
  ),
  "turning-about-a-point-inside": (p) => (
    <Stage {...p} label="A rod of 50 cm turns in a field about a point 10 cm from one end" seconds={5} live height={206} answer="½·0.5·20·(0.4² − 0.1²) = 0.75 V">
      {(t, done) => { const a = t * 1.6; const at = (r) => [200 + r * cos(a), 110 - r * sin(a) * 0.98]; return <><Field x={70} y={8} w={260} h={192} nx={8} ny={6} /><Line d={through([at(-24), at(96)])} color={HOT} w={8} /><Dot x={200} y={110} r={5} /><Ring x={200} y={110} r={96} color={SOFT} dash /><Ring x={200} y={110} r={24} color={SOFT} dash /><Note x={302} y={64} at="start" size={13} clear>40 cm</Note><Note x={226} y={134} at="start" size={13} clear>10 cm</Note>{done && <><Dot x={at(96)[0]} y={at(96)[1]} r={6} color={GOOD} /><Dot x={at(-24)[0]} y={at(-24)[1]} r={6} color={GOOD} /></>}</>; }}
    </Stage>
  ),
  "what-the-coil-hides": (p) => (
    <Stage {...p} label="A coil on a battery of 12 V takes 3 A, on 20 V of alternating voltage 4 A" height={176} answer="R = 4 Ω takes it all: 4²·4 = 64 W">
      {(t, done) => <><Circuit wires="M40 40H150V140H40Z" parts={[["B|", 40, 92, "12 V"], ["W|<", 150, 90, "3 A"]]} /><Circuit wires="M220 40H330V140H220Z" parts={[["W|<", 330, 90, "4 A"]]} />{source(220, 90)}<Note x={242} y={95} at="start">20 V</Note>{done && <><Note x={95} y={30} color={GOOD}>R = 4 Ω</Note><Note x={275} y={30} color={INK}>Z = 5 Ω</Note></>}</>}
    </Stage>
  ),
  "how-strong-is-the-coil": (p) => (
    <Plot {...p} label="The current in a coil grows from 2 A to 5 A in 0.1 s" x={[0, 0.15]} y={[0, 6]} names={["t (s)", "I (A)"]} xt={[0.05, 0.1]} yt={[2, 5]} curves={[[[[0, 2], [0.1, 5]]]]} seconds={3} run={(x) => 2 + 30 * x} runs={[0, 0.1]} answer="60 V = L·30 A/s, so L = 2 H" then={{ dots: [[0.1, 5, "30 A/s", 10, 4, "start", GOOD]] }} />
  ),
  "the-flash-when-you-switch-off": (p) => (
    <Stage {...p} label="12 V feed a coil with 6 Ω. A lamp of 100 Ω is parallel to it. Then the battery is taken off." seconds={4.4} height={190} answer="The coil keeps its 2 A going: 100 Ω·2 A = 200 V">
      {(t, done) => { const off = done && t > 1.4; const i = off ? exp(-(t - 1.4) * 1.6) : 1; return <Circuit t={t} wires="M50 40H330V160H50ZM200 40V160" parts={[["B|", 50, 105, "12 V"], ["S", 120, 40, "", { shut: !off }], ["W|", 200, 100, "6 Ω"], ["L|", 330, 100, "100 Ω", { on: off ? i : 0.12, dx: -2 }]]} flows={!done ? [] : off ? [[[[200, 40], [200, 160], [330, 160], [330, 40], [200, 40]], 1.6 * i]] : [[[[50, 100], [50, 40], [200, 40], [200, 160], [50, 160], [50, 110]], 1.6]]} nodes={off && t < 2.6 ? [[330, 40, "200 V", 0, -9, GOOD]] : []} />; }}
    </Stage>
  ),
  "when-the-field-grows-fastest": (p) => (
    <Plot {...p} label="A coil and a resistor on 20 V: the current grows towards 4 A" x={[0, 4]} y={[0, p.done ? 24 : 4.6]} names={["t / τ", p.done ? "power (W)" : "I (A)"]} xt={p.done ? [[0.693, "ln 2"], 2, 3] : [1, 2, 3]} yt={p.done ? [20] : [2, 4]} curves={p.done ? [] : [[(x) => 4 * (1 - exp(-x))]]} answer="20 W at τ·ln 2, half the current: P, Q, S" then={{ curves: [[(x) => 80 * (exp(-x) - exp(-2 * x)), { color: GOOD, name: [1.6, "into the field", 6, -6] }], [(x) => 80 * (1 - exp(-x)) ** 2, { to: 0.79, name: [0.5, "resistor", 12, 22] }]], drop: [[0.693, 20]] }} />
  ),
  "rails-that-end-in-a-capacitor": (p) => (
    <Stage {...p} label="Two rails joined by a capacitor of 0.1 F. A rod is pulled along them with 0.6 N in a field towards the viewer." seconds={4} height={170} answer="a = F/(m + CB²l²) = 0.6/(0.1 + 0.1) = 3 m/s²">
      {(t, done) => { const x = 110 + (done ? 16 * t * t : 0); return <>{rails(40, 86, 60, 380)}<Line d="M60 40V126" /><Field x={70} y={44} w={300} h={78} nx={9} ny={3} out /><Part part={["C|<", 60, 83, "0.1 F", { size: 13, dx: 3 }]} />{rod(min(372, x), 40, 86, HOT)}{x < 300 && <Force at={[x + 6, 83]} dir={0} len={46} color={INK}>0.6 N</Force>}{done && x < 372 && range(3).map((i) => <Dot key={i} x={x} y={48 + ((t * 40 + i * 28) % 78)} r={2.4} color="var(--stage)" />)}<Note x={200} y={156} size={13}>0.1 kg on rails 0.5 m apart</Note></>; }}
    </Stage>
  ),
  "one-rod-chases-the-other": (p) => (
    <Stage {...p} label="Two rods on long rails in a field: 2 kg with 6 m/s behind 1 kg at rest" seconds={4.4} height={176} answer="Both end with 4 m/s: 36 − 24 = 12 J">
      {(t, done) => { const u = done ? t * 1.1 : 0; const [v1, v2] = [4 + 2 * exp(-u), 4 - 4 * exp(-u)]; const k = 9; const x1 = 40 + k * (4 * u + 2 * (1 - exp(-u))); const x2 = 150 + k * (4 * u - 4 * (1 - exp(-u))); return <>{rails(44, 84, 14, 390)}<Field x={14} y={48} w={376} h={76} nx={11} ny={3} />{rod(x1, 44, 84, HOT)}{rod(x2, 44, 84, INK)}<Force at={[x1, 30]} dir={0} len={v1 * 9} color={HOT} /><Force at={[x2, 30]} dir={0} len={v2 * 9} color={INK} /><Note x={x1} y={158} color={HOT}>2 kg</Note><Note x={x2} y={158} color={INK}>1 kg</Note><Note x={350} y={158} color={done && u > 4 ? GOOD : undefined} size={13}>{done ? `${v1.toFixed(1)} and ${v2.toFixed(1)}` : "6 and 0 m/s"}</Note></>; }}
    </Stage>
  ),
  "a-rod-in-a-growing-field": (p) => (
    <Stage {...p} label="Cross-section of a coil of radius 50 cm with a growing field into the page. A rod of 60 cm lies inside with both ends at the wall." height={206} answer="Triangle ½·0.6·0.4 = 0.12 m², times 5 T/s: 0.6 V">
      {(t, done) => { const [x, y, r] = [200, 103, 92]; const [a, h] = [r * 0.6, r * 0.8]; return <><Field x={x - r} y={y - r} w={2 * r} h={2 * r} nx={8} ny={8} color={SOFT} /><Ring x={x} y={y} r={r} color={HOT} w={3} />{done && <path d={`M${x} ${y}L${x - a} ${y + h}H${x + a}Z`} fill={GOOD} fillOpacity="0.2" stroke={GOOD} strokeWidth="1.6" strokeDasharray="4 5" />}<Line d={`M${x - a} ${y + h}H${x + a}`} color={INK} w={6} /><Dot x={x} y={y} r={3.5} />{done ? <Note x={x + 12} y={y + 46} at="start" color={GOOD} size={13} clear>40 cm</Note> : <><Line d={`M${x} ${y}L${x + r * 0.8} ${y - r * 0.6}`} color={LINE} /><Note x={x + 20} y={y - 34} at="start" size={13} clear>50 cm</Note></>}<Note x={x} y={y + h - 11} size={13} clear>60 cm</Note></>; }}
    </Stage>
  ),
  "swinging-charge": (p) => (
    <Stage {...p} label="A capacitor of 4 µF with 50 V is joined with a coil of 10 mH" seconds={5} height={186} answer="5 mJ − 1.8 mJ = ½L·I², so I = 0.8 A">
      {(t, done) => { const a = done ? clamp(t / 4.5) * (TAU - 0.927) : 0; const c = cos(a); const end = done && t > 4.5; return <><Circuit t={done ? -4 * c : 0} wires="M60 40H190V150H60Z" parts={[["C|<", 60, 95, "4 µF"], ["W|", 190, 95, "10 mH"]]} flows={done ? [[[[60, 90], [60, 40], [190, 40], [190, 70]], 0.5]] : []} /><Level x={290} y={150} h={110} share={c * c}>½CV²</Level><Level x={350} y={150} h={110} share={1 - c * c} color={GOOD}>½LI²</Level><Note x={125} y={92} color={INK}>{done ? `${Math.round(Math.abs(50 * c))} V` : "50 V"}</Note>{end && <Note x={125} y={114} color={GOOD}>0.8 A</Note>}</>; }}
    </Stage>
  ),
  "at-twice-the-frequency": (p) => (
    <Stage {...p} label="Voltages in a series circuit: 30 V on the resistor, 40 V on the coil, 80 V on the capacitor" seconds={3.4} height={206} answer="40 − 80 becomes 80 − 40: the same 50 V, the coil 80 V">
      {(t, done) => { const s = done ? soft(clamp((t - 0.5) / 2.4)) : 0; const [l, c] = [mix(40, 80, s), mix(80, 40, s)]; const k = 1.15; const [x, y] = [150, 104]; return <><Force at={[x, y]} dir={0} len={30 * k * 2} color={INK}>30 V</Force><Force at={[x, y]} dir={90} len={l * k} color={HOT} dx={28} dy={8}>{Math.round(l)} V</Force><Force at={[x, y]} dir={-90} len={c * k} color={LINE} dx={28} dy={-8}>{Math.round(c)} V</Force><Note x={x - 12} y={y - l * k + 12} at="end" size={13}>coil</Note><Note x={x - 12} y={y + c * k - 6} at="end" size={13}>capacitor</Note>{done && <><Line d={`M${x} ${y}L${x + 69} ${y + (c - l) * k}`} color={GOOD} w={2.6} /><Note x={x + 80} y={y + (c - l) * k + 5} at="start" color={GOOD}>{Math.round(sqrt(900 + (c - l) ** 2))} V</Note></>}</>; }}
    </Stage>
  ),
  "who-is-ahead": (p) => (
    <Stage {...p} label="Resistance and reactance of four circuits as arrows" height={170} answer="P 0 · Q 1/√2 behind · R 1 · S ½ ahead">
      {(t, done) => <>{[["P", 0, 24, 0], ["Q", 30, 30, 0], ["R", 24, 46, 46], ["S", 24, 0, 42]].map(([name, r, l, c], i) => { const [x, y] = [44 + i * 92, 84]; return <g key={name}><Note x={x + 10} y={26} color={INK}>{name}</Note><Dot x={x} y={y} r={3} color={LINE} /><Force at={[x, y]} dir={0} len={r} color={INK} /><Force at={[x, y]} dir={90} len={l} color={HOT} /><Force at={[x, y]} dir={-90} len={c} color={LINE} />{done && <Line d={`M${x} ${y}l${r} ${c - l}`} color={GOOD} w={3} />}</g>; })}<Note x={200} y={160} size={13}>right: resistance · up: coil · down: capacitor</Note></>}
    </Stage>
  ),
  "the-easy-way-round": (p) => (
    <Stage {...p} label="A tiny ring of 1 cm in the centre of a large ring of 10 cm" seconds={3} height={206} answer="The same M both ways: µ₀πa²/(2R)·100 A/s = 197 nV">
      {(t, done) => <><Ring x={200} y={103} r={92} color={done ? GOOD : INK} w={3.4} /><Ring x={200} y={103} r={9.2} color={HOT} w={3} />{done && range(2).map((i) => { const s = (t * 0.7 + i / 2) % 1; return <Ring key={i} x={200} y={103} r={12 + 76 * s} color={HOT} w={1.4} opacity={1 - s} />; })}<Line d="M200 103H292" color={SOFT} dash /><Note x={252} y={95} size={13}>10 cm</Note><Note x={200} y={134} size={13}>1 cm</Note></>}
    </Stage>
  ),
  "three-parts-of-a-flux": (p) => (
    <Plot {...p} label="Flux against time: up to 4 Wb in 2 s, level until 5 s, down to 0 at 6 s" x={[0, 6.6]} y={[0, 5]} names={["t (s)", "Wb"]} xt={[2, 5, 6]} yt={[2, 4]} curves={[[[[0, 0], [2, 4], [5, 4], [6, 0]]]]} answer="2 V for 2 s, 4 V for 1 s on 3 Ω: 8/3 + 16/3 = 8 J">
      {(at, now, done) => done && [[1, 1, "2 V"], [3.5, 4, "0 V"], [5.35, 1, "4 V"]].map(([x, y, words]) => <Note key={words} x={at([x, 0])[0] + (x === 1 ? 18 : 0)} y={at([0, y])[1] - (y === 4 ? 10 : 0)} color={GOOD}>{words}</Note>)}
    </Plot>
  ),
  "direct-and-alternating-together": (p) => (
    <Plot {...p} label="A current of 3 A with an alternating current of 4√2 A on top" x={[0, 2]} y={[-4, 10]} names={["t", "i (A)"]} yt={[3]} curves={[[() => 3, { color: LINE, dash: true }], [(x) => 3 + 5.657 * sin(PI * 2 * x)]]} answer="√(3² + 4²) = 5 A" then={{ curves: [[() => 5, { color: GOOD, name: [1.62, "5 A", 6, -8] }]] }} />
  ),
  "a-rod-that-falls-slowly": (p) => (
    <Stage {...p} label="A level rod of 50 cm slides down two upright rails joined at the top by 0.5 Ω, in a field into the page" seconds={4.4} height={206} answer="mg = B²l²v/R, so v = 2 m/s">
      {(t, done) => { const u = done ? t : 0; const y = 56 + 24 * (u - 0.5 * (1 - exp(-u * 2))); const v = 1 - exp(-u * 2); return <><Line d="M130 24V200M270 24V200M130 24H270" w={3} /><Part part={["R", 200, 24, "", {}]} /><Note x={286} y={28} at="start">0.5 Ω</Note><Field x={134} y={40} w={132} h={158} nx={4} ny={5} /><rect x="122" y={y} width="156" height="8" rx="4" fill={HOT} /><Force at={[200, y + 8]} dir={-90} len={26} color={INK}>1 N</Force>{done && <Force at={[200, y]} dir={90} len={26 * v} color={GOOD} />}{done && <Note x={300} y={y + 9} at="start" color={v > 0.98 ? GOOD : INK}>{(2 * v).toFixed(1)} m/s</Note>}</>; }}
    </Stage>
  ),
  "a-small-lamp-on-a-large-voltage": (p) => (
    <Stage {...p} label="A lamp for 100 V and 50 W in series with a capacitor on 200 V of alternating voltage" height={186} answer="173 V at 0.5 A are 346 Ω: C = 9.19 µF">
      {(t, done) => <><Circuit wires="M40 40H180V150H40Z" parts={[["L", 110, 40, "100 V, 50 W", { on: 0.7 }], ["C|<", 180, 95, "C"]]} />{source(40, 95)}<Note x={62} y={100} at="start">200 V</Note>{done && <><Force at={[250, 40]} dir={0} len={56} color={INK}>100 V</Force><Force at={[306, 40]} dir={-90} len={97} color={LINE}>173 V</Force><Line d="M250 40L306 137" color={GOOD} w={2.6} /><Note x={262} y={102} at="end" color={GOOD}>200 V</Note></>}</>}
    </Stage>
  ),
  "more-than-the-source-gives": (p) => (
    <Plot {...p} label="A source of 10 V with 5 Ω, 0.1 H and 10 µF in series" x={[0, 2]} y={[0, 225]} box={[232, 28, 346, 160]} names={["f", "V on C"]} xt={[[1, "f₀"]]} yt={p.done ? [[10, "10"], 200] : [[10, "10"]]} height={184} seconds={3.4} answer="2 A through 1/(ωC) = 100 Ω: 200 V" then={(now) => ({ curves: [[(f) => 10 / sqrt((1 - f * f) ** 2 + (0.05 * f) ** 2), { to: max(0.02, now), color: GOOD }]] })}>
      {() => <><Circuit wires="M30 40H170V150H30Z" parts={[["R", 100, 40, "5 Ω"], ["W|<", 170, 95, "0.1 H"], ["C", 100, 150, "10 µF"]]} />{source(30, 95)}<Note x={50} y={100} at="start" size={13}>10 V</Note></>}
    </Plot>
  ),
  "statements-about-a-choke": (p) => (
    <Stage {...p} label="A lamp on alternating voltage with a coil in series. An iron core can be pushed into the coil." seconds={4} height={186} answer="With the core the lamp gets darker: P, Q, S">
      {(t, done) => { const s = done ? soft(clamp((t - 0.6) / 2.6)) : 0; return <><Circuit wires="M60 50H330V150H60Z" parts={[["L|", 330, 100, "", { on: mix(0.8, 0.25, s) }], ["W", 180, 50, ""]]} />{source(60, 100)}<path d="M150 50q7.5 -16 15 0q7.5 -16 15 0q7.5 -16 15 0q7.5 -16 15 0" stroke={HOT} strokeWidth="3" /><rect x={mix(230, 150, s)} y="54" width="62" height="12" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={mix(261, 181, s)} y={84} size={13}>iron</Note></>; }}
    </Stage>
  ),
  "why-the-core-is-cut-into-sheets": (p) => (
    <Stage {...p} label="The core of a transformer in one piece and built from thin sheets" seconds={4} height={176} answer="Narrow loops: small currents, little heat. Both true">
      {(t, done) => <>{[[60, 1], [230, 6]].map(([x, n]) => <g key={x}><rect x={x} y="20" width="114" height="114" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" />{range(n).map((i) => { const w = 114 / n; const [cx, rx] = [x + (i + 0.5) * w, w / 2 - 4]; return <g key={i}>{n > 1 && i > 0 && <Line d={`M${x + i * w} 20V134`} color={LINE} w={2.4} />}{done && <><ellipse cx={cx} cy="77" rx={rx} ry="50" stroke={n > 1 ? GOOD : HOT} strokeWidth={n > 1 ? 1.4 : 3} />{range(n > 1 ? 1 : 4).map((k) => <Dot key={k} x={cx + rx * cos(t * 2 + (k * TAU) / 4)} y={77 + 50 * sin(t * 2 + (k * TAU) / 4)} r={n > 1 ? 2.4 : 4} color={n > 1 ? GOOD : HOT} />)}</>}</g>; })}<Note x={x + 57} y={156}>{n > 1 ? "sheets" : "one piece"}</Note></g>)}</>}
    </Stage>
  ),
  "the-rod-that-comes-back": (p) => (
    <Stage {...p} label="Two rails joined by a coil of 0.4 H. A rod of 0.1 kg starts with 2 m/s." seconds={5} height={176} answer="ω = Bl/√(mL) = 5: 0.4 m out, back after π/5 s: A, B, D">
      {(t, done) => { const a = done ? t * 1.9 : 0; const x = 160 + 130 * sin(a); return <>{rails(44, 84, 60, 384)}<Line d="M60 44V128" /><Part part={["W|", 60, 86, "", {}]} /><Note x={44} y={91} at="end" size={13}>0.4 H</Note><Field x={76} y={48} w={300} h={76} nx={9} ny={3} /><Line d="M160 36V136" color={SOFT} dash />{rod(x, 44, 84, HOT)}<Force at={[x, 28]} dir={cos(a) > 0 ? 0 : 180} len={44 * Math.abs(cos(a))} color={INK} />{done && <Force at={[x, 152]} dir={sin(a) > 0 ? 180 : 0} len={44 * Math.abs(sin(a))} color={GOOD} />}{!done && <Note x={212} y={32} at="start" color={INK}>2 m/s</Note>}</>; }}
    </Stage>
  ),
  "from-wide-rails-to-narrow-ones": (p) => (
    <Stage {...p} label="A wide pair of rails joined to a pair half as wide. A rod of 2 kg starts on the wide one, 1 kg is at rest on the narrow one." seconds={4.6} height={186} answer="In the end 2·v₁ = v₂: 3 m/s and 6 m/s">
      {(t, done) => { const u = done ? t : 0; const e = 1 - exp(-1.3 * u); const [v1, v2] = [9 - 6 * e, 6 * e]; const x1 = min(196, 40 + 9 * (3 * u + (6 * e) / 1.3)); const x2 = 236 + 7 * (6 * u - (6 * e) / 1.3); return <><Line d="M20 30H210V58H386M20 142H210V114H386" w={3} /><Field x={24} y={34} w={182} h={104} nx={5} ny={3} /><Field x={214} y={62} w={170} h={48} nx={5} ny={2} />{rod(x1, 30, 112, HOT)}{x2 < 384 && rod(x2, 58, 56, INK)}<Note x={x1} y={170} color={HOT}>2 kg</Note><Note x={min(360, x2)} y={146} color={INK}>1 kg</Note><Note x={300} y={30} color={done && u > 3.8 ? GOOD : INK}>{v1.toFixed(1)} and {v2.toFixed(1)} m/s</Note></>; }}
    </Stage>
  ),
  "the-ring-that-remembers": (p) => (
    <Stage {...p} label="A superconducting ring in a field of 0.2 T that is switched off" seconds={4} height={186} answer="It keeps its 2 mWb: 2 A, 2 mJ. A and B">
      {(t, done) => { const s = done ? clamp((t - 0.4) / 2) : 0; return <>{range(7).map((i) => { const x = 80 + i * 40; const inside = x > 130 && x < 270; return <g key={i} opacity={inside ? 1 : 1 - s}><Arrow from={[x, 170]} to={[x, 18]} color={inside && done ? GOOD : LINE} w={1.8} /></g>; })}<ellipse cx="200" cy="100" rx="80" ry="22" stroke={INK} strokeWidth="6" />{s > 0 && range(7).map((i) => { const a = -t * 2.4 + (i / 7) * TAU; return <Dot key={i} x={200 + 80 * cos(a)} y={100 + 22 * sin(a)} r={3.4} color={HOT} opacity={s} />; })}{done && s === 1 && <Note x={300} y={96} at="start" color={GOOD}>2 A</Note>}</>; }}
    </Stage>
  ),
  "the-ring-that-starts-to-spin": (p) => (
    <Stage {...p} label="A thin charged plastic ring in a field along its axis. The field is switched off." seconds={4.4} height={186} answer="qr²B/2 = mr²ω, so ω = 0.5 rad/s">
      {(t, done) => { const s = done ? clamp((t - 0.4) / 1.6) : 0; const a = done ? (t < 2 ? (s * s * 1.6 * 0.6) / 2 : 0.48 + (t - 2) * 0.6) : 0; return <>{range(5).map((i) => <g key={i} opacity={1 - s}><Arrow from={[120 + i * 40, 172]} to={[120 + i * 40, 16]} color={LINE} w={1.8} /></g>)}<Line d="M200 10V178" color={SOFT} dash /><ellipse cx="200" cy="100" rx="90" ry="26" stroke={INK} strokeWidth="5" />{range(12).map((i) => { const b = a + (i / 12) * TAU; return <Charge key={i} x={200 + 90 * cos(b)} y={100 + 26 * sin(b)} r={7} />; })}</>; }}
    </Stage>
  ),
  "the-current-that-does-not-care": (p) => (
    <Stage {...p} label="100 V of alternating voltage with a coil of 0.1 H in series, then 10 µF parallel to a resistor R" height={190} answer="ωL = 1/(ωC) = 100 Ω: always 100 V/100 Ω = 1 A">
      {(t, done) => <><Circuit wires="M60 40H330V160H60ZM220 40V160" parts={[["W", 140, 40, "0.1 H"], ["C|<", 220, 100, "10 µF"], ["R|", 330, 100, done ? "1 A" : "R", { color: done ? GOOD : undefined }]]} />{source(60, 100)}<Note x={82} y={105} at="start">100 V</Note></>}
    </Stage>
  ),
  "a-box-with-two-ends": (p) => (
    <Plot {...p} label="The voltage and the current of a closed box. The current is ahead." x={[0, 2]} y={[-1.2, 1.2]} names={["t", ""]} curves={[[(x) => sin(TAU * x), { name: [0.27, "v, 100 V", 10, -2] }], [(x) => 0.7 * sin(TAU * x + rad(37)), { color: INK, name: [0.97, "i, 2 A", -4, -10, "end"] }]]} answer="A capacitor: Z = 50, R = 40, X = 30 Ω. B and D" />
  ),
  "the-loop-that-bounces": (p) => (
    <Stage {...p} label="A superconducting square loop falls into a level field with a sharp upper edge" seconds={5} height={206} answer="mg(h + 0.2) = ½·4·0.2², so h = 20 cm">
      {(t, done) => {
        // Free fall over h = 20 cm, then a swing about the depth of 5 cm with ω² = 200 for lengths in m; the picture runs slower
        const slow = done ? t / 7.2 : 0; const T1 = 0.2; const w = sqrt(200); const v = 2;
        const inside = slow - T1; const A = sqrt(0.05 ** 2 + (v / w) ** 2); const ph = Math.asin(-0.05 / A); const T2 = (PI - 2 * ph) / w;
        const d = slow < T1 ? -0.2 + 5 * slow * slow : inside < T2 ? 0.05 + A * sin(w * inside + ph) : -(v * (inside - T2) - 5 * (inside - T2) ** 2);
        const y = 118 + d * 240;
        return <><rect x="60" y="118" width="280" height="84" fill={HOT} fillOpacity="0.08" /><Field x={60} y={120} w={280} h={82} nx={9} ny={3} /><Line d="M60 118H340" color={LINE} /><rect x="176" y={y - 48} width="48" height="48" stroke={INK} strokeWidth="4" />{done && d > 0 && <Force at={[200, y]} dir={90} len={d * 190} color={GOOD} />}{!done && <Size from={[250, 118]} to={[250, y]} gap={-9}>h</Size>}</>;
      }}
    </Stage>
  ),
  "the-current-that-jumps": (p) => (
    <Stage {...p} label="12 V, 4 Ω, a coil of 2 H and a coil of 1 H that is bridged by a switch" seconds={4.4} height={196} answer="2·3 = 3·I: 3 A jumps to 2 A, 9 − 6 = 3 J lost">
      {(t, done) => { const open = done && t > 1.5; const i = !open ? 3 : 3 - exp(-(t - 1.5) * 1.2); return <><Circuit t={t} wires="M50 50H350V160H50ZM240 50V20H330V50" parts={[["B|", 50, 105, "12 V"], ["R", 110, 50, "4 Ω"], ["W", 185, 50, "2 H"], ["W_", 285, 50, "1 H"], ["S", 285, 20, "", { shut: !open }]]} flows={done ? [[[[50, 100], [50, 50], [240, 50]], i * 0.5], ...(open ? [[[[240, 50], [330, 50]], i * 0.5]] : [[[[240, 50], [240, 20], [330, 20], [330, 50]], i * 0.5]]), [[[330, 50], [350, 50], [350, 160], [50, 160], [50, 110]], i * 0.5]] : []} /><Note x={200} y={120} color={open && t < 2 ? GOOD : INK} size={16}>{done ? `${i.toFixed(1)} A` : ""}</Note>{open && t < 1.8 && <Line d="M280 8l5 9M296 6l-5 10M288 2v10" color={HOT} />}</>; }}
    </Stage>
  ),
  "from-three-amperes-to-five": (p) => <Plot {...p} label="The point 3 A and 9 J" run={p.done ? (x) => x * x : undefined} runs={[0, 5]} x={[0, 6]} y={[0, 31]} names={["I (A)", "W (J)"]} xt={[3, 5]} yt={p.done ? [9, 25] : [9]} dots={[[3, 9, "", 0, 0]]} curves={p.done ? [[(x) => x * x, { to: 5.4 }]] : []} answer="W grows with I²: 9 · 25/9 = 25 J" then={{ drop: [[5, 25]] }} />,
};

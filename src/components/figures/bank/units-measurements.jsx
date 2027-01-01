import { Glass } from "../chem";
import { Arrow, Block, Dot, Floor, Line, Note } from "../kit";
import { Angle, Car, Force, Gauge, Scale, Ship, Size, Vernier } from "../things";
import { Circuit } from "../circuit";
import { Stack } from "../quanta";
import { Ray } from "../light";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, through, trace } from "../math";

const { sin, cos, exp, min, max, sqrt } = Math;
const cm = (v) => (Math.round(v) % 10 === 0 ? String(Math.round(v) / 10) : "");
const egg = (x, y, s) => `M${x} ${y - 38 * s}C${x + 24 * s} ${y - 38 * s} ${x + 32 * s} ${y + 2 * s} ${x + 28 * s} ${y + 14 * s}C${x + 23 * s} ${y + 32 * s} ${x - 23 * s} ${y + 32 * s} ${x - 28 * s} ${y + 14 * s}C${x - 32 * s} ${y + 2 * s} ${x - 24 * s} ${y - 38 * s} ${x} ${y - 38 * s}Z`;

export default {
  "which-one-is-a-length": (p) => (
    <Stage {...p} label="A car with the speed v brakes with a" seconds={3.6} height={160} answer="(m/s)²/(m/s²) = m: twice the way to brake">
      {(t, done) => { const s = done ? 1 - (1 - clamp(t / 3)) ** 2 : 0; const x = 96 + 200 * s; return <><Floor y={110} />{done && <Line d={`M96 118H${x}`} color={GOOD} w={4} />}<Car x={x} y={110} />{s < 1 && <Force at={[x + 34, 90]} dir={0} len={46 * (1 - s) + 4} color={INK}>v</Force>}{s < 1 && <Force at={[x - 34, 90]} dir={180} len={28} color={HOT}>a</Force>}{s === 1 && <Size from={[96, 136]} to={[296, 136]} gap={-3} color={GOOD}>v²/2a</Size>}</>; }}
    </Stage>
  ),
  "three-figures": (p) => (
    <Stage {...p} label="Four numbers: 0.00250, 2.50, 250.0 and 2.5 times ten squared" height={150} answer="Zeros in front do not count: 3, 3, 4 and 2">
      {(t, done) => [["0.00", "250", "", 3], ["", "2.50", "", 3], ["", "250.0", "", 4], ["", "2.5", "·10²", 2]].map(([a, b, c, n], i) => { const x = 62 + i * 92; return <g key={i}><text x={x} y="70" textAnchor="middle" fontSize="19" fontWeight="700"><tspan fill={done ? LINE : INK}>{a}</tspan><tspan fill={done ? (n === 3 ? GOOD : HOT) : INK}>{b}</tspan><tspan fill={done ? LINE : INK}>{c}</tspan></text>{done && <Note x={x} y={106} color={n === 3 ? GOOD : HOT} size={16}>{n}</Note>}</g>; })}
    </Stage>
  ),
  "twenty-on-nineteen": (p) => (
    <Stage {...p} label="A main scale in millimetres with a vernier: 20 divisions as long as 19 millimetres" height={160} answer="1 mm − 19/20 mm = 0.05 mm">
      {(t, done) => <><Vernier x={22} y={76} from={0} k={17} at={1} n={20} part={0.95} name={(v) => (Math.round(v) % 10 === 0 ? `${Math.round(v)}` : "")} />{done && <><rect x="50" y="60" width="17" height="34" stroke={GOOD} strokeWidth="1.8" /><Note x={58} y={146} color={GOOD}>1 − 0.95</Note></>}<Size from={[39, 134]} to={[39 + 19 * 17, 134]}>{done ? "" : "20 divisions = 19 mm"}</Size></>}
    </Stage>
  ),
  "a-newton-in-other-units": (p) => (
    <Stage {...p} label="A body of 100 g that is given 10 cm per second in each second" seconds={3} height={150} answer="0.1 kg·0.1 m/s² = 0.01 N: 1 N is 100 of them">
      {(t, done) => { const s = done ? clamp(t / 2.8) ** 2 : 0; const x = 80 + 180 * s; return <><Floor y={106} /><Block x={x} y={80} w={62} h={52}>100 g</Block><Force at={[x + 32, 80]} dir={0} len={44} color={HOT}>1 unit</Force><Note x={200} y={136} size={13}>+10 cm/s in 1 s</Note></>; }}
    </Stage>
  ),
  "how-dense-is-the-ball": (p) => (
    <Stage {...p} label="A ball whose mass is known to 1 percent and its diameter to 2 percent" height={180} answer="1 + 3·2 = 7%: the diameter counts three times">
      {(t, done) => <><circle cx="120" cy="86" r="48" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={120} y={91} color={INK}>m ± 1%</Note><Size from={[72, 152]} to={[168, 152]} gap={-5}>d ± 2%</Size>{done ? <Stack x={250} y={160} w={56} k={20} parts={[[1, "m", LINE], [2, "d", HOT], [2, "d", HOT], [2, "d", HOT]]} /> : <Note x={278} y={91}>?</Note>}</>}
    </Stage>
  ),
  "past-the-zero": (p) => (
    <Stage {...p} label="A screw gauge with a wire: 2.5 mm on the main scale and 28 on the head" height={176} answer="2.5 + 0.28 − 0.04 = 2.74 mm">
      {(t, done) => <><Gauge x={56} y={62} open={2.5} mark="28" /><circle cx={56 + 10} cy="62" r="9" fill={HOT} /><Note x={196} y={128} size={13} at="start">closed: 4 past the zero</Note>{done && <Note x={196} y={150} color={GOOD} at="start">0.04 too much</Note>}</>}
    </Stage>
  ),
  "five-times-the-same-swing": (p) => (
    <Stage {...p} label="Five measured times on a line" height={160} answer="(0.02 + 0.02 + 0.04 + 0 + 0.04)/5 = 0.024: 1.2%">
      {(t, done) => { const X = (v) => 200 + (v - 2) * 3400; return <><Line d="M30 96H370" />{[1.96, 1.98, 2, 2.02, 2.04].map((v) => <g key={v}><Line d={`M${X(v)} 92v8`} /><Note x={X(v)} y={118} size={13}>{v.toFixed(2)}</Note><Dot x={X(v)} y={96} r={6} color={HOT} />{done && v !== 2 && <Size from={v < 2 ? [X(v), v < 1.97 ? 40 : 64] : [X(2), v > 2.03 ? 40 : 64]} to={v < 2 ? [X(2), v < 1.97 ? 40 : 64] : [X(v), v > 2.03 ? 40 : 64]} color={GOOD}>{Math.abs(v - 2).toFixed(2)}</Size>}</g>)}{done && <Line d={`M${X(2)} 26V88`} color={GOOD} dash />}</>; }}
    </Stage>
  ),
  "how-much-may-you-write-down": (p) => (
    <Stage {...p} label="A stone of 5.74 g with a volume of 1.2 cubic centimetres" height={170} answer="1.2 has two figures, so the answer has two: 4.8">
      {(t, done) => <><path d="M74 96l22 -16l34 2l16 22l-10 26l-40 4l-24 -16Z" fill={LINE} fillOpacity="0.4" stroke={INK} strokeWidth="2" /><Scale x={108} y={156} w={104}>5.74 g</Scale><Glass x={236} y={156} w={54} h={110} level={0.6}>{""}</Glass><Note x={236} y={36} color={INK}>1.2 cm³</Note>{done ? <><Note x={336} y={80}>4.783…</Note><Note x={336} y={112} color={GOOD} size={18}>4.8</Note></> : <Note x={336} y={100}>?</Note>}</>}
    </Stage>
  ),
  "a-star-that-beats": (p) => (
    <Stage {...p} label="A star that swells and shrinks, and a second star that is four times as dense" seconds={8} live height={180} answer="T ~ 1/√(G·ρ): half as long, 5 days">
      {(t, done) => { const star = (x, r, beat, color) => { const q = r * (1 + 0.14 * sin(t * beat)); return <g><circle cx={x} cy="82" r={q + 12} fill={HOT} fillOpacity="0.12" /><circle cx={x} cy="82" r={q} fill={HOT} fillOpacity="0.55" stroke={color} strokeWidth="2" /></g>; }; return <>{star(110, 44, 1.6, HOT)}{star(290, 28, done ? 3.2 : 0, done ? GOOD : HOT)}<Note x={110} y={164} color={INK}>10 days</Note><Note x={290} y={164} color={done ? GOOD : INK}>{done ? "5 days" : "4ρ: ?"}</Note></>; }}
    </Stage>
  ),
  "how-many-swings": (p) => (
    <Plot {...p} label="The error of g from the time against the number of swings, and the error from the length" x={[0, 260]} y={[0, 0.55]} names={["swings", "error in %"]} xt={p.done ? [50, 100, 200] : [50, 200]} yt={[0.1]} curves={[[() => 0.1, { color: INK, name: [225, "length", 0, -8, "middle"] }]]} answer="2·0.1/(2n) = 0.001, so n = 100" then={{ curves: [[(n) => 10 / n, { from: 18.5, name: [36, "time", 10, -4] }]], drop: [[100, 0.1]], dots: [[100, 0.1, "", 0, 0, "start", GOOD]] }} />
  ),
  "hidden-kinds-of-quantities": (p) => (
    <Stage {...p} label="Four expressions and their dimensions" height={176} answer="P-4, Q-2, R-1, S-3">
      {(t, done) => <Rows x={[60, 160]} y={44} step={34} size={15} rows={[["ε₀·E²", "energy per volume: pressure"], ["L/R", "time to fade: time"], ["E/B", "straight on: speed"], ["h/e", "energy·time/charge: flux"]].map(([a, b]) => [a, done ? b : "?"])} />}
    </Stage>
  ),
  "read-it-yourself": (p) => (
    <Stage {...p} label="Main scale with the marks 1, 2 and 3 cm; the zero of the vernier is between 13 and 14 mm, and one vernier mark lies under a mark of the main scale" height={150} answer="13 + 0.6 + 0.2 = 13.8 mm">
      {(t, done) => <><Vernier x={20} y={76} w={364} from={4} k={14} at={13.6} n={10} part={0.9} name={cm} hit={done ? 6 : undefined} />{done && <Note x={20 + (13.6 + 5.4 - 4) * 14} y={140} color={GOOD}>6</Note>}</>}
    </Stage>
  ),
  "two-resistors-side-by-side": (p) => (
    <Stage {...p} label="Two resistors in parallel: 6 ohm and 3 ohm, each with its error" height={170} answer="ΔR = 4·(0.3/36 + 0.15/9) = 0.1 Ω">
      {(t, done) => <Circuit wires="M40 86H120V44H280V86H360M120 86V128H280V86" parts={[["R", 200, 44, "(6 ± 0.3) Ω"], ["R_", 200, 128, "(3 ± 0.15) Ω"]]} nodes={[[120, 86], [280, 86], [40, 86], [360, 86, done ? "2 ± 0.1" : "2 Ω", -6, -12, done ? GOOD : INK]]} />}
    </Stage>
  ),
  "the-growing-fireball": (p) => (
    <Stage {...p} label="A fireball grows in the air" seconds={4.4} height={196} answer="r ~ t^(2/5): 32^(2/5) = 4">
      {(t, done) => { const s = done ? 32 ** clamp(t / 4) : 1; const r = 24 * s ** 0.4; return <><path d={`M${200 - r * 1.75} 168A${r * 1.75} ${r * 1.75} 0 0 1 ${200 + r * 1.75} 168Z`} transform="translate(0 0)" fill={HOT} fillOpacity="0.16" stroke={HOT} strokeWidth="2" /><path d="M158 168A42 42 0 0 1 242 168" stroke={INK} strokeWidth="1.8" strokeDasharray="4 5" /><Floor y={168} /><Note x={200} y={158} color={INK} size={13}>r₁</Note><Note x={34} y={30} at="start" color={INK}>{Math.round(10 * s)} ms</Note>{s === 32 && <Note x={200} y={42} color={GOOD}>4·r₁</Note>}</>; }}
    </Stage>
  ),
  "units-with-a-different-start": (p) => (
    <Stage {...p} label="A block is pushed with one unit of force for one unit of time" seconds={3.4} height={160} answer="100 J/(10 m/s·2 s) = 5 N">
      {(t, done) => { const s = done ? clamp(t / 3) : 0; const x = 70 + 230 * s; return <><Floor y={100} /><Block x={x} y={78} w={50} h={44} /><Force at={[x + 26, 78]} dir={0} len={36} color={done ? GOOD : HOT}>{done ? "5 N" : "F"}</Force><Size from={[70, 126]} to={[300, 126]} gap={-4}>10 m/s · 2 s = 20 m</Size><Note x={70} y={40} color={INK} at="start">100 J</Note></>; }}
    </Stage>
  ),
  "weighing-a-gas": (p) => (
    <Stage {...p} label="An empty flask and the same flask with a gas, each on a balance" height={186} answer="0.50 ± 0.02 g: 0.02/0.50 = 4%">
      {(t, done) => <>{[[110, 0, "25.30 ± 0.01"], [290, 1, "25.80 ± 0.01"]].map(([x, full, words]) => <g key={x}><path d={`M${x - 9} 26V52Q${x - 40} 64 ${x - 40} 94Q${x - 40} 130 ${x} 130Q${x + 40} 130 ${x + 40} 94Q${x + 40} 64 ${x + 9} 52V26Z`} stroke={INK} strokeWidth="2.2" fill={HOT} fillOpacity={full * 0.16} />{full === 1 && range(12).map((i) => <Dot key={i} x={x + 30 * sin(i * 2.4) * sqrt((i + 1) / 12)} y={94 + 28 * cos(i * 2.4) * sqrt((i + 1) / 12)} r={2.6} color={HOT} />)}<Scale x={x} y={152} w={116}>{words}</Scale></g>)}<Note x={200} y={176} color={done ? GOOD : undefined}>{done ? "the errors add: 0.02 g" : "in g"}</Note></>}
    </Stage>
  ),
  "an-angle-to-the-minute": (p) => (
    <Stage {...p} label="A scale in half degrees with a vernier of 30 divisions; the zero of the vernier has just passed 41.5 degrees" height={150} answer="41.5° + 18·1′ = 41.8°">
      {(t, done) => <><Vernier x={16} y={76} w={370} from={41} unit={0.5} k={23.6} long={10} name={(v) => (Math.abs(v % 5) < 0.01 || v === 41 ? `${Math.round(v)}°` : "")} at={41.8} n={30} part={0.5 * 29 / 30} hit={done ? 18 : undefined} />{done && <Note x={16 + (41.8 - 41 + 18 * 0.48333) * 23.6} y={140} color={GOOD}>18</Note>}</>}
    </Stage>
  ),
  "a-thin-tube": (p) => (
    <Stage {...p} label="Water flows through a thin tube" seconds={6} live height={180} answer="4·1 + 1 + 1 + 1 = 7%: r counts four times">
      {(t, done) => <><Line d={done ? "M20 52H236M20 116H236" : "M20 52H380M20 116H380"} color={INK} w={3} />{range(done ? 7 : 9).map((i) => { const y = 60 + (i % 7) * 8; const v = 1 - ((y - 84) / 32) ** 2; const W = done ? 200 : 344; return <Dot key={i} x={28 + ((i * 47 + t * 60 * v) % W)} y={y} r={3.6} color={HOT} />; })}{range(7).map((i) => { const y = 60 + i * 8; return <Arrow key={i} from={[30, y]} to={[34 + 40 * (1 - ((y - 84) / 32) ** 2), y]} color={SOFT} w={1.5} />; })}<Size from={[done ? 210 : 330, 116]} to={[done ? 210 : 330, 52]} gap={-8}>{done ? "" : "2r"}</Size>{done ? <Stack x={290} y={160} w={46} k={19} parts={[[1, "p", LINE], [1, "l", LINE], [1, "Q", LINE], [4, "4·r", HOT]]} /> : null}</>}
    </Stage>
  ),
  "an-error-in-the-exponent": (p) => (
    <Plot {...p} label="The voltage of the capacitor against the time" x={[0, 32]} y={[0, 1.12]} names={["s", "V / V₀"]} xt={[10, 20]} yt={[1]} curves={[[(t) => exp(-t / 10)]]} drop={[[20, exp(-2)]]} dots={[[20, exp(-2)]]} answer="1% + (20/10)·1% = 3%" then={{ curves: [[(t) => exp(-2) * (1 - (t - 20) / 10), { from: 14, to: 29, color: GOOD, dash: true }]], dots: [[20, exp(-2), "slope −V/τ", 8, -14, "start", GOOD]] }} />
  ),
  "a-small-mistake-with-the-angle": (p) => (
    <Stage {...p} label="A ray enters glass at 45 degrees and is refracted to 30 degrees" height={196} answer="(cot 45° + cot 30°)·0.01745 = 4.8%">
      {(t, done) => { const [x, y] = [200, 98]; const ray = (a, up, L) => [x + (up ? -1 : 1) * L * sin(rad(a)), y + (up ? -1 : 1) * L * cos(rad(a))]; return <><rect x="40" y={y} width="320" height="92" fill={HOT} fillOpacity="0.09" /><Line d={`M40 ${y}H360`} w={2.4} /><Line d={`M${x} 10V188`} color={SOFT} dash />{done && <><path d={`M${x} ${y}L${ray(42.5, true, 112).join(" ")}L${ray(47.5, true, 112).join(" ")}Z`} fill={GOOD} fillOpacity="0.3" /><path d={`M${x} ${y}L${ray(27.5, false, 96).join(" ")}L${ray(32.5, false, 96).join(" ")}Z`} fill={GOOD} fillOpacity="0.3" /></>}<Ray points={[ray(45, true, 112), [x, y]]} /><Ray points={[[x, y], ray(30, false, 96)]} /><Angle at={[x, y]} from={90} to={135} r={30}>45°</Angle><Angle at={[x, y]} from={270} to={300} r={36}>30°</Angle></>; }}
    </Stage>
  ),
  "two-kinds-of-water-waves": (p) => (p.done ? (
    <Plot {...p} label="The speed of the waves against the wavelength" x={[0, 4.4]} y={[0, 2.4]} names={["λ", "v"]} xt={[[1, "√(σ/ρg)"]]} yt={[]} answer="Long: v ~ √λ. Short: v ~ 1/√λ. B is false" then={{ curves: [[(l) => sqrt(l), { from: 1, name: [3.2, "gravity", 0, 22, "middle"] }], [(l) => 1 / sqrt(l), { from: 0.19, to: 1, color: INK, name: [0.36, "surface", 10, -4] }]], drop: [[1, 1]], dots: [[1, 1, "", 0, 0, "start", GOOD]] }} />
  ) : (
    <Stage {...p} label="A long water wave and very short ripples" seconds={6} live height={180}>
      {(t) => <><Line d={through(trace((x) => [x, 60 + 16 * sin((x / 150) * TAU - t * 2.4)], 20, 380, 90))} color={HOT} w={2.4} /><Line d={through(trace((x) => [x, 136 + 4 * sin((x / 14) * TAU - t * 6)], 20, 380, 300))} color={HOT} w={2} /><Size from={[88, 24]} to={[238, 24]} gap={-4}>long: g and λ</Size><Note x={200} y={168}>short: σ, ρ and λ</Note></>}
    </Stage>
  )),
  "a-clock-made-of-the-sun": (p) => (
    <Stage {...p} label="The Sun with the speed of light and the constant G" seconds={3} height={180} answer="t = GM/c³ = 4.94 µs">
      {(t, done) => { const s = done ? clamp(t / 2.4) : 0; return <><circle cx="96" cy="86" r="52" fill={HOT} fillOpacity="0.4" stroke={HOT} strokeWidth="2" /><Note x={96} y={91} color={INK}>2·10³⁰ kg</Note><Line d="M200 86H350" color={LINE} /><Line d="M200 78v16M350 78v16" color={LINE} /><Dot x={mix(200, 350, s)} y={86} color={done ? GOOD : HOT} /><Note x={275} y={64} color={INK}>GM/c²</Note><Note x={275} y={118} color={done ? GOOD : undefined}>{done ? "1.48 km with c" : "light"}</Note></>; }}
    </Stage>
  ),
  "a-model-of-a-ship": (p) => (
    <Stage {...p} label="A small model and the real ship, 25 times as long" seconds={5} live height={170} answer="v²: ·25, L²: ·625: 4 N·15 625 = 62.5 kN">
      {(t, done) => <><Line d={through(trace((x) => [x, 122 + 3 * sin(x / 12 + t * 2)], 16, 384, 70))} color={HOT} /><Ship x={70} y={122} s={0.6} /><Ship x={244} y={122} s={2.6} /><Force at={[92, 112]} dir={0} len={24} color={INK} /><Note x={76} y={88} color={INK}>4 N</Note><Force at={[320, 104]} dir={0} len={50} color={done ? GOOD : INK} /><Note x={346} y={84} color={done ? GOOD : INK}>{done ? "62.5 kN" : "?"}</Note><Note x={70} y={152} size={13}>1</Note><Note x={244} y={152} size={13}>25</Note></>}
    </Stage>
  ),
  "cooking-a-big-egg": (p) => (
    <Stage {...p} label="A hen's egg of 60 g and a goose egg of 480 g of the same shape" seconds={5} height={196} answer="Twice the size, four times as long: 20 min">
      {(t, done) => { const now = done ? min(20, t * 4.4) : 0; return <>{[[110, 0.95, 5, "60 g"], [270, 1.9, 20, "480 g"]].map(([x, s, end, words]) => { const heat = clamp(now / end); return <g key={x}><path d={egg(x, 96, s)} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><path d={egg(x, 96, s)} stroke="none" fill={HOT} fillOpacity={0.35 * heat} /><circle cx={x} cy={96 + 4 * s} r={15 * s} fill={heat === 1 ? GOOD : HOT} fillOpacity={heat === 1 ? 0.8 : 0.3} /><Note x={x} y={182} color={INK} size={13}>{words}</Note></g>; })}<Note x={180} y={30} color={INK}>{done ? `${now.toFixed(0)} min` : "5 min · ?"}</Note></>; }}
    </Stage>
  ),
  "how-long-does-a-black-hole-live": (p) => (
    <Plot {...p} label="The mass of the black hole against the time" x={[0, 9.4]} y={[0, 2.35]} names={["time", "mass"]} xt={p.done ? [1, 8] : []} yt={[[1, "M"], [2, "2M"]]} dots={[[0, 1], [0, 2]]} answer="Power ~ R²·T⁴ ~ 1/M², life ~ M³: 8 times" then={{ curves: [[(t) => max(0, 1 - t) ** (1 / 3), { to: 1 }], [(t) => max(0, 8 - t) ** (1 / 3), { to: 8, color: INK }]], dots: [[1, 0, "", 0, 0, "start", GOOD], [8, 0, "", 0, 0, "start", GOOD]] }} />
  ),
  "an-unusual-spring": (p) => (
    <Plot {...p} label="The potential energy a times x to the fourth, with the lowest energy of the particle" x={[-1.35, 1.35]} y={[0, 2.6]} names={["x", "U"]} xt={[]} yt={[]} curves={[[(x) => x ** 4, {}], [() => 1.2, { from: -1.046, to: 1.046, color: INK, name: [0.5, "m", 0, -8, "middle"] }]]} answer="E ~ m^(−2/3): 8^(2/3) = 4 times lower" then={{ curves: [[() => 0.3, { from: -0.74, to: 0.74, color: GOOD, name: [0.42, "8m", 0, -8, "middle"] }]] }} />
  ),
  "what-dimensions-can-and-cannot-do": (p) => (
    <Stage {...p} label="An angle as an arc over a radius, and the curve of sin(ax²)" height={160} answer="Q is wrong: mv² and ½mv² have the same dimension">
      {(t, done) => <><Line d="M40 120H140M40 120L111 49" color={INK} /><path d="M140 120A100 100 0 0 0 110.7 49.3" stroke={HOT} strokeWidth="2.6" /><Note x={90} y={138}>r</Note><Note x={142} y={84} at="start" color={HOT}>s</Note><Line d="M210 84H376M210 30V138" w={1.5} /><Line d={through(trace((x) => [210 + x * 40, 84 - 40 * Math.sin(x * x)], 0, 4, 160))} color={HOT} w={2.4} /><Note x={384} y={100} at="end" size={13}>x</Note>{done && <><Note x={90} y={156} color={GOOD}>s/r: rad, no dimension</Note><Note x={294} y={156} color={GOOD}>ax² is a number: L⁻²</Note></>}</>}
    </Stage>
  ),
};

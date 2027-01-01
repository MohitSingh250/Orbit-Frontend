import { Arrow, Dot, Line, Note } from "../kit";
import { Circuit, Part } from "../circuit";
import { Clock, Size, Water } from "../things";
import { Graph, Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, clamp, mix, range, soft } from "../math";

const { sin, cos, exp, sqrt, min, max, floor, abs } = Math;
/** A resistor with small letters on it, for nets that are drawn aslant. */
const slant = ([x1, y1], [x2, y2], color = LINE, words) => { const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI; const l = Math.hypot(x2 - x1, y2 - y1) / 2; return <g key={`${x1}${y1}${x2}${y2}`}><g transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${a})`}><path d={`M${-l} 0H-18L-15 -6L-9 6L-3 -6L3 6L9 -6L15 6L18 0H${l}`} stroke={color} strokeWidth="2" strokeLinejoin="round" /></g>{words && <Note x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 12}>{words}</Note>}</g>; };

/** The voltage on the capacitor of the blinking lamp. */
const blink = (t) => (t < 2.772 ? 100 * (1 - exp(-t / 2)) : 100 - 50 * exp(-((t - 2.772) % 1.386) / 2));
/** A capacitor behind a source that grows by 2 V in each time constant, for ten of them. */
const charge = (t) => (t < 10 ? 2 * (t - 1 + exp(-t)) : 20 - 2 * (1 - exp(-10)) * exp(10 - t));

export default {
  "one-lamp-less": (p) => (
    <Stage {...p} label="Lamp A in series with two parallel lamps B and C on an ideal battery" seconds={4} height={196} answer="The current falls: A darker. B now has all of it: brighter">
      {(t, done) => {
        const out = done && t > 1.4;
        const [a, b, c] = out ? [0.45, 0.45, 0] : [0.8, 0.2, 0.2];
        return <Circuit t={done ? t : 0} wires="M50 90V30H330V160H50ZM210 30V160" parts={[["B|", 50, 95], ["L_", 130, 30, "A", { on: a }], ["L|", 210, 95, "B", { on: b }], out ? ["S|", 330, 95, "C", { color: HOT }] : ["L|", 330, 95, "C", { on: c }]]} flows={done ? [[[[50, 90], [50, 30], [210, 30]], out ? 0.75 : 1], [[[210, 30], [210, 160], [50, 160], [50, 100]], out ? 0.75 : 0.5], [[[210, 30], [330, 30], [330, 160], [210, 160]], out ? 0 : 0.5]] : []} />;
      }}
    </Stage>
  ),
  "the-stretched-heater-wire": (p) => (
    <Stage {...p} label="A heating wire that is stretched evenly until it is 25% longer" seconds={3.2} height={140} answer="R grows by 1.25² = 1.5625: 100/1.5625 = 64 W">
      {(t, done) => { const s = done ? soft(clamp(t / 2.6)) : 0; const l = 220 * (1 + 0.25 * s); return <><rect x={200 - l / 2} y={64 - 13 / sqrt(1 + 0.25 * s)} width={l} height={26 / sqrt(1 + 0.25 * s)} rx="4" fill={HOT} fillOpacity={0.5 - 0.2 * s} stroke={HOT} strokeWidth="2" /><Line d="M90 104V112M310 104V112" color={SOFT} /><Size from={[200 - l / 2, 108]} to={[200 + l / 2, 108]} gap={-13}>{s === 0 ? "L" : `${(1 + 0.25 * s).toFixed(2)} L`}</Size><Note x={200} y={36} color={s === 1 ? GOOD : INK} size={16}>{Math.round(100 / (1 + 0.25 * s) ** 2)} W</Note></>; }}
    </Stage>
  ),
  "slower-than-a-snail": (p) => (
    <Stage {...p} label="Free electrons in a copper wire of 1 mm² with 1.6 A" seconds={5} height={130} answer="v = I/(neA) = 10⁻⁴ m/s = 0.1 mm/s">
      {(t, done) => <><rect x="30" y="34" width="340" height="62" rx="8" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" />{range(30).map((i) => { const x = 40 + ((abs(sin(i * 12.9)) * 4375 + (done ? t * 5 : 0)) % 320); return <Dot key={i} x={x + (done ? 3 * sin(t * 21 + i * 7) : 0)} y={42 + ((i * 0.618) % 1) * 46 + (done ? 3 * cos(t * 19 + i * 5) : 0)} r={2.8} color={HOT} />; })}<Note x={200} y={22} color={INK}>10²⁹ electrons in each m³</Note><Arrow from={[240, 114]} to={[160, 114]} color={INK} /><Note x={256} y={119} at="start" size={13}>1.6 A</Note></>}
    </Stage>
  ),
  "two-readings-one-battery": (p) => (
    <Plot {...p} label="The voltage of a battery against its current: 8 V at 2 A and 9 V at 1 A" x={[0, 11]} y={[0, 11]} names={["I (A)", "V"]} xt={[1, 2, 5, 10]} yt={[5, 10]} dots={[[2, 8, "4 Ω"], [1, 9, "9 Ω"]]} answer="E = 10 V, r = 1 Ω: most at 5 A, 5 V: 25 W" then={{ curves: [[(x) => 10 - x, { to: 10 }]], area: [[() => 5, 0, 5, undefined, GOOD]], dots: [[5, 5, "25 W", 9, -9, "start", GOOD]] }} />
  ),
  "the-meter-that-changes-the-answer": (p) => (
    <Stage {...p} label="Two resistors of 4 kΩ in series on 12 V with a voltmeter across one of them that shows 5 V" height={196} answer="7 V/4 kΩ = 1.75 mA, 0.5 mA in the meter: 10 kΩ">
      {(t, done) => <Circuit wires="M60 30H300V170H60ZM220 30V170" parts={[["B|", 60, 100, "12 V"], ["R", 140, 30, "4 kΩ"], ["R|", 220, 100, "4 kΩ"], ["M|", 300, 100, done ? "5 V, 10 kΩ" : "5 V", { in: "V" }]].concat(done ? [["R", 140, 30, "7 V", { color: GOOD, dy: 38 }]] : [])} />}
    </Stage>
  ),
  "a-resistor-that-does-not-mind-the-heat": (p) => (
    <Plot {...p} label="The resistance of a carbon and a metal resistor against the temperature" x={[0, 200]} y={[0, 115]} names={["°C", "Ω"]} yt={p.done ? [20, 80, 100] : [100]} curves={[[() => 100, { color: p.done ? GOOD : INK, name: [60, "together"] }]]} answer="R·5·10⁻⁴ = (100 − R)·2·10⁻³, so R = 80 Ω" then={{ curves: [[(T) => 80 * (1 - 5e-4 * T), { name: [60, "carbon"] }], [(T) => 20 * (1 + 2e-3 * T), { color: LINE, name: [60, "metal"] }]] }} />
  ),
  "which-lamp-shines-more": (p) => (
    <Stage {...p} label="A lamp for 100 W and one for 25 W in series on 220 V" height={186} answer="4 times the resistance, 4 times the power: 16 W, 4 W">
      {(t, done) => <Circuit wires="M60 90V40H340V150H60Z" parts={[["B|", 60, 95, "220 V"], ["L_", 150, 40, done ? "484 Ω: 4 W" : "100 W", { on: done ? 0.2 : 0 }], ["L_", 260, 40, done ? "1936 Ω: 16 W" : "25 W", { on: done ? 0.85 : 0, color: done ? GOOD : undefined }]]} />}
    </Stage>
  ),
  "two-coils-in-a-kettle": (p) => (
    <Stage {...p} label="A kettle with two heating coils" seconds={4} height={196} answer="1/6 + 1/12 = 1/4: 4 minutes">
      {(t, done) => { const s = done ? clamp(t / 3.6) : 0; return <><path d="M130 60H250L268 166H112ZM130 70L96 58M250 78Q300 78 280 140" stroke={INK} strokeWidth="2.6" fill="none" /><Water x={122} y={86} w={136} h={78} t={t} waves={0.6 + 2 * s} />{[142, 154].map((y, i) => <path key={y} d={`M124 ${y}${"q6 -8 12 0q6 8 12 0".repeat(5)}h10`} stroke={HOT} strokeWidth="3" opacity={done ? 1 : i ? 0.6 : 0.9} fill="none" />)}{done && range(8).map((i) => <circle key={i} cx={140 + i * 14} cy={150 - ((t * (30 + 40 * s) + i * 23) % 60)} r={2 + 2 * s} stroke={INK} strokeWidth="1.3" />)}<Clock x={336} y={60} r={24} t={done ? s * 4 : 0} round={12} /><Note x={336} y={108} color={s === 1 ? GOOD : INK}>{done ? `${(4 * s).toFixed(0)} min` : ""}</Note><Note x={30} y={148} at="start" size={13}>6 min</Note><Note x={30} y={164} at="start" size={13}>12 min</Note></>; }}
    </Stage>
  ),
  "equal-shares": (p) => (
    <Plot {...p} label="A battery charges a capacitor of 10 µF through 100 kΩ" x={[0, 3]} y={[0, 1.1]} box={[222, 28, 346, 150]} names={["s", "V"]} xt={p.done ? [[0.693, "0.69"], 2] : [1, 2, 3]} height={176} seconds={3.6} answer="RC = 1 s: half after ln 2 = 0.693 s" then={(now) => ({ curves: [[(x) => 1 - exp(-x), { to: max(0.05, now) }], [(x) => exp(-x), { to: max(0.05, now), color: INK }]], ...(now > 0.693 ? { drop: [[0.693, 0.5]], dots: [[0.693, 0.5, "", 0, 0, "start", GOOD]] } : {}) })}>
      {(at, now, done) => <Circuit t={now} wires="M30 90V36H170V146H30Z" parts={[["B|", 30, 90, ""], ["R", 100, 36, "100 kΩ"], ["C|<", 170, 90, "10 µF"]]} flows={done ? [[[[30, 84], [30, 36], [170, 36], [170, 84]], 2 * exp(-now)]] : []} />}
    </Plot>
  ),
  "one-edge-is-missing": (p) => (
    <Stage {...p} label="A tetrahedron of six resistors of 8 Ω, drawn flat with D in the middle. The one between A and C is burnt through." height={206} answer="A-D-B has 8 + 8·16/24 = 13.3, with 8 beside it: 5 Ω">
      {(t, done) => { const [A, B, C, D] = [[70, 180], [200, 20], [330, 180], [200, 126]]; return <>{slant(A, B, done ? GOOD : LINE)}{slant(B, C)}{slant(A, D)}{slant(B, D)}{slant(C, D)}<Line d="M70 180H168M232 180H330" color={SOFT} /><Line d="M178 172l14 16M192 172l-14 16" color={HOT} w={2.6} />{[[A, "A", -14, 5], [B, "B", 16, 0], [C, "C", 14, 5], [D, "D", 0, 24]].map(([[x, y], n, dx, dy]) => <g key={n}><Dot x={x} y={y} r={4} color={n === "A" || n === "B" ? HOT : INK} /><Note x={x + dx} y={y + dy} color={INK}>{n}</Note></g>)}<Note x={112} y={92} color={done ? GOOD : undefined}>8 Ω</Note></>; }}
    </Stage>
  ),
  "charge-through-the-switch": (p) => (
    <Stage {...p} label="18 V on two branches: 3 Ω and 6 Ω, and 3 µF and 6 µF. A switch joins the middles." seconds={4} height={196} answer="Before −36 + 36, after −18 + 72: 54 µC flow">
      {(t, done) => { const shut = done && t > 0.6; const s = shut ? 1 - exp(-(t - 0.6) * 2) : 0; return <><Circuit t={t} wires="M40 90V24H300V172H40ZM160 24V172M160 98H300" parts={[["B|", 40, 98, "18 V"], ["R|<", 160, 60, "3 Ω"], ["R|<", 160, 136, "6 Ω"], ["C|", 300, 60, "3 µF"], ["C|", 300, 136, "6 µF"], ["S", 230, 98, "S", { shut }]]} flows={shut && t < 3.4 ? [[[[160, 98], [300, 98]], 3 * exp(-(t - 0.6))]] : []} />{done && <><Note x={320} y={82} at="start" color={INK} size={13}>{Math.round(mix(36, 18, s))} µC</Note><Note x={320} y={158} at="start" color={INK} size={13}>{Math.round(mix(36, 72, s))} µC</Note></>}</>; }}
    </Stage>
  ),
  "a-second-resistor-at-the-bridge": (p) => (
    <Stage {...p} label="A meter bridge with R on the left and S on the right. Its balance point is at 40 cm." seconds={3.4} height={196} answer="R/S = 2/3 and R = 12S/(12 + S), so S = 6 Ω">
      {(t, done) => { const s = done ? soft(clamp((t - 0.6) / 2.2)) : 0; const x = 50 + 300 * mix(0.4, 0.5, s); return <><Circuit wires={`M50 160V50H350V160M200 50V84M200 112V126L${x} 156`} parts={[["R", 125, 50, "R"], ["R_", 275, 50, "S"], ["M", 200, 98, "", { in: "G" }]]} />{done && t > 0.4 && <Circuit wires="M230 50V20H320V50" parts={[["R", 275, 20, "", { color: HOT }]]} />}{done && t > 0.4 && <Note x={334} y={20} at="start" color={HOT}>12 Ω</Note>}<Line d="M50 160H350" color={INK} w={3} /><path d={`M${x} 158l-6 -11h12z`} fill={HOT} /><Note x={x} y={180} color={s === 1 ? GOOD : INK}>{Math.round(mix(40, 50, s))} cm</Note><Note x={50} y={180} size={13}>0</Note><Note x={350} y={180} size={13}>100</Note></>; }}
    </Stage>
  ),
  "one-meter-two-ranges": (p) => (
    <Stage {...p} label="A galvanometer of 90 Ω in parallel with R1 and R2 in series. Terminals: common left, 100 mA in the middle, 10 mA right." height={196} answer="R₁ + R₂ = 10 Ω, and 99·R₁ = 90 + R₂: R₁ = 1 Ω">
      {(t, done) => <><Circuit wires="M70 100V40H330V100ZM70 100V160M200 100V160M330 100V160" parts={[["M", 200, 40, "90 Ω, 1 mA", { in: "G" }], ["R", 135, 100, done ? "1 Ω" : "R₁", { color: done ? GOOD : undefined }], ["R", 265, 100, done ? "9 Ω" : "R₂"]]} nodes={[[70, 160, "common", 0, 20], [200, 160, "100 mA", 0, 20], [330, 160, "10 mA", 0, 20]]} /></>}
    </Stage>
  ),
  "twenty-four-cells": (p) => (
    <Stage {...p} label="Twenty-four equal cells of 1.5 V and 2 Ω for a resistor of 3 Ω" height={196} answer="Most when 2n/m = 3: 4 rows of 6, 9 V/6 Ω = 1.5 A">
      {(t, done) => { const cell = (x, y) => <g key={`${x} ${y}`}><rect x={x} y={y - 7} width="24" height="14" rx="2" stroke={HOT} strokeWidth="1.8" fill="var(--bg-tertiary)" /><Line d={`M${x + 25} ${y - 3}v6`} color={HOT} w={3} /></g>; return done ? <><Line d="M60 28V124H60M276 28V124M60 124V166H276V124" />{range(4).map((r) => <g key={r}><Line d={`M60 ${28 + r * 32}H276`} />{range(6).map((c) => cell(76 + c * 32, 28 + r * 32))}</g>)}<Part part={["R", 168, 166, "3 Ω"]} /><Note x={330} y={70} size={13}>1 × 24: 0.71 A</Note><Note x={330} y={92} size={13}>2 × 12: 1.2 A</Note><Note x={330} y={114} size={13} color={GOOD}>4 × 6: 1.5 A</Note><Note x={330} y={136} size={13}>6 × 4: 1.38 A</Note></> : <>{range(24).map((i) => cell(56 + (i % 8) * 38, 40 + floor(i / 8) * 32))}<Circuit wires="M130 160H270" parts={[["R", 200, 160, "3 Ω"]]} /></>; }}
    </Stage>
  ),
  "the-battery-that-does-nothing": (p) => (
    <Stage {...p} label="Three branches side by side: 12 V with 2 Ω, 9 V with 1 Ω and a resistor R" seconds={4} height={196} answer="At 9 V: 3 V/2 Ω = 1.5 A, so R = 9/1.5 = 6 Ω">
      {(t, done) => <Circuit t={t} wires="M80 30H320V166H80ZM200 30V166" parts={[["B|", 80, 70, "12 V"], ["R|", 80, 126, "2 Ω"], ["B|", 200, 70, "9 V"], ["R|", 200, 126, "1 Ω"], ["R|", 320, 98, done ? "6 Ω" : "R", { color: done ? GOOD : undefined }]]} flows={done ? [[[[80, 166], [80, 30], [320, 30], [320, 166], [80, 166]], 1]] : []} nodes={done ? [[200, 30, "9 V", 0, -9, GOOD]] : []} />}
    </Stage>
  ),
  "two-steps-are-better-than-one": (p) => (
    <Plot {...p} label="Charging a capacitor of 100 µF first with 10 V and then with 20 V, voltage against charge" x={[0, 2.2]} y={[0, 23]} names={["charge (mC)", "V"]} xt={[1, 2]} yt={[10, 20]} curves={[[[[0, 10], [1, 10], [1, 20], [2, 20]], { color: INK }], [(q) => 10 * q, { to: 2 }]]} answer="Heat between source and capacitor: 5 + 5 = 10 mJ" then={{ area: [[() => 10, 0, 1, (q) => 10 * q, GOOD], [() => 20, 1, 2, (q) => 10 * q, GOOD]] }}>
      {(at) => <><Note x={at([0.45, 0])[0]} y={at([0, 11])[1] - 4} color={INK} size={13}>source</Note><Note x={at([1.62, 0])[0]} y={at([0, 13])[1]} at="start" color={HOT} size={13}>capacitor</Note></>}
    </Plot>
  ),
  "the-endless-ladder": (p) => (
    <Stage {...p} label="An endless ladder on 32 V: 2 Ω in the upper wire of every step, 4 Ω in every rung" seconds={4} height={176} answer="It is 4 Ω: 8 A, and the rungs get 4, 2, 1, 0.5 A">
      {(t, done) => { const x = (i) => 40 + i * 78; return <><Circuit t={t} gap={16} wires={`M40 80V40H366M40 80V150H366${range(4).map((i) => `M${x(i + 1)} 40V150`).join("")}`} parts={[["B|", 40, 95, "32 V", { dx: -4 }], ...range(4).flatMap((i) => [["R", x(i) + 39, 40, "2 Ω", { size: 13 }], ["R|", x(i + 1), 95, done ? `${[4, 2, 1, 0.5][i]} A` : i ? "" : "4 Ω", { size: 13, color: done && i === 3 ? GOOD : undefined, dx: -2 }]])]} flows={done ? range(4).flatMap((i) => [[[[x(i), 40], [x(i + 1), 40]], 1.6 / 2 ** i], [[[x(i + 1), 40], [x(i + 1), 150]], 0.8 / 2 ** i]]) : []} /><Note x={382} y={45} at="middle">…</Note><Note x={382} y={155} at="middle">…</Note></>; }}
    </Stage>
  ),
  "fill-fast-empty-slowly": (p) => (
    <Stage {...p} label="12 V, a switch and 4 kΩ in series, behind them 12 kΩ in parallel with 5 µF" seconds={6} height={196} answer="3 mA → 0.75 mA · 15 ms in, 60 ms out">
      {(t, done) => {
        const shut = done && t > 0.5 && t < 3;
        const v = !done || t < 0.5 ? 0 : t < 3 ? 1 - exp(-(t - 0.5) * 4) : exp(-(t - 3) * 1);
        return <><Circuit t={t} wires="M40 90V36H320V164H40ZM220 36V164" parts={[["B|", 40, 100, "12 V"], ["S", 96, 36, "S", { shut }], ["R", 166, 36, "4 kΩ"], ["R|", 220, 100, "12 kΩ"], ["C|", 320, 100, "5 µF"]]} flows={shut ? [[[[40, 90], [40, 36], [220, 36]], 0.6 + 1.6 * (1 - v)], [[[220, 36], [320, 36], [320, 96]], 2 * (1 - v)], [[[220, 36], [220, 164]], 0.6 * v]] : done && t > 3 ? [[[[320, 96], [320, 36], [220, 36], [220, 164], [320, 164]], 0.8 * v]] : []} />{done && <Note x={341} y={126} at="start" color={INK} size={13}>{(9 * v).toFixed(1)} V</Note>}</>;
      }}
    </Stage>
  ),
  "crowded-in-the-middle": (p) => (
    <Stage {...p} label="The cross-section of a round wire. The current is densest in the middle." height={190} answer="1 − (1 − ¼)² = 7/16 of 32 A: 14 A">
      {(t, done) => <>{range(12).map((i) => { const r = 78 * (1 - i / 12); return <circle key={i} cx="100" cy="95" r={r} fill={HOT} fillOpacity="0.09" />; })}<circle cx="100" cy="95" r="78" stroke={HOT} strokeWidth="2.2" /><circle cx="100" cy="95" r="39" stroke={done ? GOOD : INK} strokeWidth="2" strokeDasharray="4 5" /><Graph x={[-1.1, 1.1]} y={[0, 1.15]} box={[220, 30, 350, 150]} names={["r", "J"]} xt={[[-1, "−a"], [1, "a"]]} curves={[[(r) => 1 - r * r, { from: -1, to: 1 }]]} area={done ? [[(r) => 1 - r * r, -0.5, 0.5, undefined, GOOD]] : []} />{done && <Note x={100} y={100} color={GOOD} size={16}>14 A</Note>}</>}
    </Stage>
  ),
  "which-battery-gets-charged": (p) => (
    <Stage {...p} label="Three branches between P and Q: 12 V with 3 Ω, 6 V with 6 Ω and a resistor of 6 Ω" seconds={4} height={200} answer="V = 7.5 V, so (7.5 − 6)/6 = 0.25 A backwards">
      {(t, done) => <Circuit t={t} wires="M80 34H320V170H80ZM200 34V170" parts={[["B|", 80, 74, "12 V"], ["R|", 80, 130, "3 Ω"], ["B|", 200, 74, "6 V"], ["R|", 200, 130, "6 Ω"], ["R|", 320, 102, "6 Ω"]]} nodes={[[200, 34, done ? "P: 7.5 V" : "P", 0, -10, done ? GOOD : INK], [200, 170, "Q", 0, 20]]} flows={done ? [[[[200, 170], [80, 170], [80, 34], [200, 34]], 1.5], [[[200, 34], [200, 170]], 0.25], [[[200, 34], [320, 34], [320, 170], [200, 170]], 1.25]] : []} />}
    </Stage>
  ),
  "current-in-the-cross-wire": (p) => (
    <Stage {...p} label="8 V feed two branches: 2 Ω then 4 Ω above, 4 Ω then 2 Ω below. A wire joins the middles." seconds={4} height={200} answer="2 A come in above, 1 A goes on: 1 A crosses">
      {(t, done) => <Circuit t={t} wires="M80 72H40V170H360V72H320M80 40H320V104H80ZM200 40V104" parts={[["B", 200, 170, "8 V", { dy: 2 }], ["R", 140, 40, "2 Ω"], ["R", 260, 40, "4 Ω"], ["R_", 140, 104, "4 Ω"], ["R_", 260, 104, "2 Ω"]]} flows={done ? [[[[80, 72], [80, 40], [200, 40]], 1.6], [[[200, 40], [320, 40], [320, 72]], 0.8], [[[80, 72], [80, 104], [200, 104]], 0.8], [[[200, 104], [320, 104], [320, 72]], 1.6], [[[200, 40], [200, 104]], 0.8]] : []} nodes={[[200, 40, done ? "4 V" : "", 0, -9, GOOD], [200, 104, done ? "4 V" : "", 0, 20, GOOD]].slice(0, done ? 2 : 0)} />}
    </Stage>
  ),
  "two-loads-one-power": (p) => (
    <Plot {...p} label="The power of a battery against the resistor: equal at 2 Ω and at 8 Ω" x={[0, 13]} y={[0, 1.2]} names={["R (Ω)", "power"]} xt={p.done ? [2, 4, 8] : [2, 8]} dots={[[2, 0.889], [8, 0.889]]} curves={[[() => 0.889, { from: 2, to: 8, color: SOFT, dash: true }]]} answer="r² = 2·8 = 16, so r = 4 Ω" then={{ curves: [[(R) => (16 * R) / (R + 4) ** 2]], drop: [[4, 1]], dots: [[4, 1, "most at R = r", 0, -12, "middle", GOOD]] }} />
  ),
  "what-happens-in-a-metal-wire": (p) => (
    <Stage {...p} label="Electrons in a copper wire between the ions of the metal" seconds={5} height={150} answer="Slow drift; hot ions swing more and stand in the way">
      {(t, done) => <><rect x="30" y="30" width="340" height="90" rx="8" stroke={LINE} strokeWidth="2.4" />{range(24).map((i) => { const hot = done ? 2.6 * clamp(t / 4) : 0; return <g key={i}><circle cx={56 + (i % 8) * 41 + hot * sin(t * 30 + i * 9)} cy={50 + floor(i / 8) * 25 + hot * cos(t * 27 + i * 4)} r="7" stroke={HOT} strokeWidth="1.8" fill="var(--bg-tertiary)" /></g>; })}{range(16).map((i) => <Dot key={i} x={40 + ((i * 83 + (done ? t * 7 : 0)) % 320) + (done ? 7 * sin(t * 11 + i * 7) : 0)} y={39 + ((i * 0.618) % 1) * 72} r={2.6} />)}</>}
    </Stage>
  ),
  "twelve-resistors-one-cube": (p) => (
    <Stage {...p} label="A cube whose twelve edges are resistors of 12 Ω" height={206} answer="Edge 7 Ω, face 9 Ω, space 10 Ω, without the edge 16.8 Ω">
      {(t, done) => {
        const at = (x, y, z) => [130 + x * 104 + z * 48, 184 - y * 104 - z * 38];
        const c = (n) => at(n & 1, (n >> 1) & 1, (n >> 2) & 1);
        const edges = range(8).flatMap((a) => [1, 2, 4].filter((b) => !(a & b)).map((b) => [a, a | b]));
        return <>{edges.map(([a, b]) => slant(c(a), c(b), done && a === 0 && b === 1 ? GOOD : LINE))}{done ? <>{[[0, "", -10], [1, "7 Ω", 14], [3, "9 Ω", 14], [7, "10 Ω", 14]].map(([n, words, dx]) => <g key={n}><Dot x={c(n)[0]} y={c(n)[1]} r={5} color={GOOD} />{words && <Note x={c(n)[0] + dx} y={c(n)[1] + (n === 1 ? 16 : n === 3 ? 18 : -2)} at="start" color={GOOD} clear>{words}</Note>}</g>)}</> : range(8).map((n) => <Dot key={n} x={c(n)[0]} y={c(n)[1]} r={3.4} />)}</>;
      }}
    </Stage>
  ),
  "two-capacitors-share-through-a-resistor": (p) => (
    <Stage {...p} label="A capacitor of 3 µF with 60 V is joined through 50 kΩ with an empty one of 6 µF" seconds={4.4} height={190} answer="50 kΩ·2 µF = 100 ms, times ln 4: 139 ms">
      {(t, done) => {
        const s = done ? max(0, t - 0.4) * 0.6 : 0;
        const q = exp(-s);
        const time = 100 * s;
        return <><Circuit t={t} wires="M90 90V40H310V150H90Z" parts={[["C|<", 90, 95, "3 µF"], ["R", 200, 40, "50 kΩ"], ["C|", 310, 95, "6 µF"], ["S", 128, 40, "", { shut: done && t > 0.4 }]]} flows={done && t > 0.4 ? [[[[90, 90], [90, 40], [310, 40], [310, 90]], 2.4 * q]] : []} /><Note x={70} y={122} at="end" color={INK}>{Math.round(20 + 40 * q)} V</Note><Note x={330} y={122} at="start" color={INK}>{Math.round(20 - 20 * q)} V</Note>{done && <Note x={200} y={104} color={time >= 139 ? GOOD : INK} size={16}>{Math.round(min(139, time))} ms</Note>}{done && time >= 139 && <Note x={200} y={126} color={GOOD} size={13}>current ¼</Note>}</>;
      }}
    </Stage>
  ),
  "a-lamp-with-its-own-law": (p) => (
    <Plot {...p} label="The voltage of a lamp grows with the square of its current. It is in series with 8 Ω on 12 V." x={[0, 2.2]} y={[0, 13]} names={["I (A)", "V"]} xt={[1, 2]} yt={[4, 12]} curves={[[(i) => 4 * i * i, { to: 1.78, name: [1.55, "lamp 4I²", -12, -2, "end"] }]]} answer="4I² + 8I = 12: 1 A, 4 V, 4 W. C and D" then={{ curves: [[(i) => 12 - 8 * i, { to: 1.5, color: INK, name: [0.3, "12 − 8I", 10, 0] }]], drop: [[1, 4]], dots: [[1, 4, "4 W", 12, 6, "start", GOOD]] }} />
  ),
  "the-blinking-lamp": (p) => (
    <Plot {...p} label="A capacitor is charged by 100 V through 1 MΩ. A neon lamp lights at 75 V and goes out at 50 V." x={[0, 6]} y={[0, 108]} box={[48, 24, 262, 160]} names={["t (s)", "V"]} yt={[50, 75, 100]} height={184} curves={[[() => 100, { color: SOFT, dash: true }], [() => 75, { color: HOT, dash: true, w: 1.4 }], [() => 50, { color: HOT, dash: true, w: 1.4 }]]} seconds={6} answer="From 50 to 75 V of 100: 2 s·ln 2 = 1.39 s" then={(now) => ({ curves: [[(x) => blink(x), { to: max(0.05, now), color: INK }]] })}>
      {(at, now, done) => { const since = done && now > 2.772 ? (now - 2.772) % 1.386 : 9; return <Part part={["L", 330, 92, "", { on: since < 0.22 ? 1 : 0 }]} />; }}
    </Plot>
  ),
  "a-wire-that-heats-itself": (p) => (
    <Plot {...p} label="How much hotter than the room a wire is, against the square of its voltage" x={[0, 1500]} y={[0, 600]} names={["V²", "°C above the room"]} xt={[[333.3, "V²"], ...(p.done ? [[1333.3, "4V²"]] : [])]} yt={p.done ? [200, 500] : [200]} dots={[[333.3, 200]]} answer="x(1 + x/300) grows from 333 to 1333: x = 500" then={{ curves: [[(v) => 150 * (sqrt(1 + v / 75) - 1), { to: 1500 }]], drop: [[1333.3, 500], [333.3, 200]], dots: [[1333.3, 500, "", 0, 0, "start", GOOD]] }} />
  ),
  "a-wire-like-a-cone": (p) => (
    <Stage {...p} label="An even wire with a radius of 1 mm and a wire that gets thicker from 1 mm to 2 mm" height={180} answer="R = ρL/(π·r₁·r₂): half of 10 Ω, 5 Ω">
      {(t, done) => <>{[[40, 12, 12, "10 Ω"], [120, 12, 24, done ? "5 Ω" : "?"]].map(([y, a, b, words], i) => <g key={y}><path d={`M70 ${y - a}H70L300 ${y - b}V${y + b}L70 ${y + a}Z`} stroke={HOT} strokeWidth="2.2" fill="var(--bg-tertiary)" /><ellipse cx="300" cy={y} rx={b / 3} ry={b} stroke={HOT} strokeWidth="2.2" fill={HOT} fillOpacity="0.3" /><Note x={186} y={y + 5} color={i && done ? GOOD : INK} size={16}>{words}</Note><Note x={58} y={y + 5} at="end" size={13}>1 mm</Note><Note x={318} y={y + 5} at="start" size={13}>{i ? "2 mm" : "1 mm"}</Note></g>)}</>}
    </Stage>
  ),
  "a-straight-line-on-log-paper": (p) => (
    <Plot {...p} label="The logarithm of the current against the time: from 2 at 0 s straight down to 0 at 8 s" x={[0, 9]} y={[-0.6, 2.4]} names={["t (s)", "ln I"]} xt={[4, 8]} yt={[1, 2]} low curves={[[(t) => 2 - t / 4, { to: 8.6, name: [3, "1 kΩ"] }]]} answer="Slope −1/4: RC = 4 s, C = 4 mF, 7.4 V: B, C, D" then={{ curves: [[(t) => 1.307 - t / 8, { color: GOOD, name: [6.2, "2 kΩ", 4, -10] }]] }} />
  ),
  "a-hole-in-the-endless-grid": (p) => (
    <Stage {...p} label="An endless square grid of resistors of 10 Ω. One of them is taken out." height={206} answer="Whole: 5 Ω. Without its 10 Ω: 1/5 − 1/10, so 10 Ω">
      {(t, done) => <>{range(4).flatMap((r) => range(7).map((c) => { const [x, y] = [30 + c * 57, 22 + r * 54]; const gone = r === 1 && c === 3; return <g key={`${r}${c}`}>{c < 6 && !gone && slant([x, y], [x + 57, y], LINE)}{r < 3 && slant([x, y], [x, y + 54], LINE)}{gone && <Line d={`M${x + 8} ${y}h41`} color={HOT} dash />}</g>; }))}<Dot x={201} y={76} r={6} color={done ? GOOD : HOT} /><Dot x={258} y={76} r={6} color={done ? GOOD : HOT} /></>}
    </Stage>
  ),
  "the-gentle-switch-on": (p) => (
    <Plot {...p} label="The voltage of a source grows evenly from 0 to 20 V in ten time constants" x={[0, 14]} y={[0, 23]} names={["t / RC", "V"]} xt={[5, 10]} yt={[10, 20]} curves={[[[[0, 0], [10, 20], [14, 20]], { color: INK, name: [[4.6, 9.2], "source", -8, -8, "end"] }]]} seconds={4} run={p.done ? charge : undefined} answer="Only 2 V behind it: 3.4 + 0.2 = 3.6 mJ" then={(now) => ({ curves: [[charge, { to: max(0.05, now), name: [max(0.05, min(now, 8)), now > 8 ? "capacitor" : "", 10, 10] }]] })} />
  ),
};

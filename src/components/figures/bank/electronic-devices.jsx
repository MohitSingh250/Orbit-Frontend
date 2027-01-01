import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Charge } from "../things";
import { Circuit, Gate, Level } from "../circuit";
import { Photon, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, mix, range } from "../math";

const { sin, PI, exp, min, max, floor, log } = Math;
const bit = (v) => (v ? 1 : 0);
/** The current of a diode in mA against the voltage in V. */
const diode = (v) => 10 * exp((v - 0.7) * 21.97);
const ZENER = { wires: "M50 34H340V160H50ZM200 34V160" };

export default {
  "a-seat-stays-empty": (p) => (
    <Stage {...p} label="A silicon crystal. One atom is boron and has only three outer electrons" seconds={7} live height={200} answer="An empty seat moves on: a hole, and all stays neutral">
      {(t, done) => { const at = (i, j) => [80 + i * 60, 30 + j * 46]; const seats = [[2, 1, 1, 0], [3, 1, 0, 1], [3, 2, 1, 0], [4, 2, 0, 1], [4, 3, -1, 0], [3, 3, 0, -1]]; const step = done ? floor(t * 0.6) % seats.length : 0; const hole = seats[step]; const mid = ([i, j, a, b]) => { const [x, y] = at(i, j); return [x + a * 30, y + b * 23]; }; const [hx, hy] = mid(hole); return <>{range(5).map((i) => range(4).map((j) => { const [x, y] = at(i, j); return <g key={`${i}${j}`}>{i < 4 && <Line d={`M${x} ${y}h60`} color={SOFT} w={8} />}{j < 3 && <Line d={`M${x} ${y}v46`} color={SOFT} w={8} />}</g>; }))}{range(5).map((i) => range(4).map((j) => { const [x, y] = at(i, j); return <g key={`${i}${j}`}>{i < 4 && [-1, 1].map((s) => <Dot key={s} x={x + 30 + s * 5} y={y} r={2.6} color={INK} />)}{j < 3 && [-1, 1].map((s) => <Dot key={s} x={x} y={y + 23 + s * 5} r={2.6} color={INK} />)}</g>; }))}<rect x={hx - 9} y={hy - 9} width="18" height="18" fill="var(--stage)" /><Ring x={hx} y={hy} r={7} color={GOOD} w={2.2} />{range(5).map((i) => range(4).map((j) => { const [x, y] = at(i, j); const b = i === 2 && j === 1; return <g key={`${i}${j}`}><circle cx={x} cy={y} r="13" fill="var(--bg-tertiary)" stroke={b ? HOT : LINE} strokeWidth="1.8" /><Note x={x} y={y + 4} size={11} color={b ? HOT : undefined}>{b ? "B" : "Si"}</Note></g>; }))}</>; }}
    </Stage>
  ),
  "from-gap-to-colour": (p) => (
    <Stage {...p} label="The two bands of an LED with a gap of 2.5 eV between them" seconds={4} live height={186} answer="1240/2.5 = 496 nm">
      {(t, done) => { const s = (t * 0.5) % 1; const fall = clamp(s / 0.35); return <><rect x="60" y="20" width="200" height="34" fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="1.6" /><rect x="60" y="136" width="200" height="34" fill={LINE} fillOpacity="0.2" stroke={LINE} strokeWidth="1.6" /><Arrow from={[90, 134]} to={[90, 56]} color={INK} both /><Note x={102} y={100} at="start" color={INK}>2.5 eV</Note><Dot x={210} y={mix(48, 144, fall * fall)} r={5.5} color={INK} />{fall < 1 && <Ring x={210} y={144} r={6.5} color={INK} />}{s > 0.35 && <Photon at={[mix(236, 356, (s - 0.35) / 0.65), 96]} len={50} l={12} opacity={min(1, 6 * (1 - s))} />}{done && <Note x={330} y={70} color={GOOD}>496 nm</Note>}</>; }}
    </Stage>
  ),
  "eight-rows": (p) => (
    <Stage {...p} label="A and B go to an OR gate, its output and C to an AND gate" height={176} answer="C = 1 and one of A, B: 3 rows">
      {(t, done) => <>{done ? <g>{range(8).map((i) => { const [a, b, c] = [i & 4, i & 2, i & 1]; const y = (a || b) && c; return <g key={i}><Note x={250} y={30 + i * 19} size={13} color={y ? GOOD : undefined}>{`${bit(a)}  ${bit(b)}  ${bit(c)}`}</Note><Note x={310} y={30 + i * 19} size={13} color={y ? GOOD : INK}>{bit(y)}</Note></g>; })}<Line d="M282 16V168" color={SOFT} /></g> : null}<g transform={done ? "translate(-6 30) scale(0.62)" : "translate(20 6)"}><Line d="M40 40H110M40 80H110M172 60H220M40 120H200V92H220M282 76H330" /><Gate x={141} y={60} h={62}>OR</Gate><Gate x={251} y={76} h={56}>AND</Gate><Note x={28} y={45} color={INK}>A</Note><Note x={28} y={85} color={INK}>B</Note><Note x={28} y={125} color={INK}>C</Note><Note x={344} y={81} color={INK}>Y</Note></g></>}
    </Stage>
  ),
  "how-well-does-it-conduct": (p) => (
    <Stage {...p} label="A rod of silicon with phosphorus atoms and free electrons" seconds={6} live height={150} answer="σ = n·e·μ = 22.4, so ρ = 4.46·10⁻² Ω m">
      {(t) => <><rect x="40" y="34" width="320" height="80" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{range(15).map((i) => { const x = 62 + (i % 8) * 40 + (i > 7 ? 18 : 0); const y = i > 7 ? 90 : 58; return <g key={i}><circle cx={x} cy={y} r="8" stroke={LINE} strokeWidth="1.5" /><Note x={x} y={y + 4} size={11}>P⁺</Note></g>; })}{range(15).map((i) => <Dot key={i} x={48 + ((i * 43.7 + t * 26) % 304)} y={44 + ((i * 29) % 62)} r={3.6} color={HOT} />)}<Note x={200} y={140} size={13}>10²¹ free electrons per m³</Note></>}
    </Stage>
  ),
  "warm-wires": (p) => (
    <Plot {...p} label="The resistance of copper and of pure silicon against the temperature" x={[0, 100]} y={[0, 1.7]} names={["°C", "R / R₂₀"]} xt={[20, 80]} yt={[1]} dots={[[20, 1]]} answer="Metal: more collisions. Silicon: far more carriers" then={{ curves: [[(x) => 1 + 0.0039 * (x - 20), { from: 20, to: 92, color: INK, name: [70, "copper", 0, -10, "middle"] }], [(x) => exp(-(x - 20) / 16.3), { from: 20, to: 92, name: [44, "silicon", 0, -8, "start"] }]] }} />
  ),
  "a-step-of-0-7-volt": (p) => (
    <Stage {...p} label="A battery of 5 V, a diode and a resistor of 860 ohm in series" seconds={5} height={186} answer="(5 − 0.7)/860 = 5 mA">
      {(t, done) => <Circuit t={t} wires="M70 34H330V156H70Z" parts={[["B|", 70, 95, "5 V"], ["D", 200, 34, "0.7 V", { color: HOT }], ["R|", 330, 95, "860 Ω", { dx: -72 }]].concat(done ? [["M_", 200, 156, "", { in: "5" }]] : [])} flows={done ? [[[[70, 88], [70, 34], [330, 34], [330, 156], [70, 156], [70, 102]], 1.6]] : []} />}
    </Stage>
  ),
  "one-diode-is-dead": (p) => (
    <Plot {...p} label="The mains voltage and the current of the load against the time" x={[0, 40]} y={[-1.15, 1.3]} zero={[0, 0]} names={["ms", ""]} xt={[10, 20, 30, 40]} curves={[[(x) => sin((x * PI) / 10), { color: LINE, dash: true, name: [5, "mains", 14, -8, "start"] }]]} answer="Every second half wave is missing: 50 per second" then={{ curves: [[(x) => max(0, sin((x * PI) / 10)), { w: 2.8 }]], dots: [[15, 0, "missing", 0, 24, "middle", BAD], [35, 0, "missing", 0, 24, "middle", BAD]] }} />
  ),
  "slope-of-the-curve": (p) => (
    <Plot {...p} label="The current of a diode against its voltage" x={[0.55, 0.8]} y={[0, 40]} zero={[0.55, 0]} names={["V", "mA"]} xt={[[0.7, "0.70"], [0.75, "0.75"]]} yt={[10, 30]} curves={[[diode, { to: 0.765 }]]} drop={[[0.7, 10], [0.75, 30]]} dots={[[0.7, 10], [0.75, 30]]} answer="0.05 V/20 mA = 2.5 Ω" then={{ curves: [[(v) => 10 + (v - 0.7) * 400, { from: 0.685, to: 0.772, color: GOOD }]] }} />
  ),
  "how-warm-is-the-zener-diode": (p) => (
    <Stage {...p} label="A 20 V supply with 500 ohm in series, then a Zener diode of 12 V in parallel with a load of 2 kilo-ohm" seconds={5} height={196} answer="16 mA − 6 mA = 10 mA; 12 V·10 mA = 120 mW">
      {(t, done) => <Circuit t={t} {...ZENER} parts={[["B|", 50, 97, "20 V"], ["R", 125, 34, "500 Ω"], ["Z|<", 200, 97, "12 V", { turn: 180 }], ["R|<", 340, 97, "2 kΩ"]]} nodes={[[200, 34], [200, 160]]} flows={done ? [[[[50, 90], [50, 34], [200, 34]], 1.6], [[[200, 34], [340, 34], [340, 160], [200, 160]], 0.6], [[[200, 34], [200, 160]], 1], [[[200, 160], [50, 160], [50, 104]], 1.6]] : []} />}
    </Stage>
  ),
  "when-the-zener-diode-gives-up": (p) => (
    <Stage {...p} label="A 20 V supply with 500 ohm in series, a Zener diode of 12 V and a load in parallel" seconds={4.4} height={196} answer="8 V/500 Ω = 16 mA, all for the load: 750 Ω">
      {(t, done) => { const s = done ? clamp(t / 3.6) : 0; const I = mix(6, 16, s); return <><Circuit t={t} {...ZENER} parts={[["B|", 50, 97, "20 V"], ["R", 125, 34, "500 Ω"], ["Z|<", 200, 97, "12 V", { turn: 180 }], ["R|<", 340, 97, done ? `${Math.round(12000 / I)} Ω` : "R = ?", { color: s === 1 ? GOOD : undefined }]]} nodes={[[200, 34], [200, 160]]} flows={done && s < 1 ? [[[[50, 90], [50, 34], [340, 34], [340, 160], [50, 160], [50, 104]], 1.2]] : []} />{done && <Note x={214} y={86} at="start" size={13} color={s === 1 ? BAD : undefined}>{(16 - I).toFixed(0)} mA</Note>}</>; }}
    </Stage>
  ),
  "turn-the-battery-round": (p) => (
    <Stage {...p} label="A 12 V battery with its plus pole on top, 2 ohm in series, then a diode downwards with 4 ohm beside a diode upwards with 10 ohm" seconds={6} height={206} answer="12/(2 + 4) = 2 A, then 12/(2 + 10) = 1 A">
      {(t, done) => { const back = done && t > 3; const now = done ? (back ? [[[50, 176], [330, 176], [330, 34], [50, 34], [50, 176]], 1] : [[[50, 176], [50, 34], [190, 34], [190, 176], [50, 176]], 2]) : null; return <><Circuit t={t} wires="M50 34H330V176H50ZM190 34V176" parts={[[back ? "B|-" : "B|", 50, 105, "12 V"], ["R", 120, 34, "2 Ω"], ["D|", 190, 70, "", { color: done && !back ? GOOD : HOT }], ["R|", 190, 134, "4 Ω"], ["D|", 330, 70, "", { color: back ? GOOD : HOT, turn: 180 }], ["R|<", 330, 134, "10 Ω"]]} flows={now ? [now] : []} />{done && <Note x={260} y={110} color={GOOD} size={17}>{back ? "1 A" : "2 A"}</Note>}</>; }}
    </Stage>
  ),
  "three-gates": (p) => (
    <Stage {...p} label="A and B go to an OR gate and to a NAND gate; both outputs go to an AND gate with the output Y" height={196} answer="1 only if exactly one of the inputs is 1">
      {(t, done) => <><g transform={done ? "translate(-6 22) scale(0.7)" : "translate(4 2)"}><Line d="M42 46H150M42 150H150M75 46V128H150M110 150V68H150M216 57H250V88H278M216 139H250V112H278" /><Line d="M340 100H364" color={HOT} /><Dot x={75} y={46} r={3.4} color={LINE} /><Dot x={110} y={150} r={3.4} color={LINE} /><Gate x={183} y={57} w={66} h={44}>OR</Gate><Gate x={183} y={139} w={66} h={44}>NAND</Gate><Gate x={309} y={100} h={46}>AND</Gate><Note x={28} y={51} color={INK}>A</Note><Note x={28} y={155} color={INK}>B</Note><Note x={376} y={105} color={INK}>Y</Note></g>{done && <Rows x={[288, 312, 352]} y={44} step={26} size={14} rows={[["A", "B", "Y"], ["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "0"]]} on={(i) => i === 2 || i === 3} />}</>}
    </Stage>
  ),
  "signals-in-time": (p) => (
    <Stage {...p} label="Input A is 1 from 0 to 4 s and from 8 to 12 s, input B from 2 to 6 s and from 8 to 10 s" seconds={5} height={206} answer="0 only while both are 1: 2 + 2 of 12 seconds">
      {(t, done) => { const X = (s) => 46 + s * 27; const end = done ? min(12, t * 2.6) : 0; const [A, B] = [(s) => s < 4 || s >= 8, (s) => (s >= 2 && s < 6) || (s >= 8 && s < 10)]; const line = (f, y, to = 12) => { let d = `M${X(0)} ${y - (f(0) ? 32 : 0)}`; for (let s = 2; s <= 12; s += 2) { const now = f(s - 0.1); const next = f(s + 0.1); const x = min(to, s); if (s - 2 >= to) break; d += `H${X(x)}`; if (s < 12 && s <= to && now !== next) d += `V${y - (next ? 32 : 0)}`; } return d; }; return <>{range(7).map((i) => <g key={i}><Line d={`M${X(i * 2)} 14V178`} color={SOFT} w={1} dash /><Note x={X(i * 2)} y={196} size={13}>{i * 2}</Note></g>)}<Line d={line(A, 54)} color={HOT} w={2.8} /><Line d={line(B, 108)} color={HOT} w={2.8} /><Note x={28} y={44} color={INK}>A</Note><Note x={28} y={98} color={INK}>B</Note><Note x={28} y={156} color={done ? GOOD : INK}>Y</Note>{done ? end > 0 && <Line d={line((s) => !(A(s) && B(s)), 166, end)} color={GOOD} w={2.8} /> : <Note x={210} y={156}>?</Note>}<Note x={394} y={196} at="end" size={13}>s</Note></>; }}
    </Stage>
  ),
  "four-special-diodes": (p) => (
    <Plot {...p} label="The current of a diode against its voltage, with the breakdown on the left" x={[-6, 2.4]} y={[-1.2, 1.3]} zero={[0, 0]} box={[40, 18, 340, 178]} names={["U", "I"]} xt={[]} curves={[[(v) => (v < -4.6 ? -0.04 - (exp((-4.6 - v) * 5.5) - 1) * 0.12 : v > 0 ? 0.02 * (exp(v * 3.1) - 1) : -0.04), {}]]} answer="P-4, Q-1, R-2, S-3" then={{ curves: [[(v) => (v < 0.9 ? -0.42 + (v > 0 ? 0.02 * (exp(v * 3.1) - 1) : 0) : -0.42 + 0.02 * (exp(v * 3.1) - 1)), { from: -4.4, to: 1.33, color: LINE, dash: true, name: [-0.6, "with light", 0, 20, "end"] }]], dots: [[-4.92, -0.66, "Zener", 12, 4, "start", GOOD], [-1.6, -0.42, "photodiode", 0, -10, "middle", GOOD], [0.72, -0.27, "solar", 12, 12, "start", GOOD], [1.2, 0.8, "LED", -12, 4, "end", GOOD]] }} />
  ),
  "inside-the-junction": (p) => (
    <Stage {...p} label="A junction of p-type and n-type silicon" seconds={6} live height={180} answer="The field points from n to p. Only P and R">
      {(t, done) => <><rect x="30" y="30" width="170" height="104" fill={HOT} fillOpacity="0.1" stroke={LINE} strokeWidth="1.8" /><rect x="200" y="30" width="170" height="104" fill={INK} fillOpacity="0.07" stroke={LINE} strokeWidth="1.8" /><Note x={90} y={22} color={HOT}>p</Note><Note x={310} y={22} color={INK}>n</Note>{range(12).map((i) => { const [x, y] = [44 + (i % 3) * 38, 46 + floor(i / 3) * 24]; const w = 5 * sin(t * 2 + i * 1.7); return <g key={i}><Ring x={x + w} y={y + 4 * sin(t * 1.6 + i)} r={5} color={HOT} w={2} /><Dot x={400 - x - w} y={y + 4 * sin(t * 1.9 + i * 2)} r={4.6} color={INK} /></g>; })}<Line d="M156 30V134M244 30V134" color={SOFT} dash />{done ? <>{range(4).map((i) => <g key={i}><Charge x={178} y={46 + i * 25} sign={-1} r={7} color={HOT} /><Charge x={222} y={46 + i * 25} sign={1} r={7} color={INK} /></g>)}<Arrow from={[240, 154]} to={[162, 154]} color={GOOD} w={2.6} /><Note x={252} y={159} at="start" color={GOOD}>E</Note></> : <Note x={200} y={156}>layer</Note>}</>}
    </Stage>
  ),
  "counting-photons-with-a-diode": (p) => (
    <Stage {...p} label="Light of 620 nm falls on a photodiode" seconds={5} live height={186} answer="2 eV each: 10 µW ↔ 5 µA, times 0.6 = 3 µA">
      {(t, done) => <><rect x="70" y="112" width="260" height="44" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{range(10).map((i) => { const s = (t * 0.45 + i * 0.13) % 1; const x = 88 + i * 24.6; const lucky = [0, 2, 3, 5, 7, 8].includes(i); return <g key={i}>{s < 0.55 ? <Photon at={[x, mix(34, 94, s / 0.55)]} dir={-90} len={30} l={9} /> : done && lucky ? <><Dot x={x - 4 - (s - 0.55) * 14} y={134} r={4} color={GOOD} /><Ring x={x + 4 + (s - 0.55) * 14} y={134} r={4} color={GOOD} /></> : done ? <Line d={`M${x - 4} 130l8 8M${x + 4} 130l-8 8`} color={LINE} opacity={1 - s} /> : null}</g>; })}<Note x={24} y={50} at="start" size={13}>10 µW</Note>{done && <Note x={344} y={139} at="start" color={GOOD}>6 of 10</Note>}</>}
    </Stage>
  ),
  "a-diode-in-front-of-the-heater": (p) => (
    <Plot {...p} label="The power of the heater against the time" x={[0, 40]} y={[0, 1.25]} names={["ms", "power"]} xt={[10, 20, 30, 40]} curves={p.done ? [] : [[(x) => sin((x * PI) / 10) ** 2, {}]]} answer="Every second half wave is missing: 500 W" then={{ curves: [[(x) => sin((x * PI) / 10) ** 2, { color: SOFT, dash: true }], [(x) => (floor(x / 10) % 2 ? 0 : sin((x * PI) / 10) ** 2), { w: 2.8 }]], area: [[(x) => (floor(x / 10) % 2 ? 0 : sin((x * PI) / 10) ** 2), 0, 40]] }} />
  ),
  "charge-and-current-in-semiconductors": (p) => (
    <Stage {...p} label="A piece of n-type silicon with its donor atoms and free electrons" seconds={6} live height={176} answer="As many + as −: neutral. Reverse: minority carriers">
      {(t, done) => <><rect x="70" y="24" width="260" height="110" rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{range(12).map((i) => { const [x, y] = [98 + (i % 6) * 41, 56 + floor(i / 6) * 48]; return <g key={i}><circle cx={x} cy={y} r="10" stroke={LINE} strokeWidth="1.5" /><Note x={x} y={y + 4} size={11}>P{done ? "⁺" : ""}</Note><Charge x={x + 18 + 5 * sin(t * 2 + i)} y={y + 14 * sin(t * 1.3 + i * 2.2)} sign={-1} r={5} color={HOT} /></g>; })}<Note x={200} y={158} color={done ? GOOD : undefined}>{done ? "12 plus, 12 minus" : "n-type"}</Note></>}
    </Stage>
  ),
  "the-gate-that-chooses": (p) => (
    <Stage {...p} label="A box with the inputs A, B and C and the output A·not B + B·C" seconds={6} height={190} answer="B = 0 gives A, B = 1 gives C. 4 of 8 rows. B, C">
      {(t, done) => { const b = done && t % 3 > 1.5; return <><rect x="110" y="24" width="180" height="126" rx="8" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d="M40 56H150M40 118H150M250 87H360M200 150V176" />{done ? <><Dot x={150} y={56} color={b ? LINE : GOOD} /><Dot x={150} y={118} color={b ? GOOD : LINE} /><Line d={`M250 87L156 ${b ? 116 : 58}`} color={GOOD} w={3} /><Dot x={250} y={87} color={GOOD} /><Note x={222} y={171} at="start" color={GOOD}>{b ? "1" : "0"}</Note><Note x={372} y={92} at="start" color={GOOD}>{b ? "C" : "A"}</Note></> : <><Note x={200} y={92} color={INK}>A·B̅ + B·C</Note><Note x={372} y={92} color={INK} at="start">Y</Note></>}<Note x={26} y={61} color={INK}>A</Note><Note x={26} y={123} color={INK}>C</Note><Note x={186} y={171} at="end" color={INK}>B</Note></>; }}
    </Stage>
  ),
  "a-ceiling-for-the-voltage": (p) => (
    <Stage {...p} label="A 10 V source with 1 kilo-ohm to the point X; from X 2.5 kilo-ohm to the lower wire and a diode to the plus pole of a 4.3 V battery" seconds={5} height={196} answer="X stays at 5 V: 5 mA − 2 mA = 3 mA">
      {(t, done) => <Circuit t={t} wires="M50 34H330V166H50ZM190 34V166" parts={[["B|", 50, 100, "10 V"], ["R", 120, 34, "1 kΩ"], ["R|", 190, 100, "2.5 kΩ"], ["D|", 330, 66, "", { color: HOT }], ["B|<", 330, 128, "4.3 V"]]} nodes={[[190, 34, done ? "X: 5 V" : "X", 0, -10, done ? GOOD : INK], [190, 166]]} flows={done ? [[[[50, 92], [50, 34], [190, 34]], 1.5], [[[190, 34], [190, 166]], 0.6], [[[190, 34], [330, 34], [330, 166], [190, 166]], 0.9], [[[190, 166], [50, 166], [50, 108]], 1.5]] : []} />}
    </Stage>
  ),
  "room-for-ripples": (p) => (
    <Stage {...p} label="A supply, 200 ohm in series, a Zener diode of 6 V and a fixed load in parallel" seconds={5} height={196} answer="20 mA more through 200 Ω: 4 V">
      {(t, done) => { const s = done ? 0.5 - 0.5 * Math.cos(t * 2.5) : 0.4; return <><Circuit wires="M50 34H300V160H50ZM180 34V160" parts={[["B|", 50, 97, "U"], ["R", 115, 34, "200 Ω"], ["Z|<", 180, 97, "6 V", { turn: 180 }], ["R|<", 300, 97, "load"]]} nodes={[[180, 34], [180, 160]]} />{done && <><Level x={340} y={150} h={100} w={14} share={0.2 + 0.6 * s}>U</Level><Level x={376} y={150} h={100} w={14} share={0.1 + 0.8 * s} color={GOOD}>Iz</Level></>}{done && <Note x={196} y={102} at="start" size={13} color={GOOD}>{Math.round(5 + 20 * s)} mA</Note>}</>; }}
    </Stage>
  ),
  "the-top-is-cut-off": (p) => (
    <Plot {...p} label="A sine voltage with a peak of 10 V and the level of 5 V" x={[0, 360]} y={[-11.5, 12]} zero={[0, 0]} names={["°", "V"]} xt={p.done ? [30, 150, 360] : [180, 360]} yt={[5, 10]} curves={[[(x) => 10 * sin((x * PI) / 180)], [() => 5, { color: INK, dash: true }]]} answer="From 30° to 150°: 120 of 360 degrees" then={{ area: [[(x) => 10 * sin((x * PI) / 180), 30, 150, () => 5, GOOD]] }} />
  ),
  "when-heat-beats-doping": (p) => (
    <Stage {...p} label="The number of electrons and holes in units of 10²² per m³, at room temperature and very hot" height={196} answer="n − h = 1 and n·h = 1: n = 1.62, h = 0.62">
      {(t, done) => <><Stack x={56} y={160} w={44} k={78} parts={[[1, "1", HOT]]} />{done ? <><Stack x={118} y={160} w={44} k={78} parts={[[0.012, "", GOOD]]} /><Note x={140} y={148} size={13} color={GOOD}>10⁻¹²</Note><Stack x={236} y={160} w={44} k={78} parts={[[1, "1", HOT], [0.62, "0.62", GOOD]]} /><Stack x={298} y={160} w={44} k={78} parts={[[0.62, "0.62", GOOD]]} /></> : <Note x={290} y={110}>?</Note>}<Line d="M40 160H180M220 160H360" /><Note x={78} y={180} size={13}>electrons</Note><Note x={142} y={180} size={13}>holes</Note><Note x={256} y={180} size={13}>electrons</Note><Note x={322} y={180} size={13}>holes</Note><Note x={110} y={28} color={INK}>20 °C</Note><Note x={330} y={28} color={INK}>very hot</Note></>}
    </Stage>
  ),
  "ten-degrees-make-the-difference": (p) => (
    <Plot {...p} label="How well pure silicon conducts against the temperature" x={[290, 316]} y={[0, 3]} zero={[290, 0]} names={["K", "σ / σ₃₀₀"]} xt={p.done ? [300, 310] : [300]} yt={p.done ? [1, 2] : [1, 2]} drop={[[300, 1]]} dots={[[300, 1]]} answer="ΔT = ln 2·2kT²/E = 10.1 K" then={{ curves: [[(T) => exp((1.1 / (2 * 8.62e-5)) * (1 / 300 - 1 / T)), { to: 315 }]], drop: [[310.4, 2]], dots: [[310.4, 2, "", 0, 0, "start", GOOD]] }} />
  ),
  "a-diode-as-a-thermometer": (p) => (
    <Plot {...p} label="The logarithm of the current against the voltage of the diode" x={[-20, 74]} y={[0, 3.1]} zero={[-20, 0]} names={["mV", "I"]} xt={[[0, "U"], [53.7, "U + 53.7"]]} yt={[[0.55, "I"], [0.55 + log(8), "8 I"]]} drop={[[0, 0.55], [53.7, 0.55 + log(8)]]} dots={[[0, 0.55], [53.7, 0.55 + log(8)]]} answer="53.7 mV = (k/e)·T·ln 8, so T = 300 K" then={{ curves: [[(v) => 0.55 + (v / 53.7) * log(8), { from: -14 }]] }} />
  ),
  "pumping-up-the-voltage": (p) => (
    <Stage {...p} label="An AC source of 10 V and capacitor C1 in series; diode D1 from the lower wire to the point behind C1; diode D2 from there to capacitor C2" seconds={7.5} height={200} answer="10, 15, 17.5, 18.75, 19.4 V: after 5 periods">
      {(t, done) => { const n = done ? min(5, floor(t / 1.4)) : 0; const v = 20 * (1 - 0.5 ** n); const up = done && t < 7 && (t / 1.4) % 1 > 0.5; const low = done && t < 7 && !up; return <><Circuit t={t} wires="M44 34H310V166H44ZM170 34V166" parts={[["M|", 44, 100, "10 V", { in: "~" }], ["C", 107, 34, "C₁"], ["D|", 170, 100, "D₁", { turn: 180, color: low ? GOOD : HOT }], ["D", 240, 34, "D₂", { color: up ? GOOD : HOT }], ["C|<", 310, 100, "C₂"]]} nodes={[[170, 34], [170, 166]]} flows={up ? [[[[44, 80], [44, 34], [310, 34], [310, 90]], 2]] : low ? [[[[170, 166], [170, 34], [44, 34], [44, 80]], 2]] : []} />{done && <><Level x={360} y={160} h={120} w={20} share={v / 20} color={v > 19 ? GOOD : HOT}>{`${v.toFixed(n > 2 ? 1 : 0)} V`}</Level><Note x={360} y={26} size={13}>20</Note></>}</>; }}
    </Stage>
  ),
};

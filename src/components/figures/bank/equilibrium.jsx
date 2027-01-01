import { Arrow, Dot, Line, Note } from "../kit";
import { Cylinder } from "../things";
import { Burette, Crowd, Glass, Ph, To, Tube } from "../chem";
import { Stack } from "../quanta";
import { Graph, Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft, titrate } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const vessel = (x, y, w, h, words) => <g><rect x={x} y={y} width={w} height={h} rx="6" stroke={LINE} strokeWidth="2.2" />{words && <Note x={x + w / 2} y={y + h + 22} size={13}>{words}</Note>}</g>;
const lumps = (x, y, n, color = INK, k = 14) => range(n).map((i) => { const row = i < Math.ceil(n * 0.6) ? 0 : 1; const j = row ? i - Math.ceil(n * 0.6) : i; return <rect key={i} x={x + j * k + row * k * 0.5} y={y - 11 - row * 11} width={k - 2} height="10" rx="2" fill={color} fillOpacity="0.75" />; });
/** Two letters that touch, as a molecule. */
const two = (x, y, a, b, color, r = 7) => <g>{[[a, -r * 0.85], [b, r * 0.85]].map(([name, d], i) => <circle key={i} cx={x + d} cy={y} r={r} fill={name === "H" ? "var(--bg-tertiary)" : color} stroke={name === "H" ? INK : "var(--bg-secondary)"} strokeWidth="1.4" />)}</g>;

export default {
  "what-the-constant-ignores": (p) => (
    <Stage {...p} label="Solid calcium carbonate and oxide under carbon dioxide. More solid is added" seconds={4} live height={186} answer="K = p(CO₂): solids do not count">
      {(t, done) => <>{vessel(120, 20, 160, 130, "constant temperature")}<Crowd x={124} y={24} w={152} h={92} n={12} t={t * 1.6} r={4.5} color={HOT} />{lumps(136, 148, 7, INK)}{done && <g transform={`translate(0 ${mix(-60, 0, go(t, 0.3, 2))})`}>{lumps(212, 148, 5, GOOD, 13)}</g>}<Note x={300} y={62} at="start" color={HOT}>CO₂</Note><Note x={300} y={144} at="start">solids</Note></>}
    </Stage>
  ),
  "mixing-two-strong-ones": (p) => (
    <Stage {...p} label="100 mL of 0.30 M hydrochloric acid and 200 mL of 0.09 M sodium hydroxide" seconds={3.6} height={186} answer="(30 − 18) mmol in 300 mL: 0.04 M, pH 1.40">
      {(t, done) => { const s = done ? go(t, 0.2, 1.6) : 0; const k = done ? go(t, 1.8, 3.2) : 0; return s < 1 ? <><g transform={`translate(${s * 60} 0)`}><Glass x={110} y={150} w={74} h={110} level={0.45} color={INK} deep={0.08} /><Crowd x={76} y={102} w={68} h={46} n={10} t={t} r={5} color={HOT} /></g><g transform={`translate(${-s * 60} 0)`}><Glass x={280} y={150} w={100} h={110} level={0.68} color={INK} deep={0.08} /><Crowd x={234} y={78} w={92} h={70} n={6} t={t} r={5} color={INK} /></g><Note x={110} y={172} color={HOT} size={13}>30 mmol H⁺</Note><Note x={280} y={172} size={13}>18 mmol OH⁻</Note></> : <><Glass x={195} y={150} w={150} h={120} level={0.72} color={INK} deep={0.08} /><Crowd x={124} y={66} w={142} h={80} n={k > 0.6 ? 4 : 10} t={t} r={5} color={HOT} />{k <= 0.6 && <Crowd x={124} y={66} w={142} h={80} n={6} t={t} r={5} color={INK} seed={4} />}<Note x={195} y={172} size={13} color={k > 0.6 ? GOOD : undefined}>{k > 0.6 ? "12 mmol H⁺ are left" : "300 mL"}</Note></>; }}
    </Stage>
  ),
  "reverse-and-double": (p) => (
    <Stage {...p} label="A reaction, and half of it backwards" height={170} answer="1/√0.25 = 2">
      {(t, done) => <><Note x={110} y={55} color={INK} size={16}>N₂ + 3 H₂</Note><To x={204} y={50} both w={56} /><Note x={280} y={55} color={INK} size={16}>2 NH₃</Note><Note x={204} y={34} color={HOT}>0.25</Note><Note x={100} y={125} color={INK} size={16}>NH₃</Note><To x={168} y={120} both w={56} /><Note x={284} y={125} color={INK} size={16}>½ N₂ + 1½ H₂</Note><Note x={168} y={104} color={done ? GOOD : HOT}>{done ? "2" : "?"}</Note></>}
    </Stage>
  ),
  "hydrogen-iodide-in-the-heat": (p) => (
    <Stage {...p} label="Ten molecules of hydrogen iodide in a hot vessel" seconds={4} height={186} answer="x/2 : (1 − x) = 1 : 8, so x = 20%">
      {(t, done) => { const s = done ? go(t, 0.6, 3) : 0; return <>{vessel(60, 22, 280, 126)}{range(10).map((i) => { const [x, y] = [98 + (i % 5) * 51 + 4 * Math.sin(t * 2 + i), 56 + Math.floor(i / 5) * 56 + 4 * Math.cos(t * 1.7 + i * 2)]; if (i !== 2 && i !== 7) return <g key={i}>{two(x, y, "H", "I", LINE, 9)}</g>; const up = i === 2; return <g key={i}><circle cx={mix(x - 8, 192 + (up ? -7 : 7), s)} cy={mix(y, 66, s)} r="9" fill="var(--bg-tertiary)" stroke={done && s === 1 ? GOOD : INK} strokeWidth="1.6" /><circle cx={mix(x + 8, 204 + (up ? -9 : 9), s)} cy={mix(y, 102, s)} r="10" fill={done && s === 1 ? GOOD : LINE} /></g>; })}<Note x={200} y={172}>{done && s === 1 ? "8 HI, 1 H₂, 1 I₂" : "10 HI"}</Note></>; }}
    </Stage>
  ),
  "a-weak-acid": (p) => (
    <Stage {...p} label="Acetic acid, 0.1 molar" seconds={5} live height={196} answer="[H⁺] = √(1.8·10⁻⁵·0.1) = 1.34·10⁻³: pH 2.87">
      {(t, done) => <>{vessel(60, 14, 280, 96)}<Crowd x={64} y={18} w={272} h={88} n={74} t={t} r={4} color={LINE} />{done ? <Dot x={204} y={62} r={6} color={GOOD} /> : null}<Note x={200} y={128} size={13}>{done ? "1 molecule of 75 is split" : "0.1 M"}</Note><Ph y={168} marks={done ? [[2.87, "", GOOD]] : []} /></>}
    </Stage>
  ),
  "half-of-the-acid-is-gone": (p) => (
    <Stage {...p} label="5 mmol of acetic acid and 2.5 mmol of sodium hydroxide" height={196} answer="As much acid as acetate: pH = pKa = 4.74">
      {(t, done) => <><Stack x={60} y={166} w={70} k={26} parts={[[5, "5.0", HOT]]} /><Note x={95} y={186} size={13}>acid</Note><Stack x={160} y={166} w={70} k={26} parts={[[2.5, "2.5", LINE]]} /><Note x={195} y={186} size={13}>NaOH</Note>{done && <><To x={256} y={110} w={28} /><Stack x={284} y={166} w={70} k={26} parts={[[2.5, "acid", HOT], [2.5, "acetate", GOOD]]} /></>}<Note x={24} y={24} at="start" size={13}>mmol</Note></>}
    </Stage>
  ),
  "how-much-dissolves": (p) => (
    <Stage {...p} label="Solid magnesium hydroxide in pure water" seconds={5} live height={196} answer="4s³ = 4·10⁻¹²: s = 10⁻⁴ mol/L">
      {(t, done) => <><Tube x={130} y={178} w={96} h={156} level={0.84} color={INK} deep={0.07} solid={LINE} /><Crowd x={86} y={52} w={88} h={76} n={4} t={t} r={6} color={HOT} /><Crowd x={86} y={52} w={88} h={76} n={8} t={t} r={4} color={INK} seed={4} /><Dot x={214} y={62} r={6} color={HOT} /><Note x={228} y={67} at="start">Mg²⁺{done ? ": s" : ""}</Note><Dot x={214} y={90} r={4} color={INK} /><Note x={228} y={95} at="start">OH⁻{done ? ": 2s" : ""}</Note>{done && <Note x={214} y={130} at="start" color={GOOD}>s·(2s)² = 4s³</Note>}</>}
    </Stage>
  ),
  "push-it-to-the-right": (p) => (
    <Stage {...p} label="Four gas reactions" height={176} answer="3 → 2 moles and it takes up heat: C">
      {(t, done) => <Rows x={[30, 214, 316]} y={40} step={34} on={(i) => done && i === 2} rows={[["N₂ + 3 H₂ ⇌ 2 NH₃", "gives heat", "4 → 2"], ["N₂O₄ ⇌ 2 NO₂", "takes heat", "1 → 2"], ["3 O₂ ⇌ 2 O₃", "takes heat", "3 → 2"], ["H₂ + I₂ ⇌ 2 HI", "gives heat", "2 → 2"]].map(([a, b, c]) => [a, b, done ? c : ""])} />}
    </Stage>
  ),
  "a-gas-in-the-way": (p) => (
    <Stage {...p} label="Solid NH₄HS in a vessel that already holds ammonia at 0.80 bar" seconds={5} live height={186} answer="(0.80 + x)·x = 0.09: x = 0.10 bar">
      {(t, done) => <>{vessel(40, 20, 180, 130)}<Crowd x={44} y={24} w={172} h={92} n={done ? 18 : 16} t={t * 1.5} r={4.5} color={INK} />{done && <Crowd x={44} y={24} w={172} h={92} n={2} t={t * 1.5} r={6.5} color={HOT} seed={3} />}{lumps(60, 148, done ? 6 : 8, LINE)}<Dot x={250} y={56} r={4.5} color={INK} /><Note x={264} y={61} at="start">NH₃ {done ? "0.90" : "0.80"} bar</Note><Dot x={250} y={86} r={6} color={HOT} /><Note x={264} y={91} at="start" color={done ? GOOD : undefined}>H₂S {done ? "0.10 bar" : "?"}</Note><Note x={130} y={172} size={13}>NH₄HS below</Note></>}
    </Stage>
  ),
  "heavier-than-it-should-be": (p) => (
    <Stage {...p} label="Three molecules of N₂O₄ of the mass 92" seconds={3} height={176} answer="3·92 = 276 on 4 particles: 69. One of three: 33.3%">
      {(t, done) => { const s = done ? go(t, 0.4, 2.2) : 0; const no2 = (x, y, turn, color) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><Dot x={13} y={-11} r={8} color={color} /><Dot x={13} y={11} r={8} color={color} /><circle r="9" fill={INK} /></g>; return <>{[90, 200, 310].map((x, i) => { const d = i === 1 ? 10 + 22 * s : 10; const color = i === 1 && done && s === 1 ? GOOD : HOT; return <g key={x}>{no2(x + d, 70, i === 1 ? 24 * s : 0, color)}{no2(x - d, 70, 180 + (i === 1 ? 24 * s : 0), color)}<Note x={x} y={122} color={INK} size={13}>{i === 1 && s === 1 ? "46 + 46" : "92"}</Note></g>; })}<Note x={200} y={154}>{done && s === 1 ? "4 particles" : "mean mass in the mixture: 69"}</Note></>; }}
    </Stage>
  ),
  "squeezed-gas": (p) => (
    <Stage {...p} label="N₂O₄ at 1 bar and NO₂ at 2 bar. The volume is halved" seconds={4} height={196} answer="(4 − 2x)² = 4·(2 + x): x = 0.44, NO₂ 3.12 bar">
      {(t, done) => { const s = done ? clamp(t / 3.4) : 0; const NO = (v) => 3.12 + 0.88 * Math.exp(-(v - 3) * 1.1); const N = (v) => 2.44 - 0.44 * Math.exp(-(v - 3) * 1.1); const now = 3 + 5 * s; return <Graph x={[0, 8]} y={[0, 4.4]} names={["time", "p (bar)"]} xt={[[3, "halved"]]} yt={[1, 2, 4]} curves={[[() => 2, { from: 0, to: 3, name: [0.4, "NO₂"] }], [() => 1, { from: 0, to: 3, color: LINE, name: [0.4, "N₂O₄"] }], ...(done ? [[[[3, 2], [3, 4]], {}], [[[3, 1], [3, 2]], { color: LINE }], [NO, { from: 3, to: now }], [N, { from: 3, to: now, color: LINE }]] : [])]} dots={done && s === 1 ? [[8, NO(8), "3.12", 0, -10, "middle", GOOD], [8, N(8), "2.44", 0, 18, "middle"]] : []} />; }}
    </Stage>
  ),
  "a-salt-that-is-not-neutral": (p) => (
    <Stage {...p} label="Sodium acetate, 0.1 molar, and the pH scale" seconds={5} live height={196} answer="7 + (4.74 − 1)/2 = 8.87">
      {(t, done) => <><Glass x={200} y={112} w={180} h={96} level={0.85} color={INK} deep={0.08} /><Crowd x={114} y={34} w={172} h={74} n={9} t={t} r={4.5} color={INK} /><Crowd x={114} y={34} w={172} h={74} n={9} t={t} r={6.5} color={LINE} seed={4} />{done && <Crowd x={114} y={34} w={172} h={74} n={2} t={t} r={4.5} color={GOOD} seed={7} />}<Note x={306} y={60} at="start" size={13}>Na⁺, Ac⁻</Note>{done && <Note x={306} y={84} at="start" color={GOOD} size={13}>a little OH⁻</Note>}<Ph y={164} marks={done ? [[8.87, "", GOOD]] : []} /></>}
    </Stage>
  ),
  "strong-and-weak-together": (p) => (
    <Stage {...p} label="0.01 M hydrochloric acid with 0.1 M acetic acid" height={196} answer="0.01 + 0.00018 = 0.0102: pH 2.0">
      {(t, done) => <><Note x={60} y={36} at="start" color={HOT}>HCl 0.01 M</Note><Note x={60} y={92} at="start">CH₃COOH 0.1 M</Note>{done && <><rect x="190" y="24" width="160" height="16" fill={HOT} fillOpacity="0.4" stroke={HOT} strokeWidth="1.6" /><rect x="190" y="80" width="3" height="16" fill={GOOD} /><Note x={202} y={93} at="start" size={13} color={GOOD}>0.00018 M H⁺</Note><Note x={350} y={58} at="end" size={13} color={HOT}>0.01 M H⁺</Note></>}<Ph y={156} marks={done ? [[2, "2.0", GOOD]] : []} /></>}
    </Stage>
  ),
  "less-than-in-pure-water": (p) => (
    <Stage {...p} label="Silver chloride in pure water and in 0.02 M calcium chloride" seconds={5} live height={196} answer="1.8·10⁻¹⁰/0.04 = 4.5·10⁻⁹ mol/L">
      {(t, done) => <>{[110, 270].map((x, i) => <g key={x}><Tube x={x} y={160} w={90} h={140} level={0.84} color={INK} deep={0.07} solid={LINE} /><Crowd x={x - 41} y={48} w={82} h={68} n={i ? 16 : 5} t={t} r={4.5} color={HOT} /><Crowd x={x - 41} y={48} w={82} h={68} n={i ? (done ? 0 : 5) : 5} t={t} r={4.5} color={INK} seed={4} /><Note x={x} y={184} size={13}>{i ? "0.04 M Cl⁻" : "pure water"}</Note></g>)}{done && <Dot x={262} y={72} r={4.5} color={GOOD} />}<Dot x={176} y={60} r={4.5} color={INK} /><Note x={186} y={65} at="start" size={13}>Ag⁺</Note><Dot x={176} y={84} r={4.5} color={HOT} /><Note x={186} y={89} at="start" size={13}>Cl⁻</Note></>}
    </Stage>
  ),
  "will-it-fall-out": (p) => (
    <Stage {...p} label="Equal volumes of lead nitrate, 0.002 M, and potassium iodide, 0.02 M" seconds={3.4} height={196} answer="0.001·(0.01)² = 10⁻⁷, ten times Ksp">
      {(t, done) => { const s = done ? go(t, 0.2, 1.3) : 0; const k = done ? go(t, 1.4, 3.2) : 0; return s < 1 ? <>{[[mix(110, 160, s), INK, "0.002 M Pb²⁺", 3], [mix(290, 240, s), LINE, "0.02 M I⁻", 14]].map(([x, color, words, n], i) => <g key={words}><Tube x={x} y={160} w={64} h={130} level={0.45} color={INK} deep={0.07} /><Crowd x={x - 29} y={104} w={58} h={46} n={n} t={t} r={i ? 4.5 : 6} color={color} /><Note x={x} y={184} size={13}>{words}</Note></g>)}</> : <><Tube x={200} y={160} w={64} h={130} level={0.86} color={HOT} deep={0.08 + 0.14 * k} solid={k > 0.5 ? HOT : undefined} />{range(22).map((i) => { const y0 = 54 + ((i * 0.56984) % 1) * 84; return <Dot key={i} x={174 + ((i * 0.75488) % 1) * 52} y={mix(y0, 148 + (i % 3) * 3, k)} r={3} color={HOT} />; })}<Note x={200} y={184} size={13}>0.001 M Pb²⁺, 0.01 M I⁻</Note></>; }}
    </Stage>
  ),
  "an-acid-drop-in-a-buffer": (p) => (
    <Stage {...p} label="A buffer of 0.10 mol of ammonia and 0.10 mol of ammonium chloride, and 0.02 mol of acid" seconds={3} height={196} answer="9.26 + log(0.08/0.12) = 9.08">
      {(t, done) => { const s = done ? go(t, 0.4, 2.4) : 0; const [a, b] = [mix(0.1, 0.08, s), mix(0.1, 0.12, s)]; return <><Stack x={70} y={164} w={70} k={1000} parts={[[a, a.toFixed(2), done ? GOOD : LINE]]} /><Stack x={170} y={164} w={70} k={1000} parts={[[b, b.toFixed(2), HOT]]} /><Note x={105} y={184}>NH₃</Note><Note x={205} y={184}>NH₄⁺</Note><Burette x={310} y={96} h={76} used={0.8 * s + 0.1} color={HOT} drops={done && s < 1} /><Note x={310} y={136} size={13}>0.02 mol HCl</Note></>; }}
    </Stage>
  ),
  "what-does-it-look-like-in-water": (p) => (
    <Stage {...p} label="The pH scale with 4.74, 5.13, 7.00 and 8.87" height={176} answer="P-2, Q-3, R-4, S-1">
      {(t, done) => <>{["P  NH₄Cl", "Q  CH₃COONH₄", "R  CH₃COONa", "S  CH₃COOH + CH₃COONa"].map((w, i) => <Note key={w} x={i % 2 ? 190 : 40} y={34 + Math.floor(i / 2) * 24} at="start" size={13} color={INK}>{w}</Note>)}<Ph y={126} marks={[[4.74, done ? "S" : "1", done ? GOOD : INK], [5.13, done ? "P" : "2", done ? GOOD : INK, true], [7, done ? "Q" : "3", done ? GOOD : INK], [8.87, done ? "R" : "4", done ? GOOD : INK]]} ticks={[0, 14]} /></>}
    </Stage>
  ),
  "a-noble-gas-joins-in": (p) => (
    <Stage {...p} label="PCl₅, PCl₃ and Cl₂ in a vessel, and argon" seconds={4} live height={196} answer="P: no change. Q: more room, more PCl₅ splits">
      {(t, done) => { const gas = done ? mix(62, 110, go(t, 0.4, 2.6)) : 62; return <>{[[110, 62, true], [290, gas, false]].map(([x, h, shut], i) => <g key={x}><Cylinder x={x} y={160} w={110} h={138} gas={h} n={0} s={0}>{null}</Cylinder>{shut && <path d={`M${x - 55} 88h-9v-14h9M${x + 55} 88h9v-14h-9`} stroke={INK} strokeWidth="2.4" />}<Crowd x={x - 52} y={160 - h} w={104} h={h - 3} n={i && done ? 4 : 6} t={t * 1.4} r={6.5} color={HOT} /><Crowd x={x - 52} y={160 - h} w={104} h={h - 3} n={i && done ? 8 : 4} t={t * 1.4} r={4} color={INK} seed={4} />{done && <Crowd x={x - 52} y={160 - h} w={104} h={h - 3} n={8} t={t * 1.4} r={3} color={GOOD} seed={8} />}<Note x={x} y={184} size={13}>{shut ? "same volume" : "same pressure"}</Note></g>)}<Note x={200} y={60} size={13} color={done ? GOOD : undefined}>+ Ar</Note></>; }}
    </Stage>
  ),
  "read-the-curve": (p) => (
    <Plot {...p} label="pH against added base: starts near 3, is 4.8 at 12.5 mL, rises steeply at 25 mL and flattens above 12" height={216} box={[56, 26, 340, 184]} x={[0, 40]} y={[0, 14]} names={["NaOH (mL)", "pH"]} xt={[12.5, 25, 40]} yt={[4.8, 7, 12]} curves={[[(v) => titrate(v, 25, 0.1, 0.1, [4.8])]]} answer="Half way, at 12.5 mL: pH = pKa = 4.8" then={{ drop: [[12.5, 4.8]], dots: [[12.5, 4.8, "half", 8, 18, "start", GOOD]] }} />
  ),
  "hot-water": (p) => (
    <Stage {...p} label="Pure water at 25 °C and at 80 °C" seconds={5} live height={196} answer="More ions, but H⁺ and OH⁻ stay equal: neutral">
      {(t, done) => <>{[[110, "25 °C", 3], [290, "80 °C", done ? 7 : 0]].map(([x, words, n], i) => <g key={x}><Glass x={x} y={156} w={130} h={126} level={0.8} color={INK} deep={0.08} /><Crowd x={x - 62} y={58} w={124} h={94} n={n} t={t * (1 + i * 0.6)} r={5} color={HOT} /><Crowd x={x - 62} y={58} w={124} h={94} n={n} t={t * (1 + i * 0.6)} r={5} color={INK} seed={4} /><Note x={x} y={180}>{words}</Note></g>)}{done && <Note x={200} y={24} color={GOOD} size={13}>pH 7.0 and about 6.3</Note>}</>}
    </Stage>
  ),
  "very-thin-acid": (p) => (
    <Stage {...p} label="The hydrogen ions of a very thin acid and of the water" height={196} answer="[H⁺] = 1.05·10⁻⁷: pH 6.98">
      {(t, done) => <>{done ? <Stack x={90} y={110} w={90} k={8.4} parts={[[9.5, "9.5", LINE], [1, "", HOT]]} /> : <Stack x={90} y={110} w={90} k={8.4} parts={[[0, "", LINE], [1, "", HOT]]} />}<Note x={194} y={done ? 27 : 110} at="start" color={HOT} size={13}>1·10⁻⁸ from the acid</Note><Note x={194} y={70} at="start" size={13}>{done ? "9.5·10⁻⁸ from the water" : "and from the water?"}</Note><Ph y={164} marks={done ? [[6.98, "", GOOD]] : []} /></>}
    </Stage>
  ),
  "two-salts-with-one-common-ion": (p) => (
    <Stage {...p} label="Silver chloride and silver bromide together in water" seconds={5} live height={196} answer="All four: [Ag⁺]² = Ksp(Cl) + Ksp(Br)">
      {(t, done) => <><Tube x={120} y={172} w={104} h={150} level={0.84} color={INK} deep={0.07} solid={LINE} /><Crowd x={72} y={52} w={96} h={72} n={10} t={t} r={5} color={INK} /><Crowd x={72} y={52} w={96} h={72} n={10} t={t} r={4.5} color={HOT} seed={4} /><Note x={120} y={192} size={13}>AgCl and AgBr</Note><Note x={210} y={52} at="start" color={INK}>Ag⁺{done ? "  1.34·10⁻⁵" : ""}</Note><Note x={210} y={80} at="start" color={HOT}>Cl⁻{done ? "  1.34·10⁻⁵" : ""}</Note><Note x={210} y={108} at="start">Br⁻{done ? "  5·10⁻⁸" : ""}</Note>{done && <Note x={210} y={140} at="start" color={GOOD}>Cl⁻ : Br⁻ = 257</Note>}</>}
    </Stage>
  ),
  "one-metal-stays-one-goes": (p) => (
    <Stage {...p} label="Zinc and copper ions, each 0.01 M, and hydrogen sulfide" seconds={4} live height={196} answer="[S²⁻] = 10⁻²⁰: [H⁺]² = 10⁻²²/10⁻²⁰, 0.1 M">
      {(t, done) => { const s = done ? go(t, 0.5, 3) : 0; return <><Tube x={150} y={170} w={104} h={146} level={0.84} color={HOT} deep={0.08} solid={s > 0.7 ? INK : undefined} /><Crowd x={102} y={54} w={96} h={84} n={9} t={t} r={5.5} color={LINE} />{range(9).map((i) => <Dot key={i} x={106 + ((i * 0.75488 + 0.3) % 1) * 88} y={mix(60 + ((i * 0.56984 + 0.6) % 1) * 74, 156 + (i % 2) * 5, s)} r={5} color={done && s > 0.9 ? INK : HOT} />)}<Dot x={236} y={62} r={5.5} color={LINE} /><Note x={250} y={67} at="start">Zn²⁺{done ? " stays" : ""}</Note><Dot x={236} y={90} r={5} color={HOT} /><Note x={250} y={95} at="start">Cu²⁺{done ? " falls as CuS" : ""}</Note><Arrow from={[150, 4]} to={[150, 40]} color={INK} /><Note x={162} y={18} at="start" color={INK} size={13}>H₂S</Note></>; }}
    </Stage>
  ),
  "keep-the-magnesium-dissolved": (p) => (
    <Plot {...p} label="How much hydroxide 0.10 M ammonia gives against the added ammonium chloride" x={[0, 0.4]} y={[0, 6]} low names={["NH₄Cl (mol/L)", "[OH⁻] (10⁻⁵)"]} xt={p.done ? [[0.134, "0.134"]] : []} yt={p.done ? [[1.34, "1.34"]] : []} curves={p.done ? [[(c) => 0.18 / c, { from: 0.031, to: 0.4 }], [() => 1.34, { color: LINE, dash: true, name: [0.27, "Mg(OH)₂ falls above", 0, -6] }]] : []} answer="Under 1.34·10⁻⁵ from 0.134 mol/L on" then={{ dots: [[0.134, 1.34, "", 0, 0, "start", GOOD]] }} />
  ),
  "two-steps-at-once": (p) => (
    <Stage {...p} label="Two solids A and D in one vessel. Both give the gas B" height={196} answer="B·(C + E) = 25 and B = C + E: 5 + 5 = 10 bar">
      {(t, done) => <>{vessel(40, 24, 170, 130)}{lumps(56, 152, 5, HOT)}{lumps(136, 152, 5, INK)}<Note x={88} y={176} color={HOT}>A</Note><Note x={168} y={176} color={INK}>D</Note><Note x={125} y={62} size={13}>A → B + C, K = 9</Note><Note x={125} y={88} size={13}>D → B + E, K = 16</Note>{done && <><Stack x={250} y={170} w={56} k={28} parts={[[5, "B  5", GOOD]]} /><Stack x={324} y={170} w={56} k={28} parts={[[3.2, "E  3.2", INK], [1.8, "C  1.8", HOT]]} /></>}</>}
    </Stage>
  ),
  "an-acid-with-two-steps": (p) => (
    <Stage {...p} label="Hydrogen sulfide gives off its two hydrogen ions, one after the other" height={186} answer="[H⁺] = [HS⁻], so [S²⁻] = K₂ = 10⁻¹⁴">
      {(t, done) => <>{[["H₂S", 66], ["HS⁻", 200], ["S²⁻", 334]].map(([w, x]) => <Note key={w} x={x} y={46} color={INK} size={17}>{w}</Note>)}<To x={133} y={40} both w={62} below="10⁻⁷" /><To x={267} y={40} both w={62} below="10⁻¹⁴" />{done && [[66, 0.1, "0.1", 74], [200, 0, "10⁻⁴", 58], [334, 0, "10⁻¹⁴", 12]].map(([x, , w, h]) => <g key={x}><rect x={x - 22} y={156 - h} width="44" height={h} fill={x > 300 ? GOOD : LINE} fillOpacity="0.25" stroke={x > 300 ? GOOD : LINE} strokeWidth="1.8" /><Note x={x} y={174} size={13} color={x > 300 ? GOOD : undefined}>{w}</Note></g>)}</>}
    </Stage>
  ),
  "a-salt-that-turns-into-two-gases": (p) => (
    <Stage {...p} label="Solid NH₄HS with its two gases" seconds={4} live height={196} answer="A, B, D: while solid is left, p stays 0.6 bar">
      {(t, done) => { const s = done ? go(t, 0.3, 2.4) : 0; const w = mix(130, 260, s); const n = done ? Math.round(mix(8, 16, go(t, 2, 3.8))) : 8; return <>{vessel(70, 24, w, 130)}<Crowd x={74} y={28} w={w - 8} h={90} n={n} t={t * 1.4} r={5} color={INK} /><Crowd x={74} y={28} w={w - 8} h={90} n={n} t={t * 1.4} r={6} color={HOT} seed={4} />{lumps(86, 152, done && t > 2.8 ? 6 : 8, LINE)}<Note x={70 + w / 2} y={178}>{done ? (s < 1 ? "the volume doubles" : "again 0.6 bar") : "NH₃ and H₂S over the solid"}</Note></>; }}
    </Stage>
  ),
  "one-and-a-half-portions-of-lye": (p) => { const f = (v) => titrate(v, 20, 0.1, 0.1, [2.1, 7.2, 12.3]); return (
    <Plot {...p} label="20 mL of phosphoric acid with sodium hydroxide" x={[0, 52]} y={[0, 14]} names={["NaOH (mL)", "pH"]} xt={[20, 30, 40]} yt={p.done ? [2.1, 7.2] : [7]} run={p.done ? f : undefined} runs={[0, 30]} answer="Half of the second step: pH = 7.2" then={{ curves: [[f]], drop: [[30, 7.2]] }} />
  ); },
  "press-until-a-fifth-is-left": (p) => { const f = (q) => Math.sqrt(1 / 3 / (1 / 3 + q)); return (
    <Plot {...p} label="The share of split PCl₅ against the pressure. At 1 bar it is one half" x={[0, 10]} y={[0, 0.75]} names={["p (bar)", "split"]} xt={p.done ? [1, 8] : [1]} yt={[0.2, 0.5]} dots={[[1, 0.5]]} run={p.done ? f : undefined} runs={[1, 8]} answer="K = 0.25/0.75·1 = 0.04/0.96·p: p = 8 bar" then={{ curves: [[f, { from: 0.35 }]], drop: [[8, 0.2]] }} />
  ); },
  "the-best-moment-for-a-buffer": (p) => { const f = (d) => { const x = 1 / (1 + 10 ** -d); return 2.303 * 0.4 * x * (1 - x); }; return (
    <Plot {...p} label="The buffer capacity against pH minus pKa" x={[-2.4, 2.4]} y={[0, 0.27]} zero={[-2.4, 0]} names={["pH − pKa", "β (mol/L)"]} xt={p.done ? [-1, 0, 1] : []} yt={p.done ? [[0.23, "0.23"]] : []} answer="At 1 : 1: β = 2.303·0.4/4 = 0.23" run={p.done ? f : undefined} runs={[-2.4, 0]} then={{ curves: [[f]] }} />
  ); },
  "rain-that-eats-marble": (p) => (
    <Stage {...p} label="Calcium carbonate in water that is held at pH 7" height={196} answer="s² = 4·10⁻⁹·2501: s = 3.2·10⁻³ mol/L">
      {(t, done) => <><Tube x={110} y={170} w={96} h={148} level={0.84} color={INK} deep={0.07} solid={INK} /><Note x={110} y={100} color={INK}>pH 7.0</Note><Note x={110} y={190} size={13}>CaCO₃</Note>{done ? <><Stack x={230} y={168} w={64} k={1.3} parts={[[80, "2000", LINE], [20, "500", HOT]]} /><Note x={304} y={120} at="start" size={13}>HCO₃⁻</Note><Note x={304} y={54} at="start" size={13} color={HOT}>H₂CO₃</Note><Line d="M230 168.5H294" color={GOOD} w={3} /><Note x={304} y={173} at="start" size={13} color={GOOD}>1 CO₃²⁻</Note></> : <Note x={220} y={90} at="start">CO₃²⁻ → HCO₃⁻ → H₂CO₃</Note>}</>}
    </Stage>
  ),
};

import { Arrow, Dot, Line, Note } from "../kit";
import { Cylinder, Size, Thermometer } from "../things";
import { Atom, Crowd, Glass, Osmo, Tiles } from "../chem";
import { Stack } from "../quanta";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** A glass with particles in it. */
const glass = (x, level, list, t, { w = 100, h = 110, y = 146 } = {}) => <g key={x}><Glass x={x} y={y} w={w} h={h} level={level} color={INK} deep={0.08} />{list.map(([n, color, r = 4.5], i) => <Crowd key={i} x={x - w / 2 + 3} y={y - h * level + 3} w={w - 6} h={h * level - 6} n={n} t={t} color={color} r={r} seed={i * 1.7 + 1} />)}</g>;
const below = (x, ox, a, b) => (x < ox ? ((ox - x) / ox) ** a : ((x - ox) / (1 - ox)) ** b);

export default {
  "only-the-number-counts": (p) => (
    <Stage {...p} label="Two solutions with equally many particles, small ones and big ones" seconds={5} live height={186} answer="Equal numbers, equal osmotic pressure">
      {(t, done) => { const rise = done ? 34 * go(t, 0.3, 3) : 0; return <>{[[2.6, HOT], [6, LINE]].map(([r, color], i) => <Osmo key={r} x={104 + i * 192} y={156} rise={rise} n={12} t={t} r={r} color={color} gap={46} w={38} />)}{done && rise > 33 && <Line d="M170 62H362" color={GOOD} dash />}</>; }}
    </Stage>
  ),
  "one-fifth-is-not-water": (p) => (
    <Stage {...p} label="A solution in which every fifth particle does not evaporate" seconds={5} live height={186} answer="80% of the solvent is left: 0.8·90 = 72 mbar">
      {(t, done) => <>{glass(110, 0.55, [[24, INK]], t)}{glass(290, 0.55, [[19, INK], [5, HOT, 6]], t)}<Crowd x={64} y={14} w={92} h={62} n={10} t={t * 1.6} r={3} color={INK} seed={5} />{done && <Crowd x={244} y={14} w={92} h={62} n={8} t={t * 1.6} r={3} color={INK} seed={7} />}<Note x={110} y={170} color={INK}>90 mbar</Note><Note x={290} y={170} color={done ? GOOD : INK}>{done ? "72 mbar" : "20% solute"}</Note></>}
    </Stage>
  ),
  "pressure-of-sugar-water": (p) => (
    <Stage {...p} label="Water and a 0.10 molar sugar solution with a skin between them" seconds={5} live height={186} answer="0.10·0.082·300 = 2.46 atm">
      {(t, done) => <><Osmo x={170} y={166} rise={0} n={14} t={t} press={done ? "2.46 atm" : "Π"} h={96} /><Note x={96} y={118}>water</Note><Note x={312} y={130} at="start" color={HOT}>0.10 M</Note></>}
    </Stage>
  ),
  "which-molar-mass": (p) => (
    <Stage {...p} label="Benzene and a solution in benzene freeze 1.28 K apart" height={186} answer="1.28/5.12 = 0.25 mol/kg: 2.0 g in 0.0125 mol = 160">
      {(t, done) => <><Thermometer x={90} y={160} h={130} level={0.72} /><Thermometer x={210} y={160} h={130} level={0.46} color={HOT} /><Line d="M96 70H204" color={LINE} dash /><Size from={[178, 70]} to={[178, 103]} gap={-10}>1.28 K</Size><Note x={106} y={150} at="start" size={13}>benzene</Note><Note x={228} y={96} at="start" color={INK}>2.0 g in 50 g</Note>{done && <Note x={228} y={122} at="start" color={GOOD}>0.0125 mol</Note>}</>}
    </Stage>
  ),
  "how-much-fizz": (p) => (
    <Stage {...p} label="A bottle with 900 g of water under carbon dioxide" seconds={5} live height={196} answer="x = 0.002, 50 mol of water: 0.10 mol CO₂">
      {(t, done) => <><path d="M110 178Q100 178 100 168V78Q100 62 114 52V26H146V52Q160 62 160 78V168Q160 178 150 178Z" stroke={INK} strokeWidth="2.4" /><path d="M102 86H158V167Q158 176 149 176H111Q102 176 102 167Z" fill={INK} fillOpacity="0.1" /><rect x="110" y="16" width="40" height="11" rx="3" fill={HOT} /><Crowd x={116} y={30} w={28} h={50} n={8} t={t * 1.6} r={3} color={HOT} /><Crowd x={104} y={90} w={52} h={82} n={done ? 9 : 5} t={t} r={2.4} color={HOT} seed={4} /><Note x={190} y={56} at="start" color={HOT}>3.34·10⁵ Pa</Note><Note x={190} y={126} at="start" color={INK}>900 g water</Note>{done && <Note x={190} y={150} at="start" color={GOOD}>2 in 1000 molecules</Note>}</>}
    </Stage>
  ),
  "a-little-less-vapour": (p) => (
    <Stage {...p} label="180 g of water with some urea" seconds={5} live height={186} answer="n/(n + 10) = 0.02: 0.204 mol = 12.2 g">
      {(t, done) => <>{glass(150, 0.8, [[49, INK, 3.6], [done ? 1 : 0, GOOD, 7]], t, { w: 150, h: 120 })}<Note x={150} y={172}>180 g = 10 mol</Note><Note x={256} y={70} at="start" color={INK}>vapour −2%</Note>{done && <Note x={256} y={98} at="start" color={GOOD}>1 of 50</Note>}</>}
    </Stage>
  ),
  "they-like-each-other-less": (p) => (
    p.done ? <Plot {...p} label="Vapour pressure above the straight line" x={[0, 1]} y={[0, 10]} names={["share of B", "p"]} xt={[0, 1]} yt={[]} curves={[[(x) => 4 + 3 * x, { color: LINE, dash: true, name: [0.62, "Raoult", 4, 18] }], [(x) => 4 + 3 * x + 11 * x * (1 - x), { color: GOOD, name: [0.4, "ethanol + cyclohexane", 0, -10, "middle"] }]]} answer="Cyclohexane breaks the hydrogen bonds of ethanol" />
      : <Stage {...p} label="Four pairs of liquids" height={186}>{() => <Tiles x={50} y={40} cols={2} w={142} gap={16} size={13} list={[["acetone, chloroform"], ["ethanol, cyclohexane"], ["water, nitric acid"], ["phenol, aniline"]]} />}</Stage>
  ),
  "richer-above-than-below": (p) => (
    <Stage {...p} label="A liquid of A and B, every fourth molecule is A, with its vapour" seconds={5} live height={196} answer="0.25·120 : 0.75·40 = 30 : 30, so 50%">
      {(t, done) => <><rect x="90" y="18" width="150" height="150" rx="6" stroke={LINE} strokeWidth="2.2" /><rect x="91" y="104" width="148" height="63" fill={INK} fillOpacity="0.08" /><Crowd x={94} y={107} w={142} h={58} n={6} t={t} r={5.5} color={HOT} /><Crowd x={94} y={107} w={142} h={58} n={18} t={t} r={5.5} color={LINE} seed={4} />{done && <><Crowd x={94} y={22} w={142} h={78} n={5} t={t * 1.8} r={5.5} color={HOT} seed={2} /><Crowd x={94} y={22} w={142} h={78} n={5} t={t * 1.8} r={5.5} color={LINE} seed={5} /></>}<Dot x={266} y={48} r={5.5} color={HOT} /><Note x={280} y={53} at="start">A, 120 mbar</Note><Dot x={266} y={74} r={5.5} color={LINE} /><Note x={280} y={79} at="start">B, 40 mbar</Note><Note x={266} y={140} at="start" color={INK}>25% A</Note>{done && <Note x={266} y={110} at="start" color={GOOD}>50% A</Note>}</>}
    </Stage>
  ),
  "the-first-drop": (p) => (
    <Stage {...p} label="A vapour of equal numbers of A and B in a cylinder" seconds={4} live height={196} answer="1/(0.5/300 + 0.5/100) = 150 mbar">
      {(t, done) => { const gas = done ? mix(110, 54, go(t, 0.3, 3)) : 110; return <><Cylinder x={150} y={170} w={110} h={140} gas={gas} n={0} s={0} load={done ? 1 : 0} />{[HOT, LINE].map((color, i) => <Crowd key={i} x={98} y={170 - gas} w={104} h={gas - 4} n={8} t={t * 1.6} r={5} color={color} seed={i * 3 + 1} />)}{done && t > 3 && <><path d="M150 168q-12 0 -12 -6q0 -5 12 -5t12 5q0 6 -12 6Z" fill={GOOD} /><Note x={230} y={150} at="start" color={GOOD}>first drop</Note></>}<Note x={230} y={60} at="start">A: 300 mbar</Note><Note x={230} y={84} at="start">B: 100 mbar</Note></>; }}
    </Stage>
  ),
  "two-mixtures-two-pressures": (p) => (
    <Plot {...p} label="Two mixtures: 300 mbar with half B, 250 mbar with three quarters B" x={[0, 1]} y={[0, 440]} names={["share of B", "p (mbar)"]} xt={[0, 0.5, 0.75, 1]} yt={[250, 300]} dots={[[0.5, 300], [0.75, 250]]} answer="The line goes from 400 (A) down to 200 (B)" then={{ curves: [[(x) => 400 - 200 * x]], dots: [[0, 400, "400", 12, 0, "start", GOOD], [1, 200, "200", 0, -12, "middle"]] }} />
  ),
  "molecules-in-pairs": (p) => (
    <Stage {...p} label="Twenty molecules of acetic acid in benzene" seconds={4} height={186} answer="i = 0.2816/0.512 = 0.55 = 1 − α/2: α = 90%">
      {(t, done) => { const s = done ? go(t, 0.3, 3) : 0; return <><rect x="50" y="22" width="300" height="120" rx="6" stroke={LINE} strokeWidth="2.2" fill={INK} fillOpacity="0.05" />{range(20).map((i) => { const k = Math.floor(i / 2); const [x, y] = [92 + (k % 5) * 54, 56 + Math.floor(k / 5) * 52]; const single = k === 9; const [a, b] = [i % 2 ? 1 : -1, ((i * 0.618) % 1) * 24 - 12]; return <Dot key={i} x={x + a * mix(14, single ? 14 : 7, s)} y={y + b * (1 - s) + (single ? a * 9 * s : 0)} r={7} color={done && s === 1 && !single ? GOOD : HOT} />; })}<Note x={200} y={166}>{done && s === 1 ? "9 pairs and 2 alone" : "0.10 mol/kg, 0.2816 K"}</Note></>; }}
    </Stage>
  ),
  "not-all-ions-are-free": (p) => (
    <Stage {...p} label="Five units of potassium sulfate in water" seconds={4} height={186} answer="i = 0.4836/0.186 = 2.6 = 1 + 2α: α = 80%">
      {(t, done) => { const s = done ? go(t, 0.3, 3) : 0; return <>{<rect x="40" y="18" width="320" height="130" rx="6" stroke={LINE} strokeWidth="2.2" fill={INK} fillOpacity="0.05" />}{range(5).map((i) => { const x = 74 + i * 63; const y = 82 + (i % 2 ? 14 : -14); const k = i === 2 ? 0 : s; const drift = (n) => [Math.cos(n * 2.1 + i * 1.3) * 26 * k, Math.sin(n * 2.1 + i * 1.7) * 34 * k]; return <g key={i}>{[[-17, 0], [17, 0]].map(([a, b], n) => { const [u, v] = drift(n + 1); return <Dot key={n} x={x + a + u} y={y + b + v} r={6.5} color={done && k ? GOOD : HOT} />; })}<circle cx={x} cy={y - 6 * k} r="11" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="1.8" /></g>; })}<Note x={200} y={170}>{done && s === 1 ? "4 of 5 are split" : "K₂SO₄, 0.10 mol/kg"}</Note></>; }}
    </Stage>
  ),
  "safe-for-the-blood": (p) => (
    <Stage {...p} label="50 g of glucose in a litre, and a salt solution with the same osmotic pressure" seconds={5} live height={186} answer="50/180 = 0.278 mol, half of it NaCl: 8.1 g">
      {(t, done) => <>{glass(110, 0.75, [[12, HOT, 6]], t)}{glass(290, 0.75, done ? [[6, INK, 4], [6, LINE, 6]] : [], t)}<Note x={110} y={170} color={INK}>50 g glucose</Note><Note x={290} y={170} color={done ? GOOD : INK}>{done ? "8.1 g NaCl" : "? g NaCl"}</Note></>}
    </Stage>
  ),
  "ice-in-the-radiator": (p) => (
    <Stage {...p} label="93 g of glycol in 500 g of water, cooled to minus 9.3 °C" seconds={4} height={196} answer="1.5 mol/5 = 300 g stay liquid: 200 g of ice">
      {(t, done) => { const s = done ? go(t, 1, 3.4) : 0; const top = 50; return <><Glass x={150} y={166} w={150} h={136} level={0.85} color={INK} deep={0.08} />{s > 0 && <rect x="78" y={top} width="144" height={46 * s} fill={INK} fillOpacity="0.55" />}<Crowd x={78} y={top + 48 * s} w={144} h={112 - 48 * s} n={15} t={t} r={5} color={HOT} />{s === 1 && <Note x={150} y={78} color="var(--bg-secondary)">200 g ice</Note>}<Thermometer x={300} y={166} h={130} level={done ? mix(0.8, 0.3, clamp(t / 1.2)) : 0.8}>{done ? "−9.3 °C" : ""}</Thermometer><Note x={150} y={188} size={13}>500 g water, 1.5 mol glycol</Note></>; }}
    </Stage>
  ),
  "a-column-of-water-weighs-a-protein": (p) => (
    <Stage {...p} label="An osmometer: the protein solution stands 2.55 cm higher" seconds={5} live height={196} answer="Π = 250 Pa = (10/M)·RT: M = 100 kg/mol">
      {(t, done) => <><Osmo x={170} y={176} rise={40} n={7} t={t} r={6.5} h={104} /><Line d="M120 118H296" color={LINE} dash /><Size from={[284, 118]} to={[284, 78]} gap={-10} color={done ? GOOD : LINE}>2.55 cm</Size><Note x={96} y={106}>water</Note><Note x={244} y={62}>10 g/L</Note></>}
    </Stage>
  ),
  "count-the-particles": (p) => (
    <Stage {...p} label="Four dissolved substances" height={196} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => [["K₃[Fe(CN)₆]", 4], ["Al₂(SO₄)₃", 5], ["benzoic acid, in benzene", 0], ["cane sugar", 1]].map(([name, n], i) => { const y = 42 + i * 38; return <g key={name}><Note x={30} y={y} at="start" color={INK}>{name}</Note>{done && <>{n ? range(n).map((k) => <Dot key={k} x={222 + k * 20} y={y - 5} r={7} color={(i === 0 && k === 3) || (i === 1 && k > 1) ? LINE : HOT} />) : <><Dot x={222} y={y - 5} r={7} color={HOT} /><Dot x={236} y={y - 5} r={7} color={HOT} /></>}<Note x={350} y={y} color={GOOD}>{n || "½"}</Note></>}</g>; })}
    </Stage>
  ),
  "pushing-water-back": (p) => (
    <Stage {...p} label="Sea water and pure water with a skin between them; a piston presses on the sea water" seconds={4} live height={196} answer="2·0.60·0.0831·300 = 30 bar">
      {(t, done) => { const s = done ? go(t, 1, 3.6) : 0; return <><Osmo x={170} y={176} n={18} t={t} r={3.6} press={done ? "30 bar" : "p"} h={110} down={-16 * s} /><Note x={73} y={128} size={13}>{s > 0.1 ? "" : "water"}</Note><Note x={306} y={142} at="start" color={HOT}>0.60 M NaCl</Note>{s > 0.05 && <Arrow from={[188, 158]} to={[146, 158]} color={GOOD} />}</>; }}
    </Stage>
  ),
  "oil-carried-by-steam": (p) => (
    <Stage {...p} label="The vapour pressures of water and of an oil at 99 °C" height={196} answer="(100/18)·27/733 = 0.205 mol = 30.7 g">
      {(t, done) => <><Stack x={90} y={172} w={80} k={0.2} parts={[[733, "733", LINE], [27, "27", HOT]]} /><Note x={210} y={66} at="start">water: 100 g{done ? " = 5.56 mol" : ""}</Note><Note x={210} y={92} at="start" color={HOT}>oil: 150 g/mol</Note>{done && <Note x={210} y={122} at="start" color={GOOD}>733 : 27 = 5.56 : 0.205</Note>}<Note x={130} y={190} size={13}>mm Hg</Note></>}
    </Stage>
  ),
  "the-solvent-decides": (p) => (
    <Plot {...p} label="The vapour pressure of water against the temperature, with the line of 1 bar" x={[80, 112]} y={[0, 1.5]} zero={[80, 0]} names={["T (°C)", "p (bar)"]} xt={[100]} yt={[1]} curves={[[(x) => 0.474 * Math.exp((x - 80) * 0.0373), { to: 110, name: [92, "water", -8, -12, "end"] }], [() => 1, { color: LINE, dash: true, w: 1.6 }]]} answer="I is true. Kb belongs to water alone: II is false" then={{ curves: [[(x) => 0.4 * Math.exp((x - 80) * 0.0373), { color: GOOD, name: [97, "solution", 8, 14] }]] }} />
  ),
  "the-lowest-boiling-point": (p) => (
    <Plot {...p} label="Boiling temperature against the mole fraction of Y: 80 degrees for pure X, 90 degrees for pure Y, minimum 65 degrees at 0.6, where the liquid and vapour curves touch" height={216} box={[60, 26, 340, 184]} x={[0, 1]} y={[58, 94]} zero={[0, 58]} names={["mole fraction of Y", "T (°C)"]} xt={[0, 0.3, 0.6, 1]} yt={[65, 80, 90]} curves={[[(x) => 65 + (x < 0.6 ? 15 : 25) * below(x, 0.6, 2.3, 2.3), { color: INK, name: [0.86, "liquid", 6, 12] }], [(x) => 65 + (x < 0.6 ? 15 : 25) * below(x, 0.6, 1.35, 1.35), { name: [0.78, "vapour", -8, -10, "end"] }]]} dots={[[0.6, 65]]} answer="A, B and D. At 0.8 only the mixture 0.6 comes over" then={{ curves: [[[[0.3, 68.05], [0.415, 68.05]], { color: GOOD }]], dots: [[0.3, 68.05, "", 0, 0, "start", GOOD], [0.415, 68.05, "more Y", -2, -12, "middle", GOOD]] }} />
  ),
  "two-beakers-under-a-bell": (p) => (
    <Stage {...p} label="Two beakers under a glass bell, with 0.10 mol of glucose and 0.10 mol of salt, 100 g of water each" seconds={5} height={196} answer="Water goes 1 : 2, like the particles: 66.7 g">
      {(t, done) => { const s = done ? go(t, 0.4, 4.2) : 0; const [a, b] = [mix(0.5, 0.333, s), mix(0.5, 0.667, s)]; return <><path d="M40 166V70Q40 16 110 16H290Q360 16 360 70V166" stroke={LINE} strokeWidth="2.2" /><Line d="M26 167H374" color={INK} w={3} />{glass(126, a, [[6, HOT, 5]], t, { w: 100, h: 104, y: 164 })}{glass(274, b, [[6, INK, 4], [6, LINE, 5]], t, { w: 100, h: 104, y: 164 })}<Note x={126} y={50} color={done && s === 1 ? GOOD : INK}>{(100 - 33.3 * s).toFixed(done && s > 0 ? 1 : 0)} g</Note><Note x={274} y={50} color={INK}>{(100 + 33.3 * s).toFixed(done && s > 0 ? 1 : 0)} g</Note><Note x={126} y={187} size={13}>glucose</Note><Note x={274} y={187} size={13}>NaCl</Note></>; }}
    </Stage>
  ),
  "half-of-it-in-the-air": (p) => (
    <Plot {...p} label="Pressure against the share of A: 100 mbar for pure B, 400 mbar for pure A" x={[0, 1]} y={[0, 430]} names={["share of A", "p (mbar)"]} xt={[0, 0.5, 1]} yt={[100, 400]} dots={[[0, 100], [1, 400]]} answer="x = 1/3 and y = 2/3: p = 200 mbar" then={{ curves: [[(x) => 100 + 300 * x, { color: LINE, name: [0.72, "liquid", -8, -8, "end"] }], [(x) => 1 / (x / 400 + (1 - x) / 100), { name: [0.86, "vapour", 6, 16] }], [[[1 / 3, 200], [2 / 3, 200]], { color: GOOD, w: 3 }]], dots: [[1 / 3, 200, "⅓", -8, -8, "end", GOOD], [2 / 3, 200, "⅔", 8, 14, "start", GOOD]], drop: [[0.5, 200]] }} />
  ),
  "a-thermometer-measures-ph": (p) => (
    <Stage {...p} label="Ten molecules of a weak acid in water that freezes at minus 0.2046 °C" seconds={3} height={186} answer="i = 0.2046/0.186 = 1.1: [H⁺] = 0.01, pH 2">
      {(t, done) => { const s = done ? go(t, 0.4, 2.4) : 0; return <>{range(10).map((i) => { const [x, y] = [60 + (i % 5) * 46, 56 + Math.floor(i / 5) * 56]; const k = i === 7 ? s : 0; return <g key={i}><circle cx={x} cy={y} r="13" fill="var(--bg-tertiary)" stroke={k ? GOOD : INK} strokeWidth="1.8" /><Note x={x} y={y + 5} size={13} color={INK}>{k === 1 ? "A⁻" : "A"}</Note><Atom x={x + 17 + 5 * k} y={y - 9 - 18 * k} name="H" r={7.5} color={k ? GOOD : HOT} /></g>; })}<Thermometer x={320} y={156} h={124} level={0.42}>−0.2046</Thermometer></>; }}
    </Stage>
  ),
  "distil-again-and-again": (p) => { const y = (x) => (4 * x) / (1 + 3 * x); const xs = [0.2, 0.5, 0.8, 16 / 17]; return (
    <Plot {...p} label="Share of A in the vapour against its share in the liquid. The start is 20%" height={216} box={[60, 26, 340, 184]} x={[0, 1]} y={[0, 1]} seconds={4} names={["A in the liquid", "A in the vapour"]} xt={p.done ? [0.2, 0.5, 0.8] : [0.2]} yt={[[0.9, "0.9"]]} curves={[[(x) => x, { color: LINE, w: 1.6 }], ...(p.done ? [[y, {}]] : [])]} answer="20 → 50 → 80 → 94%: three steps">
      {(at, now, done) => done && xs.slice(0, 3).map((x, i) => now > i * 0.3 + 0.08 && <g key={x}><Line d={`M${at([x, i ? x : 0]).join(" ")}L${at([x, y(x)]).join(" ")}L${at([y(x), y(x)]).join(" ")}`} color={GOOD} w={2.4} /><Note x={at([x, y(x)])[0] - 8} y={at([x, y(x)])[1] - 6} at="end" color={GOOD}>{i + 1}</Note></g>)}
    </Plot>
  ); },
  "a-salt-that-warms-the-freezing-point": (p) => (
    <Stage {...p} label="Potassium iodide in water, with solid mercury iodide" seconds={4} height={186} answer="4 I⁻ become 2 [HgI₄]²⁻: fewer particles, A and C">
      {(t, done) => { const s = done ? go(t, 0.5, 3) : 0; return <><rect x="40" y="20" width="320" height="126" rx="6" stroke={LINE} strokeWidth="2.2" fill={INK} fillOpacity="0.05" />{range(4).map((i) => <g key={i}><Dot x={78 + i * 82} y={50 + (i % 2) * 14} r={7} color={HOT} /></g>)}{range(2).map((k) => { const [cx, cy] = [130 + k * 140, 100]; return <g key={k}>{[[-17, 0], [17, 0]].map(([a, b], i) => <circle key={i} cx={mix(cx + (i ? 46 : -46), cx + a, s)} cy={mix(cy + (i ? -12 : 14), cy + b, s)} r="9" fill={done && s === 1 ? GOOD : LINE} />)}{[[0, -17], [0, 17]].map(([a, b], i) => <circle key={i} cx={cx + a} cy={mix(133, cy + b, s)} r="9" fill={LINE} opacity={i ? 0.6 + 0.4 * s : s} />)}<circle cx={cx} cy={mix(133, cy, s)} r="7" fill={INK} /></g>; })}<Note x={200} y={168}>{done && s === 1 ? "8 particles → 6" : "4 K⁺, 4 I⁻ and solid HgI₂"}</Note></>; }}
    </Stage>
  ),
  "a-lake-between-two-hills": (p) => (
    <Plot {...p} label="Total vapour pressure against the mole fraction of B: 0.46 bar for pure A, 0.39 bar for pure B, with a lowest point of 0.33 bar at x = 0.35" x={[0, 1]} y={[0.29, 0.48]} zero={[0, 0.29]} height={210} box={[60, 26, 340, 180]} names={["mole fraction of B", "p (bar)"]} xt={[0.2, 0.35, 1]} yt={[0.33, 0.39, 0.46]} curves={[[(x) => 0.33 + (x < 0.35 ? 0.13 : 0.06) * below(x, 0.35, 1.9, 1.8)]]} dots={[[0.2, 0.33 + 0.13 * (0.15 / 0.35) ** 1.9]]} seconds={3.4} run={p.done ? (x) => 0.33 + 0.13 * ((0.35 - x) / 0.35) ** 1.9 : undefined} runs={[0.2, 0.35]} answer="The easy vapour leaves, 0.35 stays in the flask" />
  ),
  "the-price-of-fresh-water": (p) => (
    <Plot {...p} label="The pressure that is needed while a litre of water is pressed out of two litres of sea water" x={[0, 1.1]} y={[0, 66]} names={["water out (L)", "Π (bar)"]} xt={[0, 1]} yt={p.done ? [30, 60] : []} dots={[[0, 29.9]]} run={p.done ? (x) => 59.86 / (2 - x) : undefined} runs={[0, 1]} sweep answer="2.4·8.314·300·ln 2 = 4.15 kJ" then={{ curves: [[(x) => 59.86 / (2 - x), { from: 0, to: 1 }]] }} />
  ),
  "two-solids-that-melt-each-other": (p) => { const T = (x) => 1 / (1 / 300 - Math.log(x) / 1200); return (
    <Plot {...p} label="Two solids that melt at 300 K, and their mixtures" x={[0, 1]} y={[230, 308]} zero={[0, 230]} names={["share of B", "T (K)"]} xt={[0, 0.5, 1]} yt={p.done ? [256, 300] : [300]} dots={[[0, 300, "A", 10, 0], [1, 300, "B", -10, 0, "end"]]} answer="At half and half: 1/T = 1/300 + ln 2/1200, 256 K" then={{ curves: [[(x) => T(1 - x), { from: 0, to: 0.5 }], [T, { from: 0.5, to: 1 }], [(x) => T(1 - x), { from: 0.5, to: 0.64, color: LINE, dash: true }], [T, { from: 0.36, to: 0.5, color: LINE, dash: true }]], dots: [[0.5, T(0.5), "", 0, 0, "start", GOOD]] }} />
  ); },
  "mixtures-that-cannot-be-parted": (p) => <Plot {...p} label="The boiling points of two pure liquids A and B" x={[0, 1]} y={[56, 96]} zero={[0, 56]} names={["share of B", "T"]} xt={p.done ? [0, [0.6, "azeotrope"], 1] : [0, 1]} yt={[]} dots={[[0, 80, "A", 10, -6], [1, 90, "B", -8, -8, "end"]]} curves={p.done ? [[(x) => 65 + (x < 0.6 ? 15 : 25) * below(x, 0.6, 2.3, 2.3), { color: INK }], [(x) => 65 + (x < 0.6 ? 15 : 25) * below(x, 0.6, 1.2, 1.2), {}]] : []} answer="R fails: at the lowest point both are the same. P, Q, S" then={{ dots: [[0.6, 65, "", 0, 0, "start", GOOD]] }} />,
};

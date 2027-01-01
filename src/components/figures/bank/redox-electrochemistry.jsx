import { Dot, Line, Note } from "../kit";
import { Atom, Bath, Bubbles, Cell, Crowd, Glass } from "../chem";
import { Jump, Levels, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const cell = (p, label, answer, left, right, before, after, more = {}) => <Stage {...p} label={label} seconds={5} height={192} answer={answer} {...more.stage}>{(t, done) => <><Cell left={left} right={right} t={t} on={done && !more.off} volt={done ? after : before} color={done ? GOOD : INK} gas={more.gas} />{more.draw?.(t, done)}</>}</Stage>;
/** Oxidation number against the sum of voltage times electrons. The slope is the voltage. */
const frost = (p, label, answer, points, line, rest) => <Plot {...p} label={label} height={204} box={[64, 26, 336, 172]} names={["oxidation number", "n·E (V)"]} curves={[[points, { color: LINE }]]} dots={points.map(([a, b, words, dx, dy, side]) => [a, b, words, dx, dy, side])} answer={answer} then={{ curves: [[line, { color: GOOD, w: 3 }]] }} {...rest} />;

export default {
  "where-are-electrons-given": (p) => cell(p, "A galvanic cell of zinc and copper", "Zn → Zn²⁺ + 2e⁻: oxidation, the minus pole", ["Zn", p.done ? "oxidation, −" : "Zn²⁺"], ["Cu", p.done ? "reduction, +" : "Cu²⁺", HOT], "V", "1.10 V"),
  "iron-against-silver": (p) => cell(p, "Iron and silver in their solutions", "0.80 − (−0.44) = 1.24 V", ["Fe", "−0.44 V"], ["Ag", "+0.80 V", INK], "?", "1.24 V"),
  "copper-on-the-spoon": (p) => (
    <Stage {...p} label="A spoon as the minus pole in a copper sulfate solution, 2.0 A for 965 s" seconds={4} height={192} answer="1930 C = 0.02 mol e⁻ = 0.01 mol Cu = 0.635 g">
      {(t, done) => { const s = done ? go(t, 0.3, 3.4) : 0; return <><Bath y={166} t={t} color={HOT} deep={0.12} metal={HOT}><rect x="140" y="58" width="17" height="98" fill="var(--stage)" /><rect x="140" y="88" width="17" height="66" fill={HOT} fillOpacity="0.12" /><path d="M146 56V112Q134 118 134 134Q134 152 149 152Q164 152 164 134Q164 118 152 112V56Z" fill={s ? HOT : INK} fillOpacity={s ? 0.35 + 0.65 * s : 0.9} stroke={INK} strokeWidth="1.6" /></Bath><Note x={200} y={24}>2.0 A</Note><Note x={306} y={120} at="start" color={HOT}>CuSO₄</Note>{done && <Note x={92} y={104} at="end" color={GOOD}>{(0.635 * s).toFixed(3)} g</Note>}</>; }}
    </Stage>
  ),
  "how-much-acid-does-it-take": (p) => (
    <Stage {...p} label="One dichromate ion with its seven oxygen atoms" seconds={3} height={186} answer="7 O need 14 H⁺ to become 7 H₂O">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; const spots = [[200, 62], [128, 40], [112, 78], [140, 104], [272, 40], [288, 78], [260, 104]]; return <>{[[158, 74], [242, 74]].map(([x, y]) => <g key={x}>{s < 0.05 && spots.filter(([a]) => (x < 200 ? a <= 200 : a >= 200)).map(([a, b]) => <Line key={a} d={`M${x} ${y}L${a} ${b}`} color={LINE} />)}<Atom x={x} y={y} name="Cr" r={17} /></g>)}{spots.map(([x, y], i) => { const [cx, cy] = [mix(x, 38 + i * 54, s), mix(y, 142, s)]; return <g key={i}>{s > 0.4 && [-1, 1].map((k) => <Dot key={k} x={cx + k * 9} y={cy + 9} r={6} color={GOOD} />)}<Atom x={cx} y={cy} name="O" r={11} /></g>; })}{!done && <Note x={200} y={154}>+ 6 Fe²⁺ + ? H⁺</Note>}</>; }}
    </Stage>
  ),
  "how-much-silver-is-in-the-water": (p) => cell(p, "Copper in 1 M copper ions and silver in a silver solution of unknown strength", "0.118 V less = 2·0.059: x = 0.01 mol/L", ["Cu", "1 M Cu²⁺", HOT], ["Ag", p.done ? "0.01 M Ag⁺" : "x  Ag⁺", INK], "0.342 V", "0.342 V"),
  "first-measure-the-cell": (p) => (
    <Stage {...p} label="The same pair of plates in two solutions, 200 Ω and 500 Ω" seconds={5} live height={196} answer="κ = 2.77·200/500 = 1.11 mS/cm, over 0.005 M: 222">
      {(t, done) => [[110, "KCl, 2.77 mS/cm", "200 Ω", 12], [290, "0.0050 M", "500 Ω", 5]].map(([x, words, ohm, n], i) => <g key={x}><Glass x={x} y={156} w={130} h={104} level={0.84} color={INK} deep={0.08} /><Crowd x={x - 30} y={78} w={60} h={72} n={n} t={t} r={4} color={HOT} /><Crowd x={x - 30} y={78} w={60} h={72} n={n} t={t} r={4} color={INK} seed={4} />{[-1, 1].map((k) => <g key={k}><rect x={x + k * 38 - 3} y="84" width="6" height="58" fill={INK} /><Line d={`M${x + k * 38} 84V36H${x + k * 26}`} color={LINE} /></g>)}<rect x={x - 26} y="24" width="52" height="24" rx="5" stroke={LINE} strokeWidth="2" /><Note x={x} y={41} color={INK} size={13}>{ohm}</Note><Note x={x} y={178} size={13} color={done && i ? GOOD : undefined}>{done && i ? "1.11 mS/cm" : words}</Note></g>)}
    </Stage>
  ),
  "who-comes-first": (p) => (
    <Stage {...p} label="Zinc, copper, silver and nickel ions at a minus pole" seconds={5} live height={196} answer="The highest voltage first: Ag, Cu, Ni, Zn">
      {(t, done) => { const list = [["Ag⁺", 0.8, INK], ["Cu²⁺", 0.34, HOT], ["Ni²⁺", -0.25, LINE], ["Zn²⁺", -0.76, LINE]]; const n = done ? Math.min(4, Math.floor(t / 1.1) + 1) : 0; return <><Line d="M260 20V176" color={LINE} />{list.map(([w, e], i) => { const y = 90 - e * 82; return <g key={w}><Line d={`M254 ${y}h12`} color={INK} w={2.4} /><Note x={274} y={y + 5} at="start" color={i < n ? GOOD : INK}>{w}</Note><Note x={246} y={y + 5} at="end" size={13}>{`${e > 0 ? "+" : "−"}${Math.abs(e)} V`}</Note>{i < n && <Note x={334} y={y + 5} at="start" color={GOOD}>{i + 1}</Note>}</g>; })}<rect x="106" y="34" width="14" height="130" fill={LINE} />{range(n).map((i) => <rect key={i} x={98 - i * 8} y="60" width="8" height="104" fill={[INK, HOT, LINE, INK][i]} fillOpacity={[1, 1, 0.7, 0.45][i]} />)}<Note x={113} y={24} size={16} color={INK}>−</Note></>; }}
    </Stage>
  ),
  "how-strong-is-the-weak-acid": (p) => (
    <Stage {...p} label="Ten molecules of a weak acid. The molar conductivity is 40 of at most 400" seconds={3} height={186} answer="α = 40/400 = 0.1: K = 0.01·0.01/0.9 = 1.1·10⁻⁴">
      {(t, done) => { const s = done ? go(t, 0.4, 2.4) : 0; return <>{range(10).map((i) => { const [x, y] = [60 + (i % 5) * 46, 56 + Math.floor(i / 5) * 56]; const k = i === 7 ? s : 0; return <g key={i}><circle cx={x} cy={y} r="13" fill="var(--bg-tertiary)" stroke={k ? GOOD : INK} strokeWidth="1.8" /><Note x={x} y={y + 5} size={13} color={INK}>{k === 1 ? "A⁻" : "A"}</Note><Atom x={x + 17 + 5 * k} y={y - 9 - 18 * k} name="H" r={7.5} color={k ? GOOD : HOT} /></g>; })}<rect x="320" y="30" width="26" height="120" stroke={LINE} strokeWidth="1.8" /><rect x="320" y="138" width="26" height="12" fill={HOT} /><Note x={333} y={22} size={13}>400</Note><Note x={314} y={148} at="end" size={13} color={HOT}>40</Note></>; }}
    </Stage>
  ),
  "inside-a-working-cell": (p) => cell(p, "A working galvanic cell with its salt bridge", "Electrons run in the wire, ions in the bridge", ["Zn", p.done ? "anode: oxidation" : ""], ["Cu", p.done ? "cathode: reduction" : "", HOT], "V", "e⁻ →", { stage: { live: true }, draw: (t, done) => done && range(5).map((i) => { const s = ((i / 5 + t * 0.12) % 1); const plus = i % 2; const u = plus ? s : 1 - s; const x = mix(147, 253, u); return <Dot key={i} x={x} y={75} r={3.4} color={plus ? HOT : INK} />; }) }),
  "not-the-sum": (p) => frost(p, "Iron with the oxidation numbers 0, 2 and 3. The steps have −0.44 V and +0.77 V", "(−0.88 + 0.77)/3 = −0.037 V", [[0, 0, "Fe", 8, -10], [2, -0.88, "Fe²⁺", 0, 20, "middle"], [3, -0.11, "Fe³⁺", 10, 16]], [[0, 0], [3, -0.11]], { x: [0, 3.4], y: [-1.15, 0.35], xt: [], yt: [-0.88] }),
  "voltage-gives-the-ph": (p) => cell(p, "A hydrogen electrode in an unknown solution and a reference electrode of +0.24 V", "0.535 − 0.24 = 0.295 = 0.059·pH: pH 5", ["Pt, H₂", p.done ? "pH 5" : "pH ?"], ["ref", "+0.24 V", INK], "0.535 V", "0.535 V", { gas: 0, stage: { live: true } }),
  "same-metal-a-poorly-soluble-salt": (p) => (
    <Stage {...p} label="Silver in 1 M silver ions, and silver with silver chloride in 1 M chloride" height={192} answer="0.80 + 0.059·log(1.8·10⁻¹⁰) = 0.225 V">
      {(t, done) => <>{[[80, "1 M Ag⁺"], [190, "AgCl, 1 M Cl⁻"]].map(([x, words], i) => <g key={x}><Glass x={x} y={150} w={86} h={80} level={0.75} color={INK} deep={0.08} /><rect x={x - 6} y="40" width="12" height="98" rx="1.5" fill={INK} />{i === 1 && <rect x={x - 10} y="96" width="20" height="44" rx="3" fill={LINE} />}<Note x={x} y={172} size={13}>{words}</Note></g>)}<Levels x={280} w={50} list={[[46, "", "0.80 V"]]} />{done && <><Levels x={280} w={50} list={[[126, "", "0.225 V"]]} color={GOOD} /><Jump x={305} from={48} to={124} color={GOOD} /></>}</>}
    </Stage>
  ),
  "how-complete-is-it": (p) => (
    <Stage {...p} label="The standard voltages of iron and tin" height={186} answer="log K = 2·0.62/0.059 = 21">
      {(t, done) => <><Levels x={130} w={110} list={[[40, "0.77 V", "Fe³⁺ + e⁻ → Fe²⁺"], [146, "0.15 V", "Sn⁴⁺ + 2e⁻ → Sn²⁺"]]} />{done && <Jump x={185} from={144} to={42} color={GOOD}>0.62 V</Jump>}</>}
    </Stage>
  ),
  "heat-from-the-temperature-of-a-cell": (p) => (
    <Plot {...p} label="A cell gives 1.10 V at 300 K and a little less when it gets warmer" x={[0, 400]} y={[1, 1.26]} zero={[0, 1]} names={["T (K)", "E (V)"]} xt={[300]} yt={[[1.1, "1.10"]]} curves={[[(T) => 1.22 - 0.0004 * T, { from: 250, to: 370 }]]} dots={[[300, 1.1]]} answer="At 0 K: 1.22 V, times −2F = −235 kJ/mol" then={{ curves: [[(T) => 1.22 - 0.0004 * T, { from: 0, to: 250, color: GOOD, dash: true }]], dots: [[0, 1.22, "1.22", 10, -6, "start", GOOD]] }} />
  ),
  "all-the-gas-together": (p) => (
    <Stage {...p} label="Dilute sulfuric acid gives two gases in two tubes over the electrodes" seconds={4} live height={196} answer="224 mL H₂ = 0.01 mol = 0.02 mol e⁻: 1930 C">
      {(t, done) => { const s = done ? go(t, 0.2, 3.6) : 0; return <><path d="M90 96V176H270V96" stroke={LINE} strokeWidth="2.2" /><rect x="91" y="110" width="178" height="65" fill={INK} fillOpacity="0.08" />{[[135, 84, "224 mL H₂", "−"], [225, 42, "112 mL O₂", "+"]].map(([x, v, words, sign], i) => <g key={x}><path d={`M${x - 14} 158V20Q${x - 14} 14 ${x - 8} 14H${x + 8}Q${x + 14} 14 ${x + 14} 20V158`} stroke={INK} strokeWidth="2" /><rect x={x - 13} y={15 + v * s} width="26" height={143 - v * s} fill={INK} fillOpacity="0.14" /><Line d={`M${x} 176V140`} color={INK} w={4} /><Bubbles x={x} y={138} w={12} h={118 - v * s} n={i ? 3 : 6} t={t} r={2.6} /><Note x={x} y={192} color={INK}>{sign}</Note>{done && s > 0.9 && <Note x={i ? 250 : 112} y={40} at={i ? "start" : "end"} size={13} color={GOOD}>{words}</Note>}</g>)}<Note x={290} y={104} at="start">336 mL</Note><Note x={290} y={124} at="start">together</Note></>; }}
    </Stage>
  ),
  "three-baths-one-current": (p) => (
    <Stage {...p} label="The same charge through solutions of silver, copper and gold" seconds={3} height={192} answer="0.1 mol e⁻, gold needs 3: 0.1/3·197 = 6.6 g">
      {(t, done) => { const s = done ? go(t, 0.2, 2.6) : 0; return <><Line d="M22 40H378" color={LINE} />{[["Ag⁺", "10.8 g", INK, 10.8], ["Cu²⁺", "3.2 g", HOT, 3.2], ["Au³⁺", "6.6 g", HOT, 6.6]].map(([ion, m, color, v], i) => { const x = 76 + i * 124; return <g key={ion}><Glass x={x} y={146} w={96} h={82} level={0.76} color={INK} deep={0.08} />{[-1, 1].map((k) => <g key={k}><Line d={`M${x + k * 24} 40V60`} color={LINE} />{k < 0 && (done || i === 0) && <rect x={x - 24 - 5 - (v * (i ? s : 1)) * 0.6} y="92" width={10 + v * (i ? s : 1) * 1.2} height="42" rx="2" fill={color} fillOpacity={i === 2 ? 0.6 : 1} />}<rect x={x + k * 24 - 4} y="58" width="8" height="76" fill={LINE} /></g>)}<rect x={x - 19} y="36" width="38" height="8" fill="var(--stage)" /><Note x={x} y={166} color={INK}>{ion}</Note><Note x={x} y={184} size={13} color={i === 2 && done ? GOOD : undefined}>{done || !i ? m : i === 2 ? "?" : ""}</Note></g>; })}</>; }}
    </Stage>
  ),
  "what-does-the-current-leave-behind": (p) => (
    <Stage {...p} label="Four electrolyses" height={186} answer="P-2, Q-1, R-4, S-3">
      {(t, done) => <Rows x={[24, 50, 190, 286]} y={34} step={36} size={13} rows={[["P", "NaCl, Pt", "− : H₂, OH⁻", "+ : Cl₂"], ["Q", "CuSO₄, Pt", "− : Cu", "+ : O₂, H⁺"], ["R", "CuSO₄, Cu", "− : Cu", "+ : Cu dissolves"], ["S", "K₂SO₄, Pt", "− : H₂, OH⁻", "+ : O₂, H⁺"]].map(([a, b, c, d]) => [a, b, done ? c : "", done ? d : ""])} />}
    </Stage>
  ),
  "from-steps-to-the-whole": (p) => frost(p, "Manganese with the oxidation numbers 4, 6 and 7. The steps have 2.26 V and 0.56 V", "(2·2.26 + 0.56)/3 = 1.69 V", [[4, 0, "MnO₂", 8, -8], [6, 4.52, "MnO₄²⁻", -8, -8, "end"], [7, 5.08, "MnO₄⁻", 0, -12, "middle"]], [[4, 0], [7, 5.08]], { x: [3.6, 7.4], y: [0, 6], zero: [3.6, 0], xt: [4, 6, 7], yt: [] }),
  "acid-in-a-car-battery": (p) => (
    <Stage {...p} label="A lead plate and a plate of lead dioxide in sulfuric acid, 50 ampere hours" seconds={4} live height={192} answer="180 000 C = 1.87 mol e⁻ = 1.87 mol acid: 183 g">
      {(t, done) => { const s = done ? go(t, 0.3, 3.4) : 0; return <><Glass x={180} y={166} w={190} h={126} level={0.82} color={HOT} deep={mix(0.22, 0.08, s)} /><Crowd x={150} y={68} w={62} h={92} n={Math.round(mix(12, 5, s))} t={t} r={6} color={INK} />{[[126, INK, "Pb", "−"], [234, HOT, "PbO₂", "+"]].map(([x, color, name, sign], i) => <g key={x}><rect x={x - 9} y="28" width="18" height="124" rx="2" fill={color} fillOpacity={i ? 0.7 : 0.9} />{s > 0 && <rect x={x - 9 - 5 * s} y="66" width={18 + 10 * s} height="86" rx="3" fill={LINE} />}<Note x={x} y={20} color={INK}>{sign} {name}</Note></g>)}<Note x={300} y={84} at="start">50 A h</Note><Note x={300} y={112} at="start" size={13}>{done ? "both plates" : "SO₄²⁻"}</Note>{done && <Note x={300} y={130} at="start" size={13}>take SO₄²⁻</Note>}</>; }}
    </Stage>
  ),
  "everything-in-it-is-oxidised": (p) => (
    <Stage {...p} label="As₂S₃: two arsenic and three sulfur atoms are oxidised" height={186} answer="28 e⁻ each, NO takes 3: 3·28/3 = 28">
      {(t, done) => <>{[["As", 2, 60, "+3 → +5", 2], ["S", 3, 230, "−2 → +6", 8]].map(([name, n, x, words, e]) => <g key={name}>{range(n).map((i) => <Atom key={i} x={x + i * 44} y={42} name={name} r={17} color={name === "S" ? HOT : undefined} />)}{done && <>{range(n).map((i) => range(e).map((k) => <Dot key={`${i}${k}`} x={x + i * 44 + (k % 2 ? 7 : -7)} y={76 + Math.floor(k / 2) * 14} r={4} color={GOOD} />))}<Note x={x + (n - 1) * 22} y={150} size={13}>{words}</Note><Note x={x + (n - 1) * 22} y={170} size={13} color={GOOD}>{n * e} e⁻</Note></>}</g>)}{!done && <Note x={200} y={120}>→ H₃AsO₄, H₂SO₄ and NO</Note>}</>}
    </Stage>
  ),
  "thinner-and-thinner": (p) => (
    <Stage {...p} label="A weak electrolyte, then with more water" seconds={5} live height={196} answer="P, Q, R. The constant K stays the same">
      {(t, done) => <>{[[100, 80, 0.4, 3, 9], [280, 150, 0.8, done ? 6 : 0, done ? 6 : 0]].map(([x, w, level, ions, whole], i) => <g key={x}><Glass x={x} y={156} w={w} h={126} level={level} color={INK} deep={0.08} />{[[whole, LINE, 6], [ions, HOT, 4], [ions, INK, 4]].map(([n, color, r], k) => <Crowd key={k} x={x - w / 2 + 3} y={156 - 126 * level + 3} w={w - 6} h={126 * level - 6} n={n} t={t} r={r} color={color} seed={k * 2 + 1} />)}<Note x={x} y={178} size={13}>{i ? (done ? "more ions, further apart" : "with more water") : "3 of 12 are split"}</Note></g>)}</>}
    </Stage>
  ),
  "acid-made-by-a-current": (p) => (
    <Stage {...p} label="500 mL of copper sulfate solution between platinum electrodes, 965 C" seconds={4} live height={196} answer="0.01 mol H⁺ in 0.5 L = 0.02 M: pH 1.7">
      {(t, done) => { const s = done ? go(t, 0.2, 3.4) : 0; return <><Bath y={164} t={t} color={HOT} deep={0.12} coat={done ? 0.2 + 0.5 * s : 0} gases={[0, done ? 6 : 0]} names={[done ? "Cu" : "", done ? "O₂ and H⁺" : ""]} />{done && <Crowd x={206} y={96} w={84} h={62} n={Math.round(8 * s)} t={t} r={4} color={GOOD} />}<Note x={200} y={186} size={13}>500 mL, 965 C</Note></>; }}
    </Stage>
  ),
  "a-curve-with-a-corner": (p) => { const g = (v) => (v < 20 ? 9 - 0.33 * v : 2.4 + 0.19 * (v - 20)); return (
    <Plot {...p} label="Conductance against added NaOH: falls steeply on a straight line to a lowest point at 20 mL, then rises on a less steep straight line" x={[0, 44]} y={[0, 10]} height={210} box={[56, 26, 340, 178]} names={["0.10 M NaOH (mL)", "conductance"]} xt={[10, 20, 30, 40]} yt={[]} curves={[[g]]} answer="A, B, D: 20 mL·0.10/50 mL = 0.040 M" then={{ curves: [[g, { from: 20, color: GOOD }]], dots: [[20, 2.4, "Na⁺ and Cl⁻", 0, 20, "middle", GOOD], [9, 6.03, "H⁺ leaves", 10, -4, "start", HOT], [36, 5.44, "OH⁻ comes", -4, -12, "end", GOOD]] }} />
  ); },
  "a-battery-that-runs-down": (p) => (
    <Stage {...p} label="A cell of zinc and copper runs until 90% of the copper ions are used" seconds={5} height={192} answer="1.10 − 0.059/2·log(1.9/0.1) = 1.06 V">
      {(t, done) => { const s = done ? go(t, 0.3, 4.4) : 0; const [zn, cu] = [1 + 0.9 * s, 1 - 0.9 * s]; return <><Cell left={["Zn", `${zn.toFixed(1)} M Zn²⁺`]} right={["Cu", `${cu.toFixed(1)} M Cu²⁺`, HOT]} t={t} on={done && s < 1} volt={`${(1.1 - 0.0295 * Math.log10(zn / cu)).toFixed(2)} V`} color={s === 1 ? GOOD : INK} /><Crowd x={100} y={106} w={38} h={48} n={Math.round(zn * 6)} t={t} r={3.4} color={LINE} /><Crowd x={262} y={106} w={38} h={48} n={Math.max(1, Math.round(cu * 6))} t={t} r={3.4} color={HOT} /></>; }}
    </Stage>
  ),
  "gold-gives-in": (p) => (
    <Stage {...p} label="The standard voltage of gold with Au⁺ and with its cyanide complex" height={196} answer="1.69 − 0.059·38.3 = −0.57 V">
      {(t, done) => <><Line d="M110 122H330" color={LINE} dash /><Note x={102} y={127} at="end" size={13}>0 V</Note><Levels x={130} w={100} list={[[30, "+1.69", "Au⁺ + e⁻ → Au"]]} />{done ? <><Levels x={130} w={100} list={[[154, "−0.57", "[Au(CN)₂]⁻"]]} color={GOOD} /><Jump x={180} from={32} to={152} color={GOOD}>−2.26</Jump></> : <Note x={240} y={90} at="start">with cyanide: ?</Note>}</>}
    </Stage>
  ),
  "how-acid-must-it-be": (p) => (
    <Plot {...p} label="The voltage of permanganate at pH 0 is 1.51 V, chlorine has 1.36 V" x={[0, 3.2]} y={[1.2, 1.56]} zero={[0, 1.2]} names={["pH", "E (V)"]} xt={p.done ? [1, 1.6, 2, 3] : [1, 2, 3]} yt={[1.36, 1.51]} curves={[[() => 1.36, { color: LINE, name: [2.4, "Cl₂/Cl⁻", 0, -8] }]]} dots={[[0, 1.51, "MnO₄⁻", 10, -2]]} answer="1.51 − 0.0944·pH = 1.36: pH 1.6" then={{ curves: [[(x) => 1.51 - 0.0944 * x]], drop: [[1.59, 1.36]], dots: [[1.59, 1.36, "", 0, 0, "start", GOOD]] }} />
  ),
  "does-copper-i-survive": (p) => frost(p, "Copper with the oxidation numbers 0, 1 and 2. The steps have 0.52 V and 0.16 V", "Cu⁺ lies too high: (0.52 − 0.16)/0.059 = 6.1", [[0, 0, "Cu", 8, 18], [1, 0.52, "Cu⁺", 0, -12, "middle"], [2, 0.68, "Cu²⁺", 0, -12, "middle"]], [[0, 0], [2, 0.68]], { x: [0, 2.3], y: [0, 0.84], xt: [1, 2], yt: [0.52, 0.68] }),
  "a-kilogram-of-aluminium": (p) => (
    <Stage {...p} label="Melted aluminium oxide between carbon electrodes at 4.5 V" seconds={4} live height={196} answer="37·3·F/0.9 = 1.19·10⁷ C, times 4.5 V: 14.9 kWh">
      {(t, done) => { const s = done ? go(t, 0.2, 3.4) : 0; return <><path d="M90 60V170H290V60" stroke={LINE} strokeWidth="10" /><rect x="95" y="84" width="190" height="81" fill={HOT} fillOpacity="0.2" /><rect x="95" y={165 - 26 * s} width="190" height={26 * s} fill={INK} fillOpacity="0.85" />{[140, 190, 240].map((x) => <g key={x}><rect x={x - 12} y="30" width="24" height="82" fill={LINE} /><Bubbles x={x} y={116} w={30} h={34} n={3} t={t} /></g>)}<Line d="M130 30H250M190 30V14" color={INK} w={3} /><Note x={206} y={20} at="start" color={INK}>+</Note><Note x={318} y={176} at="start" color={INK}>−</Note><Line d="M296 170H314" color={INK} w={3} /><Note x={312} y={60} at="start">4.5 V</Note>{s > 0.9 ? <Note x={190} y={157} color="var(--bg-secondary)">1 kg Al</Note> : <Note x={190} y={142} size={13}>Al₂O₃</Note>}</>; }}
    </Stage>
  ),
  "turning-the-knobs-of-a-cell": (p) => cell(p, "A cell of zinc and copper with 1 M solutions", "A and C. Plates and equal thinning change nothing", ["Zn", "1 M Zn²⁺"], ["Cu", "1 M Cu²⁺", HOT], "1.10 V", "1.10 V"),
  "copper-first-then-gas": (p) => (
    <Stage {...p} label="0.06 mol of electrons, 0.02 mol of copper ions" height={196} answer="(0.010 + 0.015) mol·22.4 = 0.56 L">
      {(t, done) => <>{done ? <><Stack x={70} y={164} w={80} k={2200} parts={[[0.04, "0.04 Cu", HOT], [0.02, "0.02 H₂", GOOD]]} /><Stack x={230} y={164} w={80} k={2200} parts={[[0.06, "0.06 O₂", GOOD]]} /><Note x={156} y={56} at="start" size={13}>10 mmol</Note><Note x={318} y={100} at="start" size={13}>15 mmol</Note></> : [70, 230].map((x) => <Stack key={x} x={x} y={164} w={80} k={2200} parts={[[0.06, "0.06 e⁻", LINE]]} />)}<Note x={110} y={186} color={INK}>−</Note><Note x={270} y={186} color={INK}>+</Note>{!done && <Note x={190} y={186} size={13}>0.02 mol Cu²⁺</Note>}</>}
    </Stage>
  ),
  "work-from-mixing": (p) => { const e = (n) => 25.85 * Math.log((1.5 - n) / (0.5 + n)); return (
    <Plot {...p} label="The voltage between 1.5 M and 0.5 M silver nitrate while the cell works" x={[0, 0.56]} y={[0, 33]} names={["moles of e⁻", "E (mV)"]} xt={[0, 0.5]} yt={p.done ? [[28.4, "28.4"]] : []} answer="RT(1.5 ln 1.5 + 0.5 ln 0.5) = 650 J" run={p.done ? e : undefined} runs={[0, 0.5]} sweep then={{ curves: [[e, { from: 0, to: 0.5 }]] }}>{(at, now, done) => !done && <><Glass x={150} y={130} w={76} h={80} level={0.75} color={INK} deep={0.2} /><Glass x={250} y={130} w={76} h={80} level={0.75} color={INK} deep={0.06} /><Note x={150} y={106} color={INK}>1.5 M</Note><Note x={250} y={106} color={INK}>0.5 M</Note></>}</Plot>
  ); },
  "saved-by-a-precipitate": (p) => (
    <Stage {...p} label="The voltages of the two steps of copper, with free Cu⁺ and with solid CuCl" height={196} answer="(0.514 − 0.166)/0.059 = 5.9">
      {(t, done) => { const y = (e) => 180 - e * 280; return <>{[["free Cu⁺", 0.16, 0.52, 70], ["as CuCl", 0.514, 0.166, 260]].map(([name, a, b, x], i) => (done || !i) && <g key={name}><Line d={`M${x} ${y(a)}h70`} color={i ? GOOD : HOT} w={2.4} /><Line d={`M${x} ${y(b)}h70`} color={INK} w={2.4} /><Note x={x + 35} y={y(a) - 8} size={13} color={i ? GOOD : HOT}>Cu²⁺ → Cu⁺</Note><Note x={x + 35} y={y(b) + 18} size={13}>Cu⁺ → Cu</Note><Note x={x - 8} y={y(a) + 5} at="end" size={13}>{a}</Note><Note x={x - 8} y={y(b) + 5} at="end" size={13}>{b}</Note></g>)}{!done && <Note x={290} y={100}>with CuCl: ?</Note>}</>; }}
    </Stage>
  ),
};

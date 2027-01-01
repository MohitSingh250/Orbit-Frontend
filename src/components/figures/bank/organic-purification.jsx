import { Arrow, Dot, Line, Note } from "../kit";
import { Flame } from "../things";
import { Bubbles, Crowd, Glass, Struct, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Chain, Choice, Funnel, Lead, Tlc } from "../organic";
import { Levels, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** A dish with a mixture under a cold funnel. `s` is how much of it has gone up. */
const sublime = (x, y, s, on) => <><path d={`M${x - 46} ${y}Q${x} ${y + 34} ${x + 46} ${y}Z`} stroke={LINE} strokeWidth="2.2" /><path d={`M${x - 40} ${y - 6}L${x - 6} ${y - 70}V${y - 96}M${x + 40} ${y - 6}L${x + 6} ${y - 70}V${y - 96}`} stroke={LINE} strokeWidth="2.2" /><Crowd x={x - 22} y={y - 2} w={44} h={14} n={9} r={2.6} color={INK} seed={2} />{range(12).map((i) => { const u = clamp(s * 1.6 - (i / 12) * 0.6); const side = i % 2 ? 1 : -1; const h = 14 + (i % 6) * 8; const [a, b] = [x + ((i * 0.618) % 1 - 0.5) * 40, y + 4]; const [c, d] = [x + side * (36 - (h / 64) * 31), y - 6 - h]; return <Dot key={i} x={mix(a, c, u)} y={mix(b, d, u)} r={3} color={HOT} />; })}<Flame x={x} y={y + 40} s={on ? 1.1 : 0.8} /></>;

export default {
  "solid-to-gas-and-back": (p) => (
    <Stage {...p} label="A mixture of naphthalene and salt in a dish under a cold funnel" seconds={4} height={176} answer="Naphthalene skips the liquid. Salt stays below">
      {(t, done) => { const s = done ? go(t, 0.3, 3.6) : 0; return <>{sublime(150, 116, s, done)}<Dot x={240} y={64} r={4} color={HOT} /><Note x={252} y={69} at="start">naphthalene</Note><Dot x={240} y={92} r={4} color={INK} /><Note x={252} y={97} at="start">common salt</Note></>; }}
    </Stage>
  ),
  "how-far-did-it-run": (p) => (
    <Stage {...p} label="A thin-layer plate: the solvent front ran 8.0 cm, the spot 5.2 cm" seconds={3} height={196} answer="5.2/8.0 = 0.65">
      {(t, done) => { const s = done ? go(t, 0.2, 2.6) : 1; const [low, top] = [168, 30]; const up = (f) => low - (low - top) * f; return <><Tlc x={130} y={16} w={100} h={168} run={s} spots={[[0.5, 0.65]]} r={7} /><Arrow both from={[112, low]} to={[112, top]} color={LINE} w={1.8} /><Note x={102} y={104} at="end">8.0 cm</Note><Arrow both from={[250, low]} to={[250, up(0.65)]} color={HOT} w={1.8} /><Note x={262} y={128} at="start" color={HOT}>5.2 cm</Note></>; }}
    </Stage>
  ),
  "carried-away-by-steam": (p) => (
    <Stage {...p} label="2-Nitrophenol and 4-nitrophenol" height={166} answer="The H bond inside leaves none for the neighbours">
      {(t, done) => <><Choice y={64} low={76} list={[["Oc1ccccc1[NO2]", done ? "goes along with the steam" : "2-nitrophenol", done], ["Oc1ccc([NO2])cc1", done ? "molecules hold each other" : "4-nitrophenol"]]} k={27} size={15} /></>}
    </Stage>
  ),
  "count-the-chlorine-atoms": (p) => (
    <Stage {...p} label="0.239 g of a compound give 0.861 g of silver chloride" height={186} answer="6 mmol AgCl from 2 mmol: 3 atoms">
      {(t, done) => <><Tube x={70} y={140} w={44} h={104} level={0.6} color={LINE} deep={0.14} solid={INK} /><Note x={70} y={162}>AgCl</Note><Chain x={122} w={264} y={64} list={[["0.239 g", "2 mmol"], ["0.861 g AgCl", "6 mmol", true]]} done={done} first={0} />{done && <Struct of="ClC(Cl)Cl" x={254} y={150} k={26} color={GOOD} />}</>}
    </Stage>
  ),
  "nitrogen-by-kjeldahl": (p) => (
    <Stage {...p} label="The ammonia of the compound goes into sulphuric acid" seconds={4} height={176} answer="10 mmol NH₃: 0.14 g N of 0.50 g = 28%">
      {(t, done) => <><Lead from={[90, 140, 54, 80, 0.5, LINE, "0.50 g"]} to={[196, 140, 66, 80, 0.6, HOT, "10 mL, 0.50 M"]} t={t} on={done} /><Note x={143} y={34}>NH₃</Note><Note x={256} y={76} at="start" color={INK}>5 mmol H₂SO₄</Note>{done && <><Note x={256} y={102} at="start" color={HOT}>10 mmol NH₃</Note><Note x={256} y={128} at="start" color={GOOD}>140 mg N</Note></>}</>}
    </Stage>
  ),
  "too-little-sodium": (p) => (
    <Stage {...p} label="The sodium extract of a compound with N and S meets iron(III)" seconds={2.6} height={186} answer="SCN⁻ and Fe³⁺ give a blood-red colour">
      {(t, done) => { const s = done ? go(t, 0.5, 2.2) : 0; return <><Tube x={110} y={146} w={50} h={112} level={0.6} color={TINTS.yellow} deep={0.2 * (1 - s)} /><Tube x={110} y={146} w={50} h={112} level={0.6} color={BAD} deep={0.75 * s} />{done && t < 0.7 && <Dot x={110} y={mix(10, 74, clamp(t / 0.6))} r={4} color={TINTS.yellow} />}<Note x={110} y={172}>+ FeCl₃</Note><Note x={200} y={60} at="start" color={INK}>enough Na: CN⁻, S²⁻</Note><Note x={200} y={94} at="start" color={done ? BAD : INK}>too little Na: {done ? "SCN⁻" : "?"}</Note></>; }}
    </Stage>
  ),
  "why-boil-first": (p) => (
    <Stage {...p} label="The sodium extract boils with nitric acid" seconds={4} height={186} answer="AgCN and Ag₂S would hide the test">
      {(t, done) => <><Tube x={110} y={136} w={54} h={110} level={0.55} color={LINE} deep={0.16} /><Flame x={110} y={172} s={1.3} />{done && <><Bubbles x={110} y={126} w={34} h={104} n={9} t={t} /><Note x={156} y={36} at="start" color={HOT}>HCN and H₂S leave</Note></>}<Rows x={[200]} y={78} step={26} rows={done ? [["Cl⁻, Br⁻, I⁻ stay"]] : [["CN⁻, S²⁻"], ["Cl⁻, Br⁻, I⁻"], ["+ dilute HNO₃"]]} size={15} /></>}
    </Stage>
  ),
  "which-way-to-separate": (p) => (
    <Stage {...p} label="Four mixtures" height={176} answer="P-3, Q-4, R-2, S-1">
      {(t, done) => <Rows x={[20, 48, 222]} y={42} step={34} rows={[["P", "glycerol, spent lye", "low pressure"], ["Q", "aniline, water", "steam"], ["R", "61 °C and 184 °C", "simple distillation"], ["S", "crude oil", "with a column"]].map(([a, b, c]) => [a, b, done ? c : "?"])} />}
    </Stage>
  ),
  "nitrogen-that-is-not-dry": (p) => (
    <Stage {...p} label="45 mL of moist nitrogen over water at 745 mm Hg" height={196} answer="720 mm Hg: 1.73 mmol N₂, 48.5 mg = 19.4%">
      {(t, done) => <><rect x="50" y="130" width="110" height="46" fill={LINE} fillOpacity="0.18" /><path d="M50 116V176H160V116" stroke={LINE} strokeWidth="2.2" /><path d="M86 156V34Q86 22 105 22Q124 22 124 34V156" stroke={LINE} strokeWidth="2.2" /><rect x="87" y="106" width="36" height="50" fill={LINE} fillOpacity="0.18" /><Line d="M87 106H123" color={LINE} /><Crowd x={90} y={28} w={30} h={74} n={9} color={INK} r={3.4} /><Crowd x={90} y={28} w={30} h={74} n={3} color={HOT} r={3.4} seed={4} /><Note x={136} y={66} at="start">45 mL</Note><Stack x={232} y={170} w={58} k={0.19} parts={done ? [[720, "N₂: 720 mm Hg", GOOD], [25, "water: 25", HOT]] : [[745, "745 mm Hg", LINE]]} /></>}
    </Stage>
  ),
  "two-small-portions-or-one-large": (p) => (
    <Stage {...p} label="Water with 10 g of a substance is shaken twice with 50 mL of ether" seconds={5} height={206} answer="Each time 1/3 stays: 10 → 3.33 → 1.11 g">
      {(t, done) => { const n = done ? (t > 3.2 ? 2 : t > 1 ? 1 : 0) : 0; return [0, 1].map((i) => <g key={i}><Funnel x={110 + i * 180} y={78} r={48} split={0} fill={0.62} low={LINE} up={n > i ? `${["6.67", "2.22"][i]} g` : "ether, 50 mL"} down={i === 0 ? (n > 0 ? "3.33 g" : "10 g") : n > 1 ? "1.11 g" : n > 0 ? "3.33 g" : "?"} deep={0.24} /><Note x={110 + i * 180} y={176}>{["first", "second"][i]}</Note></g>); }}
    </Stage>
  ),
  "when-kjeldahl-fails": (p) => (
    <Stage {...p} label="Nitrobenzene, urea, pyridine and aniline" height={146} answer="N in NO₂ and N in the ring do not become NH₄⁺">
      {(t, done) => <Choice y={62} low={64} k={25} list={[["c1ccccc1[NO2]", "A", done], ["[NH2]C(=O)[NH2]", "B"], ["n1ccccc1", "C", done], ["c1ccccc1[NH2]", "D"]]} />}
    </Stage>
  ),
  "molar-mass-from-a-gas-bubble": (p) => (
    <Stage {...p} label="0.123 g of a liquid evaporate and push 24.9 mL of air into a measuring tube" seconds={4} height={186} answer="1.00 mmol: 0.123 g/0.00100 mol = 123">
      {(t, done) => { const s = done ? go(t, 0.4, 3.4) : 0; const top = 40; return <><Tube x={80} y={136} w={34} h={104} level={0} solid={s < 1 ? HOT : undefined} /><Flame x={80} y={172} s={1.2} /><path d="M97 44H176V160H222V148" stroke={LINE} strokeWidth="4" /><path d="M170 130V176H284V130" stroke={LINE} strokeWidth="2.2" /><rect x="171" y="136" width="112" height="39" fill={LINE} fillOpacity="0.16" /><path d={`M206 150V${top}Q206 26 224 26Q242 26 242 ${top}V150`} stroke={LINE} strokeWidth="2.2" fill="var(--stage)" /><rect x="207" y={mix(34, 104, s)} width="34" height={150 - mix(34, 104, s)} fill={LINE} fillOpacity="0.22" />{done && s < 1 && <Bubbles x={224} y={146} w={14} h={150 - mix(34, 104, s)} n={5} t={t} />}<Note x={256} y={72} at="start" color={INK}>24.9 mL of air</Note><Note x={256} y={98} at="start">300 K, 1.00 bar</Note><Note x={26} y={26} at="start" color={HOT}>0.123 g</Note></>; }}
    </Stage>
  ),
  "putting-it-all-together": (p) => (
    <Stage {...p} label="0.246 g of a compound give carbon dioxide, water and nitrogen" height={176} answer="2 mmol: C₆H₅ and 1 N. Rest 32 = O₂">
      {(t, done) => <><Rows x={[24, 78, 160]} y={40} step={32} rows={[["CO₂", "0.528 g", "12 mmol: 6 C"], ["H₂O", "0.090 g", "5 mmol: 5 H"], ["N₂", "22.4 mL", "1 mmol: 1 N"]].map(([a, b, c]) => [a, b, done ? c : ""])} />{done ? <Struct of="c1ccccc1[NO2]" x={330} y={74} k={26} color={GOOD} /> : <Note x={310} y={78} color={INK} size={16}>123 g/mol</Note>}<Note x={24} y={146} at="start">from 0.246 g</Note></>}
    </Stage>
  ),
  "phosphorus-as-a-white-powder": (p) => (
    <Stage {...p} label="0.31 g of a compound become 0.444 g of magnesium pyrophosphate" height={176} answer="2 mmol·2·31 = 124 mg of 310 mg: 40%">
      {(t, done) => <><Stack x={70} y={150} w={76} k={0.27} parts={done ? [[124, "P, 124 mg", GOOD], [186, "", LINE]] : [[310, "0.31 g", LINE]]} /><Stack x={236} y={150} w={76} k={0.27} parts={done ? [[124, "P, 124 mg", GOOD], [320, "0.444 g", LINE]] : [[444, "0.444 g", LINE]]} /><Note x={108} y={168}>compound</Note><Note x={274} y={168}>Mg₂P₂O₇</Note></>}
    </Stage>
  ),
  "platinum-weighs-a-base": (p) => (
    <Stage {...p} label="0.944 g of a salt leave 0.390 g of platinum" height={196} answer="472 − 408 = 64 = 2·(31 + 1): 31 g/mol">
      {(t, done) => <><Chain x={16} w={210} y={56} list={[["salt", "0.944 g"], ["Pt", "0.390 g"]]} first={2} done={done} />{done && <><Note x={65} y={128} color={INK}>472 g/mol</Note><Note x={176} y={128} color={INK}>2 mmol</Note></>}<Stack x={262} y={178} w={56} k={0.33} parts={done ? [[408, "PtCl₆", LINE], [64, "2 BH", GOOD]] : [[472, "?", LINE]]} /></>}
    </Stage>
  ),
  "two-spots-that-must-not-touch": (p) => (
    <Stage {...p} label="Two spots with a diameter of 0.9 cm and a gap of 1.1 cm between them" seconds={3} height={206} answer="0.25·x = 0.9 + 1.1 = 2.0 cm: x = 8 cm">
      {(t, done) => { const s = done ? go(t, 0.2, 2.6) : 0.35; const [low, top] = [178, 24]; const up = (f) => low - (low - top) * f * s; const r = 8.7; return <><Tlc x={120} y={10} w={90} h={184} run={s} spots={[[0.5, 0.6, HOT], [0.5, 0.35, INK]]} r={r} />{s > 0.3 && <><Note x={222} y={up(0.6) + 5} at="start" color={HOT}>0.60</Note><Note x={222} y={up(0.35) + 5} at="start" color={INK}>0.35</Note></>}{done && s > 0.98 && <><Arrow both from={[106, up(0.6)]} to={[106, up(0.35)]} color={GOOD} w={1.8} /><Note x={96} y={(up(0.6) + up(0.35)) / 2 + 5} at="end" color={GOOD}>2.0 cm</Note></>}{!done && <Note x={290} y={60} at="start">x = ?</Note>}</>; }}
    </Stage>
  ),
  "who-runs-farthest": (p) => (
    <Stage {...p} label="Benzoic acid, acetophenone and naphthalene on a silica plate" seconds={4} height={186} answer="The less polar, the farther it runs">
      {(t, done) => <><Tlc x={24} y={12} w={132} h={142} run={done ? go(t, 0.2, 3.6) : 0} spots={[[0.2, 0.18, HOT, "1"], [0.5, 0.48, INK, "2"], [0.8, 0.82, GOOD, "3"]].map((v) => (done ? v : [v[0], 0, INK, v[3]]))} r={7} /><Choice x={168} w={228} y={74} low={62} k={22} size={13} list={[["c1ccccc1[COOH]", "1"], ["c1ccccc1C(=O)C", "2"], ["c1ccc2ccccc2c1", "3"]]} /></>}
    </Stage>
  ),
  "true-or-not": (p) => (
    <Stage {...p} label="Prussian blue and a violet layer in two test tubes" height={186} answer="Q is false: N₂H₄ has no carbon for CN⁻">
      {(t, done) => <>{[[70, TINTS.blue, "Prussian blue"], [180, TINTS.violet, "CCl₄ and I₂"]].map(([x, color, words], i) => <g key={x}><Tube x={x} y={138} w={44} h={112} level={i ? 0.72 : 0.6} color={i ? LINE : color} deep={i ? 0.16 : 0.45} solid={i ? undefined : color} />{i === 1 && <path d={`M${x - 21} 108V120Q${x - 21} 137 ${x - 4} 137H${x + 4}Q${x + 21} 137 ${x + 21} 120V108Z`} fill={color} fillOpacity="0.8" />}<Note x={x} y={164}>{words}</Note></g>)}<Rows x={[252, 280]} y={52} step={30} on={(i) => done && i !== 1} rows={[["P", done ? "true" : "?"], ["Q", done ? "false" : "N₂H₄ ?"], ["R", done ? "true" : "?"], ["S", done ? "true" : "?"]]} /></>}
    </Stage>
  ),
  "pick-the-right-method": (p) => (
    <Stage {...p} label="Two liquids that boil at 78 °C and 82 °C, and naphthalene with salt" seconds={4} height={186} answer="4 °C is too little. Only sublimation works">
      {(t, done) => { const s = done ? go(t, 0.3, 3.6) : 0; return <><Line d="M92 30V160" color={LINE} /><Levels x={92} w={36} list={[[44, "100 °C", ""], [92, "", ""], [100, "", ""]]} color={LINE} /><Levels x={92} w={50} list={[[88, "", "82 °C"], [106, "", "78 °C"]]} color={HOT} /><Note x={110} y={182}>I</Note>{sublime(286, 112, s, done)}<Note x={286} y={182}>II</Note></>; }}
    </Stage>
  ),
  "four-substances-in-one-ether-solution": (p) => (
    <Stage {...p} label="An ether solution of four substances is shaken with three solutions one after the other" seconds={5} height={206} answer="Strong acid, weak acid, base: one by one">
      {(t, done) => { const n = done ? (t > 3.6 ? 3 : t > 2 ? 2 : t > 0.5 ? 1 : 0) : 0; return ["NaHCO₃", "NaOH", "HCl"].map((w, i) => <g key={w}><Funnel x={72 + i * 128} y={82} r={42} split={0.05} fill={0.62} low={n > i ? GOOD : LINE} up={`${n > i ? 3 - i : 4 - i}`} deep={0.26} down={w} out={n > i} /><Note x={72 + i * 128} y={186} color={n > i ? GOOD : undefined} size={14}>{n > i ? ["benzoic acid", "phenol", "aniline"][i] : "?"}</Note></g>); }}
    </Stage>
  ),
  "pure-crystals-lost-crystals": (p) => (
    <Stage {...p} label="90 g of A and 10 g of B are dissolved in hot water and cooled" seconds={4} height={196} answer="150 g of water keep 15 g of A: 75 g crystallise">
      {(t, done) => { const s = done ? go(t, 0.4, 3.6) : 0; return <><Glass x={100} y={160} w={104} h={124} level={0.7} color={HOT} deep={0.22 - 0.12 * s}>{done && s === 1 ? "20 °C" : "80 °C"}</Glass>{range(26).map((i) => i < 26 * s && <rect key={i} x={54 + ((i * 0.618) % 1) * 84} y={152 - Math.floor(i / 9) * 8} width="7" height="7" fill={INK} transform={`rotate(${i * 37} ${58 + ((i * 0.618) % 1) * 84} ${155 - Math.floor(i / 9) * 8})`} />)}<Stack x={210} y={166} w={54} k={1.4} parts={done ? [[75, "crystals, 75", GOOD], [15, "dissolved, 15", LINE]] : [[90, "A, 90 g", LINE]]} /><Note x={237} y={186}>A</Note>{!done && <Note x={300} y={150} at="start">B, 10 g</Note>}</>; }}
    </Stage>
  ),
  "a-gaseous-amine-explodes": (p) => (
    <Stage {...p} label="The volumes before, after the explosion and after shaking with KOH" height={196} answer="20 mL CO₂, 37.5 mL O₂: C₂H₇N, 45 g/mol">
      {(t, done) => [["before", [[10, "amine 10", HOT], [50, "O₂ 50", LINE]]], ["cooled", done ? [[17.5, "17.5", LINE], [20, "CO₂ 20", HOT]] : [[37.5, "37.5", LINE]]], ["after KOH", done ? [[12.5, "O₂ 12.5", LINE], [5, "N₂ 5", GOOD]] : [[17.5, "17.5", LINE]]]].map(([w, parts], i) => <g key={w}><Stack x={34 + i * 122} y={168} w={66} k={2.4} parts={parts} size={12} /><Note x={67 + i * 122} y={188}>{w}</Note></g>)}
    </Stage>
  ),
  "as-many-portions-as-you-like": (p) => { const left = (n) => 100 * (1 + 5 / n) ** -n; return (
    <Plot {...p} label="What stays in the water against the number of portions" x={[0.5, 12.5]} y={[0, 18]} zero={[0.5, 0]} names={["portions", "stays (%)"]} low xt={[1, 4, 8]} yt={p.done ? [[0.67, "0.67"], [16.7, "16.7"]] : [5, 10, 15]} dots={[[1, left(1)]]} answer="(1 + 5/n)⁻ⁿ → e⁻⁵ = 0.67%" then={{ curves: [[() => 0.67, { color: GOOD, dash: true }]], dots: range(10).map((i) => [i + 2, left(i + 2)]) }} />
  ); },
  "a-formula-from-four-clues": (p) => (
    <Stage {...p} label="0.259 g of a compound of C, H, N and Cl" height={186} answer="C₆H₈NCl: 6 + 8 + 1 + 1 = 16 atoms">
      {(t, done) => <><Rows x={[22, 74, 152]} y={38} step={32} rows={[["CO₂", "0.528 g", "12 mmol C"], ["H₂O", "0.144 g", "16 mmol H"], ["AgCl", "0.287 g", "2 mmol Cl"], ["rest", done ? "28 mg" : "?", "2 mmol N"]].map(([a, b, c]) => [a, b, done ? c : ""])} />{done && <><Struct of="c1ccccc1[NH3+]" x={312} y={80} k={27} color={GOOD} /><Note x={350} y={130} color={GOOD}>Cl⁻</Note></>}</>}
    </Stage>
  ),
};

import { Dot, Line, Note } from "../kit";
import { Size } from "../things";
import { Atom, Burette, Crowd, Flask, Glass, Mol, Struct, To } from "../chem";
import { Stack } from "../quanta";
import { Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const { sin, cos, min, floor } = Math;
/** Columns of gas: [height, words, colour] side by side with names below. */
const columns = (list, k, { x = 60, y = 156, step = 80, w = 46 } = {}) => list.map(([parts, name], i) => <g key={i}><Stack x={x + i * step} y={y} w={w} k={k} parts={parts} />{name && <Note x={x + i * step + w / 2} y={y + 18} size={13}>{name}</Note>}</g>);

export default {
  "where-are-most-atoms": (p) => (
    <Stage {...p} label="One mole each of water, oxygen, carbon dioxide and methane as molecules" seconds={6} live height={170} answer="1 mol each: CH₄ has five atoms in a molecule">
      {(t, done) => [["H2O", "18 g", 3], ["O2", "32 g", 2], ["CO2", "44 g", 3], ["CH4", "16 g", 5]].map(([kind, words, n], i) => <g key={kind}><Mol x={56 + i * 96} y={70 + 5 * sin(t * 1.6 + i)} kind={kind} s={1.6} /><Note x={56 + i * 96} y={128} color={INK}>{words}</Note>{done && <Note x={56 + i * 96} y={152} color={n === 5 ? GOOD : undefined} size={13}>{n} mol atoms</Note>}</g>)}
    </Stage>
  ),
  "who-runs-out-first": (p) => (
    <Stage {...p} label="Two molecules of nitrogen for every three of hydrogen" seconds={4} height={180} answer="3 g of H₂ are used up: 1 mol NH₃ = 17 g">
      {(t, done) => { const s = done ? soft(clamp((t - 0.4) / 2)) : 0; return <><rect x="60" y="20" width="280" height="130" rx="8" stroke={LINE} strokeWidth="2" />{s < 1 ? <><Mol x={mix(120, 180, s)} y={60} kind="N2" s={1.3} /><Mol x={130} y={114} kind="N2" s={1.3} />{[[240, 50], [290, 84], [246, 118]].map(([x, y], i) => <Mol key={i} x={mix(x, 200, s)} y={mix(y, 70, s)} kind="H2" s={1.3} turn={i} />)}</> : <><Mol x={130} y={114} kind="N2" s={1.3} /><Mol x={210} y={64} kind="NH3" s={1.4} /><Mol x={284} y={92} kind="NH3" s={1.4} /></>}<Note x={200} y={170} size={13}>{s === 1 ? "one N₂ is left over" : "28 g N₂ and 3 g H₂: 1 mol and 1.5 mol"}</Note></>; }}
    </Stage>
  ),
  "what-was-burnt": (p) => (
    <Stage {...p} label="A tenth of a mole of a hydrocarbon burns to carbon dioxide and water" height={170} answer="0.4 mol C and 1.0 mol H: C₄H₁₀">
      {(t, done) => <><rect x="24" y="52" width="86" height="58" rx="6" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done ? <Struct of="CCCC" x={67} y={81} k={17} size={11} /> : <Note x={67} y={87} color={INK}>CₓHᵧ</Note>}<Note x={67} y={132} size={13}>0.10 mol</Note><To x={156} y={81} w={64}>+ O₂</To>{[[230, "CO2", "17.6 g", "0.4 mol"], [326, "H2O", "9.0 g", "0.5 mol"]].map(([x, kind, g, mol]) => <g key={kind}><Mol x={x} y={78} kind={kind} s={1.4} /><Note x={x} y={122} color={INK}>{g}</Note>{done && <Note x={x} y={144} color={GOOD} size={13}>{mol}</Note>}</g>)}</>}
    </Stage>
  ),
  "chloride-from-two-salts": (p) => (
    <Stage {...p} label="100 mL of 0.30 M sodium chloride and 200 mL of 0.15 M calcium chloride are mixed" seconds={3.6} height={186} answer="(30 + 60) mmol in 300 mL: 0.3 mol/L">
      {(t, done) => { const s = done ? soft(clamp(t / 2.6)) : 0; return s < 1 ? <>{[[mix(100, 170, s), 60, 0.3, 6, "0.30 M NaCl", "100 mL"], [mix(290, 230, s), 100, 0.6, 12, "0.15 M CaCl₂", "200 mL"]].map(([x, w, , n, words, v]) => <g key={v}><Glass x={x} y={150} w={w} h={110} level={0.55} color={INK} deep={0.08} /><Crowd x={x - w / 2 + 3} y={94} w={w - 6} h={52} n={n} t={t} color={HOT} r={5} /><Note x={x} y={30} color={INK} size={13}>{words}</Note><Note x={x} y={172} size={13}>{v}</Note></g>)}</> : <><Glass x={200} y={150} w={160} h={110} level={0.55} color={INK} deep={0.08} /><Crowd x={124} y={94} w={152} h={52} n={18} t={t} color={HOT} r={5} /><Note x={200} y={172} size={13}>300 mL</Note><Note x={200} y={30} color={GOOD}>0.3 M Cl⁻</Note></>; }}
    </Stage>
  ),
  "two-kinds-of-copper": (p) => (
    <Stage {...p} label="A line from 63 to 65 with the mean mass 63.5" height={176} answer="(63.5 − 63)/(65 − 63) = ¼: 25%">
      {(t, done) => { const X = (m) => 70 + (m - 63) * 130; return <><Line d={`M${X(63)} 110H${X(65)}`} color={INK} w={3} /><path d={`M${X(63.5)} 113l-11 20h22Z`} stroke={GOOD} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={X(63.5)} y={154} color={GOOD}>63.5</Note>{done ? <>{[[0, 0], [1, 0], [0.5, 1]].map(([a, b], i) => <Atom key={i} x={X(63) - 13 + a * 26} y={95 - b * 24} name="Cu" r={12} />)}<Atom x={X(65)} y={95} name="Cu" r={12} color={HOT} /></> : <><Atom x={X(63)} y={95} name="Cu" r={12} /><Atom x={X(65)} y={95} name="Cu" r={12} color={HOT} /></>}<Note x={X(63)} y={40} color={INK}>63{done ? " · 3" : ""}</Note><Note x={X(65)} y={40} color={HOT}>65{done ? " · 1" : ""}</Note></>; }}
    </Stage>
  ),
  "oxygen-for-the-burner": (p) => (
    <Stage {...p} label="Volumes of the gases: 20 mL of hydrocarbon, 60 mL of carbon dioxide, 80 mL of steam" height={190} answer="O₂ = 60 + 80/2 = 100 mL">
      {(t, done) => <>{columns([[[[20, "20", INK]], "CₓHᵧ"], [done ? [[60, "60", HOT], [40, "40", HOT]] : [[0, "", HOT]], "O₂"], [[[60, "60", LINE]], "CO₂"], [[[80, "80", LINE]], "steam"]], 1.3)}{!done && <Note x={163} y={130}>?</Note>}{done && <Note x={163} y={20} color={GOOD}>100</Note>}</>}
    </Stage>
  ),
  "how-pure-is-the-limestone": (p) => (
    <Stage {...p} label="10 g of impure limestone in acid give 2.016 litres of gas" seconds={6} live height={180} answer="2.016/22.4 = 0.09 mol = 9 g of 10 g: 90%">
      {(t, done) => <><Flask x={90} y={156} s={1.15} level={0.42} /><path d="M66 154l8 -14l18 -4l16 10l6 8Z" fill={LINE} stroke={INK} strokeWidth="1.5" />{range(9).map((i) => { const s = (t * 0.4 + i * 0.37) % 1; return <circle key={i} cx={74 + (i * 17) % 36 + 3 * sin(s * 9 + i)} cy={136 - 40 * s} r={2 + (i % 3)} stroke={INK} strokeWidth="1.3" opacity={1 - s * 0.5} />; })}<Line d="M90 50V34H200V56" color={LINE} /><rect x="170" y="56" width="60" height="84" rx="4" stroke={LINE} strokeWidth="2" fill={INK} fillOpacity="0.05" /><Note x={200} y={102} color={INK} size={13}>2.016 L</Note><Note x={90} y={176} size={13}>10 g</Note>{done && <><Stack x={300} y={148} w={44} k={11} parts={[[9, "9 g", GOOD], [1, "", LINE]]} /><Note x={322} y={168} size={13}>CaCO₃</Note></>}</>}
    </Stage>
  ),
  "atoms-in-four-samples": (p) => (
    <Stage {...p} label="Four samples and the moles of atoms in them" height={176} answer="P-4, Q-2, R-3, S-1">
      {(t, done) => <Rows x={[40, 164, 300]} y={44} step={34} size={14} rows={[["4.4 g CO₂", "0.1 mol · 3", "0.3 mol"], ["5.6 L N₂", "0.25 mol · 2", "0.5 mol"], ["9 g H₂O", "0.5 mol · 3", "1.5 mol"], ["0.1 mol C₆H₁₂O₆", "0.1 mol · 24", "2.4 mol"]].map(([a, b, c]) => (done ? [a, a.length > 12 ? "" : b, c] : [a, a.length > 12 ? "" : "?", ""]))} />}
    </Stage>
  ),
  "water-in-the-crystal": (p) => (
    <Stage {...p} label="2.86 g of a crystal that contains sodium carbonate and water" height={186} answer="1.06 g salt = 0.01 mol, 1.80 g water = 0.1 mol: 10">
      {(t, done) => <><Stack x={150} y={156} w={100} k={46} parts={done ? [[1.06, "1.06 g Na₂CO₃", LINE], [1.8, "1.80 g water", HOT]] : [[2.86, "2.86 g", LINE]]} /><Note x={200} y={176} size={13}>Na₂CO₃·x H₂O</Note></>}
    </Stage>
  ),
  "two-carbonates-in-one-crucible": (p) => (
    <Stage {...p} label="1.84 g of two carbonates before and after strong heating" height={186} answer="0.02 mol CO₂: 0.01 of each. 1.00/1.84 = 54.3%">
      {(t, done) => <>{columns([[done ? [[1, "1.00 CaCO₃", HOT], [0.84, "0.84 MgCO₃", LINE]] : [[1.84, "1.84 g", INK]], "before"], [[[0.96, "0.96 g", INK], [0.88, "0.88 CO₂", LINE]], "after"]], 68, { x: 80, step: 140, w: 96, y: 150 })}<To x={198} y={90} w={24} /></>}
    </Stage>
  ),
  "both-parts-are-oxidised": (p) => (
    <Stage {...p} label="Iron oxalate gives electrons, permanganate takes them" seconds={6} live height={170} answer="1 + 2 electrons given, 5 taken: 3/5 = 0.6 mol">
      {(t, done) => <><rect x="24" y="30" width="130" height="100" rx="8" stroke={LINE} strokeWidth="2" /><Note x={89} y={64} color={INK}>Fe²⁺ → Fe³⁺</Note><Note x={89} y={106} color={INK}>C₂O₄²⁻ → 2 CO₂</Note><rect x="276" y="30" width="104" height="100" rx="8" stroke={LINE} strokeWidth="2" /><Note x={328} y={86} color={INK}>MnO₄⁻ → Mn²⁺</Note>{done ? <>{range(3).map((i) => { const s = (t * 0.4 + i / 3) % 1; return <g key={i}><circle cx={mix(166, 264, s)} cy={i ? 102 : 60} r="7" stroke={GOOD} strokeWidth="1.8" /><Line d={`M${mix(166, 264, s) - 3.5} ${i ? 102 : 60}h7`} color={GOOD} /></g>; })}<Note x={215} y={40} color={GOOD} size={13}>1 e⁻</Note><Note x={215} y={128} color={GOOD} size={13}>2 e⁻</Note><Note x={328} y={152} color={GOOD} size={13}>takes 5 e⁻</Note></> : <Note x={215} y={84}>e⁻ ?</Note>}</>}
    </Stage>
  ),
  "more-than-100-percent": (p) => (
    <Stage {...p} label="100 g of oleum and the 9 g of water that it can take up" height={186} answer="9 g water ↔ ½ mol SO₃ = 40 g">
      {(t, done) => <>{columns([[done ? [[60, "60 H₂SO₄", LINE], [40, "40 SO₃", HOT]] : [[100, "100 g", LINE]], "oleum"], [[[9, "", INK]], "9 g water"], [[[109, "109 g", INK]], "H₂SO₄"]], 1.24, { x: 50, step: 116, w: 80, y: 152 })}<Note x={148} y={140}>+</Note><To x={264} y={136} w={24} /></>}
    </Stage>
  ),
  "follow-the-oxygen": (p) => (
    <Stage {...p} label="Potassium chlorate gives oxygen, and the oxygen burns magnesium" height={150} answer="0.2 mol → 0.3 mol O₂ → 0.6 mol MgO = 24 g">
      {(t, done) => <>{[[62, "KClO₃", "24.5 g", "0.2 mol"], [200, "O₂", "", "0.3 mol"], [338, "MgO", "? g", "0.6 mol"]].map(([x, name, g, n], i) => <g key={name}><rect x={x - 44} y="40" width="88" height="44" rx="6" stroke={i === 1 ? HOT : INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x} y={67} color={i === 1 ? HOT : INK}>{name}</Note><Note x={x} y={108} color={done ? GOOD : undefined}>{done ? n : g}</Note></g>)}<To x={131} y={62} w={40}>{done ? "· 3/2" : ""}</To><To x={269} y={62} w={40}>{done ? "· 2" : ""}</To></>}
    </Stage>
  ),
  "oxygen-with-some-ozone": (p) => (
    <Stage {...p} label="Oxygen with some ozone in a cylinder is heated until all ozone is gone" seconds={4} height={176} answer="2 O₃ → 3 O₂: 10 mL more come from 20 mL">
      {(t, done) => { const s = done ? soft(clamp((t - 0.5) / 2.4)) : 0; const w = 280 + 28 * s; const u = (k, i) => Math.abs(sin((i + 1) * k) * 4375) % 1; return <><path d={`M40 32H372M40 132H372M40 32V132`} stroke={LINE} strokeWidth="2.4" /><Line d={`M${46 + w} 34V130`} color={INK} w={7} />{done ? <>{range(8).map((i) => <Mol key={i} x={58 + (i % 4) * (w / 4.2) + u(3.1, i) * 14} y={62 + floor(i / 4) * 42 + u(5.7, i) * 6} kind="O2" turn={i} />)}{s < 1 ? [0, 1].map((i) => <Mol key={i} x={95 + i * 140} y={84} kind="O3" turn={i * 2} opacity={1 - s} />) : null}{s > 0 && range(3).map((i) => <Mol key={i} x={88 + i * 88} y={84 + 10 * sin(i * 2)} kind="O2" turn={i * 1.3} opacity={s} />)}</> : <Note x={186} y={88}>O₂ and O₃: ?</Note>}<Note x={200} y={160} color={s === 1 ? GOOD : INK}>{Math.round(100 + 10 * s)} mL</Note></>; }}
    </Stage>
  ),
  "from-litres-to-kilograms": (p) => (
    <Stage {...p} label="One litre of the solution with a mass of 1280 g" height={186} answer="8 mol in 960 g of water: 8.33 mol/kg">
      {(t, done) => <><Glass x={110} y={156} w={90} h={120} level={0.85} color={LINE} deep={0.16}>{""}</Glass><Note x={110} y={100} color={INK}>1 L</Note><Note x={110} y={176} size={13}>8 mol NaOH</Note><Stack x={236} y={156} w={92} k={0.092} parts={done ? [[320, "320 g NaOH", HOT], [960, "960 g water", LINE]] : [[1280, "1280 g", LINE]]} /></>}
    </Stage>
  ),
  "acid-in-acid-left": (p) => (
    <Stage {...p} label="50 mL of acid for 1.5 g of chalk; the rest needs 26 mL of sodium hydroxide" height={176} answer="24 mmol acid = 12 mmol CaCO₃ = 1.2 g of 1.5 g">
      {(t, done) => <><rect x="40" y="46" width="320" height="34" rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><rect x={360 - 26 * 6.4} y="46" width={26 * 6.4} height="34" rx="4" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="2" /><Note x={360 - 13 * 6.4} y={68} color={HOT}>26: NaOH</Note><Note x={40 + 12 * 6.4} y={68} color={done ? GOOD : INK}>{done ? "24: chalk" : "chalk: ?"}</Note><Size from={[40, 108]} to={[360, 108]} gap={-4}>50 mmol HCl</Size>{done && <Note x={200} y={148} color={GOOD}>80%</Note>}</>}
    </Stage>
  ),
  "it-depends-on-the-reaction": (p) => (
    <Stage {...p} label="Four substances and the electrons that one formula unit moves" height={176} answer="P-4, Q-3, R-2, S-1">
      {(t, done) => <Rows x={[36, 236]} y={44} step={34} size={14} rows={[["KMnO₄ → Mn²⁺", "5 e⁻"], ["KMnO₄ → MnO₂", "3 e⁻"], ["FeS₂ → Fe³⁺ + 2 SO₂", "1 + 10 = 11 e⁻"], ["2 Na₂S₂O₃ → Na₂S₄O₆", "1 e⁻ each"]].map(([a, b]) => [a, done ? b : "?"])} />}
    </Stage>
  ),
  "a-hot-day-in-the-lab": (p) => (
    <Stage {...p} label="A solution in a closed flask is warmed by 20 degrees" seconds={6} live height={186} answer="Only the volume grows: P, Q and R">
      {(t, done) => { const s = done ? 0.5 - 0.5 * cos(t * 1.05) : 0; return <><Flask x={150} y={160} s={1.35} level={0.4 + 0.09 * s} color={INK} deep={0.1} /><rect x="136" y="28" width="28" height="12" rx="2" fill={LINE} /><Crowd x={108} y={124 - 8 * s} w={84} h={32 + 8 * s} n={12} t={t} r={4} /><Note x={150} y={180} size={13}>the same mass</Note><Note x={270} y={76} at="start" color={INK}>{done ? `${Math.round(20 + 20 * s)} °C` : "+20 °C"}</Note>{done && <Note x={270} y={104} at="start" size={13} color={GOOD}>{s > 0.5 ? "more litres" : "fewer litres"}</Note>}</>; }}
    </Stage>
  ),
  "hard-water": (p) => (
    <Stage {...p} label="One litre of water with calcium and magnesium ions" seconds={6} live height={186} answer="1 + 1 mmol of ions ↔ 200 mg CaCO₃">
      {(t, done) => <><Glass x={150} y={160} w={170} h={130} level={0.82} color={INK} deep={0.06} />{[["Ca", INK], ["Mg", HOT]].map(([name, color], k) => <Crowd key={name} x={70} y={58} w={160} h={98} n={6} t={t} seed={k + 1.3} r={13}><Atom x={0} y={0} name={name} r={12} color={color} /></Crowd>)}<Note x={290} y={70} at="start" color={INK} size={13}>111 mg CaCl₂</Note><Note x={290} y={92} at="start" color={HOT} size={13}>95 mg MgCl₂</Note>{done && <Note x={290} y={124} at="start" color={GOOD}>1 : 1 mmol</Note>}<Note x={150} y={180} size={13}>1 litre</Note></>}
    </Stage>
  ),
  "three-steps-three-losses": (p) => (
    <Stage {...p} label="Three steps with yields of 80, 75 and 50 percent" height={186} answer="6/(0.8·0.75·0.5) = 20 mol">
      {(t, done) => <>{columns([[done ? [[20, "20", HOT]] : [[20, "?", LINE]], "start"], [done ? [[16, "16", LINE]] : [], ""], [done ? [[12, "12", LINE]] : [], ""], [[[6, "6", GOOD]], "drug"]], 6.2, { x: 36, step: 98, w: 50, y: 148 })}{["80%", "75%", "50%"].map((words, i) => <To key={i} x={110 + i * 98} y={128} w={34}>{words}</To>)}</>}
    </Stage>
  ),
  "diluting-and-mixing": (p) => (
    <Stage {...p} label="10 mL of acid are filled up with water to 100 mL" seconds={4} height={186} answer="The moles stay. (1 + 3)/2 = 2 M. I false, II true">
      {(t, done) => { const s = done ? soft(clamp(t / 3)) : 0; const deep = mix(14, 120, s); return <><Line d="M140 20V160H260V20" w={2.6} /><rect x="142" y={159 - deep} width="116" height={deep} fill={INK} fillOpacity="0.08" /><Line d={`M141 ${159 - deep}H259`} color={HOT} w={1.6} />{range(14).map((i) => { const u = Math.abs(sin((i + 1) * 78.2) * 4375) % 1; return <Dot key={i} x={150 + ((i * 41) % 100)} y={155 - u * (deep - 10)} r={4} color={HOT} />; })}<Note x={280} y={96} at="start" color={INK}>{Math.round(mix(10, 100, s))} mL</Note><Note x={120} y={96} at="end">14 dots</Note></>; }}
    </Stage>
  ),
  "soda-before-and-after-the-oven": (p) => (
    <Stage {...p} label="19.0 g of two salts before heating and 15.9 g after" height={190} answer="0.1 mol of each salt: all four are true">
      {(t, done) => <>{columns([[done ? [[10.6, "10.6 Na₂CO₃", LINE], [8.4, "8.4 NaHCO₃", HOT]] : [[19, "19.0 g", INK]], "before"], [done ? [[10.6, "10.6", LINE], [5.3, "5.3 Na₂CO₃", GOOD], [3.1, "3.1 gas", LINE]] : [[15.9, "15.9 g", INK], [3.1, "3.1 g", LINE]], "after"]], 7, { x: 66, step: 160, w: 108, y: 156 })}<To x={200} y={90} w={34}>heat</To></>}
    </Stage>
  ),
  "three-readings-one-gas": (p) => (
    <Stage {...p} label="The volume of the gas: 90 mL, after the explosion 60 mL, after the KOH 20 mL" height={190} answer="40 CO₂, 40 steam from 10 mL: C₄H₈ = 56">
      {(t, done) => <>{columns([[[[10, "10", HOT], [80, "80 O₂", LINE]], "before"], [done ? [[20, "20 O₂", LINE], [40, "40 CO₂", GOOD]] : [[60, "60", LINE]], "cooled"], [[[20, done ? "20 O₂" : "20", LINE]], "after KOH"]], 1.5, { x: 60, step: 112, w: 62, y: 156 })}{[0, 1].map((i) => <To key={i} x={147 + i * 112} y={140} w={30} />)}</>}
    </Stage>
  ),
  "iron-oxide-with-gaps": (p) => (
    <Stage {...p} label="A crystal of iron oxide in which some places of iron are empty" height={196} answer="2·(92 − x) + 3x = 200: x = 16 of 92 = 17.4%">
      {(t, done) => <>{range(9).map((i) => range(5).map((j) => { const [x, y] = [56 + i * 36, 28 + j * 34]; const iron = (i + j) % 2 === 0; const gap = i === 4 && j === 2; const three = done && ((i === 3 && j === 1) || (i === 5 && j === 3)); return iron ? (gap ? <circle key={`${i}${j}`} cx={x} cy={y} r="11" stroke={HOT} strokeWidth="1.8" strokeDasharray="3 4" /> : <Atom key={`${i}${j}`} x={x} y={y} name="Fe" r={11} color={three ? GOOD : undefined} words={three ? "3+" : done ? "2+" : "Fe"} />) : <circle key={`${i}${j}`} cx={x} cy={y} r="14" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="1.4" />; }))}</>}
    </Stage>
  ),
  "two-colours-two-answers": (p) => (
    <Stage {...p} label="A burette of acid over a flask with sodium hydroxide and sodium carbonate" height={196} answer="17.5 − 5.0 = 12.5 mL for NaOH: 50 mg">
      {(t, done) => <><Burette x={90} y={118} h={104} used={0.6} color={HOT} drops /><Flask x={90} y={186} s={0.62} level={0.5} /><rect x="180" y="28" width="60" height="140" stroke={INK} strokeWidth="2" /><rect x="180" y="28" width="60" height={17.5 * 6.2} fill={HOT} fillOpacity="0.25" stroke={HOT} strokeWidth="1.6" /><Note x={210} y={86} color={HOT}>17.5</Note><Note x={210} y={157} color={INK}>5.0</Note>{done ? <><Line d={`M172 ${28 + 12.5 * 6.2}H248`} color={GOOD} w={2.4} /><Note x={254} y={72} at="start" color={GOOD}>12.5: NaOH</Note><Note x={254} y={128} at="start" size={13}>5.0: CO₃²⁻ → HCO₃⁻</Note><Note x={254} y={157} at="start" size={13}>5.0: HCO₃⁻ → CO₂</Note></> : <><Note x={254} y={86} at="start" size={13}>phenolphthalein</Note><Note x={254} y={157} at="start" size={13}>methyl orange</Note></>}</>}
    </Stage>
  ),
  "an-acid-and-its-salt": (p) => (
    <Stage {...p} label="Oxalic acid and its salt: acid hydrogens and electrons" height={176} answer="2a + b = 4 and 2a + 2b = 6 mmol: a = 1, b = 2">
      {(t, done) => <Rows x={[36, 160, 278]} y={40} step={36} size={14} rows={[["", "H⁺ to give", "electrons to give"], ["H₂C₂O₄", done ? "2" : "?", done ? "2" : "?"], ["NaHC₂O₄", done ? "1" : "?", done ? "2" : "?"], ["in the sample", "4 mmol", "6 mmol"]]} on={(i) => i === 3 && done} />}
    </Stage>
  ),
  "rinse-wisely": (p) => (
    <Stage {...p} label="2 mL of acid stay in a flask and are rinsed with 18 mL at once or three times with 6 mL" seconds={5} height={186} answer="10 times against 4³ = 64 times: 6.4">
      {(t, done) => { const n = done ? min(3, floor(t / 1.3)) : 0; const deep = 0.5 / 4 ** n; const once = done && t > 1.3 ? 0.05 : 0.5; return <>{[[110, once, "18 mL once", done && t > 1.3 ? "1/10" : "1"], [290, deep, "6 mL, three times", ["1", "1/4", "1/16", "1/64"][n]]].map(([x, d, words, c], i) => <g key={x}><Flask x={x} y={140} s={1.2} level={0.18} deep={0.08 + d * 1.5} /><Note x={x} y={164} size={13}>{words}</Note><Note x={x + 46} y={64} at="start" color={i && n === 3 ? GOOD : INK}>{c}</Note></g>)}</>; }}
    </Stage>
  ),
  "a-film-one-molecule-thick": (p) => (
    <Stage {...p} label="Molecules of stearic acid stand side by side on water" height={180} answer="3·10¹⁶ molecules in 5·10⁻⁸ mol: 6.0·10²³">
      {(t, done) => <><rect x="24" y="112" width="352" height="50" fill={HOT} fillOpacity="0.14" /><Line d="M24 112H376" color={HOT} />{range(19).map((i) => <g key={i}><Line d={`M${44 + i * 17} 104l3 -8l-6 -8l6 -8l-6 -8l6 -8l-6 -8l6 -8`} color={INK} w={2} /><Dot x={44 + i * 17} y={108} r={6} color={HOT} /></g>)}<Size from={[36, 142]} to={[358, 142]} gap={-4}>63 cm²</Size><Note x={61} y={32} color={done ? GOOD : INK} at="start">0.21 nm² each</Note></>}
    </Stage>
  ),
  "not-only-with-oxygen": (p) => (
    <Stage {...p} label="7.2 g of magnesium become 11.6 g of powder" height={190} answer="0.06 mol of 0.30 mol Mg went to nitrogen: 20%">
      {(t, done) => <>{columns([[done ? [[5.76, "5.76 to MgO", LINE], [1.44, "1.44", GOOD]] : [[7.2, "7.2 g Mg", LINE]], "before"], [done ? [[7.2, "Mg", LINE], [3.84, "3.84 O", HOT], [0.56, "0.56 N", GOOD]] : [[7.2, "7.2", LINE], [4.4, "4.4: O and N", HOT]], "after"]], 11, { x: 60, step: 170, w: 110, y: 156 })}<To x={200} y={110} w={34} /></>}
    </Stage>
  ),
  "three-gases-in-one-tube": (p) => (
    <Stage {...p} label="20 mL of CO, methane and nitrogen: the volume falls by 13 mL, and KOH takes 14 mL" height={190} answer="a + b = 14, a/2 + 2b = 13: 10, 4 and 6 mL">
      {(t, done) => <>{columns([[done ? [[10, "10 CO", HOT], [4, "4 CH₄", INK], [6, "6 N₂", GOOD]] : [[20, "20 mL", LINE]], "mixture"], [[[13, "13", LINE]], "lost"], [[[14, done ? "14 CO₂" : "14", LINE]], "by KOH"]], 6.2, { x: 56, step: 116, w: 62, y: 156 })}</>}
    </Stage>
  ),
  "two-oxides-of-iron": (p) => (
    <Stage {...p} label="The two titrations: Fe³⁺ and then all the iron" height={176} answer="10 mmol Fe³⁺ of 12: 2 Fe₃O₄ and 3 Fe₂O₃ = 40%">
      {(t, done) => <><rect x="50" y="40" width="300" height="38" rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done ? <><rect x="50" y="40" width="250" height="38" rx="4" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="2" /><Note x={175} y={64} color={HOT}>10 mmol Fe³⁺</Note><Note x={325} y={64} color={INK} size={13}>2 Fe²⁺</Note></> : <Note x={200} y={64} color={INK}>all iron: Fe³⁺ and Fe²⁺</Note>}<Rows x={[60, 220]} y={112} step={28} size={14} rows={[["iodine, thiosulfate", done ? "10 mmol" : "100 mL, 0.10 M"], ["permanganate · 5", done ? "12 mmol" : "24 mL, 0.10 M"]]} /></>}
    </Stage>
  ),
};

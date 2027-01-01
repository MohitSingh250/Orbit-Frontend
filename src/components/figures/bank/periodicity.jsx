import { Line, Note } from "../kit";
import { Size } from "../things";
import { Atom, Boxes, Elements, Shells, To } from "../chem";
import { Jump, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, mix, range, soft } from "../math";

const TEN = [1312, 2372, 520, 899, 801, 1086, 1402, 1314, 1681, 2081];
/** Straight lines from value to value. */
const steps = (list, first = 1) => (x) => { const i = Math.min(list.length - 2, Math.max(0, Math.floor(x - first))); return mix(list[i], list[i + 1], x - first - i); };
/** Bars side by side: [value, words, colour, name]. */
const bars = (list, k, { x = 60, y = 156, step = 74, w = 44 } = {}) => list.map(([v, words, color, name], i) => <g key={i}><rect x={x + i * step} y={y - v * k} width={w} height={v * k} fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.8" /><Note x={x + i * step + w / 2} y={y - v * k - 8} size={13} color={color === LINE ? undefined : color}>{words}</Note><Note x={x + i * step + w / 2} y={y + 18} size={13} color={INK}>{name}</Note></g>);
const ball = (x, y, r, words, color = LINE) => <g key={words}><circle cx={x} cy={y} r={r} fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" /><Note x={x} y={y + 4.5} size={13} color={INK}>{words}</Note></g>;

export default {
  "the-tightest-grip": (p) => (
    <Plot {...p} label="The first ionisation energy of the first ten elements" x={[0.5, 10.6]} y={[0, 2700]} zero={[0.5, 0]} names={["Z", "kJ/mol"]} xt={[[1, "H"], [2, "He"], [9, "F"], [10, "Ne"]]} yt={p.done ? [1000, 2000] : []} answer="One shell, no shielding: helium" then={{ curves: [[steps(TEN), { from: 1, to: 10 }]], dots: TEN.map((v, i) => [i + 1, v, i === 1 ? "2372" : "", 10, 4, "start", i === 1 ? GOOD : HOT]) }} />
  ),
  "where-the-jump-is": (p) => (
    <Stage {...p} label="Four ionisation energies: 578, 1817, 2745 and 11 577" height={196} answer="Three are cheap, the fourth breaks a full shell: 3">
      {(t, done) => <>{bars([[578, "578", done ? GOOD : LINE, "1"], [1817, "1817", done ? GOOD : LINE, "2"], [2745, "2745", done ? GOOD : LINE, "3"], [11577, "11 577", HOT, "4"]], 0.0114, { x: 60, y: 164 })}{done && <Note x={150} y={90} color={GOOD}>valence</Note>}</>}
    </Stage>
  ),
  "atom-and-ion": (p) => (
    <Stage {...p} label="Four pairs of an atom and an ion or of two ions" height={190} answer="Fewer electrons, less repulsion: Fe³⁺ < Fe²⁺">
      {(t, done) => [[["Na⁺", 21], ["Na", 38]], [["Cl⁻", 37], ["Cl", 21]], [["Fe³⁺", 15], ["Fe²⁺", 19]], [["S²⁻", 38], ["S", 21]]].map((pair, i) => pair.map(([name, r], k) => ball(56 + i * 96, k ? 134 : 50, done ? r : 26, name, done && i === 2 ? GOOD : k ? LINE : HOT)))}
    </Stage>
  ),
  "address-of-an-element": (p) => (
    <Stage {...p} label="The table of the elements, period 5 and group 15" height={196} answer="Krypton 36, then 15 places more: 51">
      {(t, done) => <><Elements x={42} y={18} on={done ? { 36: ["36", LINE], 51: ["51", GOOD] } : {}} f={false} /><Line d={`M${42 + 14.5 * 18} 12V${18 + 4 * 18}`} color={HOT} dash /><Line d={`M36 ${18 + 4.5 * 18}H${42 + 14 * 18}`} color={HOT} dash /><Note x={42 + 14.5 * 18} y={164} color={HOT} size={13}>group 15</Note><Note x={26} y={18 + 4.5 * 18 + 5} color={HOT}>5</Note></>}
    </Stage>
  ),
  "not-in-the-expected-order": (p) => (
    <Stage {...p} label="The outer electrons of carbon, nitrogen and oxygen" height={176} answer="A half-full p shell holds well: C < O < N">
      {(t, done) => [["C", 2, "1086"], ["N", 3, "1402"], ["O", 4, "1314"]].map(([name, n, v], i) => <g key={name}><Boxes x={28 + i * 126} y={100} orbitals={3} n={n} s={26} name="2p" color={done && name === "N" ? GOOD : HOT} /><Boxes x={54 + i * 126} y={50} orbitals={1} n={2} s={26} color={LINE} /><Note x={67 + i * 126} y={26} color={INK}>{name}</Note>{done && <Note x={67 + i * 126} y={158} color={name === "N" ? GOOD : undefined}>{v}</Note>}</g>)}
    </Stage>
  ),
  "who-loves-electrons-most": (p) => (
    <Stage {...p} label="Chlorine, fluorine, oxygen and sulfur take up an electron" height={190} answer="In small fluorine the electrons stand too close: Cl">
      {(t, done) => done ? bars([[349, "349", GOOD, "Cl"], [328, "328", LINE, "F"], [141, "141", LINE, "O"], [200, "200", LINE, "S"]], 0.34, { x: 60, y: 160 }) : [["Cl", [2, 8, 7], 17], ["F", [2, 7], 9], ["O", [2, 6], 8], ["S", [2, 8, 6], 16]].map(([name, shells, z], i) => <g key={name}><Shells x={56 + i * 96} y={76} z={z} shells={shells} r0={16} step={13} /><Note x={56 + i * 96} y={146} color={INK}>{name}</Note></g>)}
    </Stage>
  ),
  "the-second-electron-costs-more": (p) => (
    <Stage {...p} label="The shells of four elements after the loss of one electron" height={190} answer="Na⁺ must open its full shell: 4562 kJ/mol">
      {(t, done) => [["Mg⁺", [2, 8, 1], 12, "1451"], ["Al⁺", [2, 8, 2], 13, "1817"], ["Na⁺", [2, 8], 11, "4562"], ["Si⁺", [2, 8, 3], 14, "1577"]].map(([name, shells, z, v], i) => <g key={name}><Shells x={56 + i * 96} y={72} z={z} shells={shells} r0={16} step={13} hot={done && name === "Na⁺" ? GOOD : undefined} /><Note x={56 + i * 96} y={142} color={INK}>{name}</Note>{done && <Note x={56 + i * 96} y={168} color={name === "Na⁺" ? GOOD : undefined}>{v}</Note>}</g>)}
    </Stage>
  ),
  "does-the-electron-jump": (p) => (
    <Stage {...p} label="Sodium and chlorine as single atoms and as ions" seconds={3.4} height={186} answer="496 − 349 = 147 kJ/mol are missing">
      {(t, done) => { const s = done ? soft(clamp(t / 2.6)) : 0; const hop = [mix(134, 232, s), 74 - 34 * Math.sin(Math.PI * s)]; return <>{ball(90, 74, 34, done && s > 0 ? "Na⁺" : "Na", HOT)}{ball(276, 74, 34, s === 1 ? "Cl⁻" : "Cl")}<circle cx={hop[0]} cy={hop[1]} r="5" fill={GOOD} /><Note x={90} y={134}>+496</Note><Note x={276} y={134}>−349</Note>{done && s === 1 && <Note x={184} y={164} color={GOOD} size={16}>+147</Note>}</>; }}
    </Stage>
  ),
  "seen-from-the-outside": (p) => (
    <Stage {...p} label="A nitrogen atom with the electrons 2 and 5" height={186} answer="7 − 4·0.35 − 2·0.85 = 3.9">
      {(t, done) => <><Shells x={110} y={88} z={7} shells={[2, 5]} r0={26} step={34} hot={done ? LINE : undefined} /><circle cx={110 + 60 * Math.cos(1)} cy={88 + 60 * Math.sin(1)} r="6" fill={GOOD} />{done ? <Stack x={250} y={166} w={52} k={20} parts={[[3.9, "3.9", GOOD], [1.4, "4·0.35", LINE], [1.7, "2·0.85", HOT]]} /> : <Stack x={250} y={166} w={52} k={20} parts={[[7, "7+", HOT]]} />}</>}
    </Stage>
  ),
  "which-electron-goes-first": (p) => (
    <Stage {...p} label="The charge 26 of iron and what a 4s and a 3d electron feel of it" height={190} answer="4s: 26 − 22.25 = 3.75, 3d: 26 − 19.75 = 6.25">
      {(t, done) => <>{[["4s", 3.75, 22.25, HOT], ["3d", 6.25, 19.75, GOOD]].map(([name, z, hide, color], i) => <g key={name}><Stack x={90 + i * 150} y={160} w={64} k={5.2} parts={done ? [[z, `${z}`, color], [hide, "hidden", LINE]] : [[26, "26+", LINE]]} /><Note x={122 + i * 150} y={180} color={INK}>{name}</Note></g>)}</>}
    </Stage>
  ),
  "twins-in-the-table": (p) => (
    <Stage {...p} label="Zirconium and hafnium in the table of the elements" height={206} answer="14 f electrons, 14 more protons: Hf shrinks">
      {(t, done) => <Elements x={40} y={6} on={{ 40: ["Zr", HOT], 72: ["Hf", HOT], ...(done ? Object.fromEntries(range(14).map((i) => [57 + i, ["", GOOD]])) : {}) }} />}
    </Stage>
  ),
  "reading-four-pairs-of-numbers": (p) => (
    <Stage {...p} label="First and second ionisation energies of four elements" height={176} answer="P-3, Q-1, R-4, S-2">
      {(t, done) => <Rows x={[40, 170, 310]} y={40} step={34} size={15} rows={[["P", "520 → 7300", "Li"], ["Q", "419 → 3051", "K"], ["R", "1681 → 3374", "F"], ["S", "738 → 1451", "Mg"]].map(([a, b, c]) => [a, b, done ? c : "?"])} />}
    </Stage>
  ),
  "both-acid-and-base": (p) => (
    <Stage {...p} label="Eight oxides" height={150} answer="BeO, Al₂O₃, ZnO, SnO₂, PbO: five">
      {(t, done) => ["BeO", "MgO", "Al₂O₃", "ZnO", "CaO", "SnO₂", "PbO", "CO₂"].map((name, i) => { const both = done && [0, 2, 3, 5, 6].includes(i); return <g key={name}><rect x={30 + (i % 4) * 88} y={26 + Math.floor(i / 4) * 54} width="76" height="42" rx="6" stroke={both ? GOOD : LINE} strokeWidth={both ? 2.4 : 1.8} fill="var(--bg-tertiary)" /><Note x={68 + (i % 4) * 88} y={52 + Math.floor(i / 4) * 54} color={both ? GOOD : INK}>{name}</Note></g>; })}
    </Stage>
  ),
  "electronegativity-from-bonds": (p) => (
    <Stage {...p} label="The bond energies 436, 155 and 565" height={190} answer="√269.5·0.102 = 1.7: χ(F) = 3.9">
      {(t, done) => <>{bars([[436, "436", LINE, "H–H"], [155, "155", LINE, "F–F"], [565, "565", HOT, "H–F"]], 0.22, { x: 60, y: 156, step: 90 })}{done && <><Line d={`M54 ${156 - 295.5 * 0.22}H296`} color={GOOD} dash /><Size from={[302, 156 - 295.5 * 0.22]} to={[302, 156 - 565 * 0.22]} gap={-8} color={GOOD}>269.5</Size></>}</>}
    </Stage>
  ),
  "twelve-in-a-row": (p) => (
    <Plot {...p} label="First ionisation energies of twelve consecutive elements: small dips after 2, 7 and 10, highest at 5, lowest at 6" x={[0.4, 12.8]} y={[0, 2350]} zero={[0.4, 0]} names={["", "energy"]} xt={range(12).map((i) => i + 1)} yt={[]} curves={[[steps([1086, 1402, 1314, 1681, 2081, 496, 738, 578, 786, 1012, 1000, 1251]), { from: 1, to: 12 }]]} dots={[1086, 1402, 1314, 1681, 2081, 496, 738, 578, 786, 1012, 1000, 1251].map((v, i) => [i + 1, v])} answer="C, N, O, F, Ne, Na, Mg, Al … : all four are true" then={{ dots: [[5, 2081, "Ne", 10, 4, "start", GOOD], [6, 496, "Na", 0, 20, "middle", GOOD], [2, 1402, "N", 0, -10, "middle", GOOD], [7, 738, "Mg", 0, -10, "middle", GOOD]] }} />
  ),
  "two-metals-two-favourites": (p) => (
    <Stage {...p} label="The sums of the ionisation energies of nickel and platinum" height={196} answer="Two electrons: Ni is cheaper. Four: Pt (9.36 < 11.29)">
      {(t, done) => <>{[["Ni", 2.49, 8.8, "11.29"], ["Pt", 2.66, 6.7, "9.36"]].map(([name, a, b, sum], i) => <g key={name}><Stack x={90 + i * 140} y={164} w={70} k={11.4} parts={[[a, a.toFixed(2), done && !i ? GOOD : HOT], [b, b.toFixed(2), LINE]]} /><Note x={125 + i * 140} y={184} color={INK}>{name}</Note>{done && <Note x={125 + i * 140} y={156 - (a + b) * 11.4} color={i ? GOOD : undefined}>{sum}</Note>}</g>)}</>}
    </Stage>
  ),
  "rules-and-exceptions": (p) => (
    <Stage {...p} label="Aluminium, gallium, tin and lead in the table" height={196} answer="R is false: it falls from top to bottom">
      {(t, done) => <><Elements x={42} y={14} f={false} on={{ 13: ["Al", HOT], 31: ["Ga", HOT], 50: ["Sn", INK], 82: ["Pb", INK] }} />{done && <><Line d="M380 24V140" color={BAD} w={2.4} /><path d="M375 132L380 142L385 132" stroke={BAD} strokeWidth="2.4" /><Note x={340} y={166} color={BAD} size={13}>χ falls</Note></>}</>}
    </Stage>
  ),
  "going-down-one-shell": (p) => (
    <Stage {...p} label="The ions Mg⁺ and Na⁺ with their shells" height={186} answer="Both true: Na⁺ has only the full shell left">
      {(t, done) => <>{[["Mg⁺", 12, [2, 8, 1], "1451"], ["Na⁺", 11, [2, 8], "4562"]].map(([name, z, shells, v], i) => <g key={name}><Shells x={110 + i * 180} y={80} z={z} shells={shells} r0={20} step={20} hot={done ? GOOD : undefined} /><Note x={110 + i * 180} y={160} color={INK}>{name}</Note>{done && <Note x={110 + i * 180} y={180} color={i ? GOOD : undefined} size={13}>{v} kJ/mol</Note>}</g>)}</>}
    </Stage>
  ),
  "magnesium-takes-in-energy": (p) => (
    <Stage {...p} label="50 kJ for one gram of magnesium vapour" height={190} answer="50 − 30.8 = 19.2 kJ for 1450: 0.0132/0.0417 = 32%">
      {(t, done) => <><Stack x={90} y={160} w={90} k={2.5} parts={done ? [[30.8, "30.8: Mg⁺", LINE], [19.2, "19.2: Mg²⁺", GOOD]] : [[50, "50 kJ", HOT]]} />{done && <><Stack x={250} y={160} w={60} k={1.25} parts={[[68, "Mg⁺", LINE], [32, "Mg²⁺", GOOD]]} /><Note x={280} y={180} size={13}>atoms</Note></>}<Note x={135} y={180} size={13}>energy</Note></>}
    </Stage>
  ),
  "sharing-a-distance": (p) => (
    <Stage {...p} label="A sodium ion and a fluoride ion touch, 231 pm between their centres" height={196} answer="r₊ : r₋ = 4.85 : 6.85, so r₊ = 96 pm">
      {(t, done) => <>{done ? <>{ball(124, 84, 52, "Na⁺", HOT)}{ball(124 + 52 + 73, 84, 73, "F⁻")}<Size from={[124, 172]} to={[176, 172]} gap={14} color={GOOD}>96</Size><Size from={[176, 172]} to={[249, 172]} gap={14}>135</Size></> : <><Note x={124} y={54} color={HOT}>Na⁺</Note><Note x={249} y={54} color={INK}>F⁻</Note><Line d="M124 62V106M249 62V106" color={SOFT} /><Size from={[124, 128]} to={[249, 128]} gap={-13}>231 pm</Size></>}</>}
    </Stage>
  ),
  "fluorine-wins-anyway": (p) => (
    <Stage {...p} label="Three steps for fluorine and for chlorine: half the bond, electron gain, hydration" height={216} answer="−755 against −592: 163 kJ/mol more">
      {(t, done) => { const k = 0.19; const y0 = 44; return <>{[["F", [79, -328, -506], 40, GOOD], ["Cl", [121, -349, -364], 226, HOT]].map(([name, list, x, color]) => { let e = 0; return <g key={name}><Note x={x + 2} y={y0 + 20} color={INK}>{name}</Note><Line d={`M${x - 10} ${y0}H${x + 24}`} color={INK} />{done ? list.map((d, i) => { const from = y0 - e * k; e += d; const to = y0 - e * k; return <g key={i}><Jump x={x + 24 + i * 40} from={from} to={to} color={i === 2 ? color : LINE} /><Line d={`M${x + 14 + i * 40} ${to}h50`} color={i === 2 ? color : LINE} /><Note x={x + 30 + i * 40} y={(from + to) / 2 + (i ? 5 : -14)} at="start" size={12}>{d < 0 ? `−${-d}` : `+${d}`}</Note></g>; }) : <Note x={x + 60} y={y0 + 60}>{list.map((d) => (d > 0 ? `+${d}` : `−${-d}`)).join(", ")}</Note>}{done && <Note x={x + 126} y={y0 - e * k + 18} color={color}>−{-e}</Note>}</g>; })}</>; }}
    </Stage>
  ),
  "the-table-goes-on": (p) => (
    <Stage {...p} label="The subshells in the order of n + l after element 118" height={150} answer="118, then 8s² (119, 120), then 5g: 121">
      {(t, done) => <>{[["7p⁶", "118", LINE], ["8s²", "120", HOT], ["5g¹", "121", GOOD]].map(([name, z, color], i) => (done || i === 0) && <g key={name}><rect x={50 + i * 110} y="38" width="82" height="46" rx="6" stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={91 + i * 110} y={66} color={color === LINE ? INK : color}>{name}</Note><Note x={91 + i * 110} y={112} color={color === LINE ? undefined : color}>{z}</Note></g>)}{done ? [0, 1].map((i) => <To key={i} x={146 + i * 110} y={61} w={18} />) : <Note x={246} y={66}>5g: ?</Note>}</>}
    </Stage>
  ),
  "down-group-17": (p) => (
    <Stage {...p} label="The halide ions from fluoride to iodide" height={204} answer="A and C. Cl₂ has the strongest bond, F₂ oxidises best">
      {(t, done) => [["F⁻", 133, 158], ["Cl⁻", 181, 242], ["Br⁻", 196, 193], ["I⁻", 220, 151]].map(([name, r, bond], i) => <g key={name}>{ball(56 + i * 96, 50, done ? r * 0.17 : 26, name, done ? GOOD : LINE)}{done && <><rect x={38 + i * 96} y={160 - bond * 0.18} width="36" height={bond * 0.18} stroke={LINE} strokeWidth="1.6" fill={LINE} fillOpacity="0.2" /><Note x={56 + i * 96} y={154 - bond * 0.18} size={12}>{bond}</Note><Note x={56 + i * 96} y={178} size={13}>{["F₂", "Cl₂", "Br₂", "I₂"][i]}</Note></>}</g>)}
    </Stage>
  ),
  "four-energies-betray-an-element": (p) => (
    <Stage {...p} label="The first four ionisation energies of M: 578, 1817, 2745 and 11 577" height={196} answer="Three valence electrons: Al₂O₃, amphoteric">
      {(t, done) => <>{bars([[578, "578", done ? GOOD : LINE, "1"], [1817, "1817", done ? GOOD : LINE, "2"], [2745, "2745", done ? GOOD : LINE, "3"], [11577, "11 577", HOT, "4"]], 0.0114, { x: 40, y: 164, step: 66 })}{done && <><Atom x={336} y={80} name="Al" r={22} color={GOOD} /><Note x={336} y={124} color={GOOD}>Al³⁺</Note></>}</>}
    </Stage>
  ),
  "an-ionisation-energy-from-four-numbers": (p) => (
    <Stage {...p} label="The energies of the outer electrons of Be and of Be⁺" height={190} answer="2·12.93 − 17.99 = 7.9 eV">
      {(t, done) => <><Shells x={90} y={86} z={4} shells={[2, 2]} r0={24} step={26} /><Note x={90} y={156} color={INK}>Be</Note>{done ? <><Line d="M210 40H280" color={INK} w={2.4} /><Line d="M210 140H280" color={INK} w={2.4} /><Jump x={246} from={140} to={42} color={GOOD}>7.9 eV</Jump><Note x={200} y={45} at="end" size={13}>Be⁺ −17.99</Note><Note x={200} y={145} at="end" size={13}>Be −25.86</Note></> : <><Note x={210} y={70} at="start">each 1s hides 0.85</Note><Note x={210} y={100} at="start">the other 2s hides 0.35</Note></>}</>}
    </Stage>
  ),
  "one-universe-further": (p) => (
    <Stage {...p} label="The subshells in the order of n + l in a world with one more l" height={186} answer="8, 16, then 3s², 2d¹⁰, 3p⁶: 34">
      {(t, done) => [["1s", 2], ["1p", 8], ["2s", 10], ["2p", 16], ["3s", 18], ["2d", 28], ["3p", 34]].map(([name, sum], i) => { const noble = name[1] === "p"; return (done || i < 2) && <g key={name}><rect x={14 + i * 54} y="56" width="44" height="40" rx="5" stroke={done && noble ? GOOD : LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={36 + i * 54} y={81} color={INK}>{name}</Note>{done && <Note x={36 + i * 54} y={122} color={noble ? GOOD : undefined}>{sum}</Note>}</g>; })}
    </Stage>
  ),
};

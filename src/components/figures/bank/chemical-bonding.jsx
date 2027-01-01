import { Arrow, Dot, Line, Note } from "../kit";
import { Angle, Size } from "../things";
import { Atom, Mos, Orbital, Shape, Stairs, Struct, Tiles } from "../chem";
import { Levels, Jump } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, rad, range, soft } from "../math";

/** Names in a row before, shapes with their names after. */
const shapes = (list, { y = 82, s = 38, r = 11, gap = 96, x = 56, low = 156 } = {}) => list.map(([name, of, centre, ends, on, words, more = {}], i) => <g key={name}><Shape x={x + i * gap} y={y} of={of} centre={centre} ends={ends} s={s} r={r} {...more} /><Note x={x + i * gap} y={low} color={on ? GOOD : INK}>{name}</Note>{words && <Note x={x + i * gap} y={low + 20} size={13} color={on ? GOOD : undefined}>{words}</Note>}</g>);
const four = (name, n = 4) => range(n).map(() => name);
/** Two atoms with `n` lines between them. */
const pair = (x, y, a, b, n, d, r = 12, color = INK) => <g>{range(n).map((i) => <Line key={i} d={`M${x - d / 2} ${y + (i - (n - 1) / 2) * 6}h${d}`} color={color} w={2.2} />)}<Atom x={x - d / 2} y={y} name={a} r={r} /><Atom x={x + d / 2} y={y} name={b} r={r} /></g>;

export default {
  "the-strongest-bond": (p) => (
    <Stage {...p} label="Four molecules of two equal atoms" height={186} answer="N₂ has a triple bond: 110 pm, 945 kJ/mol">
      {(t, done) => [["O", 2, 121], ["F", 1, 142], ["N", 3, 110], ["Cl", 1, 199]].map(([name, n, d], i) => <g key={name}>{pair(110 + (i % 2) * 180, 50 + Math.floor(i / 2) * 76, name, name, done ? n : 0, done ? d * 0.45 : 60, 13)}<Note x={110 + (i % 2) * 180} y={82 + Math.floor(i / 2) * 76} size={13} color={done && n === 3 ? GOOD : undefined}>{done ? `${d} pm` : `${name}₂`}</Note></g>)}
    </Stage>
  ),
  "not-a-relative-of-nitrogen": (p) => (
    <Stage {...p} label="N₂ and four particles made of two atoms" height={186} answer="O₂⁺ has 8 + 8 − 1 = 15, the others 14">
      {(t, done) => <Rows x={[70, 150, 280]} y={34} step={31} size={15} on={(i) => done && i === 3} rows={[["N₂", "7 + 7", "14"], ["CN⁻", "6 + 7 + 1", "14"], ["CO", "6 + 8", "14"], ["O₂⁺", "8 + 8 − 1", "15"], ["NO⁺", "7 + 8 − 1", "14"]].map(([a, b, c], i) => [a, done || !i ? b : "", done || !i ? c : "?"])} />}
    </Stage>
  ),
  "flat-and-square": (p) => (
    <Stage {...p} label="Four particles with four partners each" seconds={6} height={186} answer="Two lone pairs face each other: XeF₄ is flat">
      {(t, done) => done ? shapes([["XeF₄", "octa", "Xe", [null, null, ...four("F")], true], ["SiF₄", "tetra", "Si", four("F")], ["SF₄", "bipy", "S", ["F", "F", null, "F", "F"]], ["BF₄⁻", "tetra", "B", four("F")]].map(([a, b, c, d, e]) => [a, b, c, d, e, "", { turn: (t * Math.PI) / 3 }])) : <Tiles y={70} list={[["XeF₄"], ["SiF₄"], ["SF₄"], ["BF₄⁻"]]} />}
    </Stage>
  ),
  "shorter-after-a-loss": (p) => (
    <Stage {...p} label="Four molecules lose one electron" height={196} answer="NO loses an electron that weakens the bond">
      {(t, done) => [["N₂", 10, false, "bonding"], ["NO", 11, false, "antibonding"], ["H₂", 0, false, "bonding"], ["C₂", 8, false, "bonding"]].map(([name, n, , words], i) => <g key={name}><Note x={62 + i * 94} y={22} color={done && i === 1 ? GOOD : INK}>{name}</Note>{name === "H₂" ? <>{[["σ*1s", 90], ["σ1s", 140]].map(([w, y]) => <g key={w}><Line d={`M${62 + i * 94 - 9} ${y}h18`} color={w.includes("*") ? LINE : INK} w={2.2} /><Note x={62 + i * 94 + 26} y={y + 4} size={11}>{w}</Note></g>)}{done && <><Arrow from={[246, 147]} to={[246, 132]} color={HOT} w={1.6} /><Arrow from={[254, 133]} to={[254, 148]} color={HOT} w={1.6} /></>}</> : <Mos x={62 + i * 94} y={150} step={36} names={i === 0} n={done ? n : 0} from={2} />}{done && <Note x={62 + i * 94} y={182} size={12} color={i === 1 ? GOOD : undefined}>{words}</Note>}</g>)}
    </Stage>
  ),
  "polar-bonds-no-dipole": (p) => (
    <Stage {...p} label="Four molecules with polar bonds" height={186} answer="Three equal arrows at 120° cancel: BF₃">
      {(t, done) => done ? shapes([["NF₃", "tetra", "N", [null, "F", "F", "F"], false, "0.23 D"], ["CHCl₃", "tetra", "C", ["H", "Cl", "Cl", "Cl"], false, "1.04 D"], ["SO₂", "flat", "S", [null, "O", "O"], false, "1.63 D"], ["BF₃", "flat", "B", ["F", "F", "F"], true, "0"]], { y: 76, low: 146 }) : <Tiles y={70} list={[["NF₃"], ["CHCl₃"], ["SO₂"], ["BF₃"]]} />}
    </Stage>
  ),
  "two-kinds-of-bonds": (p) => (
    <Stage {...p} label="The structure of tetracyanoethene" height={186} answer="1 in C=C and 2 in each C≡N: 1 + 4·2 = 9 π">
      {(t, done) => <Struct of={done ? "N*#C*C!(C*#N*)=C!(C*#N*)C*#N*" : "N#CC(C#N)=C(C#N)C#N"} x={200} y={92} k={33} size={16} />}
    </Stage>
  ),
  "five-regions-around-sulphur": (p) => (
    <Stage {...p} label="Four fluorides" seconds={6} height={186} answer="Four bonds and one lone pair: SF₄">
      {(t, done) => done ? shapes([["SiF₄", "tetra", "Si", four("F"), false, "4"], ["SF₄", "bipy", "S", ["F", "F", null, "F", "F"], true, "5"], ["BrF₅", "octa", "Br", ["F", null, ...four("F")], false, "6"], ["XeF₄", "octa", "Xe", [null, null, ...four("F")], false, "6"]].map(([a, b, c, d, e, f]) => [a, b, c, d, e, f, { turn: (t * Math.PI) / 3 }]), { y: 74, low: 146 }) : <Tiles y={70} list={[["SiF₄"], ["SF₄"], ["BrF₅"], ["XeF₄"]]} />}
    </Stage>
  ),
  "charge-on-the-ends-of-hcl": (p) => (
    <Stage {...p} label="Hydrogen chloride, 1.275 ångström long, with the dipole moment 1.03 D" height={186} answer="1.03 / (4.80·1.275) = 1.03/6.12 = 17%">
      {(t, done) => <><Line d="M130 60H270" color={INK} w={2.4} /><Atom x={130} y={60} name="H" r={17} /><Atom x={270} y={60} name="Cl" r={26} /><Size from={[130, 102]} to={[270, 102]} gap={14}>1.275 Å</Size><Note x={270} y={24} color={HOT}>−δ</Note><Note x={130} y={32} color={HOT}>+δ</Note>{done ? <><rect x="60" y="146" width="280" height="12" stroke={LINE} strokeWidth="1.6" /><rect x="60" y="146" width={280 * 0.168} height="12" fill={GOOD} /><Note x={60} y={176} at="start" color={GOOD} size={13}>1.03 D</Note><Note x={340} y={176} at="end" size={13}>6.12 D</Note></> : <Note x={200} y={160} color={INK}>1.03 D</Note>}</>}
    </Stage>
  ),
  "the-least-salt-like-salt": (p) => (
    <Stage {...p} label="A chloride ion beside K⁺, Na⁺, Mg²⁺ and Al³⁺" height={176} answer="Al³⁺ is small and pulls hardest at the cloud">
      {(t, done) => [["K⁺", 138, 0], ["Na⁺", 102, 3], ["Mg²⁺", 72, 9], ["Al³⁺", 54, 18]].map(([name, size, pull], i) => { const r = done ? size * 0.13 : 14; const x = 30 + i * 98; const d = done ? pull : 0; const c = x + 40; return <g key={name}><path d={`M${c - 21 - d} 80C${c - 21 - d} ${66 - d * 0.1} ${c - 10} 58 ${c} 58C${c + 13} 58 ${c + 22} 68 ${c + 22} 80C${c + 22} 92 ${c + 13} 102 ${c} 102C${c - 10} 102 ${c - 21 - d} ${94 + d * 0.1} ${c - 21 - d} 80Z`} fill={LINE} fillOpacity="0.2" stroke={LINE} strokeWidth="1.8" /><Note x={c + 2} y={85} size={13} color={INK}>Cl⁻</Note><circle cx={x} cy="80" r={r} fill={i === 3 && done ? GOOD : HOT} fillOpacity="0.9" /><Note x={x + 4} y={44} color={i === 3 && done ? GOOD : INK}>{name}</Note>{done && <Note x={x + 20} y={134} size={13} color={i === 3 ? GOOD : undefined}>{size} pm</Note>}</g>; })}
    </Stage>
  ),
  "how-many-right-angles": (p) => (
    <Stage {...p} label="SF₆, PF₅, BrF₅ and XeF₄" seconds={6} height={186} answer="P-4, Q-2, R-3, S-1">
      {(t, done) => done ? shapes([["SF₆", "octa", "S", four("F", 6), false, "4 + 4 + 4"], ["PF₅", "bipy", "P", four("F", 5), false, "3 + 3"], ["BrF₅", "octa", "Br", ["F", null, ...four("F")], false, "4 + 4"], ["XeF₄", "octa", "Xe", [null, null, ...four("F")], false, "4"]].map(([a, b, c, d, e, f]) => [a, b, c, d, e, f, { turn: (t * Math.PI) / 3 }]), { y: 74, low: 146 }) : <Tiles y={70} list={[["SF₆"], ["PF₅"], ["BrF₅"], ["XeF₄"]]} />}
    </Stage>
  ),
  "three-angles-at-nitrogen": (p) => (
    <Stage {...p} label="NO₂⁺, NO₂ and NO₂⁻" height={170} answer="None, one, two free electrons: 180° > 134° > 115°">
      {(t, done) => done ? [["NO₂⁺", 180, 0], ["NO₂", 134, 1], ["NO₂⁻", 115, 2]].map(([name, a, n], i) => { const [x, y, d] = [72 + i * 128, a === 180 ? 76 : 60, 44]; const [c, q] = [d * Math.sin(rad(a / 2)), d * Math.cos(rad(a / 2))]; return <g key={name}><Line d={`M${x - c} ${y + q}L${x} ${y}L${x + c} ${y + q}`} color={INK} w={2.4} /><Atom x={x - c} y={y + q} name="O" r={12} /><Atom x={x + c} y={y + q} name="O" r={12} /><Atom x={x} y={y} name="N" r={12} />{range(n).map((k) => <Dot key={k} x={x + (n === 1 ? 0 : k ? 6 : -6)} y={y - 23} r={3.4} color={HOT} />)}<Note x={x} y={124} color={INK}>{name}</Note><Note x={x} y={146} color={GOOD}>{a}°</Note></g>; }) : <Tiles y={66} x={54} cols={3} w={84} gap={20} list={[["NO₂⁺"], ["NO₂"], ["NO₂⁻"]]} />}
    </Stage>
  ),
  "how-many-are-polar": (p) => (
    <Stage {...p} label="Eight molecules" height={196} answer="NH₃, SO₂, SF₄ and ClF₃: 4">
      {(t, done) => done ? [["BF₃", "flat", "B", four("F", 3)], ["NH₃", "tetra", "N", [null, "H", "H", "H"], 1], ["CO₂", "line", "C", ["O", "O"]], ["SO₂", "flat", "S", [null, "O", "O"], 1], ["SF₄", "bipy", "S", ["F", "F", null, "F", "F"], 1], ["XeF₄", "octa", "Xe", [null, null, ...four("F")]], ["PCl₅", "bipy", "P", four("Cl", 5)], ["ClF₃", "bipy", "Cl", ["F", "F", "F", null, null], 1]].map(([name, of, centre, ends, on], i) => <g key={name}><Shape x={56 + (i % 4) * 96} y={42 + Math.floor(i / 4) * 94} of={of} centre={centre} ends={ends} s={27} r={9} /><Note x={56 + (i % 4) * 96} y={90 + Math.floor(i / 4) * 97} size={13} color={on ? GOOD : undefined}>{name}</Note></g>) : <Tiles y={44} list={[["BF₃"], ["NH₃"], ["CO₂"], ["SO₂"], ["SF₄"], ["XeF₄"], ["PCl₅"], ["ClF₃"]]} />}
    </Stage>
  ),
  "three-atoms-of-iodine": (p) => (
    <Stage {...p} label="The ion I₃⁻" height={166} answer="22 electrons − 2 bonds = 9 lone pairs">
      {(t, done) => <>{done && <Line d="M110 80H290" color={INK} w={2.6} />}{[110, 200, 290].map((x, i) => <g key={x}><Atom x={x} y={80} name="I" r={19} />{done && (i === 1 ? [90, 210, 330] : [90, 270, i ? 0 : 180]).map((a) => { const b = i === 1 && a !== 90 ? (a === 210 ? 246 : 294) : a; const [c, q] = [Math.cos(rad(b)), -Math.sin(rad(b))]; return [-5, 5].map((k) => <Dot key={`${a}${k}`} x={x + c * 31 - q * k} y={80 + q * 31 + c * k} r={3.2} color={GOOD} />); })}</g>)}<Note x={336} y={46} color={INK} size={16}>−</Note>{!done && <Note x={200} y={136}>3·7 + 1 electrons</Note>}</>}
    </Stage>
  ),
  "what-the-orbitals-tell": (p) => (
    <Stage {...p} label="The orbitals of B₂, C₂, O₂ and He₂⁺" height={196} answer="P, Q, S. O₂⁺ has the shorter bond">
      {(t, done) => <>{[["B₂", 6, false], ["C₂", 8, false], ["O₂", 12, true]].map(([name, n, heavy], i) => <g key={name}><Mos x={76 + i * 100} y={158} step={25} n={done ? n : 0} heavy={heavy} names={i !== 1} /><Note x={76 + i * 100} y={184} color={INK}>{name}</Note></g>)}<Note x={366} y={184} color={INK}>He₂⁺</Note>{[["σ1s", 158], ["σ*1s", 108]].map(([name, y], i) => <g key={name}><Line d={`M357 ${y}h18`} color={i ? LINE : INK} w={2.2} /><Note x={366} y={y - 14} size={12}>{name}</Note>{done && (i ? <Arrow from={[366, y + 7]} to={[366, y - 8]} color={GOOD} w={1.6} /> : <><Arrow from={[362, y + 7]} to={[362, y - 8]} w={1.6} /><Arrow from={[370, y - 7]} to={[370, y + 8]} w={1.6} /></>)}</g>)}</>}
    </Stage>
  ),
  "two-arrows-on-a-ring": (p) => (
    <Stage {...p} label="Chlorobenzene and ortho-dichlorobenzene" height={196} answer="2·1.5·cos 30° = 2.6 D">
      {(t, done) => { const cx = (x, y, two) => { const at = (a, k) => [x + k * Math.cos(rad(a)), y - k * Math.sin(rad(a))]; return <g><path d={`${range(6).map((i) => `${i ? "L" : "M"}${at(30 + i * 60, 36).join(" ")}`).join("")}Z`} stroke={INK} strokeWidth="2" /><circle cx={x} cy={y} r="21" stroke={INK} strokeWidth="1.6" />{(two ? [30, 90] : [90]).map((a) => <g key={a}><Line d={`M${at(a, 36).join(" ")}L${at(a, 56).join(" ")}`} color={INK} /><Note x={at(a, 68)[0]} y={at(a, 68)[1] + 5} color={INK}>Cl</Note><Arrow from={at(a, 4)} to={at(a, 54)} color={HOT} w={2.4} /></g>)}</g>; }; return <>{cx(100, 108)}{cx(270, 108, true)}<Note x={138} y={64} at="start" color={HOT}>1.5 D</Note>{done && <><Arrow from={[272, 105]} to={[272 + 87 * 0.5, 105 - 87 * 0.866]} color={GOOD} w={3} /><Note x={326} y={26} at="start" color={GOOD}>2.6 D</Note><Angle at={[270, 108]} from={30} to={90} r={16} gap={0} /></>}<Note x={100} y={172} size={13}>one</Note><Note x={270} y={172} size={13}>ortho</Note></>; }}
    </Stage>
  ),
  "the-angle-from-the-dipole": (p) => (
    <Stage {...p} label="A water molecule. Each bond contributes 1.50 D, the whole has 1.84 D" height={196} answer="cos(θ/2) = 1.84/3.00: θ = 104°">
      {(t, done) => { const a = done ? 52.2 : 60; const [c, q] = [Math.sin(rad(a)), Math.cos(rad(a))]; const [x, y] = [200, 62]; return <><Line d={`M${x - 90 * c} ${y + 90 * q}L${x} ${y}L${x + 90 * c} ${y + 90 * q}`} color={INK} w={2.4} /><Atom x={x} y={y} name="O" r={17} /><Atom x={x - 90 * c} y={y + 90 * q} name="H" r={12} /><Atom x={x + 90 * c} y={y + 90 * q} name="H" r={12} />{[-1, 1].map((k) => <g key={k}><Arrow from={[x + k * 72 * c + k * 14 * q, y + 72 * q - 14 * c]} to={[x + k * 24 * c + k * 14 * q, y + 24 * q - 14 * c]} color={HOT} /><Note x={x + k * (56 * c + 24)} y={y + 40 * q - 20} at={k < 0 ? "end" : "start"} color={HOT} size={13}>1.50 D</Note></g>)}<Arrow from={[x, 168]} to={[x, 110]} color={INK} w={2.8} /><Note x={x + 10} y={164} at="start" color={INK}>1.84 D</Note><Angle at={[x, y]} from={270 - a} to={270 + a} r={34} gap={0} color={done ? GOOD : undefined} /><Note x={x + 6} y={108} at="start" size={13} color={done ? GOOD : undefined}>{done ? "104°" : ""}</Note>{!done && <Note x={x - 12} y={114} color={INK}>θ</Note>}</>; }}
    </Stage>
  ),
  "an-ion-bound-more-strongly": (p) => (
    <Stage {...p} label="The energies of O₂, 2 O, O₂⁺ and O + O⁺" height={206} answer="498 + 1314 − 1165 = 647 kJ/mol">
      {(t, done) => { const h = (e) => 186 - e * 0.085; return <><Levels x={70} w={90} list={[[h(0), "O₂"], [h(498), "O + O"]]} /><Levels x={250} w={90} list={[[h(1165), "", "O₂⁺"], [h(1812), "", ""]]} /><Note x={346} y={h(1812) + 5} at="start" size={13}>O + O⁺</Note><Jump x={100} from={h(0)} to={h(498)}>498</Jump><Line d={`M160 ${h(498)}L250 ${h(1812)}M160 ${h(0)}L250 ${h(1165)}`} color={LINE} dash /><Note x={174} y={84} at="end" color={HOT} size={13}>+1314</Note><Note x={234} y={150} at="start" color={HOT} size={13}>+1165</Note>{done && <Jump x={300} from={h(1165)} to={h(1812)} color={GOOD}>647</Jump>}</>; }}
    </Stage>
  ),
  "four-partners-each": (p) => (
    <Stage {...p} label="A water molecule in ice with four neighbours" height={206} answer="(51 − 9)/2 = 21, each bond belongs to two">
      {(t, done) => { const water = (x, y, a, k) => { const at = (b, d) => [x + d * Math.cos(rad(b)), y - d * Math.sin(rad(b))]; return <g key={k}>{[a - 52, a + 52].map((b) => <g key={b}><Line d={`M${x} ${y}L${at(b, 21).join(" ")}`} color={INK} /><Atom x={at(b, 21)[0]} y={at(b, 21)[1]} name="H" r={6} /></g>)}<Atom x={x} y={y} name="O" r={11} /></g>; }; return <><g>{[[145, 157], [255, 157], [148, 45], [252, 45]].map(([x, y], i) => { const near = i < 2 ? 27 : 14; const d = Math.hypot(x - 200, y - 100); const far = i < 2 ? 14 : 27; const [u, v] = [(x - 200) / d, (y - 100) / d]; return <Line key={x + y} d={`M${200 + u * near} ${100 + v * near}L${x - u * far} ${y - v * far}`} color={done ? GOOD : HOT} dash w={2.4} />; })}</g>{water(200, 100, 270, 0)}{water(145, 157, 240, 1)}{water(255, 157, 300, 2)}{water(148, 45, 340, 3)}{water(252, 45, 200, 4)}{done ? <Note x={310} y={104} at="start" color={GOOD}>4/2 = 2</Note> : <><Note x={300} y={92} at="start">51 kJ/mol</Note><Note x={300} y={112} at="start" size={13}>(9: others)</Note></>}</>; }}
    </Stage>
  ),
  "empty-orbitals-help": (p) => (
    <Stage {...p} label="BF₃, N(SiH₃)₃ and N(CH₃)₃" height={186} answer="P, Q, R. Only N(CH₃)₃ keeps its pair as a base">
      {(t, done) => done ? <><Orbital x={66} y={78} kind="p" s={0.9} color={LINE} />{shapes([["BF₃", "flat", "B", ["F", "F", "F"], true, "F gives to B"], ["N(SiH₃)₃", "flat", "N", ["Si", "Si", "Si"], true, "pair goes to Si"], ["N(CH₃)₃", "tetra", "N", [null, "C", "C", "C"], false, "pair is free"]], { x: 66, gap: 134, y: 78, s: 44, low: 146 })}</> : <Tiles x={40} y={66} cols={3} w={96} gap={16} list={[["BF₃, BF₄⁻"], ["N(SiH₃)₃"], ["N(CH₃)₃"]]} />}
    </Stage>
  ),
  "same-shape-other-dipole": (p) => (
    <Stage {...p} label="NH₃ and NF₃, both with a lone pair" height={196} answer="NH₃ 1.47 D, NF₃ 0.23 D: II is true, I is false">
      {(t, done) => <>{shapes([["NH₃", "tetra", "N", [null, "H", "H", "H"]], ["NF₃", "tetra", "N", [null, "F", "F", "F"]]], { x: 110, gap: 180, y: 84, s: 50, low: 156 })}{done && <><Arrow from={[176, 118]} to={[176, 58]} color={GOOD} w={3} /><Note x={186} y={92} at="start" color={GOOD} size={13}>1.47</Note><Arrow from={[352, 74]} to={[352, 52]} color={HOT} /><Arrow from={[352, 84]} to={[352, 118]} color={LINE} /><Note x={360} y={66} at="start" size={12} color={HOT}>pair</Note><Note x={360} y={106} at="start" size={12}>bonds</Note></>}</>}
    </Stage>
  ),
  "same-shape-or-not": (p) => (
    <Stage {...p} label="Four pairs of particles" height={206} answer="C (both pyramids) and D (both straight)">
      {(t, done) => <>{[[["NO₂⁻", "flat", "N", [null, "O", "O"]], ["CO₂", "line", "C", ["O", "O"]]], [["ClO₃⁻", "tetra", "Cl", [null, "O", "O", "O"]], ["CO₃²⁻", "flat", "C", ["O", "O", "O"]]], [["SO₃²⁻", "tetra", "S", [null, "O", "O", "O"]], ["PCl₃", "tetra", "P", [null, "Cl", "Cl", "Cl"]]], [["ICl₂⁻", "line", "I", ["Cl", "Cl"]], ["XeF₂", "line", "Xe", ["F", "F"]]]].map((two, i) => two.map(([name, of, centre, ends], k) => { const on = done && i > 1; return <g key={name}>{done ? <><Shape x={56 + i * 96} y={42 + k * 94} of={of} centre={centre} ends={ends} s={29} r={9} /><Note x={56 + i * 96} y={88 + k * 96} size={13} color={on ? GOOD : undefined}>{name}</Note></> : <><Note x={56 + i * 96} y={80 + k * 60} color={INK} size={16}>{name}</Note>{!k && <Note x={56 + i * 96} y={36}>{"ABCD"[i]}</Note>}</>}</g>; }))}</>}
    </Stage>
  ),
  "five-places-two-kinds": (p) => (
    <Stage {...p} label="Five places around an atom: two on the axis, three around it" seconds={6} live height={186} answer="All four are true">
      {(t, done) => done ? shapes([["PCl₅", "bipy", "P", four("Cl", 5), false, "219 and 204 pm"], ["PCl₃F₂", "bipy", "P", ["F", "F", "Cl", "Cl", "Cl"], false, "no dipole"], ["SF₄", "bipy", "S", ["F", "F", null, "F", "F"], false, "pair in the plane"]].map(([a, b, c, d, e, f]) => [a, b, c, d, e, f, { turn: (t * Math.PI) / 3 }]), { x: 68, gap: 132, y: 74, s: 46, low: 148 }) : <><Shape x={150} y={92} of="bipy" centre="" ends={["", "", "", "", ""]} s={62} r={12} turn={(t * Math.PI) / 3} color={{ centre: INK, "": HOT }} /><Note x={246} y={42} at="start" color={INK}>2 axial</Note><Note x={246} y={100} at="start" color={INK}>3 equatorial</Note></>}
    </Stage>
  ),
  "a-salt-nobody-has-seen": (p) => (
    <Stage {...p} label="The steps from sodium and chlorine to NaCl₂" height={206} answer="108 + 5058 + 242 − 698 − 2300 = +2410">
      {(t, done) => done ? <Stairs x={30} y={190} k={0.0305} w={56} end steps={[[108, "108"], [496, "496"], [4562, "4562"], [242, "242"], [-698, "−698"], [-2300, "−2300"]]} /> : <Rows x={[50, 270]} y={36} step={27} rows={[["Na: solid to gas", "108"], ["two ionisations", "496, 4562"], ["Cl₂ to 2 Cl", "242"], ["electron gain, twice", "−349"], ["lattice of NaCl₂", "−2300"]]} />}
    </Stage>
  ),
  "two-bonds-become-one-and-a-half": (p) => (
    <Plot {...p} label="The length of a nitrogen-oxygen bond: 136 pm for a single, 115 pm for a double bond" x={[0.8, 2.2]} y={[108, 142]} zero={[0.8, 108]} names={["bonds", "pm"]} xt={[1, 2]} yt={[115, 124, 136]} dots={[[1, 136], [2, 115]]} curves={[[(x) => 136 - 21 * (x - 1), { from: 1, to: 2 }]]} answer="1 + 12/21 = 1.6" then={{ drop: [[1.571, 124]], dots: [[1.571, 124, "1.6", 10, -8, "start", GOOD]] }} />
  ),
  "the-unpaired-ones": (p) => (
    <Stage {...p} label="Eight particles made of two atoms" height={186} answer="O₂, NO, B₂ and O₂⁻: 4">
      {(t, done) => <><Tiles y={30} gap={24} x={22} w={70} list={[["O₂", 2], ["O₂²⁻"], ["NO", 1], ["NO⁺"], ["N₂"], ["B₂", 2], ["CO"], ["O₂⁻", 1]].map(([name, n]) => [name, done && Boolean(n)])} />{done && [[0, 0, 2], [2, 0, 1], [1, 1, 2], [3, 1, 1]].map(([c, r, n]) => range(n).map((k) => <Arrow key={`${c}${r}${k}`} from={[57 + c * 94 + (k - (n - 1) / 2) * 10, 92 + r * 66]} to={[57 + c * 94 + (k - (n - 1) / 2) * 10, 76 + r * 66]} color={GOOD} w={2} />))}</>}
    </Stage>
  ),
  "neighbours-of-nitrogen": (p) => (
    <Stage {...p} label="Two NO molecules, each with one unpaired electron" seconds={3.4} height={176} answer="A, B, C. In O₂²⁻ all electrons are paired">
      {(t, done) => { const s = done ? soft(clamp(t / 2.4)) : 0; const d = mix(90, 34, s); return <>{s === 1 && <Line d="M170 76H230" color={GOOD} w={2.6} />}{[-1, 1].map((k) => { const x = 200 + k * d; return <g key={k}><Line d={`M${x} 73L${x + k * 38} 47M${x + k * 2} 79L${x + k * 41} 53`} color={INK} w={2.2} /><Atom x={x} y={76} name="N" r={15} /><Atom x={x + k * 40} y={50} name="O" r={15} />{s < 1 && <Dot x={x - k * 23} y={76} r={4} color={HOT} />}</g>; })}<Note x={200} y={134} color={s === 1 ? GOOD : INK}>{s === 1 ? "N₂O₂" : "NO + NO"}</Note></>; }}
    </Stage>
  ),
  "more-partners-shorter-bonds": (p) => (
    <Stage {...p} label="Four ions of chlorine and oxygen" height={186} answer="More double-bond share: 1, 1½, 1⅔, 1¾">
      {(t, done) => done ? shapes([["ClO⁻", "line", "Cl", ["O", undefined], false, "1"], ["ClO₂⁻", "tetra", "Cl", [null, null, "O", "O"], false, "1½"], ["ClO₃⁻", "tetra", "Cl", [null, "O", "O", "O"], false, "1⅔"], ["ClO₄⁻", "tetra", "Cl", ["O", "O", "O", "O"], true, "1¾"]], { y: 72, low: 146 }) : <Tiles y={70} list={[["ClO⁻"], ["ClO₂⁻"], ["ClO₃⁻"], ["ClO₄⁻"]]} />}
    </Stage>
  ),
  "shared-by-three": (p) => (
    <Stage {...p} label="Three p orbitals side by side in the allyl cation and two electrons" height={196} answer="2·(106.1 − 75) = 62 kJ/mol">
      {(t, done) => <>{done ? <><Levels x={60} w={70} list={[[60, "", ""]]} /><Levels x={210} w={70} list={[[20, "", "+106"], [90, "", "0"], [160, "", "−106"]]} color={INK} /><Line d="M60 139.5H130" color={INK} w={2.2} /><Note x={95} y={174} size={13}>C=C: −75</Note>{[[88, 139.5], [102, 139.5], [238, 160], [252, 160]].map(([x, y], i) => <Arrow key={x} from={i % 2 ? [x, y - 9] : [x, y + 9]} to={i % 2 ? [x, y + 9] : [x, y - 9]} color={i > 1 ? GOOD : HOT} w={2} />)}<Line d="M130 139.5L210 160" color={GOOD} dash /></> : <>{[110, 200, 290].map((x) => <Orbital key={x} x={x} y={84} kind="p" s={1.15} />)}<Line d="M110 84H290" color={INK} w={2.4} />{[["CH₂", 110], ["CH", 200], ["CH₂", 290]].map(([w, x]) => <Note key={x} x={x} y={150} color={INK}>{w}</Note>)}<Note x={340} y={50} color={INK} size={16}>+</Note><Note x={200} y={180} size={13}>2 π electrons</Note></>}</>}
    </Stage>
  ),
  "the-jump-of-the-electron": (p) => (
    <Stage {...p} label="A potassium atom flies towards a chlorine atom" seconds={4} height={186} answer="14.4/r = 4.34 − 3.61 = 0.73: r = 19.7 Å">
      {(t, done) => { const s = done ? clamp(t / 1.8) : 0; const j = done ? soft(clamp((t - 1.8) / 1)) : 0; const x = mix(60, 120, s); return <><Atom x={x} y={76} name="K" r={22} color={HOT} words={j > 0 ? "K⁺" : "K"} /><Atom x={318} y={76} name="Cl" r={19} words={j === 1 ? "Cl⁻" : "Cl"} />{!done && <Arrow from={[90, 76]} to={[124, 76]} color={INK} />}<Dot x={mix(x + 26, 291, j)} y={76 - 40 * Math.sin(Math.PI * j) - (j === 0 ? 14 : 0)} r={4.5} color={GOOD} />{done && s === 1 ? <Size from={[120, 124]} to={[318, 124]} gap={14} color={GOOD}>19.7 Å</Size> : <><Note x={60} y={128} size={13}>4.34 eV</Note><Note x={318} y={128} size={13}>3.61 eV</Note></>}</>; }}
    </Stage>
  ),
};

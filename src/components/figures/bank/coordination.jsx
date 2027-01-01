import { Arrow, Dot, Line, Note } from "../kit";
import { Atom, Shape, Splits, Struct, Tiles } from "../chem";
import { TINTS } from "../molecule";
import { Photon } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const six = (name) => range(6).map(() => name);
const RINGS = [[0, 2], [1, 4], [3, 5]];
/** Complexes in a row or a grid: [name, how the places stand, metal, ends, options of the shape, on, words]. */
const shapes = (list, { y = 74, s = 34, r = 9, gap = 96, x = 56, low = 72, cols = 9, step = 100, size = 13 } = {}) => list.map(([name, of, centre, ends, more = {}, on, words], i) => { const [a, b] = [x + (i % cols) * gap, y + Math.floor(i / cols) * step]; return <g key={i}><Shape x={a} y={b} of={of} centre={centre} ends={ends} s={s} r={r} {...more} /><Note x={a} y={b + low} color={on ? GOOD : INK} size={size}>{name}</Note>{words && <Note x={a} y={b + low + 20} size={13} color={on ? GOOD : undefined}>{words}</Note>}</g>; });
const ion = (x, y, name, color = HOT, r = 14) => <Atom key={`${x}${y}`} x={x} y={y} name={name} r={r} color={color} words={name} />;

export default {
  "two-hands-for-the-metal": (p) => (
    <Stage {...p} label="Ammonia, ethane-1,2-diamine, chloride and carbon monoxide" height={176} answer="Both nitrogen atoms hold the metal: a ring of five">
      {(t, done) => done ? <><Struct of="C1CN[M]N1" x={200} y={84} k={52} size={19} /></> : <>{[["N", 52], ["NCCN", 160], ["Cl", 268], ["[C]#O", 346]].map(([of, x], i) => <g key={of}>{i === 2 ? <Note x={x} y={86} color={INK} size={16}>Cl⁻</Note> : <Struct of={of} x={x} y={80} k={32} size={16} />}<Note x={x} y={140}>{"ABCD"[i]}</Note></g>)}</>}
    </Stage>
  ),
  "the-charge-of-the-whole": (p) => (
    <Stage {...p} label="A chromium ion with two oxalate ions and two water molecules" height={186} answer="+3 − 2·2 + 2·0 = −1">
      {(t, done) => <><Shape x={140} y={92} of="octa" centre="Cr" ends={six("O")} arms={[[2, 5], [3, 4]]} s={58} r={13} />{[["Cr³⁺", "+3", HOT], ["2 C₂O₄²⁻", "−4", INK], ["2 H₂O", "0", LINE]].map(([w, c, color], i) => <g key={w}><Note x={256} y={58 + i * 28} at="start" color={INK}>{w}</Note>{done && <Note x={346} y={58 + i * 28} at="start" color={color}>{c}</Note>}</g>)}{done && <Note x={346} y={150} at="start" color={GOOD} size={16}>−1</Note>}</>}
    </Stage>
  ),
  "from-the-name-to-the-formula": (p) => (
    <Stage {...p} label="Tetraammineaquachloridocobalt(III) chloride" height={186} answer="+3 − 1 = +2, so two Cl⁻ stand outside">
      {(t, done) => done ? <><Shape x={150} y={92} of="octa" centre="Co" ends={["Cl", "O", "N", "N", "N", "N"]} s={56} r={13} color={{ Cl: GOOD }} /><path d="M66 22H54V164H66M234 22H246V164H234" stroke={LINE} strokeWidth="2.2" /><Note x={258} y={34} at="start" color={INK}>2+</Note>{ion(300, 76, "Cl⁻", GOOD, 16)}{ion(300, 126, "Cl⁻", GOOD, 16)}</> : <Rows x={[60, 220]} y={42} step={30} rows={[["tetraammine", "4 NH₃"], ["aqua", "1 H₂O"], ["chlorido", "1 Cl⁻"], ["cobalt(III)", "Co³⁺"], ["chloride", "? Cl⁻"]]} />}
    </Stage>
  ),
  "what-falls-out-at-once": (p) => (
    <Stage {...p} label="Cobalt with six ligands, and silver ions" height={186} answer="[Co(NH₃)₅Cl]Cl₂: two Cl⁻ are free">
      {(t, done) => done ? <><Shape x={140} y={92} of="octa" centre="Co" ends={["Cl", "N", "N", "N", "N", "N"]} s={56} r={13} />{[70, 122].map((y) => <g key={y}>{ion(276, y, "Cl⁻", GOOD, 15)}{ion(304, y, "Ag", INK, 14)}</g>)}</> : <><Note x={130} y={74} color={INK} size={20}>CoCl₃·5 NH₃</Note><Note x={130} y={110}>six ligands on Co</Note><Note x={296} y={92} color={INK} size={17}>+ Ag⁺</Note></>}
    </Stage>
  ),
  "strong-ligands-make-pairs": (p) => (
    <Stage {...p} label="The five 3d electrons of Fe³⁺ between six cyanide ions" height={186} answer="One alone: √(1·3) = 1.73">
      {(t, done) => <><Shape x={96} y={92} of="octa" centre="Fe" ends={six("C")} s={50} r={12} /><Splits x={270} y={96} gap={104} n={done ? 5 : 0} low s={24} words={done ? "large" : ""} />{!done && <Note x={270} y={172} size={13}>5 electrons</Note>}</>}
    </Stage>
  ),
  "only-one-is-attracted": (p) => (
    <Stage {...p} label="Four complexes of nickel" height={196} answer="Weak Cl⁻, tetrahedral, d⁸: two alone">
      {(t, done) => done ? <>{shapes([["[NiCl₄]²⁻", "tetra", "Ni", range(4).map(() => "Cl"), {}, true, "2 alone"], ["[Ni(CN)₄]²⁻", "octa", "Ni", [undefined, undefined, "C", "C", "C", "C"], {}, false, "flat, 0"], ["Ni(CO)₄", "tetra", "Ni", range(4).map(() => "C"), {}, false, "d¹⁰, 0"], ["[Ni(dmg)₂]", "octa", "Ni", [undefined, undefined, "N", "N", "N", "N"], { arms: [[2, 5], [3, 4]] }, false, "flat, 0"]], { y: 72, s: 38, r: 11, low: 82 })}</> : <Tiles y={72} x={16} w={86} gap={8} size={13} list={[["[NiCl₄]²⁻"], ["[Ni(CN)₄]²⁻"], ["Ni(CO)₄"], ["[Ni(dmg)₂]"]]} />}
    </Stage>
  ),
  "how-many-co-fit": (p) => (
    <Stage {...p} label="A chromium atom with six outer electrons and carbon monoxide" seconds={3.6} height={186} answer="6 + 2·6 = 18">
      {(t, done) => { const n = done ? Math.min(6, Math.floor(t / 0.5)) : 0; return <><Shape x={130} y={92} of="octa" centre="Cr" ends={range(6).map((i) => (i < n ? "C" : undefined))} s={56} r={13} /><Note x={250} y={70} at="start" color={INK}>Cr: 6 e⁻</Note><Note x={250} y={98} at="start" color={HOT}>{done ? `${n} CO: ${2 * n} e⁻` : "each CO: 2 e⁻"}</Note>{n === 6 && <Note x={250} y={130} at="start" color={GOOD} size={16}>18</Note>}</>; }}
    </Stage>
  ),
  "metals-in-living-things": (p) => (
    <Stage {...p} label="Four substances and their metals" height={176} answer="P-2, Q-4, R-1, S-3">
      {(t, done) => <><Rows x={[36, 62]} y={42} step={34} size={15} rows={[["P", "chlorophyll"], ["Q", "haemoglobin"], ["R", "vitamin B₁₂"], ["S", "cis-platin"]]} />{["Mg", "Fe", "Co", "Pt"].map((m, i) => <Atom key={m} x={260} y={37 + i * 34} name={m} r={14} color={done ? GOOD : LINE} words={done ? m : "?"} />)}</>}
    </Stage>
  ),
  "which-ones-have-a-mirror-twin": (p) => { const N = six("N"); return (
    <Stage {...p} label="Seven complexes" height={216} answer="Without a mirror plane: 4 of 7">
      {(t, done) => done ? shapes([["Co(en)₃", "octa", "Co", N, { arms: RINGS }, true], ["cis-Cl₂", "octa", "Co", ["Cl", "N", "N", "Cl", "N", "N"], { arms: [[1, 4], [2, 5]] }, true], ["trans-Cl₂", "octa", "Co", ["Cl", "Cl", "N", "N", "N", "N"], { arms: [[2, 5], [3, 4]] }], ["Cr(ox)₃", "octa", "Cr", six("O"), { arms: RINGS }, true], ["fac", "octa", "Co", ["Cl", "N", "Cl", "Cl", "N", "N"]], ["Zn(en)₂", "tetra", "Zn", ["N", "N", "N", "N"], { arms: [[0, 1], [2, 3]] }], ["Co(edta)", "octa", "Co", ["O", "O", "N", "N", "O", "O"], { arms: [[0, 2], [2, 3], [1, 3], [2, 5], [3, 4]] }, true]], { cols: 4, s: 29, r: 8, y: 48, low: 56, step: 104 }) : <Tiles x={14} y={36} cols={3} w={118} gap={9} size={12} h={40} list={[["[Co(en)₃]³⁺"], ["cis-[Co(en)₂Cl₂]⁺"], ["trans-[Co(en)₂Cl₂]⁺"], ["[Cr(ox)₃]³⁻"], ["fac-[Co(NH₃)₃Cl₃]"], ["[Zn(en)₂]²⁺"], ["[Co(edta)]⁻"]]} />}
    </Stage>
  ); },
  "ligands-with-two-different-ends": (p) => (
    <Stage {...p} label="A glycinate ion holds with N and with O" height={196} answer="fac and mer, each with a mirror twin: 4">
      {(t, done) => done ? shapes([["fac", "octa", "Co", ["N", "O", "O", "O", "N", "N"], { arms: [[0, 2], [1, 4], [3, 5]] }, true, "2 twins"], ["mer", "octa", "Co", ["N", "N", "O", "O", "O", "N"], { arms: [[0, 2], [1, 4], [3, 5]] }, true, "2 twins"]], { x: 110, gap: 180, s: 52, r: 13, y: 78, low: 88, size: 15 }) : <><Struct of="C1C(=O)O[Co]N1" x={200} y={90} k={46} size={18} /></>}
    </Stage>
  ),
  "which-one-absorbs-the-shortest-wave": (p) => (
    <Stage {...p} label="Cobalt(III) with water, ammonia and cyanide" height={196} answer="The larger the gap, the shorter the wave: CN⁻">
      {(t, done) => [["[Co(H₂O)₆]³⁺", 50], ["[Co(NH₃)₆]³⁺", 76], ["[Co(CN)₆]³⁻", 116]].map(([w, gap], i) => <g key={w}><Splits x={70 + i * 130} y={96} gap={done ? gap : 0} n={done ? 6 : 0} low s={18} />{done && <Arrow from={[70 + i * 130, 96 + gap * 0.4 - 12]} to={[70 + i * 130, 96 - gap * 0.6 + 6]} color={i === 2 ? GOOD : LINE} w={1.8} />}<Note x={70 + i * 130} y={180} size={13} color={INK}>{w}</Note></g>)}
    </Stage>
  ),
  "energy-from-a-colour": (p) => (
    <Stage {...p} label="The one electron of Ti³⁺ takes in light of 498 nm" seconds={3} height={186} answer="Δ = 0.1196/498·10⁹ = 240 kJ, 0.4·240 = 96">
      {(t, done) => { const s = done ? go(t, 0.9, 1.5) : 0; const [a, b] = [96 + 44, 96 - 66]; return <>{[-1, 0, 1].map((k) => <Line key={k} d={`M${240 + k * 34 - 13} ${a}h26`} color={INK} w={2.4} />)}{[-0.5, 0.5].map((k) => <Line key={k} d={`M${240 + k * 34 - 13} ${b}h26`} color={INK} w={2.4} />)}<Line d="M170 96H310" color={LINE} dash /><Dot x={mix(206, 223, s)} y={mix(a - 7, b - 7, s)} r={5.5} color={GOOD} />{(!done || t < 1) && <Photon at={[done ? mix(70, 180, clamp(t)) : 90, 120]} dir={0} color={TINTS.green} />}{!done && <Note x={90} y={98} color={INK}>498 nm</Note>}{done && <><Arrow both from={[322, a]} to={[322, 96]} color={GOOD} w={1.8} /><Note x={332} y={124} at="start" color={GOOD}>96</Note><Arrow both from={[176, a]} to={[176, b]} color={LINE} w={1.8} /><Note x={166} y={76} at="end">240 kJ</Note></>}</>; }}
    </Stage>
  ),
  "shape-orbitals-electrons": (p) => (
    <Stage {...p} label="Four complexes" height={196} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => done ? shapes([["[Ni(CN)₄]²⁻", "octa", "Ni", [undefined, undefined, "C", "C", "C", "C"], {}, false, "dsp², 0"], ["[CoF₆]³⁻", "octa", "Co", six("F"), {}, false, "sp³d², 4"], ["[Co(NH₃)₆]³⁺", "octa", "Co", six("N"), {}, false, "d²sp³, 0"], ["[NiCl₄]²⁻", "tetra", "Ni", range(4).map(() => "Cl"), {}, false, "sp³, 2"]], { y: 72, s: 38, r: 11, low: 82 }) : <Tiles y={72} x={12} w={88} gap={8} size={13} list={[["[Ni(CN)₄]²⁻"], ["[CoF₆]³⁻"], ["[Co(NH₃)₆]³⁺"], ["[NiCl₄]²⁻"]]} />}
    </Stage>
  ),
  "three-water-molecules-too-many": (p) => (
    <Stage {...p} label="CrCl₃·6 H₂O gives one AgCl at once" height={186} answer="[CrCl₂(H₂O)₄]Cl·2 H₂O: 4 are bound">
      {(t, done) => done ? <><Shape x={130} y={92} of="octa" centre="Cr" ends={["Cl", "Cl", "O", "O", "O", "O"]} s={56} r={13} color={{ O: GOOD }} />{ion(268, 60, "Cl⁻", INK, 15)}<Note x={268} y={112}>2 H₂O</Note><Note x={268} y={132} size={13}>in the lattice</Note></> : <><Note x={130} y={90} color={INK} size={20}>CrCl₃·6 H₂O</Note><Note x={296} y={78} color={INK}>+ Ag⁺</Note><Note x={296} y={104}>1 AgCl</Note></>}
    </Stage>
  ),
  "four-corners-split-less": (p) => (
    <Stage {...p} label="The same ligands at six and at four corners" height={196} answer="Δt = 4/9 Δo: λ = 400·9/4 = 900 nm">
      {(t, done) => <>{done ? <><Splits x={100} y={86} gap={112} s={20} words="400 nm" /><Splits x={290} y={86} gap={50} tetra s={20} words="900 nm" /></> : <><Shape x={100} y={84} of="octa" centre="M" ends={six("A")} s={50} r={12} /><Shape x={290} y={84} of="tetra" centre="M" ends={range(4).map(() => "A")} s={50} r={12} /></>}<Note x={100} y={176} color={INK}>six: 400 nm</Note><Note x={290} y={176} color={done ? GOOD : INK}>four: {done ? "900 nm" : "?"}</Note></>}
    </Stage>
  ),
  "the-claw-wins": (p) => (
    <Stage {...p} label="Nickel with six ammonia molecules and with three claws" height={196} answer="−2.303·RT·(18.3 − 8.6) = −56 kJ/mol">
      {(t, done) => <>{shapes([["6 NH₃", "octa", "Ni", six("N"), {}, false, "log β = 8.6"], ["3 en", "octa", "Ni", six("N"), { arms: RINGS }, done, "log β = 18.3"]], { x: 100, gap: 200, s: 50, r: 12, y: 76, low: 86, size: 15 })}<Arrow from={[176, 78]} to={[224, 78]} color={done ? GOOD : LINE} />{done && <Note x={200} y={64} color={GOOD} size={13}>7 free from 4</Note>}</>}
    </Stage>
  ),
  "true-for-complexes": (p) => (
    <Stage {...p} label="NO₂⁻ can hold with N or with O" height={186} answer="P, Q and S. Zn²⁺ is d¹⁰: it gains nothing">
      {(t, done) => <>{["[ON(=O)]", "x"].map((k, i) => <g key={k}><Shape x={100 + i * 190} y={104} of="octa" centre="Co" ends={[i ? "O" : "N", "A", "A", "A", "A", "A"].map((n) => (n === "A" ? "" : n))} s={42} r={11} />{i ? <><Line d="M290 62L312 40M312 40L334 52" color={INK} /><Atom x={312} y={40} name="N" r={10} /><Atom x={334} y={54} name="O" r={10} /></> : <><Line d="M100 62L78 42M100 62L122 42" color={INK} /><Atom x={78} y={42} name="O" r={10} /><Atom x={122} y={42} name="O" r={10} /></>}{done && <Note x={100 + i * 190} y={174} color={GOOD}>{i ? "through O" : "through N"}</Note>}</g>)}</>}
    </Stage>
  ),
  "high-spin-or-low-spin": (p) => (
    <Stage {...p} label="Iron(II) with water, 124 kJ/mol, and with cyanide, 393 kJ/mol" height={206} answer="4 alone against none">
      {(t, done) => [["6 H₂O", 124, false], ["6 CN⁻", 393, true]].map(([w, gap, low], i) => <g key={w}><Splits x={90 + i * 196} y={104} gap={gap * 0.3} n={done ? 6 : 0} low={low} s={22} words={`${gap}`} /><Note x={90 + i * 196} y={190} color={INK}>{w}</Note></g>)}
    </Stage>
  ),
  "flat-or-tetrahedral": (p) => (
    <Stage {...p} label="A tetrahedral and a square planar complex MA₂B₂" seconds={6} live height={186} answer="All corners of a tetrahedron are neighbours">
      {(t) => shapes([["tetrahedral", "tetra", "M", ["A", "A", "B", "B"], { turn: (t * Math.PI) / 3 }], ["square planar", "octa", "M", [undefined, undefined, "A", "A", "B", "B"], { turn: (t * Math.PI) / 3 }]], { x: 110, gap: 180, s: 54, r: 14, y: 80, low: 88, size: 14 })}
    </Stage>
  ),
  "what-does-the-pairing-pay": (p) => (
    <Stage {...p} label="Six d electrons with the gap 393 kJ/mol" height={206} answer="2·393 − 2·210 = 366 kJ/mol">
      {(t, done) => [["high spin", false, "2 above"], ["low spin", true, "2 more pairs"]].map(([w, low, words], i) => <g key={w}><Splits x={100 + i * 190} y={92} gap={110} n={done ? 6 : 0} low={low} s={22} words={i ? "393" : ""} /><Note x={100 + i * 190} y={172} color={INK}>{w}</Note>{done && <Note x={100 + i * 190} y={194} size={13} color={i ? GOOD : undefined}>{words}</Note>}</g>)}
    </Stage>
  ),
  "two-two-and-two": (p) => (
    <Stage {...p} label="An octahedral complex with two A, two B and two C" height={176} answer="5 arrangements, one of them with a twin: 6">
      {(t, done) => done ? shapes([["all trans", "A", "A", "B", "B", "C", "C"], ["A trans", "A", "A", "B", "C", "B", "C"], ["B trans", "B", "B", "A", "C", "A", "C"], ["C trans", "C", "C", "A", "B", "A", "B"], ["all cis", "A", "B", "A", "C", "B", "C"]].map(([w, a, b, c, d, e, f], i) => [w, "octa", "M", [a, b, c, d, e, f], {}, i === 4, i === 4 ? "2 twins" : ""]), { x: 42, gap: 79, s: 30, r: 8.5, y: 70, low: 60 }) : <Shape x={200} y={90} of="octa" centre="M" ends={six("")} s={62} r={15} color={{ "": LINE }} />}
    </Stage>
  ),
  "longer-in-one-direction": (p) => (
    <Stage {...p} label="An octahedral complex that is stretched in one direction" seconds={3} height={186} answer="d⁹ and high-spin d⁴: one or three electrons above">
      {(t, done) => { const s = done ? go(t, 0.3, 2) : 0; return <><Shape x={90} y={92} of="octa" centre="M" ends={six("A")} s={48} r={11} long={1 + 0.35 * s} />{(done ? [["Cu²⁺", 9, 1], ["Ni²⁺", 8], ["Mn³⁺", 4, 1], ["Zn²⁺", 10]] : [["Cu²⁺", 0], ["Ni²⁺", 0], ["Mn³⁺", 0], ["Zn²⁺", 0]]).map(([w, n, on], i) => <g key={w}><Splits x={222 + (i % 2) * 110} y={48 + Math.floor(i / 2) * 84} gap={36} n={n} s={16} /><Note x={222 + (i % 2) * 110} y={88 + Math.floor(i / 2) * 84} size={13} color={on ? GOOD : INK}>{w}</Note></g>)}</>; }}
    </Stage>
  ),
  "the-metal-gives-something-back": (p) => (
    <Stage {...p} label="Three metals with six CO each, the charge goes from −1 over 0 to +1" height={186} answer="Mn⁺ gives least back: C–O stays strongest">
      {(t, done) => [["V", "−", 3], ["Cr", "0", 2], ["Mn", "+", 1]].map(([m, c, back], i) => { const y = 38 + i * 52; return <g key={m}><Note x={34} y={y + 5} color={INK}>{m}, {c}</Note><Atom x={100} y={y} name={m} r={15} /><Line d={`M115 ${y}H190`} color={INK} /><Atom x={200} y={y} name="C" r={12} />{(done ? range(i === 2 ? 3 : 2) : range(3)).map((k, _, all) => <Line key={k} d={`M212 ${y + (k - (all.length - 1) / 2) * 6}H${262}`} color={i === 2 && done ? GOOD : INK} />)}<Atom x={272} y={y} name="O" r={12} />{done && <><Arrow from={[122, y - 12]} to={[182, y - 12]} color={HOT} w={back * 1.5} /><Note x={300} y={y + 5} at="start" size={13} color={i === 2 ? GOOD : undefined}>{["1859", "2000", "2096"][i]} cm⁻¹</Note></>}</g>; })}
    </Stage>
  ),
  "six-places-pure-chance": (p) => (
    <Stage {...p} label="The first ligand and the sixth ligand" height={196} answer="K₁ ~ 6/1 and K₆ ~ 1/6: 36">
      {(t, done) => [["first step", 0], ["last step", 5]].map(([w, n], i) => <g key={w}><Shape x={110 + i * 180} y={80} of="octa" centre="M" ends={range(6).map((k) => (k < n ? "A" : ""))} s={50} r={12} color={{ "": "var(--bg-tertiary)" }} bond={LINE} /><Note x={110 + i * 180} y={162} color={INK}>{w}</Note>{done && <Note x={110 + i * 180} y={184} size={13} color={GOOD}>{i ? "1 free place, 6 can leave" : "6 free places, 1 can leave"}</Note>}</g>)}
    </Stage>
  ),
  "lines-of-evidence": (p) => (
    <Stage {...p} label="A 0.10 molal solution of PtCl₄·4 NH₃ freezes at −0.558 °C" height={186} answer="0.558/0.186 = 3 particles: only D">
      {(t, done) => done ? <><Shape x={130} y={92} of="octa" centre="Pt" ends={["Cl", "Cl", "N", "N", "N", "N"]} s={56} r={13} />{ion(268, 66, "Cl⁻", GOOD, 16)}{ion(268, 122, "Cl⁻", GOOD, 16)}<Note x={300} y={100} at="start">1 + 2 = 3</Note></> : <><Note x={130} y={90} color={INK} size={20}>PtCl₄·4 NH₃</Note><Note x={296} y={82} color={INK}>−0.558 °C</Note><Note x={296} y={106} size={13}>0.10 mol/kg</Note></>}
    </Stage>
  ),
  "three-faces-of-cobalt": (p) => (
    <Stage {...p} label="Three ions of cobalt(III)" height={196} answer="All four are true">
      {(t, done) => <>{shapes([["[CoF₆]³⁻", "octa", "Co", six("F")], ["[Co(NH₃)₆]³⁺", "octa", "Co", six("N")], ["[Co(en)₂Cl₂]⁺", "octa", "Co", done ? ["Cl", "N", "N", "Cl", "N", "N"] : six(""), done ? { arms: [[1, 4], [2, 5]] } : { color: { "": LINE } }]].map((one, i) => [...one.slice(0, 4), one[4] ?? {}, done, done ? ["4 alone", "0 alone", "cis: a twin"][i] : ""]), { x: 70, gap: 130, s: 44, r: 11, y: 76, low: 80 })}</>}
    </Stage>
  ),
  "two-tests-for-each-complex": (p) => (
    <Stage {...p} label="Six complexes" height={196} answer="Chiral and no electron alone: only two">
      {(t, done) => <Rows x={[24, 200, 300]} y={30} step={29} on={(i) => done && i < 2} rows={[["[Co(en)₃]³⁺", "chiral", "0 alone"], ["cis-[Co(en)₂Cl₂]⁺", "chiral", "0 alone"], ["trans-[Co(en)₂Cl₂]⁺", "mirror", "0 alone"], ["[Cr(C₂O₄)₃]³⁻", "chiral", "3 alone"], ["[Fe(CN)₆]⁴⁻", "mirror", "0 alone"], ["cis-[Pt(NH₃)₂Cl₂]", "mirror", "0 alone"]].map(([a, b, c]) => [a, done ? b : "?", done ? c : "?"])} />}
    </Stage>
  ),
  "six-different-ligands": (p) => (
    <Stage {...p} label="An octahedral complex with six different ligands" seconds={6} live height={186} answer="6! = 720 orders, 24 turns look the same: 30">
      {(t, done) => <><Shape x={140} y={92} of="octa" centre="M" ends={["1", "2", "3", "4", "5", "6"]} s={60} r={14} turn={(t * Math.PI) / 3} /><Note x={256} y={76} at="start" color={INK}>6 places</Note>{done && <><Note x={256} y={104} at="start">720 orders</Note><Note x={256} y={130} at="start">: 24 turns</Note></>}</>}
    </Stage>
  ),
  "above-the-straight-line": (p) => (
    <Plot {...p} label="Hydration enthalpies from Mn²⁺ to Zn²⁺, without crystal field on a straight line" x={[4.7, 10.4]} y={[2780, 3130]} zero={[4.7, 2780]} names={["d electrons", "−ΔH (kJ/mol)"]} xt={[[5, "Mn²⁺"], [8, "Ni²⁺"], [10, "Zn²⁺"]]} yt={[2841, 3045, 3086]} curves={[[(x) => 2841 + 40.8 * (x - 5), { from: 5, to: 10, color: LINE }]]} dots={[[5, 2841], [10, 3045], [8, 3086]]} answer="3086 − 2963 = 123 = 1.2·Δ: Δ = 102 kJ/mol" then={{ curves: [[[[8, 2963.4], [8, 3086]], { color: GOOD, w: 3, name: [[8, 3020], "123", -8, 4, "end"] }]] }} />
  ),
};

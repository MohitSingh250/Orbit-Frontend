import { Arrow, Dot, Line, Note } from "../kit";
import { Struct, Tube } from "../chem";
import { TINTS, hill } from "../molecule";
import { Choice, Fischer, Hexa, Route } from "../organic";
import { Levels, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const BR4 = range(16).map((n) => [8, 4, 2, 1].map((bit) => (n & bit ? 1 : 0))).filter((v) => { const w = [...v].reverse().map((b) => 1 - b); return v.join("") >= w.join(""); });

export default {
  "bromine-loses-its-colour": (p) => (
    <Stage {...p} label="Bromine in four liquids" seconds={2.6} height={176} answer="Only the C=C of cyclohexene takes Br₂ at once">
      {(t, done) => { const s = done ? go(t, 0.4, 2.2) : 0; return ["cyclohexane", "benzene", "cyclohexene", "toluene"].map((w, i) => <g key={w}><Tube x={52 + i * 99} y={126} w={42} h={102} level={0.62} color={TINTS.brown} deep={0.65 * (i === 2 ? 1 - s : 1)} /><Note x={52 + i * 99} y={154} color={i === 2 && done ? GOOD : INK}>{w}</Note></g>); }}
    </Stage>
  ),
  "how-much-hydrogen": (p) => (
    <Stage {...p} label="Hexa-1,5-diyne takes up hydrogen" height={146} answer="Two triple bonds, 2 H₂ each: 4 mol">
      {(t, done) => <Route y={70} k={27} steps={[["C#CCCC#C"], ["CCCCCC"]]} over={[[done ? "4 H₂" : "? H₂", "Pt"]]} />}
    </Stage>
  ),
  "find-the-end": (p) => (
    <Stage {...p} label="But-1-yne and but-2-yne" height={186} answer="Only H at the end of C≡C gives way to Ag⁺">
      {(t, done) => <><Choice y={38} low={60} k={30} list={[["C#CCC", done ? "" : "but-1-yne", done], ["CC#CC", done ? "" : "but-2-yne"]]} />{done && [100, 300].map((x, i) => <g key={x}><Tube x={x} y={156} w={38} h={76} level={0.62} color={LINE} deep={0.15} solid={i ? undefined : INK} /><Note x={x} y={178} color={i ? undefined : GOOD}>{i ? "nothing" : "white solid"}</Note></g>)}</>}
    </Stage>
  ),
  "only-one-acid-turns-around": (p) => (
    <Stage {...p} label="The two steps of the radical chain with HCl, HBr and HI" height={176} answer="Only HBr gives out energy twice">
      {(t, done) => <><Note x={176} y={34}>X• + C=C</Note><Note x={296} y={34}>R• + HX</Note>{[["HCl", "gives", "takes"], ["HBr", "gives", "gives"], ["HI", "takes", "gives"]].map(([w, a, b], i) => <g key={w}><Note x={70} y={70 + i * 36} color={done && i === 1 ? GOOD : INK} size={16}>{w}</Note>{[a, b].map((v, k) => <Note key={k} x={176 + k * 120} y={70 + i * 36} color={!done ? undefined : v === "takes" ? HOT : i === 1 ? GOOD : INK}>{done ? `${v} energy` : "?"}</Note>)}</g>)}</>}
    </Stage>
  ),
  "one-piece-only": (p) => (
    <Stage {...p} label="An alkene gives only acetone after ozonolysis" height={156} answer="Put the two C=O back together">
      {(t, done) => <Route y={72} k={30} steps={[[done ? "CC(C)=C(C)C" : "~alkene ?", "", done ? GOOD : undefined], ["CC(C)=O", done ? "2 of them" : ""]]} over={[["O₃", "Zn, H₂O"]]} low={56} />}
    </Stage>
  ),
  "number-against-reactivity": (p) => (
    <Stage {...p} label="Propane has six primary and two secondary H atoms" height={186} answer="7.6/(6 + 7.6) = 56%">
      {(t, done) => <><Struct of={done ? "CC*C" : "CCC"} x={100} y={76} k={42} size={17} /><Note x={100} y={132} color={INK}>6 H at the ends: 1 each</Note><Note x={100} y={156} color={INK}>2 H in the middle: 3.8 each</Note><Stack x={262} y={164} w={60} k={9.6} parts={done ? [[6, "6·1", LINE], [7.6, "2·3.8", GOOD]] : [[13.6, "?", LINE]]} /></>}
    </Stage>
  ),
  "cis-or-trans-at-will": (p) => (
    <Stage {...p} label="But-2-yne is reduced in two ways" height={186} answer="Lindlar: both H from one side. Sodium: trans">
      {(t, done) => <><Route x={6} w={388} y={48} k={27} show={done ? 9 : 1} steps={[["CC#CC"], ["CC=C\\C", "", GOOD]]} over={[["H₂, Lindlar"]]} arrow={96} /><Route x={6} w={388} y={132} k={27} show={done ? 9 : 1} steps={[["CC#CC"], ["CC=CC", "", GOOD]]} over={[["Na, NH₃"]]} arrow={96} /></>}
    </Stage>
  ),
  "one-product-only": (p) => (
    <Stage {...p} label="The three alkanes with the formula C₅H₁₂" height={156} answer="All 12 H atoms are alike">
      {(t, done) => <Choice y={64} low={66} k={34} ends={false} list={done ? [["C*C*C*CC", "3 products"], ["C*C*(C)C*C*", "4 products"], ["C*C(C)(C)C", "1 product", true]] : [["CCCCC", "A"], ["CC(C)CC", "B"], ["CC(C)(C)C", "C"]]} />}
    </Stage>
  ),
  "three-ways-to-add-water": (p) => (
    <Stage {...p} label="3,3-Dimethylbut-1-ene and four reagents" height={176} answer="P-2, Q-4, R-1, S-3">
      {(t, done) => done ? <Choice y={66} low={66} k={25} size={13} list={[["CC(O!)(C)C(C)C", "P: CH₃ moves"], ["CC(C)(C)C(O!)C", "Q"], ["CC(C)(C)CCO!", "R"], ["CC(C)(C)C(O!)CO!", "S"]]} /> : <><Struct of="CC(C)(C)C=C" x={104} y={86} k={38} size={16} /><Rows x={[206, 232]} y={46} step={30} rows={[["P", "H₂SO₄, dilute"], ["Q", "Hg(OAc)₂, then NaBH₄"], ["R", "B₂H₆, then H₂O₂"], ["S", "KMnO₄, cold"]]} /></>}
    </Stage>
  ),
  "bromine-and-the-trans-alkene": (p) => (
    <Stage {...p} label="Bromine adds to trans-but-2-ene" height={176} answer="Br from both sides (anti): only meso">
      {(t, done) => <><Struct of="CC=CC" x={64} y={84} k={29} size={14} />{done ? <><Struct of="CC1[Br+]C1C" x={196} y={84} k={29} size={14} color={HOT} /><Fischer x={326} y={86} top="CH₃" low="CH₃" step={32} sides={[["H", "Br"], ["H", "Br"]]} color={GOOD} /><Arrow from={[122, 84]} to={[146, 84]} color={LINE} /><Arrow from={[250, 84]} to={[274, 84]} color={LINE} /></> : <><Arrow from={[150, 84]} to={[230, 84]} color={LINE} /><Note x={190} y={74}>Br₂</Note><Note x={290} y={92} size={22}>?</Note></>}</>}
    </Stage>
  ),
  "one-long-molecule-from-a-ring": (p) => (
    <Stage {...p} label="Four alkenes: A 1-methylcyclohexene, B 3-methylcyclohexene, C methylidenecyclohexane, D 1,2-dimethylcyclopentene" height={p.done ? 206 : 146} answer="The ring opens at C=C: ketone here, aldehyde there">
      {(t, done) => <><Choice y={56} low={66} k={25} ends={false} list={[["CC1=CCCCC1", "A", done], ["CC1CCCC=C1", "B"], ["C=C1CCCCC1", "C"], ["CC1=C(C)CCC1", "D"]]} />{done && <Struct of="CC(=O*)CCCC[CHO]*" x={200} y={168} k={28} size={15} />}</>}
    </Stage>
  ),
  "cold-or-warm": (p) => { const [left, right] = [hill([[0, 11], [1.1, 14], [2.3, 6]]), hill([[0, 11], [1.6, 18.5], [3, 2.5]])]; return (
    <Plot {...p} label="The energy on the way from the cation to the two products" x={[-2.7, 3.4]} y={[0, 21]} zero={[-2.7, 0]} names={["", "energy"]} xt={[[-2.2, "3-bromobut-1-ene"], [0, "cation"], [2.2, "1-bromobut-2-ene"]]} yt={[]} dots={[[0, 11]]} answer="1,2 has the lower hill, 1,4 the deeper valley" then={{ curves: [[(x) => left(-x), { from: -2.3, to: 0, color: HOT, name: [-1.1, "cold", 0, -10, "middle"] }], [right, { from: 0, to: 3, color: GOOD, name: [1.6, "warm", 0, -10, "middle"] }]] }} />
  ); },
  "who-sends-whom-where": (p) => (
    <Stage {...p} label="Benzene rings with NO₂, Cl, OH and CH₃" height={176} answer="P-3, Q-2, R-4, S-1">
      {(t, done) => [["NO₂", [2, 4], "much slower"], ["Cl", [1, 3, 5], "slower"], ["OH", [1, 3, 5], "very fast"], ["CH₃", [1, 3, 5], "faster"]].map(([w, on, words], i) => <g key={w}><Hexa x={52 + i * 99} y={82} r={30} at={{ 0: w }} size={15} dots={done ? range(6).map((k) => (on.includes(k) ? (i ? GOOD : HOT) : null)) : undefined} /><Note x={52 + i * 99} y={146} color={done ? (i ? GOOD : HOT) : undefined}>{done ? words : "PQRS"[i]}</Note></g>)}
    </Stage>
  ),
  "in-which-order": (p) => (
    <Stage {...p} label="From benzene to 1-bromo-3-nitrobenzene" height={166} answer="NO₂ first: it sends Br to the meta place">
      {(t, done) => <Route y={76} k={27} low={66} steps={[["c1ccccc1"], done ? ["c1ccccc1[NO2]", "", GOOD] : ["~?"], ["c1cc(Br)cc([NO2])c1"]]} over={done ? [["HNO₃", "H₂SO₄"], ["Br₂", "FeBr₃"]] : []} />}
    </Stage>
  ),
  "not-the-chain-you-wanted": (p) => (
    <Stage {...p} label="Benzene, 1-chloropropane and aluminium chloride" height={166} answer="The cation moves its charge to the middle first">
      {(t, done) => done ? <Route y={76} k={26} steps={[["CC[CH2+]"], ["~CH₃–CH⁺–CH₃"], ["CC(C)c1ccccc1", "", GOOD]]} over={[["H moves"], ["C₆H₆"]]} /> : <><Struct of="c1ccccc1" x={70} y={80} k={30} /><Note x={122} y={86} size={20}>+</Note><Struct of="CCCCl" x={194} y={80} k={30} size={15} /><Arrow from={[266, 80]} to={[326, 80]} /><Note x={296} y={70}>AlCl₃</Note><Note x={356} y={87} size={22}>?</Note></>}
    </Stage>
  ),
  "no-hydrogen-no-oxidation": (p) => (
    <Stage {...p} label="Toluene, ethylbenzene, isopropylbenzene and tert-butylbenzene" height={156} answer="KMnO₄ needs an H atom next to the ring">
      {(t, done) => <Choice y={62} low={70} k={24} size={13} list={[[done ? "[CH3]*c1ccccc1" : "[CH3]c1ccccc1", done ? "3 H" : "A"], [done ? "CC*c1ccccc1" : "CCc1ccccc1", done ? "2 H" : "B"], [done ? "CC*(C)c1ccccc1" : "CC(C)c1ccccc1", done ? "1 H" : "C"], [done ? "CC!(C)(C)c1ccccc1" : "CC(C)(C)c1ccccc1", done ? "no H" : "D", done && HOT]]} />}
    </Stage>
  ),
  "which-form-wins": (p) => (
    <Stage {...p} label="cis- and trans-but-2-ene, 2.9 kJ/mol apart" height={176} answer="e^(2900/RT) = 3.2 to 1: 76%">
      {(t, done) => <><Struct of="CC=C\C" x={92} y={44} k={28} /><Struct of="CC=CC" x={222} y={92} k={28} /><Line d="M40 80H144" color={INK} w={2.4} /><Line d="M170 126H274" color={done ? GOOD : INK} w={2.4} /><Arrow from={[156, 80]} to={[156, 126]} color={HOT} w={1.8} /><Note x={148} y={112} at="end" color={HOT}>2.9 kJ/mol</Note><Note x={92} y={154}>cis</Note><Note x={222} y={154}>trans</Note><Stack x={308} y={148} w={48} k={1.2} parts={done ? [[76, "76%", GOOD], [24, "24%", LINE]] : [[100, "?", LINE]]} /></>}
    </Stage>
  ),
  "facts-about-alkynes": (p) => (
    <Stage {...p} label="Four statements about alkynes" height={196} answer="P and R. Water is the stronger acid">
      {(t, done) => <><Rows x={[20, 46, 212]} y={38} step={42} on={(i) => done && (i === 0 || i === 2)} rows={[["P", "HC≡CH + H₂O"], ["Q", "CH₃–C≡CH + H₂O"], ["R", "3 HC≡CH"], ["S", "HC≡CH or H₂O"]].map(([a, b], i) => [a, b, done ? ["→ CH₃CHO", "→ CH₃–CO–CH₃", "→", "pKₐ 25 and 15.7"][i] : "→ ?"])} />{done && <Struct of="c1ccccc1" x={262} y={117} k={17} color={GOOD} />}</>}
    </Stage>
  ),
  "peroxide-makes-the-difference": (p) => (
    <Stage {...p} label="Propene with a peroxide and with HBr or HCl" height={176} answer="Only HBr turns around. HCl adds as always">
      {(t, done) => <><Route y={44} k={30} show={done ? 9 : 1} steps={[["C=CC"], ["BrCCC", "", GOOD]]} over={[["HBr, peroxide"]]} /><Route y={122} k={30} show={done ? 9 : 1} steps={[["C=CC"], ["CC(Cl)C", "", HOT]]} over={[["HCl, peroxide"]]} /></>}
    </Stage>
  ),
  "bromine-is-choosy": (p) => (
    <Stage {...p} label="2-Methylbutane has 9 primary, 2 secondary and 1 tertiary H atom" height={196} answer="1600/(9 + 164 + 1600) = 90%">
      {(t, done) => <><Struct of={done ? "CC*(C)CC" : "CC(C)CC"} x={106} y={70} k={36} size={16} /><Rows x={[36, 96]} y={134} step={22} size={13} rows={[["9 H", "1 each"], ["2 H", "82 each"], ["1 H", "1600"]]} /><Stack x={246} y={178} w={58} k={0.088} parts={done ? [[1600, "1600", GOOD], [164, "2·82", HOT], [9, "", LINE]] : [[1773, "?", LINE]]} /></>}
    </Stage>
  ),
  "faster-at-every-place": (p) => (
    <Stage {...p} label="Toluene: each ortho place 42, each meta place 2.5, the para place 58" height={206} answer="(2·42 + 2·2.5 + 58)/6 = 24.5">
      {(t, done) => <><Hexa x={112} y={104} r={48} size={17} at={{ 0: "CH₃", 1: ["42", HOT], 5: ["42", HOT], 2: ["2.5", INK], 4: ["2.5", INK], 3: ["58", HOT] }} /><Hexa x={300} y={104} r={48} size={17} at={Object.fromEntries(range(6).map((i) => [i, "1"]))} />{done && <><Note x={112} y={202} color={GOOD}>147</Note><Note x={300} y={202} color={GOOD}>6</Note></>}</>}
    </Stage>
  ),
  "three-butenes-in-balance": (p) => (
    <Stage {...p} label="The energies of trans-but-2-ene, cis-but-2-ene and but-1-ene" height={196} answer="1/(1 + 0.43 + 0.08) = 66%">
      {(t, done) => <><Levels x={122} w={46} list={[[38, "but-1-ene", "8.3"], [114, "cis-but-2-ene", "2.8"], [152, "trans-but-2-ene", "0"]]} /><Note x={146} y={182}>kJ/mol</Note>{done && [[38, 5.4, "5%"], [114, 28.5, "29%"], [152, 66.1, "66%"]].map(([y, v, w], i) => <g key={w}><rect x="214" y={y - 9} width={v * 1.9} height="18" fill={i === 2 ? GOOD : HOT} fillOpacity="0.35" stroke={i === 2 ? GOOD : HOT} strokeWidth="1.6" /><Note x={222 + v * 1.9} y={y + 5} at="start" color={i === 2 ? GOOD : INK}>{w}</Note></g>)}</>}
    </Stage>
  ),
  "a-hydrocarbon-under-test": (p) => (
    <Stage {...p} label="A hydrocarbon C₆H₁₀ gives ethanal and glyoxal in the ratio 2 : 1" height={156} answer="CH₃CH= · =CH–CH= · =CHCH₃. B is false">
      {(t, done) => <Route y={72} k={26} steps={[[done ? "CC=CC=CC" : "~C₆H₁₀", "", done ? GOOD : undefined], ["C[CHO]", "2"], ["[OHC][CHO]", "1"]]} over={[["O₃", "Zn"], "+"]} arrow={30} />}
    </Stage>
  ),
  "what-rubber-is-made-of": (p) => (
    <Stage {...p} label="Rubber gives only one product after ozonolysis" height={186} answer="Join C=O to C=O: –CH₂–C(CH₃)=CH–CH₂–">
      {(t, done) => <>{done ? <Struct of="CC(C)=C\CCC(C)=C\CCC(C)=C\C" x={200} y={48} k={25} size={13} ends={false} turn={-32} color={GOOD} /> : <Note x={200} y={58} size={22}>rubber ?</Note>}<Arrow from={[200, 88]} to={[200, 116]} /><Note x={212} y={107} at="start">O₃, then Zn</Note><Struct of="CC(=O)CC[CHO]" x={200} y={150} k={28} size={15} /></>}
    </Stage>
  ),
  "eight-electrons-then-ten": (p) => (
    <Stage {...p} label="Cyclooctatetraene" height={176} answer="Bent like a tub with 8, flat with 10 electrons">
      {(t, done) => done ? <Route y={76} k={34} low={76} steps={[["C1=CC=CC=CC=C1", "8 π electrons, bent"], ["c1ccccccc1", "10 π electrons, flat, 2−", GOOD]]} over={[["2 K"]]} /> : <Struct of="C1=CC=CC=CC=C1" x={200} y={88} k={46} />}
    </Stage>
  ),
  "one-alkene-four-ways": (p) => (
    <Stage {...p} label="1-Methylcyclohexene and four reagents" height={176} answer="D is false: a ring opens into one chain">
      {(t, done) => done ? <><Struct of="CC(=O)CCCC[CHO]" x={346} y={64} k={18} size={13} turn={90} /><Note x={346} y={136} size={13}>D: one</Note><Choice w={300} y={64} low={72} k={24} size={13} list={[["C1CCCC(^O)C1_C", "A: trans", true], ["C1CCCC(^O)C1(^O)C", "B: same side", true], ["C1CCCCC1(Br)C", "C", true]]} /></> : <><Struct of="CC1=CCCCC1" x={100} y={88} k={36} size={16} /><Rows x={[208, 234]} y={48} step={30} rows={[["A", "B₂H₆, then H₂O₂"], ["B", "KMnO₄, cold"], ["C", "HBr, dark"], ["D", "O₃, then Zn"]]} /></>}
    </Stage>
  ),
  "the-methyl-group-moves": (p) => (
    <Stage {...p} label="3,3-Dimethylbut-1-ene and HBr" height={186} answer="A CH₃ group moves: the cation becomes tertiary">
      {(t, done) => done ? <><Route y={46} k={27} steps={[["CC(C)(C)C=C"], ["CC(C!)(C)[CH+]C"]]} over={[["H⁺"]]} /><Route y={132} k={27} steps={[["C[C+](C)C(C!)C"], ["CC(Br)(C)C(C)C", "", GOOD]]} over={[["Br⁻"]]} /></> : <Route y={92} k={36} size={16} show={1} steps={[["CC(C)(C)C=C"], ["CCC"]]} over={[["HBr, dark"]]} />}
    </Stage>
  ),
  "four-bromine-atoms-how-many-forms": (p) => (
    <Stage {...p} label="2,3,4,5-Tetrabromohexane" height={186} answer="(16 + 4)/2 = 10 patterns, two of them meso">
      {(t, done) => done ? BR4.map((v, i) => { const x = 36 + i * 36.5; const meso = v.join("") === [...v].reverse().join(""); return <g key={i}><Line d={`M${x} 26V150`} color={meso ? GOOD : LINE} />{v.map((b, k) => <g key={k}><Line d={`M${x - 11} ${46 + k * 28}H${x + 11}`} color={meso ? GOOD : LINE} /><Dot x={x + (b ? 11 : -11)} y={46 + k * 28} r={4.5} color={meso ? GOOD : HOT} /></g>)}{meso && <Note x={x} y={172} color={GOOD} size={13}>meso</Note>}</g>; }) : <Struct of="CC(Br)C(Br)C(Br)C(Br)C" x={200} y={94} k={38} size={16} />}
    </Stage>
  ),
  "how-stable-is-naphthalene": (p) => (
    <Stage {...p} label="The hydrogenation of naphthalene gives 336 kJ/mol, five single double bonds would give 600" height={206} answer="600 − 336 − 152 = 112 kJ/mol">
      {(t, done) => <><Struct of="c1ccc2ccccc2c1" x={70} y={82} k={28} /><Note x={70} y={144}>+ 5 H₂</Note><Stack x={166} y={184} w={62} k={0.27} parts={[[600, "5·120", LINE]]} /><Stack x={264} y={184} w={62} k={0.27} parts={done ? [[336, "336", LINE], [152, "152", HOT], [112, "112", GOOD]] : [[336, "336", LINE]]} /></>}
    </Stage>
  ),
};

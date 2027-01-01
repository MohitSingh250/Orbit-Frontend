import { Arrow, Dot, Line, Note } from "../kit";
import { Bubbles, Struct, To, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Choice, Fischer, Route } from "../organic";
import { Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));

export default {
  "an-alcohol-that-becomes-a-ketone": (p) => (
    <Stage {...p} label="Four alcohols C₄H₁₀O" height={146} answer="OH on a carbon with one H and two C">
      {(t, done) => <Choice y={62} low={64} k={27} list={[["CCCCO", "A"], [done ? "CCC*(O*)C" : "CCC(O)C", "B", done], ["CC(C)CO", "C"], ["CC(C)(C)O", "D"]]} />}
    </Stage>
  ),
  "stops-at-the-aldehyde": (p) => (
    <Stage {...p} label="From an alcohol over the aldehyde to the acid" height={146} answer="No water in CH₂Cl₂: PCC cannot go further">
      {(t, done) => <Route y={66} k={26} size={15} steps={[["CC[CH2OH]", "alcohol"], ["CC[CHO]", "aldehyde", done ? GOOD : undefined], ["CC[COOH]", "acid"]]} over={[[done ? "PCC" : "?"], [done ? "KMnO₄" : ""]]} low={48} arrow={50} />}
    </Stage>
  ),
  "silver-but-no-red": (p) => (
    <Stage {...p} label="Four aldehydes" height={p.done ? 206 : 146} answer="Fehling's solution is too weak for the ring">
      {(t, done) => <><Choice y={50} low={56} k={27} list={[["C[CHO]", "A"], ["c1ccccc1[CHO]", "B", done], ["CC[CHO]", "C"], ["~HCHO", "D"]]} />{done && <><Tube x={150} y={190} w={34} h={66} level={0.6} color={LINE} deep={0.75} /><Note x={176} y={164} at="start" color={INK}>silver</Note><Tube x={262} y={190} w={34} h={66} level={0.6} color={TINTS.blue} deep={0.6} /><Note x={288} y={164} at="start">stays blue</Note></>}</>}
    </Stage>
  ),
  "yellow-crystals": (p) => (
    <Stage {...p} label="Eight substances and the iodoform test" height={216} answer="CH₃–CO– or CH₃–CH(OH)–: five of them">
      {(t, done) => <Choice cols={4} y={42} step={106} low={50} k={24} size={13} list={[["~CH₃OH", "methanol"], ["CCO", "ethanol", done], ["CC(O)C", "propan-2-ol", done], ["CCC(=O)CC", "pentan-3-one"], ["CC(=O)c1ccccc1", "acetophenone", done], ["C[CHO]", "ethanal", done], ["CC[CHO]", "propanal"], ["CCC(=O)C", "butan-2-one", done]]} />}
    </Stage>
  ),
  "an-aldehyde-that-reacts-with-itself": (p) => (
    <Stage {...p} label="Four aldehydes with concentrated NaOH" height={156} answer="No H next to CHO: one gives H to the other">
      {(t, done) => done ? <Route y={70} k={23} size={13} low={60} steps={[["c1ccccc1[CHO]", "2 of them"], ["c1ccccc1[CH2OH]", "alcohol", GOOD], ["c1ccccc1[COO-]", "carboxylate", GOOD]]} over={[["NaOH"], "+"]} /> : <Choice y={62} low={64} k={27} list={[["c1ccccc1[CHO]", "A"], ["C[CHO]", "B"], ["CC[CHO]", "C"], ["CC(C)[CHO]", "D"]]} />}
    </Stage>
  ),
  "a-cho-group-for-phenol": (p) => (
    <Stage {...p} label="Phenol, chloroform and NaOH" height={156} answer=":CCl₂ goes beside O⁻, water turns it into CHO">
      {(t, done) => <Route y={76} k={32} size={16} show={done ? 9 : 1} steps={[["Oc1ccccc1"], ["Oc1ccccc1[CHO]*"]]} over={[["CHCl₃, NaOH", "then H⁺"]]} />}
    </Stage>
  ),
  "open-to-attack": (p) => (
    <Stage {...p} label="Acetone, ethanal, methanal and benzophenone" height={166} answer="Groups push electrons and stand in the way">
      {(t, done) => <><Choice y={66} low={74} k={26} size={14} list={[["CC(=O)C", done ? "3." : "acetone"], ["C[CHO]", done ? "2." : "ethanal"], ["C=O", done ? "1." : "methanal", done], ["O=C(c1ccccc1)c1ccccc1", done ? "4." : "benzophenone"]]} /></>}
    </Stage>
  ),
  "gas-or-no-gas": (p) => (
    <Stage {...p} label="Four substances with NaHCO₃ solution" seconds={4} height={186} answer="Three NO₂ groups make it a strong acid">
      {(t, done) => ["phenol", "ethanol", "C₆H₂(NO₂)₃OH", "4-methylphenol"].map((w, i) => { const x = 52 + i * 99; return <g key={w}><Tube x={x} y={130} w={42} h={104} level={0.6} color={i === 2 ? TINTS.yellow : LINE} deep={i === 2 ? 0.35 : 0.16} />{done && i === 2 && <Bubbles x={x} y={124} w={26} h={92} n={10} t={t} />}<Note x={x} y={156} color={INK} size={12}>{w}</Note><Note x={x} y={176} size={13} color={i === 2 && done ? GOOD : undefined}>{done ? (i === 2 ? "CO₂" : "no gas") : "ABCD"[i]}</Note></g>; })}
    </Stage>
  ),
  "an-alcohol-attacks-its-own-aldehyde": (p) => (
    <Stage {...p} label="5-Hydroxyhexanal closes to a ring" height={166} answer="Two stereocentres in the ring: 2·2 = 4">
      {(t, done) => <Route y={78} k={30} size={15} show={done ? 9 : 1} steps={[["CC(O!)CCC[CHO]"], ["CC*1CCCC*(O)O!1"]]} over={[["ring"]]} />}
    </Stage>
  ),
  "the-labelled-oxygen": (p) => (
    <Stage {...p} label="Acetic acid and ethanol with ¹⁸O in its OH group" height={156} answer="The acid loses its OH, the alcohol only H">
      {(t, done) => <><Route y={66} k={26} size={14} show={done ? 9 : 2} steps={[["CC(=O)O"], ["CC[OH]!"], ["CC(=O)O!CC"], ["~H₂O"]]} over={["+", ["H₂SO₄"], "+"]} /><Dot x={40} y={132} r={5} color={HOT} /><Note x={54} y={137} at="start">¹⁸O</Note></>}
    </Stage>
  ),
  "the-right-reducer": (p) => (
    <Stage {...p} label="Four reductions" height={186} answer="P-3, Q-4, R-2, S-1">
      {(t, done) => <Rows x={[20, 48, 236]} y={40} step={36} size={15} rows={[["P", "R–COOH → R–CH₂OH", "LiAlH₄"], ["Q", "R–COOR′ → R–CHO", "DIBAL-H, −78 °C"], ["R", "R–CO–R′ → R–CH₂–R′", "Zn(Hg), HCl"], ["S", "R–COCl → R–CHO", "H₂, Pd/BaSO₄"]].map(([a, b, c]) => [a, b, done ? c : "?"])} />}
    </Stage>
  ),
  "acid-or-base-decides": (p) => (
    <Stage {...p} label="2,2-Dimethyloxirane with methanol, in acid and with CH₃O⁻" height={196} answer="Acid: the fuller carbon. Base: the free one">
      {(t, done) => <><Route y={50} k={30} size={15} show={done ? 9 : 1} steps={[["C1OC1(C)C"], ["CC(O!C)(C)CO"]]} over={[["CH₃OH, H⁺"]]} arrow={86} /><Route y={144} k={30} size={15} show={done ? 9 : 1} steps={[["C1OC1(C)C"], ["CC(O)(C)CO!C"]]} over={[["CH₃O⁻"]]} arrow={86} /></>}
    </Stage>
  ),
  "a-diol-changes-its-shape": (p) => (
    <Stage {...p} label="2,3-Dimethylbutane-2,3-diol and hot acid" height={p.done ? 196 : 166} answer="Water leaves, one CH₃ moves over: a ketone">
      {(t, done) => done ? <><Route y={52} k={26} size={14} steps={[["CC(O)(C)C(O)(C)C"], ["C[C+](C)C(C!)(O)C"]]} over={[["H⁺", "−H₂O"]]} /><Route y={144} k={26} size={14} steps={[["C[C+](C)C(C!)(O)C"], ["CC(=O)C(C!)(C)C", "", GOOD]]} over={[["CH₃ moves", "−H⁺"]]} /></> : <Route y={78} k={34} size={16} show={1} steps={[["CC(O)(C)C(O)(C)C"], ["CCC"]]} over={[["H₂SO₄, heat"]]} />}
    </Stage>
  ),
  "lost-on-gentle-heating": (p) => (
    <Stage {...p} label="Four carboxylic acids" height={p.done ? 206 : 146} answer="C=O next but one to COOH helps CO₂ to leave">
      {(t, done) => <><Choice y={50} low={60} k={26} size={13} list={[["CCC[COOH]", "A"], ["CC(=O)C[COOH]", "B", done], ["CC(=O)CC[COOH]", "C"], ["c1ccccc1[COOH]", "D"]]} />{done && <Route y={164} k={26} steps={[["CC(=O)C[COOH]", "", GOOD], ["CC(=O)C"], ["~CO₂"]]} over={[["100 °C"], "+"]} />}</>}
    </Stage>
  ),
  "pushing-an-equilibrium": (p) => (
    <Stage {...p} label="1.0 mol of acetic acid and 2.0 mol of ethanol come to equilibrium" seconds={3} height={186} answer="0.845²/(0.155·1.155) = 4.0">
      {(t, done) => { const s = 0.845 * (done ? go(t, 0.3, 2.6) : 0); return [["acid", 1 - s], ["ethanol", 2 - s], ["ester", s, true], ["water", s]].map(([w, v, on], i) => <g key={w}><rect x={46 + i * 84} y={148 - v * 60} width="50" height={v * 60} fill={on ? GOOD : HOT} fillOpacity="0.3" stroke={on ? GOOD : HOT} strokeWidth="1.8" /><Line d={`M${40 + i * 84} 148h62`} color={LINE} /><Note x={71 + i * 84} y={140 - v * 60} color={on ? GOOD : INK} size={13}>{v < 0.005 ? "0" : v.toFixed(2)}</Note><Note x={71 + i * 84} y={170}>{w}</Note></g>); }}
    </Stage>
  ),
  "two-esters-one-clue": (p) => (
    <Stage {...p} label="An ester C₆H₁₂O₂ gives an acid B and an alcohol C" height={196} answer="Both have three C atoms, OH stands at the end">
      {(t, done) => <><Route y={56} k={24} size={13} steps={[[done ? "CCC(=O)OCCC" : "~C₆H₁₂O₂", "", done ? GOOD : undefined], [done ? "CC[COOH]" : "~B"], [done ? "CC[CH2OH]" : "~C"]]} over={[["H₂O"], "+"]} /><Route y={150} k={24} size={13} steps={[[done ? "CC[CH2OH]" : "~C"], [done ? "CC[COOH]" : "~B"]]} over={[["K₂Cr₂O₇"]]} /></>}
    </Stage>
  ),
  "cut-between-two-oxygens": (p) => (
    <Stage {...p} label="Glycerol and HIO₄" height={156} answer="Two C–C bonds between carbons with OH: 2">
      {(t, done) => <><Struct of="OCC(O)CO" x={done ? 116 : 200} y={76} k={done ? 38 : 46} size={17} />{done && <><Line d="M92 62L104 84M128 84L140 62" color={HOT} w={2.8} /><To x={236} y={78} w={40} /><Note x={330} y={56} color={INK}>H₂C=O</Note><Note x={330} y={82} color={INK}>HCOOH</Note><Note x={330} y={108} color={INK}>H₂C=O</Note></>}</>}
    </Stage>
  ),
  "how-many-change-places-with-d": (p) => (
    <Stage {...p} label="2-Methylcyclohexanone in D₂O" height={186} answer="Beside C=O: 1 H here and 2 H there">
      {(t, done) => <Struct of={done ? "CC*1CCCC*C1=O" : "CC1CCCCC1=O"} x={200} y={92} k={44} size={18} nums={done ? { 1: "1", 5: "2" } : {}} />}
    </Stage>
  ),
  "aldehyde-or-ketone-first": (p) => (
    <Stage {...p} label="Ethanal, propanone and HCN" height={156} answer="One CH₃ less: ethanal is faster">
      {(t, done) => <><Choice y={70} low={66} k={40} size={18} list={[["CC=O", done ? "faster" : "ethanal", done], ["CC(C)=O", done ? "slower" : "propanone"]]} /><Note x={200} y={36} color={HOT} size={16}>CN⁻</Note><Arrow from={[176, 40]} to={[136, 58]} color={HOT} /><Arrow from={[224, 40]} to={[262, 58]} color={HOT} /></>}
    </Stage>
  ),
  "with-too-much-formaldehyde": (p) => (
    <Stage {...p} label="Ethanal and methanal" height={186} answer="3 H atoms give 3 CH₂OH, a 4th reduces CHO">
      {(t, done) => done ? <Route y={92} k={27} size={14} low={76} steps={[["C[CHO]"], ["OCC(CO)(CO)[CHO]", "3 HCHO used"], ["OCC(CO)(CO)CO", "4 used", GOOD]]} over={[["3 HCHO"], ["1 HCHO"]]} /> : <Route y={92} k={30} size={15} steps={[["C[CHO]"], ["OCC(CO)(CO)CO"]]} over={[["? HCHO", "Ca(OH)₂"]]} />}
    </Stage>
  ),
  "a-greedy-reagent": (p) => (
    <Stage {...p} label="Methyl 4-hydroxybenzoate and CH₃MgBr" height={166} answer="1 for the H of OH, 2 for the ester">
      {(t, done) => <Route y={76} k={26} size={14} low={64} steps={[[done ? "O!c1ccc(C!(=O)OC)cc1" : "Oc1ccc(C(=O)OC)cc1", done ? "1 + 2" : "", undefined], ["Oc1ccc(C(C)(C)O)cc1"]]} over={[[done ? "3 CH₃MgBr" : "? CH₃MgBr", "then H₂O"]]} />}
    </Stage>
  ),
  "a-ring-closes-itself": (p) => (
    <Stage {...p} label="Hexane-2,5-dione and NaOH" height={156} answer="One end attacks the other: a ring of five">
      {(t, done) => <Route y={72} k={32} size={16} show={done ? 9 : 1} steps={[["C!C(=O)CCC(=O)C"], ["CC1=C!C(=O)CC1", "", undefined]]} over={[["NaOH, heat"]]} />}
    </Stage>
  ),
  "shapes-of-a-yellow-solid": (p) => (
    <Stage {...p} label="Dibenzylideneacetone, Ph is a benzene ring" height={166} answer="E,E and Z,Z and E,Z (= Z,E): 3">
      {(t, done) => done ? <Choice y={72} low={74} k={21} size={13} list={[["[Ph]C=CC(=O)C=C[Ph]", "E,E"], ["[Ph]C=CC(=O)C=C\\[Ph]", "E,Z"], ["[Ph]\\C=C\\C(=O)C=C\\[Ph]", "Z,Z"]]} /> : <Struct of="[Ph]C=CC(=O)C=C[Ph]" x={200} y={84} k={38} size={18} />}
    </Stage>
  ),
  "protect-it-first": (p) => (
    <Stage {...p} label="A keto ester becomes a keto alcohol" height={196} answer="Cover the ketone, reduce the ester, uncover">
      {(t, done) => done ? <><Route y={46} k={25} size={13} steps={[["CC(=O)CC(=O)OCC"], ["C1COC(C)(CC(=O)OCC)O1", "", HOT]]} over={[["glycol, H⁺"]]} /><Route y={146} k={25} size={13} steps={[["C1COC(C)(CCO)O1", "", HOT], ["CC(=O)CCO", "", GOOD]]} over={[["H⁺, H₂O"]]} /><Arrow from={[108, 88]} to={[108, 108]} color={LINE} /><Note x={120} y={103} at="start">LiAlH₄</Note></> : <Route y={96} k={27} steps={[["CC(=O)CC(=O)OCC"], ["CC(=O)CCO"]]} over={[["?"]]} />}
    </Stage>
  ),
  "what-is-a-fat-made-of": (p) => (
    <Stage {...p} label="A triglyceride: glycerol with three fatty acids" height={186} answer="M = 884: 0.862 g/254 per 1.00 g is 3 I₂">
      {(t, done) => <><Line d="M60 34V146" color={INK} w={3} />{range(3).map((r) => { const y = 40 + r * 50; const pts = range(15).map((i) => [96 + i * 15, y + (i % 2 ? -5 : 5)]); return <g key={r}><Line d={`M60 ${y}H76`} color={INK} /><Note x={84} y={y + 5} color={HOT} size={15}>O</Note><Line d={`M92 ${y}L${pts.map((v) => v.join(" ")).join("L")}`} color={INK} />{done && <Line d={`M${pts[7][0] + 1} ${pts[7][1] + 6}L${pts[8][0] - 1} ${pts[8][1] + 5}`} color={GOOD} w={3} />}<Line d={`M${pts[0][0] - 2} ${pts[0][1]}v-14M${pts[0][0] + 3} ${pts[0][1]}v-14`} color={HOT} w={1.8} /></g>; })}<Note x={352} y={92}>{done ? "3 C=C" : "?"}</Note></>}
    </Stage>
  ),
  "an-unknown-c4h8o": (p) => (
    <Stage {...p} label="A liquid C₄H₈O in two test tubes" height={186} answer="Butanone. A ketone gives no silver mirror">
      {(t, done) => <><Tube x={56} y={136} w={42} h={106} level={0.58} color={HOT} deep={0.6} /><Note x={56} y={160}>2,4-DNP</Note><Tube x={138} y={136} w={42} h={106} level={0.58} color={LINE} deep={0.16} solid={TINTS.yellow} /><Note x={138} y={160}>I₂, NaOH</Note>{done ? <><Struct of="CCC(C)=O" x={286} y={50} k={32} size={16} color={GOOD} /><Rows x={[196, 222]} y={104} step={22} size={13} on={(i) => i !== 1} rows={[["A", "attack from both sides"], ["B", "no CHO"], ["C", "C=O becomes CH₂"], ["D", "tertiary alcohol"]]} /></> : <Note x={280} y={92} color={INK} size={24}>C₄H₈O</Note>}</>}
    </Stage>
  ),
  "from-phenol-to-a-famous-tablet": (p) => (
    <Stage {...p} label="Phenol in two steps" height={166} answer="CO₂ goes beside OH. Then the OH is covered">
      {(t, done) => <Route y={74} k={27} size={14} low={72} show={done ? 9 : 1} steps={[["Oc1ccccc1", "phenol"], ["Oc1ccccc1[COOH]*", done ? "salicylic acid" : ""], ["CC(=O)Oc1ccccc1[COOH]", done ? "aspirin" : "", GOOD]]} over={[["CO₂", "NaOH"], ["Ac₂O"]]} />}
    </Stage>
  ),
  "building-a-ring-from-a-diester": (p) => (
    <Stage {...p} label="Diethyl malonate and 1,4-dibromobutane" height={p.done ? 196 : 146} answer="4 + 1 carbon atoms: a ring of five">
      {(t, done) => done ? <><Route y={46} k={23} size={13} steps={[["CCOC(=O)C!C(=O)OCC"], ["BrCCCCBr"]]} over={["+"]} /><Route y={144} k={24} size={13} steps={[["C1CCCC1!(C(=O)OCC)C(=O)OCC"], ["[HOOC]C1!CCCC1", "", GOOD]]} over={[["H₂O", "−CO₂"]]} /></> : <Route y={70} k={24} size={13} steps={[["CCOC(=O)CC(=O)OCC"], ["BrCCCCBr"]]} over={["+"]} />}
    </Stage>
  ),
  "reduced-but-how": (p) => (
    <Stage {...p} label="Butane-2,3-dione and NaBH₄" height={176} answer="Two of the four equal ways give meso: 50%">
      {(t, done) => done ? [[1, 0], [0, 1], [1, 1], [0, 0]].map((up, i) => <g key={i}><Fischer x={52 + i * 98} y={78} top="CH₃" low="CH₃" step={30} arm={14} size={13} sides={up.map((v) => (v ? ["H", "OH"] : ["HO", "H"]))} color={i > 1 ? GOOD : INK} /><Note x={52 + i * 98} y={162} color={i > 1 ? GOOD : undefined}>{["R,R", "S,S", "meso", "meso"][i]}</Note></g>) : <Struct of="CC(=O)C(=O)C" x={200} y={88} k={46} size={18} />}
    </Stage>
  ),
};

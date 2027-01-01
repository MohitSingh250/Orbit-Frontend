import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Atom, Crowd, Struct, To } from "../chem";
import { Choice, Hexa, Lead, Newman, Route, Walden } from "../organic";
import { Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** The four molecules of the picture "halide-four", with the places that they have there. */
const FOUR = [["M66.2 77L133.8 38M100 57.5L119.5 91.3M100 57.5L84 30", [78, 24], 0, 0], ["M137 46.4L107.5 45.7L85.3 13.6L48 24.7L47 63.7L69.1 95.8L106.5 84.7L107.5 45.7L83.8 76.7L47 63.7", [148, 51], 200, 0], ["M39 48L61.1 71.9L99.2 63.3L125.6 91.9L163.7 83.4L175.3 46.1L148.8 17.5L110.8 26L99.2 63.3M105.8 61.8L127.6 85.5M159.1 78.4L168.7 47.6M146.8 23.9L115.4 31", [30, 44], 0, 126], ["M45.3 58.2L81.1 43L112.3 66.4L140 54.6M47.5 63.6L80.3 49.7", [152, 55], 200, 126]];

export default {
  "halogen-on-the-double-bond": (p) => (
    <Stage {...p} label="Four chlorides" height={146} answer="Vinylic: Cl sits on a C=C carbon">
      {(t, done) => <Choice y={62} low={64} k={27} list={[["C=CCCl", "A"], ["ClCc1ccccc1", "B"], [done ? "C=C*Cl" : "C=CCl", "C", done], ["Clc1ccccc1", "D"]]} />}
    </Stage>
  ),
  "water-or-alcohol": (p) => (
    <Stage {...p} label="2-Bromopropane is heated with KOH in alcohol" height={146} answer="In alcohol OH⁻ takes H⁺: elimination">
      {(t, done) => <Route y={70} k={32} size={15} show={done ? 9 : 1} steps={[["CC(Br)C"], ["C=CC", "", GOOD]]} over={[["KOH, alcohol", "heat"]]} low={50} />}
    </Stage>
  ),
  "who-leaves-best": (p) => (
    <Stage {...p} label="The four halide ions" height={156} answer="I⁻ is the largest: the charge has most room">
      {(t, done) => [["F⁻", 133], ["Cl⁻", 181], ["Br⁻", 196], ["I⁻", 220]].map(([w, r], i) => <g key={w}><Atom x={52 + i * 98} y={70} name={w} words={w} r={done ? r * 0.2 : 28} color={done && i === 3 ? GOOD : HOT} />{done && <Note x={52 + i * 98} y={136} color={i === 3 ? GOOD : undefined}>{r} pm</Note>}</g>)}
    </Stage>
  ),
  "doubled-and-tripled": (p) => (
    <Stage {...p} label="CH₃Br doubled and OH⁻ tripled" seconds={5} live height={196} answer="2·3 = 6 times as many meetings">
      {(t, done) => <>{[[1, 1], [2, 3]].map(([a, b], i) => <g key={i}><rect x={36 + i * 180} y="20" width="148" height="112" rx="4" stroke={LINE} strokeWidth="2" /><Crowd x={38 + i * 180} y={22} w={144} h={108} n={3 * a} t={t} r={8} color={HOT} seed={2} /><Crowd x={38 + i * 180} y={22} w={144} h={108} n={3 * b} t={t * 1.2} r={5} color={INK} seed={5} /></g>)}<Dot x={86} y={160} r={7} color={HOT} /><Note x={100} y={165} at="start">CH₃Br</Note><Dot x={236} y={160} r={5} color={INK} /><Note x={250} y={165} at="start">OH⁻</Note>{done && <Note x={200} y={82} color={GOOD} size={15}>·6</Note>}</>}
    </Stage>
  ),
  "a-cation-helped-by-rings": (p) => (
    <Stage {...p} label="Three chlorides" height={166} answer="Each ring spreads the charge: two are best">
      {(t, done) => <Choice y={70} low={78} k={27} size={14} list={done ? [["[CH+](c1ccccc1)c1ccccc1", "1.", true], ["[CH2+]c1ccccc1", "2."], ["C[CH2+]", "3."]] : [["C(Cl)(c1ccccc1)c1ccccc1", "P"], ["ClCc1ccccc1", "Q"], ["CCCl", "R"]]} />}
    </Stage>
  ),
  "a-base-that-is-too-big": (p) => (
    <Stage {...p} label="2-Bromo-2-methylbutane and potassium tert-butoxide" height={166} answer="The big base only reaches H at the edge">
      {(t, done) => <Route y={78} k={32} size={15} show={done ? 9 : 1} steps={[["CC(Br)(C)CC"], ["C=C(C)CC", "", GOOD]]} over={[["(CH₃)₃CO⁻", "heat"]]} low={64} />}
    </Stage>
  ),
  "why-so-slow": (p) => (
    <Stage {...p} label="Chlorobenzene and OH⁻" height={176} answer="A lone pair of Cl joins the ring: C–Cl is stiff">
      {(t, done) => done ? <><Hexa x={90} y={92} r={36} at={{ 0: "Cl" }} size={16} /><To x={192} y={92} both w={44} /><g transform="translate(296 92)"><path d="M0 -36L31 -18V18L0 36L-31 18V-18ZM25 -13V13M-25 -13V13" stroke={INK} strokeWidth="2" /><path d="M-3 -36V-56M3 -36V-56" stroke={HOT} strokeWidth="2.2" /><Note x={0} y={-62} color={HOT} size={16}>Cl⁺</Note><Note x={0} y={54} color={HOT} size={16}>−</Note></g></> : <><Hexa x={250} y={96} r={40} at={{ 0: "Cl" }} size={17} /><Note x={92} y={102} color={HOT} size={20}>OH⁻</Note><Arrow from={[122, 96]} to={[178, 96]} color={LINE} /></>}
    </Stage>
  ),
  "pull-the-electrons-out": (p) => (
    <Stage {...p} label="Chlorobenzene with no, one or three nitro groups" height={186} answer="Three NO₂ groups hold the charge of the step">
      {(t, done) => [["A", {}], ["B", { 3: "NO₂" }], ["C", { 1: "NO₂", 3: "NO₂", 5: "O₂N" }], ["D", { 2: "NO₂" }]].map(([w, at], i) => <g key={w}><Hexa x={[42, 126, 236, 344][i]} y={82} r={25} size={13} at={{ 0: "Cl", ...Object.fromEntries(Object.entries(at).map(([k, v]) => [k, [v, HOT]])) }} color={done && i === 2 ? GOOD : INK} /><Note x={[42, 126, 236, 344][i]} y={164} color={done && i === 2 ? GOOD : undefined}>{w}</Note></g>)}
    </Stage>
  ),
  "the-same-ion-two-ends": (p) => (
    <Stage {...p} label="CH₃CH₂Br and four reagents" height={186} answer="Ions attack with C or O, silver leaves only N">
      {(t, done) => <Rows x={[22, 52, 130, 266]} y={40} step={36} rows={[["P", "KCN", "ions: C end", "C₂H₅–CN"], ["Q", "AgCN", "Ag holds C", "C₂H₅–NC"], ["R", "KNO₂", "ions: O end", "C₂H₅–O–N=O"], ["S", "AgNO₂", "Ag holds O", "C₂H₅–NO₂"]].map(([a, b, c, d]) => (done ? [a, b, c, d] : [a, b, "", "→ ?"]))} />}
    </Stage>
  ),
  "slowest-of-all": (p) => (
    <Stage {...p} label="Four chlorides: A tert-butyl chloride, B a chlorine atom at the bridgehead of bicyclo[2.2.1]heptane, C benzyl chloride, D 3-chloroprop-1-ene" height={236} answer="The cage of B cannot become a flat cation">
      {(t, done) => FOUR.map(([d, [cx, cy], x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d={d} stroke={done && i === 1 ? GOOD : INK} strokeWidth="2" strokeLinejoin="round" /><Note x={cx} y={cy} color={HOT} size={15}>Cl</Note><Note x={22} y={18} color={done && i === 1 ? GOOD : undefined} size={15}>{"ABCD"[i]}</Note></g>)}
    </Stage>
  ),
  "partly-turned-around": (p) => (
    <Stage {...p} label="An SN1 reaction with 20% excess of the inverted form" height={176} answer="20 + 80/2 = 60%">
      {(t, done) => <>{(done ? [[20, "20", GOOD], [40, "40 turned", GOOD], [40, "40 kept", LINE]] : [[20, "20", GOOD], [80, "80, both forms equally", LINE]]).reduce(([list, x], [v, w, c]) => [[...list, <g key={w}><rect x={x} y="58" width={v * 3.4} height="50" fill={c} fillOpacity="0.22" stroke={c} strokeWidth="1.8" /><Note x={x + v * 1.7} y={88} color={c === LINE ? INK : c}>{w}</Note></g>], x + v * 3.4], [[], 30])[0]}<Note x={64} y={40} color={GOOD}>excess</Note>{done && <><Line d="M30 122V132H234V122" color={GOOD} /><Note x={132} y={152} color={GOOD}>60%</Note></>}</>}
    </Stage>
  ),
  "counting-active-hydrogens": (p) => (
    <Stage {...p} label="0.46 g of a compound and CH₃MgI give 336 mL of methane" seconds={4} height={176} answer="15 mmol CH₄ from 5 mmol: 3 OH groups">
      {(t, done) => <><Lead from={[80, 136, 54, 80, 0.5, HOT, "0.46 g"]} to={[190, 136, 60, 80, 0.7, LINE, "336 mL"]} t={t} on={done} /><Note x={135} y={30}>CH₄</Note>{done ? <Struct of="[HO]*CC(O*)C[OH]*" x={316} y={84} k={27} size={15} /> : <Note x={310} y={90} color={INK} size={16}>92 g/mol</Note>}</>}
    </Stage>
  ),
  "through-benzyne": (p) => (
    <Stage {...p} label="4-Chlorotoluene and sodium amide" height={206} answer="NH₂⁻ can go to either end of the triple bond">
      {(t, done) => <><Hexa x={64} y={102} r={32} at={{ 0: "CH₃", 3: "Cl" }} size={15} /><Arrow from={[112, 102]} to={[154, 102]} color={LINE} /><Note x={133} y={92} size={13}>NH₂⁻</Note>{done ? <><g transform="translate(202 102)"><path d="M0 -32L28 -16V16L0 32L-28 16V-16ZM22 -12V12M-22 -12V12M4 25L23 14M9 31L28 20" stroke={INK} strokeWidth="2" /><Note x={0} y={-40} color={INK} size={15}>CH₃</Note></g><Arrow from={[246, 92]} to={[284, 70]} color={LINE} /><Arrow from={[246, 112]} to={[284, 134]} color={LINE} />{[[330, 56, { 0: "CH₃", 3: ["NH₂", GOOD] }], [330, 152, { 0: "CH₃", 2: ["NH₂", GOOD] }]].map(([x, y, at], i) => <Hexa key={i} x={x} y={y} r={22} at={at} size={13} />)}</> : <Note x={220} y={109} size={22}>?</Note>}</>}
    </Stage>
  ),
  "the-skeleton-moves": (p) => (
    <Stage {...p} label="Neopentyl iodide and silver nitrate in water" height={p.done ? 196 : 166} answer="A CH₃ group moves over: 2-methylbutan-2-ol">
      {(t, done) => done ? <><Route y={52} k={27} steps={[["CC(C)(C)CI"], ["CC(C!)(C)[CH2+]"]]} over={[["Ag⁺"]]} /><Route y={140} k={27} steps={[["C[C+](C)CC!"], ["CC(O)(C)CC", "", GOOD]]} over={[["H₂O"]]} /></> : <Route y={82} k={34} size={15} show={1} steps={[["CC(C)(C)CI"], ["CCC"]]} over={[["AgNO₃, water"]]} />}
    </Stage>
  ),
  "wrong-combination": (p) => (
    <Stage {...p} label="tert-Butyl methyl ether" height={p.done ? 196 : 146} answer="CH₃Br has no H to lose, (CH₃)₃CBr has">
      {(t, done) => done ? <><Route y={48} k={27} steps={[["CC(C)(C)[O-]"], ["CC(C)(C)OC", "", GOOD]]} over={[["CH₃Br"]]} /><Route y={140} k={27} steps={[["CC(C)(C)Br"], ["C=C(C)C", "", HOT]]} over={[["CH₃O⁻"]]} /></> : <Struct of="CC(C)(C)OC" x={200} y={74} k={40} size={17} />}
    </Stage>
  ),
  "solvent-and-nucleophile": (p) => (
    <Stage {...p} label="Two anions in water and in DMSO" height={176} answer="P, Q and R. In SN1 the nucleophile only waits">
      {(t, done) => [["F⁻ in water", 13, 8], ["I⁻ in water", 22, done ? 4 : 8], ["F⁻ in DMSO", 13, done ? 0 : 8]].map(([w, r, n], i) => { const x = 72 + i * 128; const m = done ? n : 0; return <g key={w}><Ring x={x} y={78} r={52} color={LINE} dash />{range(m).map((k) => { const a = (k / m) * Math.PI * 2; const d = r + 14; return <g key={k}><Dot x={x + (d + 9) * Math.cos(a)} y={78 + (d + 9) * Math.sin(a)} r={7} color={LINE} /><Dot x={x + d * Math.cos(a)} y={78 + d * Math.sin(a)} r={4} color={INK} /></g>; })}<Atom x={x} y={78} name={w.slice(0, 2)} words={w.slice(0, 2)} r={r} color={HOT} /><Note x={x} y={154} color={done && i ? GOOD : INK}>{done ? ["wrapped up", "nearly free", "free"][i] : w}</Note></g>; })}
    </Stage>
  ),
  "light-and-air": (p) => (
    <Stage {...p} label="Chloroform in light and air" height={p.done ? 196 : 146} answer="Ethanol turns COCl₂ into a harmless ester">
      {(t, done) => <><Route y={56} k={27} show={done ? 9 : 1} steps={[["ClC(Cl)Cl"], ["ClC(=O)Cl", done ? "poisonous" : "", HOT]]} over={[["light", "O₂"]]} low={48} />{done && <Route y={152} k={24} steps={[["ClC(=O)Cl", "", HOT], ["CCOC(=O)OCC", "", GOOD]]} over={[["C₂H₅OH"]]} />}</>}
    </Stage>
  ),
  "substitution-against-time": (p) => (
    <Plot {...p} label="The concentration of CH₃I against the time" x={[0, 6400]} y={[0, 0.115]} names={["t (s)", "c (mol/L)"]} xt={p.done ? [2000, 4000] : []} yt={[0.05, 0.1]} dots={[[0, 0.1]]} run={(t) => 0.1 / (1 + 5e-4 * t)} runs={[0, 6000]} answer="1/(k·c₀) = 1/(0.005·0.10) = 2000 s" then={{ curves: [[(t) => 0.1 / (1 + 5e-4 * t), { from: 0, to: 6000 }]], drop: [[2000, 0.05]] }} />
  ),
  "a-halogen-on-the-ring": (p) => (
    <Stage {...p} label="Chlorobenzene and chloromethane" height={166} answer="169 against 178 pm: shorter and stronger">
      {(t, done) => <><Hexa x={112} y={94} r={34} at={{ 0: "" }} /><Line d="M112 60V34" color={done ? GOOD : INK} w={done ? 4 : 2} /><Note x={112} y={26} color={INK} size={17}>Cl</Note><Note x={286} y={26} color={INK} size={17}>Cl</Note><Line d="M286 34V64" color={INK} w={2} /><Note x={286} y={82} color={INK} size={17}>CH₃</Note><Note x={130} y={50} at="start" color={done ? GOOD : undefined}>{done ? "169 pm" : "?"}</Note><Note x={300} y={52} at="start">{done ? "178 pm" : "?"}</Note><Note x={286} y={150}>chloromethane</Note><Note x={112} y={150}>chlorobenzene</Note></>}
    </Stage>
  ),
  "every-exchange-counts-twice": (p) => (
    <Stage {...p} label="I⁻ comes from behind and turns the molecule over" seconds={3} height={196} answer="80 stay, 20 are turned: 80 − 20 = 60%">
      {(t, done) => { const s = done ? go(t, 0.3, 2) : 0; return <><Walden x={118} y={84} s={s} nu="I*⁻" lg="I" ends={["R", "CH₃", "H"]} k={36} size={16} />{[[0, 80, "80", GOOD], [80, 20, "20", HOT]].map(([a, v, w, c]) => <g key={w}><rect x={250} y={24 + (done ? a * 1.3 : 0)} width="60" height={done ? v * 1.3 : 130} fill={done ? c : LINE} fillOpacity="0.2" stroke={done ? c : LINE} strokeWidth="1.8" />{done && <Note x={280} y={29 + (a + v / 2) * 1.3} color={c}>{w}</Note>}</g>)}<Note x={280} y={176}>of 100</Note>{done && <><Note x={320} y={80} at="start" color={GOOD}>+80</Note><Note x={320} y={146} at="start" color={HOT}>−20</Note></>}</>; }}
    </Stage>
  ),
  "lost-activity": (p) => (
    <Stage {...p} label="A halide C₅H₁₁Br gives one alkene, and this gives butanone and methanal" height={p.done ? 206 : 146} answer="The chiral carbon becomes part of C=C">
      {(t, done) => done ? <><Route y={50} k={27} steps={[["BrCC*(C)CC", "", INK], ["C=C(C)CC", "", GOOD]]} over={[["KOH, alcohol"]]} /><Route y={150} k={27} steps={[["C=C(C)CC", "", GOOD], ["CCC(C)=O"], ["C=O"]]} over={[["O₃", "Zn"], "+"]} /></> : <Route y={70} k={24} steps={[["~C₅H₁₁Br"], ["~?"], ["CCC(C)=O"], ["C=O"]]} over={[["KOH"], ["O₃", "Zn"], "+"]} />}
    </Stage>
  ),
  "two-kinds-of-chlorine": (p) => (
    <Stage {...p} label="5.00 g of a mixture of chlorobenzene, benzyl chloride and hexane" height={196} answer="20 mmol of each: 0.22 g of 5.00 g are left">
      {(t, done) => <><Struct of="ClCc1ccccc1" x={64} y={50} k={24} size={13} /><Struct of="Clc1ccccc1" x={64} y={140} k={24} size={13} /><Note x={122} y={46} at="start" color={INK}>with NaOH: 2.87 g AgCl</Note><Note x={122} y={136} at="start" color={INK}>with Na: 5.74 g AgCl</Note>{done && <><Note x={122} y={70} at="start" color={HOT}>20 mmol</Note><Note x={122} y={160} at="start" color={HOT}>40 mmol, both together</Note></>}<Stack x={326} y={180} w={46} k={31} side={-1} parts={done ? [[2.25, "2.25", LINE], [2.53, "2.53", HOT], [0.22, "0.22", GOOD]] : [[5, "5 g", LINE]]} /></>}
    </Stage>
  ),
  "two-mechanisms-at-once": (p) => (
    <Plot {...p} label="Rate/[RX] against the concentration of the nucleophile" x={[0, 0.42]} y={[0, 6.4]} names={["[Nu]", "10⁻⁴ s⁻¹"]} xt={[0.1, 0.2, 0.3]} yt={[3, 5]} dots={[[0.1, 3], [0.3, 5]]} answer="2 of 4 come from SN1: 50%" then={{ curves: [[(x) => 2 + 10 * x, { from: 0, to: 0.36, name: [0.05, "", 0, 0] }], [() => 2, { color: GOOD, dash: true, to: 0.36, name: [0.36, "SN1", 4, 5, "start"] }]], drop: [[0.2, 4]], area: [[() => 2, 0, 0.36, undefined, GOOD]] }} />
  ),
  "handedness-through-three-reactions": (p) => (
    <Stage {...p} label="(S)-Butan-2-ol and four ways" height={196} answer="One turn: opposite side. None or two: same side">
      {(t, done) => <><Struct of="CCC(^O)C" x={64} y={96} k={30} size={15} /><Rows x={[140, 166, 296]} y={44} step={36} on={(i) => done && i < 2} rows={[["A", "PBr₃", "1 turn"], ["B", "TsCl, then CN⁻", "1 turn"], ["C", "Na, then CH₃I", "no turn"], ["D", "PBr₃, then I⁻", "2 turns"]].map(([a, b, c]) => [a, b, done ? c : "?"])} /></>}
    </Stage>
  ),
  "who-loses-its-halogen-first": (p) => (
    <Stage {...p} label="The halides of the four statements" height={166} answer="B is false: the bulky group blocks the way">
      {(t, done) => <Choice y={66} low={72} k={25} size={13} list={[["C=CCCl", done ? "A: SN1 and SN2" : "A", done], ["CC(C)(C)CBr", done ? "B: blocked" : "B", done && HOT], ["CC(C)(C)Br", done ? "C: only SN1" : "C", done], ["CC(Br)c1ccccc1", done ? "D: ring helps" : "D", done]]} />}
    </Stage>
  ),
  "an-oxygen-next-door": (p) => (
    <Stage {...p} label="Four chlorides with and without oxygen" height={p.done ? 196 : 146} answer="A lone pair of O holds the cation">
      {(t, done) => <><Choice y={50} low={58} k={27} size={13} list={[["COCCl", "A", done], ["COCCCl", "B"], ["CC(=O)CCl", "C"], ["CCCCl", "D"]]} />{done && <Route y={158} k={30} size={15} steps={[["~CH₃–O–CH₂⁺"], ["~CH₃–O⁺=CH₂", "", GOOD]]} over={[[""]]} />}</>}
    </Stage>
  ),
  "one-geometry-one-alkene": (p) => (
    <Stage {...p} label="meso-1,2-Dibromo-1,2-diphenylethane, seen along the middle bond" seconds={4} height={196} answer="H opposite to Br: both rings on one side">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; return <><Newman x={102} y={100} r={34} front={["Br", "H", "Ph"]} back={["Br", "H", "Ph"]} turn={180 + 120 * s} size={15} />{s === 1 && <><Arrow from={[190, 100]} to={[232, 100]} color={LINE} /><Struct of="BrC(c1ccccc1)=C\c1ccccc1" x={312} y={100} k={27} color={GOOD} /></>}{!done && <Note x={300} y={106} size={22}>?</Note>}</>; }}
    </Stage>
  ),
  "racemic-after-a-while": (p) => (
    <Plot {...p} label="The optical rotation against the time" x={[0, 6300]} y={[0, 1.14]} names={["t (s)", "rotation"]} xt={p.done ? [1730, 4000] : []} yt={[0.5, 1]} dots={[[0, 1]]} run={(t) => Math.exp(-4e-4 * t)} runs={[0, 6000]} answer="ln 2/(2·k·[I⁻]) = 0.693/0.0004 = 1730 s" then={{ curves: [[(t) => Math.exp(-4e-4 * t), { from: 0, to: 6000 }]], drop: [[1730, 0.5]] }} />
  ),
};

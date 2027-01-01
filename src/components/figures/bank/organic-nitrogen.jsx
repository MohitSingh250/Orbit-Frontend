import { Arrow, Dot, Note } from "../kit";
import { Ph, Shape, Struct, To, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Choice, Hexa, Lead, Quinoid, Rings, Route } from "../organic";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, range } from "../math";


export default {
  "the-first-to-boil": (p) => (
    <Stage {...p} label="Four amines C₃H₉N" height={146} answer="No N–H, no hydrogen bonds between them">
      {(t, done) => <Choice y={62} low={64} k={28} list={[["CCCN", done ? "48 °C" : "A"], ["CC(C)N", done ? "33 °C" : "B"], ["CCNC", done ? "36 °C" : "C"], ["CN(C)C", done ? "3 °C" : "D", done]]} />}
    </Stage>
  ),
  "an-orange-dye": (p) => (
    <Stage {...p} label="Four amines and the azo test" height={p.done ? 206 : 146} answer="Only NH₂ right on the ring gives a stable N₂⁺">
      {(t, done) => <><Choice y={58} low={62} k={26} list={[["NCc1ccccc1", "A"], ["CNc1ccccc1", "B"], ["Nc1ccccc1", "C", done], ["C1CCCCC1N", "D"]]} />{done && range(4).map((i) => <Tube key={i} x={50 + i * 100} y={194} w={34} h={62} level={0.6} color={i === 2 ? HOT : LINE} deep={i === 2 ? 0.8 : 0.14} />)}</>}
    </Stage>
  ),
  "how-much-lye-does-it-take": (p) => (
    <Stage {...p} label="An amide loses its C=O group with bromine and KOH" height={p.done ? 186 : 146} answer="4 K on the right, so 4 KOH on the left">
      {(t, done) => <><Route y={62} k={30} size={16} steps={[["[R]C(=O)N"], ["[R]N"]]} over={[["Br₂ + x KOH", "one C less"]]} />{done && <Rows x={[110, 210]} y={134} step={28} size={15} rows={[["K₂CO₃", "2 K"], ["2 KBr", "2 K"]]} />}</>}
    </Stage>
  ),
  "in-water-it-is-different": (p) => (
    <Stage {...p} label="Ammonia and its three methyl amines" height={186} answer="CH₃ pushes, but water needs N–H to hold on">
      {(t, done) => [0, 1, 2, 3].map((n) => <g key={n}><Shape x={52 + n * 99} y={72} of="tetra" centre="N" ends={[null, ...range(3).map((k) => (k < n ? "CH₃" : "H"))]} s={38} r={12} color={{ "CH₃": HOT }} /><Note x={52 + n * 99} y={144} color={done && n === 2 ? GOOD : INK}>{["NH₃", "CH₃NH₂", "(CH₃)₂NH", "(CH₃)₃N"][n]}</Note>{done && <Note x={52 + n * 99} y={168} size={13} color={n === 2 ? GOOD : undefined}>pKb {["4.75", "3.36", "3.27", "4.20"][n]}</Note>}</g>)}
    </Stage>
  ),
  "longer-by-one-carbon": (p) => (
    <Stage {...p} label="Bromoethane, then KCN, then LiAlH₄" height={146} answer="CN⁻ brings one more carbon: propan-1-amine">
      {(t, done) => <Route y={70} k={30} size={15} show={done ? 9 : 1} steps={[["CCBr"], ["CCC!#N"], ["CCC!N", "", undefined]]} over={[["KCN"], ["LiAlH₄"]]} />}
    </Stage>
  ),
  "every-free-place-is-taken": (p) => (
    <Stage {...p} label="Aniline and bromine water" height={176} answer="Two ortho places and one para: 3 Br₂">
      {(t, done) => <><Hexa x={104} y={92} r={36} at={{ 0: "NH₂" }} size={16} /><Arrow from={[160, 92]} to={[226, 92]} color={LINE} /><Note x={193} y={82}>{done ? "3" : "?"} Br₂</Note>{done ? <Hexa x={304} y={92} r={36} at={{ 0: "NH₂", 1: ["Br", GOOD], 3: ["Br", GOOD], 5: ["Br", GOOD] }} size={16} /> : <Note x={304} y={99} size={22}>?</Note>}</>}
    </Stage>
  ),
  "all-amines-with-four-carbon-atoms": (p) => (
    <Stage {...p} label="All amines with the formula C₄H₁₁N" height={186} answer="4 primary, 3 secondary, 1 tertiary: 8">
      {(t, done) => done ? <Choice cols={4} y={44} step={90} low={44} k={24} size={13} list={[["CCCCN", "1°"], ["CCC(N)C", "1°"], ["CC(C)CN", "1°"], ["CC(C)(C)N", "1°"], ["CCCNC", "2°", HOT], ["CC(C)NC", "2°", HOT], ["CCNCC", "2°", HOT], ["CCN(C)C", "3°", GOOD]]} /> : <Note x={200} y={100} color={INK} size={26}>C₄H₁₁N</Note>}
    </Stage>
  ),
  "methylation-to-the-end": (p) => (
    <Stage {...p} label="Propan-1-amine and CH₃I" height={156} answer="Two H and the lone pair: 3 CH₃I">
      {(t, done) => <Route y={74} k={32} size={16} steps={[["CCCN"], ["CCC[N+](C*)(C*)C*"]].map(([of]) => [done ? of : of.replaceAll("*", "")])} over={[[done ? "3 CH₃I" : "? CH₃I"]]} />}
    </Stage>
  ),
  "one-salt-many-products": (p) => (
    <Stage {...p} label="Benzenediazonium chloride and four reagents" height={176} answer="P-2, Q-4, R-3, S-1">
      {(t, done) => done ? <Rings list={[[{}, "P: H₃PO₂"], [{ 0: ["CN", HOT] }, "Q: CuCN"], [{ 0: ["F", HOT] }, "R: HBF₄"], [{ 0: ["OH", HOT] }, "S: water"]]} y={84} r={28} size={15} low={60} /> : <><Hexa x={96} y={96} r={36} at={{ 0: "N₂⁺" }} size={16} /><Rows x={[196, 226]} y={52} step={30} size={15} rows={[["P", "H₃PO₂, H₂O"], ["Q", "CuCN, KCN"], ["R", "HBF₄, heat"], ["S", "warm water"]]} /></>}
    </Stage>
  ),
  "too-much-meta": (p) => (
    <Stage {...p} label="Aniline is nitrated in strong acid" height={176} answer="NH₃⁺ has no lone pair and pulls: meta">
      {(t, done) => done ? <Rings list={[[{ 0: "NH₂" }], [{ 0: ["NH₃⁺", HOT] }], [{ 0: "NH₃⁺", 2: ["NO₂", GOOD] }]]} y={88} r={30} size={15} over={[["H⁺"], ["HNO₃"]]} /> : <Rings list={[[{ 0: "NH₂" }], [{ 0: "NH₂", 2: ["NO₂", HOT] }, "47%"]]} y={88} r={32} size={15} over={[["HNO₃", "H₂SO₄"]]} low={66} />}
    </Stage>
  ),
  "only-one-bromine-please": (p) => (
    <Stage {...p} label="From aniline to 4-bromoaniline" height={186} answer="The acetyl group calms the ring and blocks">
      {(t, done) => done ? <Rings list={[[{ 0: "NH₂" }], [{ 0: ["NHAc", HOT] }], [{ 0: ["NHAc", HOT], 3: "Br" }], [{ 0: "NH₂", 3: "Br" }, "", true]]} y={88} r={26} size={14} over={[["Ac₂O"], ["Br₂"], ["H₂O"]]} /> : <><Rings list={[[{ 0: "NH₂" }], [{ 0: "NH₂", 3: "Br" }]]} y={88} r={32} size={15} over={[["?"]]} /></>}
    </Stage>
  ),
  "a-base-with-a-big-leaving-group": (p) => (
    <Stage {...p} label="A quaternary ammonium hydroxide is heated" height={166} answer="OH⁻ takes the H that is easiest to reach">
      {(t, done) => <Route y={76} k={32} size={15} low={64} show={done ? 9 : 1} steps={[[done ? "CCC(C*)[N(CH3)3+]!" : "CCC(C)[N(CH3)3+]"], ["CCC=C", "but-1-ene", GOOD]]} over={[["OH⁻, heat"]]} />}
    </Stage>
  ),
  "gas-from-an-amine": (p) => (
    <Stage {...p} label="0.45 g of an amine give 224 mL of nitrogen" seconds={4} height={176} answer="10 mmol N₂: 0.45 g/0.010 mol = 45 g/mol">
      {(t, done) => <><Lead from={[90, 136, 54, 80, 0.5, HOT, "0.45 g"]} to={[206, 136, 64, 80, 0.7, LINE, "224 mL"]} t={t} on={done} /><Note x={148} y={30}>N₂</Note>{done ? <Struct of="CCN" x={320} y={84} k={32} size={16} color={GOOD} /> : <Note x={320} y={92} color={INK} size={18}>R–NH₂</Note>}</>}
    </Stage>
  ),
  "push-or-pull-on-the-ring": (p) => (
    <Stage {...p} label="Four anilines with a group in para position" height={196} answer="CH₃O pushes most, NO₂ pulls the pair away">
      {(t, done) => <Rings list={[[{ 0: "NH₂", 3: ["NO₂", HOT] }, done ? "pKb 13.0" : ""], [{ 0: "NH₂" }, done ? "9.40" : ""], [{ 0: "NH₂", 3: ["CH₃", HOT] }, done ? "8.92" : ""], [{ 0: "NH₂", 3: ["OCH₃", HOT] }, done ? "8.66" : "", done]]} y={84} r={27} size={14} low={80} />}
    </Stage>
  ),
  "the-medium-decides": (p) => (
    <Stage {...p} label="Nitrobenzene and four reducing agents" height={186} answer="P-3, Q-2, R-1, S-4">
      {(t, done) => <><Hexa x={66} y={98} r={32} at={{ 0: ["NO₂", HOT] }} size={16} /><Rows x={[132, 160, 268]} y={44} step={36} size={14} rows={[["P", "Sn, HCl", "C₆H₅–NH₂"], ["Q", "Zn, NH₄Cl", "C₆H₅–NHOH"], ["R", "Zn, NaOH", "Ph–NH–NH–Ph"], ["S", "LiAlH₄", "Ph–N=N–Ph"]].map(([a, b, c]) => [a, b, done ? c : "?"])} /></>}
    </Stage>
  ),
  "colours-by-coupling": (p) => (
    <Stage {...p} label="Benzenediazonium chloride meets phenol and aniline" height={196} answer="R is false: too much OH⁻ destroys N₂⁺">
      {(t, done) => <><Route y={58} k={24} size={14} show={done ? 9 : 2} steps={[["[N2+]c1ccccc1"], ["Oc1ccccc1"], ["Oc1ccc(N=Nc2ccccc2)cc1", "", HOT]]} over={["+", ["pH 9"]]} /><Ph y={152} marks={done ? [[5, "aniline", GOOD], [9, "phenol", GOOD], [13, "no dye", HOT]] : []} /></>}
    </Stage>
  ),
  "three-sulphonamides": (p) => (
    <Stage {...p} label="An amine with benzenesulphonyl chloride and then KOH" height={196} answer="Secondary: a solid without N–H stays">
      {(t, done) => [["primary", undefined, "dissolves"], ["secondary", INK, "solid stays"], ["tertiary", undefined, "no reaction"]].map(([w, solid, after], i) => { const x = 78 + i * 122; const on = done && i === 1; return <g key={w}><Tube x={x} y={134} w={48} h={108} level={0.62} color={LINE} deep={0.15} solid={done ? solid : undefined} /><Note x={x} y={160} color={on ? GOOD : INK}>{w}</Note><Note x={x} y={182} size={13} color={on ? GOOD : undefined}>{done ? after : "?"}</Note></g>; })}
    </Stage>
  ),
  "two-known-reactions-of-amines": (p) => (
    <Stage {...p} label="Bromobenzene, and bromine on acetanilide and on aniline" height={186} answer="Bromobenzene resists SN2, so I is false">
      {(t, done) => <Rings list={[[{ 0: "Br" }, done ? "no reaction" : "I"], [{ 0: "NHAc", ...(done ? { 3: ["Br", GOOD] } : {}) }, done ? "1 Br" : "II", done], [{ 0: "NH₂", ...(done ? { 1: ["Br", HOT], 3: ["Br", HOT], 5: ["Br", HOT] } : {}) }, done ? "3 Br" : "II"]]} y={84} r={30} size={15} low={78} />}
    </Stage>
  ),
  "from-c7h7no-to-a-violet-colour": (p) => (
    <Stage {...p} label="A chain of three reactions from C₇H₇NO" height={176} answer="Go back: phenol, N₂⁺, aniline, benzamide">
      {(t, done) => done ? <Rings list={[[{ 0: "CONH₂" }, "", true], [{ 0: "NH₂" }], [{ 0: "N₂⁺" }], [{ 0: ["OH", TINTS.violet] }]]} y={88} r={26} size={14} over={[["Br₂"], ["HNO₂"], ["H₂O"]]} /> : <Route y={84} k={26} size={13} steps={[["~C₇H₇NO"], ["~B"], ["~N₂⁺"], ["~C", "violet", TINTS.violet]]} low={30} over={[["Br₂", "KOH"], ["HNO₂"], ["H₂O"]]} />}
    </Stage>
  ),
  "gas-tells-the-time": (p) => { const v = (t) => 60 * (1 - (2 / 3) ** (t / 10)); return (
    <Plot {...p} label="The volume of nitrogen against the time" x={[0, 66]} y={[0, 70]} names={["t (min)", "V (mL)"]} xt={p.done ? [10, 17.1, 40] : [10]} yt={p.done ? [20, 30, 60] : [20, 60]} dots={[[0, 0], [10, 20]]} curves={[[() => 60, { dash: true, color: LINE }]]} run={v} runs={[0, 60]} answer="10·ln 2/ln(60/40) = 17.1 min" then={{ curves: [[v, { to: 60 }]], drop: [[17.1, 30]] }} />
  ); },
  "acid-from-a-weak-base": (p) => (
    <Stage {...p} label="A 0.10 M solution of anilinium chloride" height={176} answer="Kₐ = 10⁻⁴·⁶: √(10⁻⁴·⁶·0.10) = 10⁻²·⁸">
      {(t, done) => <><Route y={48} k={24} size={14} steps={[["[NH3+]c1ccccc1"], ["Nc1ccccc1"], ["~H⁺"]]} over={[[""], "+"]} /><Ph y={136} marks={done ? [[2.8, "2.8", GOOD]] : []} /></>}
    </Stage>
  ),
  "the-group-moves-with-its-shape": (p) => (
    <Stage {...p} label="An optically pure amide with bromine and KOH" height={166} answer="The group never lets go: R stays R">
      {(t, done) => <Route y={74} k={26} size={12} low={66} show={done ? 9 : 1} steps={[["CC*(^[CONH2])c1ccccc1", "R"], ["CC*(^[NCO])c1ccccc1", "isocyanate"], ["CC*(^[NH2])c1ccccc1", "R", undefined]]} over={[["Br₂, KOH"], ["H₂O"]]} arrow={30} />}
    </Stage>
  ),
  "which-ph-parts-them": (p) => { const [f, g] = [(x) => 1 / (1 + 10 ** (4.6 - x)), (x) => 1 / (1 + 10 ** (x - 10.6))]; return (
    <Plot {...p} label="The shares of free aniline and of protonated cyclohexylamine against the pH" x={[0, 14.6]} y={[0, 1.18]} names={["pH", "share"]} xt={p.done ? [4.6, 7.6, 10.6] : [4.6, 10.6]} yt={[0.5, 1]} dots={[[4.6, 0.5], [10.6, 0.5]]} answer="(4.6 + 10.6)/2 = 7.6" then={{ curves: [[f, { to: 14, color: HOT, name: [2.4, "aniline", 0, -12, "middle"] }], [g, { to: 14, color: INK, name: [12.7, "cation", 0, -12, "middle"] }]], drop: [[7.6, 0.999]] }} />
  ); },
  "the-free-pair-of-aniline": (p) => (
    <Stage {...p} label="Aniline" height={176} answer="The pair is shared with the ring: A and C">
      {(t, done) => done ? <><Hexa x={96} y={94} r={34} at={{ 0: "NH₂" }} size={16} /><To x={196} y={94} both w={44} /><Quinoid x={300} y={94} r={34}>NH₂⁺</Quinoid></> : <><Hexa x={200} y={100} r={42} at={{ 0: "NH₂" }} size={18} /><Dot x={196} y={24} r={3} color={HOT} /><Dot x={205} y={24} r={3} color={HOT} /></>}
    </Stage>
  ),
  "the-helper-leaves-at-the-end": (p) => (
    <Stage {...p} label="Aniline, bromine water, nitrous acid and H₃PO₂" height={176} answer="NH₂ sends Br to three places, then it goes">
      {(t, done) => <Rings list={[[{ 0: "NH₂" }], [{ 0: "NH₂", 1: "Br", 3: "Br", 5: "Br" }], [{ 0: "N₂⁺", 1: "Br", 3: "Br", 5: "Br" }], [{ 1: "Br", 3: "Br", 5: "Br" }, "", true]]} y={86} r={23} size={13} show={done ? 9 : 1} over={[["Br₂"], ["", "HNO₂"], ["", "H₃PO₂"]]} />}
    </Stage>
  ),
  "a-bromine-in-an-unusual-place": (p) => (
    <Stage {...p} label="From 4-methylaniline to 3-bromotoluene" height={p.done ? 206 : 166} answer="NHAc rules over CH₃, then it is taken off">
      {(t, done) => done ? <><g transform="translate(0 -22)"><Rings list={[[{ 0: "NH₂", 3: "CH₃" }], [{ 0: ["NHAc", HOT], 3: "CH₃" }], [{ 0: ["NHAc", HOT], 1: ["Br", GOOD], 3: "CH₃" }]]} y={72} r={20} size={12} over={[["Ac₂O"], ["Br₂"]]} /></g><Rings list={[[{ 0: "NH₂", 1: ["Br", GOOD], 3: "CH₃" }], [{ 0: "N₂⁺", 1: ["Br", GOOD], 3: "CH₃" }], [{ 1: "Br", 3: "CH₃" }, "", true]]} y={156} r={20} size={12} over={[["HNO₂"], ["H₃PO₂"]]} /></> : <Rings list={[[{ 0: "NH₂", 3: "CH₃" }], [{ 1: "Br", 3: "CH₃" }]]} y={84} r={32} size={15} over={[["?"]]} />}
    </Stage>
  ),
  "which-amine-is-it": (p) => (
    <Stage {...p} label="0.590 g of an amine take up 20 mL of 0.50 M HCl" height={176} answer="10 mmol: 59 g/mol, C₃H₉N, a secondary amine">
      {(t, done) => <><Tube x={56} y={136} w={44} h={104} level={0.6} color={HOT} deep={0.25} /><Note x={56} y={160}>0.590 g</Note>{done ? <Route x={100} w={296} y={80} k={27} size={14} steps={[["CCNC", "9 H atoms", GOOD], ["CC[N+](C!)(C!)C"]]} over={[["2 CH₃I"]]} low={56} /> : <Rows x={[130, 200]} y={66} step={34} size={15} rows={[["HCl", "20 mL, 0.50 M"], ["CH₃I", "2 mol for 1 mol"]]} />}</>}
    </Stage>
  ),
};

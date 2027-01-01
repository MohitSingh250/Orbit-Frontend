import { Arrow, Dot, Line, Note } from "../kit";
import { To, Tube } from "../chem";
import { Beads, Column, Strand, Sugar } from "../life";
import { TINTS } from "../molecule";
import { Fischer } from "../organic";
import { Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const R = ["H", "OH"]; const L = ["HO", "H"];
const GLUCOSE = [R, L, R, R];
const RED = "#b5532f";
/** Fehling's solution in test tubes: [name, whether it turns red]. */
const fehling = (list, s) => list.map(([w, red], i) => { const x = 52 + i * 99; return <g key={w}><Tube x={x} y={128} w={42} h={102} level={0.6} color={TINTS.blue} deep={0.6 * (red ? 1 - s : 1)} solid={red && s > 0.6 ? RED : undefined} /><Note x={x} y={154} color={INK}>{w}</Note></g>; });
const TITRATION = range(120).map((i) => 0.75 + (i / 119) * 11.1).map((ph) => [[2, 3.9, 9.9].reduce((n, pk) => n + 1 / (1 + 10 ** (pk - ph)), 0), ph]);

export default {
  "sweet-but-not-reducing": (p) => (
    <Stage {...p} label="Four sugars in blue Fehling's solution" seconds={2.6} height={176} answer="In sucrose both C1 and C2 are tied up">
      {(t, done) => fehling([["glucose", true], ["fructose", true], ["sucrose"], ["maltose", true]], done ? go(t, 0.4, 2.2) : 0)}
    </Stage>
  ),
  "stereocentres-of-an-open-sugar": (p) => (
    <Stage {...p} label="The open chain of glucose" height={206} answer="C-2 to C-5 carry four different groups: 4">
      {(t, done) => <Fischer x={200} y={106} sides={GLUCOSE} step={30} arm={26} size={15} marks={done ? [0, 1, 2, 3] : []} />}
    </Stage>
  ),
  "two-parts-not-alike": (p) => (
    <Stage {...p} label="A sugar of two rings gives glucose and galactose" height={156} answer="Lactose: galactose on the left, glucose right">
      {(t, done) => <><Sugar x={118} y={74} s={1.2} words="galactose" /><Sugar x={282} y={74} s={1.2} words="glucose" />{done ? <><Line d="M166 74V50H200V74H234" color={GOOD} w={2.4} /><Note x={200} y={56} color={HOT} size={16}>O</Note><Note x={200} y={136} color={GOOD}>lactose, the sugar in milk</Note></> : <Note x={200} y={80} size={18}>?</Note>}</>}
    </Stage>
  ),
  "all-possible-sugars": (p) => (
    <Stage {...p} label="An open aldohexose" height={206} answer="2·2·2·2 = 16">
      {(t, done) => <><Fischer x={130} y={106} sides={range(4).map(() => ["?", "?"])} step={30} arm={26} size={15} marks={done ? [0, 1, 2, 3] : []} />{done && range(4).map((i) => <Note key={i} x={212} y={66 + i * 30} at="start" color={GOOD}>2 ways</Note>)}</>}
    </Stage>
  ),
  "holding-the-strands-together": (p) => (
    <Stage {...p} label="The strand ATGCGC and its partner" height={156} answer="2 A–T pairs·2 + 4 G–C pairs·3 = 16">
      {(t, done) => <Strand x={62} y={40} step={46} gap={74} seq="ATGCGC" both={done} bonds={done} />}
    </Stage>
  ),
  "a-chain-without-ends": (p) => (
    <Stage {...p} label="Six molecules of glycine and the ring that they form" height={196} answer="6·75 − 6·18 = 342 g/mol">
      {(t, done) => done ? <><path d={`M${range(6).map((i) => `${130 + 62 * Math.cos((i * Math.PI) / 3)} ${98 + 62 * Math.sin((i * Math.PI) / 3)}`).join("L")}Z`} stroke={GOOD} strokeWidth="3" /><Beads join={false} r={21} at={(i) => [130 + 62 * Math.cos((i * Math.PI) / 3), 98 + 62 * Math.sin((i * Math.PI) / 3)]} list={range(6).map(() => ["Gly"])} /><Note x={286} y={90} color={INK} size={16}>+ 6 H₂O</Note><Note x={286} y={116}>one for each link</Note></> : <Beads join={false} x={50} step={60} y={96} r={24} list={range(6).map(() => ["Gly", undefined, "75"])} />}
    </Stage>
  ),
  "vitamins-by-their-real-names": (p) => (
    <Stage {...p} label="Four vitamins" height={176} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => <Rows x={[60, 96, 212]} y={42} step={34} size={16} rows={[["P", "vitamin A", "retinol"], ["Q", "vitamin B₂", "riboflavin"], ["R", "vitamin C", "ascorbic acid"], ["S", "vitamin E", "tocopherol"]].map(([a, b, c]) => [a, b, done ? c : "?"])} />}
    </Stage>
  ),
  "what-stays-after-boiling": (p) => (
    <Stage {...p} label="A folded protein chain is heated" seconds={4} height={176} answer="It unfolds, but the order of the beads stays">
      {(t, done) => { const s = done ? go(t, 0.4, 3.4) : 0; const at = (i) => { const a = i * 1.1; const f = [200 + (16 + i * 3.6) * Math.cos(a), 82 + (16 + i * 2.6) * Math.sin(a)]; const g = [38 + i * 27, 88 + 16 * Math.sin(i * 1.4)]; return [mix(f[0], g[0], s), mix(f[1], g[1], s)]; }; return <><Beads r={10} size={11} at={at} list={range(13).map((i) => ["AGVSFLAGKEVSD"[i], i % 3 === 0 ? HOT : undefined])} />{done && s < 1 && <Note x={200} y={166}>100 °C</Note>}</>; }}
    </Stage>
  ),
  "the-rotation-settles-down": (p) => { const [a, b] = [(t) => 52.5 + 59.5 * Math.exp(-t / 60), (t) => 52.5 - 33.5 * Math.exp(-t / 60)]; return (
    <Plot {...p} label="The rotation of α- and β-glucose against the time" x={[0, 262]} y={[0, 126]} names={["time", "rotation (°)"]} xt={[]} yt={[19, 52.5, 112]} dots={[[0, 112, "α", 10, -4], [0, 19, "β", 10, 14]]} curves={[[a, { to: 240 }], [b, { to: 240, color: INK }]]} run={b} runs={[0, 240]} answer="(112 − 52.5)/(112 − 19) = 64% β" then={{ curves: [[() => 52.5, { to: 240, dash: true, color: GOOD }]] }} />
  ); },
  "honey-from-sugar": (p) => (
    <Stage {...p} label="The rotations of glucose, +52.5°, and fructose, −92.4°" height={146} answer="(52.5 − 92.4)/2 = −20.0°">
      {(t, done) => { const x = (a) => 230 + a * 1.75; return <><Line d="M40 78H352" color={LINE} w={3} /><Line d={`M${x(0)} 70V86`} color={LINE} /><Note x={x(0)} y={106}>0°</Note>{[[52.5, "glucose", "+52.5°"], [-92.4, "fructose", "−92.4°"]].map(([a, w, v]) => <g key={w}><Dot x={x(a)} y={78} r={8} color={HOT} /><Note x={x(a)} y={56} color={INK}>{w}</Note><Note x={x(a)} y={108}>{v}</Note></g>)}{done && <><Dot x={x(-20)} y={78} r={8} color={GOOD} /><Note x={x(-20)} y={56} color={GOOD}>−20.0°</Note></>}</>; }}
    </Stage>
  ),
  "facts-about-glucose": (p) => (
    <Stage {...p} label="The open chain of glucose" height={196} answer="Q and R need the ring: no free CHO, α and β">
      {(t, done) => <><Fischer x={done ? 84 : 200} y={102} sides={GLUCOSE} step={27} arm={22} size={13} />{done && <><To x={186} y={96} both w={40} /><Sugar x={292} y={66} s={1.05} ups={{ 1: "OH" }} lows={{ 1: "H" }} on={{ 1: true }} words="β" /><Sugar x={292} y={146} s={1.05} ups={{ 1: "H" }} lows={{ 1: "OH" }} on={{ 1: HOT }} words="α" /></>}</>}
    </Stage>
  ),
  "cut-into-single-carbons": (p) => (
    <Stage {...p} label="The open chain of glucose and HIO₄" height={206} answer="Six carbon atoms in a row: 5 cuts">
      {(t, done) => <><Fischer x={done ? 130 : 200} y={106} sides={GLUCOSE} step={30} arm={26} size={15} cuts={done ? [0, 1, 2, 3, 4] : []} />{done && <><To x={226} y={104} w={36} /><Note x={312} y={92} color={INK} size={15}>5 HCOOH</Note><Note x={312} y={120} color={INK} size={15}>1 HCHO</Note></>}</>}
    </Stage>
  ),
  "which-way-does-it-move": (p) => (
    <Stage {...p} label="A drop of three amino acids on wet paper at pH 6.0 between two poles" seconds={4} height={176} answer="Lys⁺ goes to −, Glu⁻ to +, Gly stays">
      {(t, done) => { const s = done ? go(t, 0.3, 3.6) : 0; return <><rect x="54" y="52" width="292" height="62" rx="4" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" /><Note x={34} y={91} color={INK} size={26}>−</Note><Note x={366} y={91} color={INK} size={24}>+</Note>{[[-100, HOT, "Lys, 9.7"], [100, GOOD, "Glu, 3.2"], [0, INK, "Gly, 6.0"]].map(([d, c, w]) => <g key={w}><Dot x={200 + d * s} y={83} r={9} color={c} />{s > 0.9 && <Note x={200 + d * s} y={138} color={c === INK ? INK : c}>{w}</Note>}</g>)}<Note x={200} y={36}>pH 6.0</Note>{!done && <Note x={200} y={140}>pI: Gly 6.0, Glu 3.2, Lys 9.7</Note>}</>; }}
    </Stage>
  ),
  "reading-an-acidic-amino-acid": (p) => (
    <Plot {...p} label="pH against added equivalents of NaOH: flat parts at 0.5 equivalents (pH 2.0), 1.5 equivalents (pH 3.9) and 2.5 equivalents (pH 9.9)" x={[0, 3.25]} y={[0, 13.2]} names={["equivalents of NaOH", "pH"]} low xt={[1, 2]} yt={[2, 3.9, 9.9]} curves={[[TITRATION]]} dots={[[0.5, 2], [1.5, 3.9], [2.5, 9.9]]} drop={[[0.5, 2], [1.5, 3.9], [2.5, 9.9]]} answer="No charge after 1 equivalent: (2.0 + 3.9)/2" then={{ dots: [[1, 2.95, "2.95", -6, -10, "end", GOOD]] }} />
  ),
  "water-is-given-back": (p) => (
    <Stage {...p} label="Glycine, alanine and glycine join" height={156} answer="75 + 89 + 75 − 2·18 = 203 g/mol">
      {(t, done) => <><Beads join={done} x={90} step={110} y={72} r={30} size={16} list={[["Gly", undefined, "75"], ["Ala", undefined, "89"], ["Gly", undefined, "75"]]} />{done && [145, 255].map((x) => <Note key={x} x={x} y={46} color={HOT}>−H₂O</Note>)}</>}
    </Stage>
  ),
  "how-are-they-joined": (p) => (
    <Stage {...p} label="Four carbohydrates" height={p.done ? 206 : 176} answer="P-2, Q-4, R-1, S-3">
      {(t, done) => done ? [["maltose", 90, 58, 2], ["lactose", 290, 58, 2, true], ["cellulose", 90, 156, 4, true], ["amylopectin", 290, 156, 4]].map(([w, x, y, n, beta]) => { const k = n === 2 ? 46 : 38; return <g key={w}>{range(n).map((i) => { const a = x + (i - (n - 1) / 2) * k; const b = y - 8 + (beta ? (i % 2 ? 5 : -5) : 0); return <g key={i}><path d={`M${a + 12} ${b}l-6 10h-12l-6 -10l6 -10h12Z`} stroke={w === "lactose" && !i ? HOT : INK} strokeWidth="2" />{i < n - 1 && <Line d={beta ? `M${a + 12} ${b}L${a + k - 12} ${b + (i % 2 ? -10 : 10)}` : `M${a + 12} ${b}q${(k - 24) / 2} 12 ${k - 24} 0`} color={GOOD} w={2.2} />}</g>; })}{w === "amylopectin" && <><Line d={`M${x - 25} ${y - 26}l6 8`} color={HOT} w={2.2} /><path d={`M${x - 16} ${y - 36}l-6 10h-12l-6 -10l6 -10h12Z`} stroke={HOT} strokeWidth="2" /></>}<Note x={x} y={y + 28} size={13} color={INK}>{w}: {["α-1,4", "β-1,4", "β-1,4", "α-1,4 and α-1,6"][["maltose", "lactose", "cellulose", "amylopectin"].indexOf(w)]}</Note></g>; }) : <Rows x={[60, 96, 232]} y={42} step={34} size={16} rows={[["P", "maltose", "?"], ["Q", "lactose", "?"], ["R", "cellulose", "?"], ["S", "amylopectin", "?"]]} />}
    </Stage>
  ),
  "the-same-yellow-crystals": (p) => (
    <Stage {...p} label="Glucose, mannose, fructose and galactose as open chains" height={206} answer="C-1 and C-2 change, the rest must be equal">
      {(t, done) => [["glucose", GLUCOSE], ["mannose", [L, L, R, R], true], ["fructose", [["", "=O"], L, R, R], true], ["galactose", [R, L, L, R]]].map(([w, sides, on], i) => <g key={w}><Fischer x={56 + i * 97} y={94} step={24} arm={15} size={12} sides={sides} top={i === 2 ? "CH₂OH" : "CHO"} color={done && on ? GOOD : INK} /><Note x={56 + i * 97} y={194} color={done && on ? GOOD : undefined}>{w}</Note></g>)}
    </Stage>
  ),
  "bread-gets-heavier": (p) => (
    <Stage {...p} label="81 g of starch are split into glucose" height={166} answer="0.5 mol units + 0.5 mol H₂O: 81 + 9 = 90 g">
      {(t, done) => <>{range(4).map((i) => { const x = done ? 62 + i * 92 : 122 + i * 52; return <g key={i}><path d={`M${x + 18} 58l-9 15h-18l-9 -15l9 -15h18Z`} stroke={done ? GOOD : INK} strokeWidth="2.2" /><Note x={x} y={63} size={12} color={INK}>{done ? 180 : 162}</Note>{i < 3 && (done ? <Note x={x + 46} y={63} size={13} color={HOT}>H₂O</Note> : <Line d={`M${x + 18} 58h16`} color={INK} />)}</g>; })}<Stack x={84} y={158} w={100} k={0.6} parts={[[81, "81 g", LINE]]} />{done && <Stack x={224} y={158} w={100} k={0.6} parts={[[81, "", GOOD], [9, "+ 9 g", HOT]]} />}</>}
    </Stage>
  ),
  "two-chains-of-glucose": (p) => (
    <Stage {...p} label="Amylose and cellulose" height={176} answer="α links wind up, β links make straight threads">
      {(t, done) => done ? <><path d={`M${range(97).map((i) => `${(30 + i * 1.65).toFixed(1)} ${(80 + 30 * Math.sin(i / 3.8)).toFixed(1)}`).join("L")}`} stroke={INK} strokeWidth="3" />{range(9).map((i) => <Dot key={i} x={44 + i * 16} y={80} r={5} color={TINTS.blue} />)}{[52, 80, 108].map((y) => <Line key={y} d={`M230 ${y}H372`} color={INK} w={3} />)}{range(6).map((i) => <Line key={i} d={`M${246 + i * 22} 56V76M${246 + i * 22} 84V104`} color={LINE} dash />)}<Note x={110} y={146}>amylose with I₂</Note><Note x={300} y={146}>cellulose</Note></> : <>{[110, 290].map((x, i) => <g key={x}><path d={`M${x - 26} 78l-9 15h-18l-9 -15l9 -15h18ZM${x + 62} 78l-9 15h-18l-9 -15l9 -15h18Z`} stroke={INK} strokeWidth="2.2" /><Note x={x} y={85} size={18}>?</Note><Note x={x} y={132} color={INK}>{i ? "cellulose" : "amylose"}</Note></g>)}</>}
    </Stage>
  ),
  "more-g-c-more-strength": (p) => (
    <Stage {...p} label="1000 base pairs with 2600 hydrogen bonds" height={196} answer="2600 − 2·1000 = 600 pairs have a third bond">
      {(t, done) => <><Strand x={26} y={36} step={34} gap={66} seq="GATC" bonds /><Note x={94} y={136}>3 or 2 bonds</Note><Stack x={222} y={172} w={56} k={0.056} parts={done ? [[2000, "2·1000", LINE], [600, "600", GOOD]] : [[2600, "2600", LINE]]} /><Stack x={320} y={172} w={56} k={0.14} parts={done ? [[600, "G–C", GOOD], [400, "A–T", LINE]] : [[1000, "1000", LINE]]} /><Note x={250} y={190}>bonds</Note><Note x={348} y={190}>pairs</Note></>}
    </Stage>
  ),
  "charge-of-a-chain": (p) => (
    <Stage {...p} label="The peptide Lys-Glu-Ala-Arg-Asp-Lys" height={156} answer="+3 − 2 from the sides, +1 − 1 at the ends: +1">
      {(t, done) => <><Beads x={62} step={55} y={76} r={21} list={[["Lys", 1], ["Glu", -1], ["Ala", 0], ["Arg", 1], ["Asp", -1], ["Lys", 1]].map(([w, q]) => (done && q ? [w, q > 0 ? GOOD : HOT, q > 0 ? "+" : "−"] : [w]))} /><Note x={26} y={52} color={done ? GOOD : undefined} size={13}>{done ? "NH₃⁺" : "N"}</Note><Note x={372} y={52} color={done ? HOT : undefined} size={13}>{done ? "COO⁻" : "C"}</Note></>}
    </Stage>
  ),
  "a-puzzle-of-pieces": (p) => (
    <Stage {...p} label="Four pieces of a pentapeptide" seconds={3} height={206} answer="They overlap to Ser-Ala-Gly-Phe-Val">
      {(t, done) => { const s = done ? go(t, 0.3, 2.4) : 0; const list = [["Ser", "Ala", 0, 40, 20], ["Ala", "Gly", 1, 240, 100], ["Gly", "Phe", 2, 60, 128], ["Phe", "Val", 3, 226, 26]]; return <>{list.map(([a, b, n, x0, y0]) => { const [x, y] = [mix(x0, 34 + n * 68, s), mix(y0, 14 + n * 32, s)]; return <g key={n}>{[a, b].map((w, k) => <g key={w}><rect x={x + k * 68} y={y} width="62" height="26" rx="5" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" /><Note x={x + 31 + k * 68} y={y + 18} color={INK}>{w}</Note></g>)}<Line d={`M${x + 62} ${y + 13}h6`} color={LINE} w={3} /></g>; })}{s === 1 && ["Ser", "Ala", "Gly", "Phe", "Val"].map((w, i) => <g key={w}><rect x={34 + i * 68} y="156" width="62" height="28" rx="5" fill="var(--bg-tertiary)" stroke={GOOD} strokeWidth="2.2" /><Note x={65 + i * 68} y={175} color={GOOD}>{w}</Note></g>)}</>; }}
    </Stage>
  ),
  "how-often-does-it-branch": (p) => (
    <Stage {...p} label="A tree of glucose units" height={186} answer="5.0% branch: one unit in 20">
      {(t, done) => { const units = [...range(done ? 12 : 7).map((i) => [40 + i * 28, 140]), ...range(done ? 8 : 3).map((i) => [150 + i * 24, 114 - i * 11])]; return <><Line d={done ? "M40 140H348M150 114L124 140M150 114L318 37" : "M40 140H226M150 114L124 140M150 114L216 84"} color={LINE} w={2.4} />{!done && <><Note x={244} y={145} size={18}>…</Note><Note x={234} y={82} size={18}>…</Note></>}{units.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={done && i === 3 ? HOT : "var(--bg-tertiary)"} stroke={done && i === 3 ? HOT : INK} strokeWidth="2" />)}<Note x={24} y={36} at="start" color={INK}>2,3-dimethyl: 5.0%</Note>{done && <Note x={124} y={172} color={HOT}>only 2 OH were free here</Note>}</>; }}
    </Stage>
  ),
  "sugar-acids-that-do-not-rotate-light": (p) => (
    <Stage {...p} label="The eight D-aldohexoses" height={186} answer="Allose and galactose: a mirror in the middle">
      {(t, done) => range(8).map((n) => { const v = [4, 2, 1].map((bit) => (n & bit ? 0 : 1)); const sides = [...v, 1]; const on = done && sides.join("") === [...sides].reverse().join(""); return <g key={n}><Column x={40 + n * 46} y={24} step={30} arm={13} sides={sides} color={on ? GOOD : LINE} dot={on ? GOOD : HOT} />{on && <Line d={`M${24 + n * 46} 93H${56 + n * 46}`} color={GOOD} dash w={1.4} />}</g>; })}
    </Stage>
  ),
  "the-code-of-life": (p) => (
    <Stage {...p} label="Two strands of DNA" height={166} answer="5′ → 3′ and 3′ → 5′: they run against each other">
      {(t, done) => <Strand x={56} y={44} step={48} gap={78} seq="GATTCA" bonds ends={done} />}
    </Stage>
  ),
  "four-sugars-under-test": (p) => (
    <Stage {...p} label="Four sugars in Fehling's solution" seconds={2.6} height={176} answer="A and B. Sucrose reduces only after the split">
      {(t, done) => <>{fehling([["glucose", true], ["fructose", true], ["sucrose"], ["maltose", true]], done ? go(t, 0.4, 2.2) : 0)}</>}
    </Stage>
  ),
  "a-quiet-disaccharide": (p) => (
    <Stage {...p} label="Two glucose rings" height={156} answer="Both C1 are used: no CHO can open">
      {(t, done) => done ? <><g transform="translate(400 0) scale(-1 1)"><path d="M322 74L298 95.6H250L226 74L250 52.4H298Z" stroke={INK} strokeWidth="2" /></g><path d="M322 74L298 95.6H250L226 74L250 52.4H298Z" stroke={INK} strokeWidth="2" /><Line d="M174 74V108H226V74" color={GOOD} w={2.6} /><Note x={200} y={114} color={HOT} size={17}>O</Note><Note x={164} y={79} at="end" color={GOOD}>C1</Note><Note x={236} y={79} at="start" color={GOOD}>C1</Note></> : <><Sugar x={118} y={72} s={1.2} words="glucose" /><Sugar x={282} y={72} s={1.2} words="glucose" /><Note x={200} y={78} size={18}>?</Note></>}
    </Stage>
  ),
  "two-neutral-forms": (p) => (
    <Stage {...p} label="Glycine as cation, zwitterion and uncharged molecule" height={196} answer="7.75 − 2.35 = 5.4">
      {(t, done) => <><Note x={200} y={30} color={INK} size={15}>⁺H₃N–CH₂–COOH</Note><Note x={92} y={150} color={done ? GOOD : INK} size={15}>⁺H₃N–CH₂–COO⁻</Note><Note x={312} y={150} color={INK} size={15}>H₂N–CH₂–COOH</Note><Arrow from={[176, 44]} to={[104, 128]} color={LINE} /><Arrow from={[224, 44]} to={[298, 128]} color={LINE} /><Note x={124} y={82} at="end">2.35</Note><Note x={276} y={82} at="start">7.75</Note>{done && <><Arrow both from={[160, 145]} to={[246, 145]} color={GOOD} /><Note x={203} y={134} color={GOOD}>10⁵·⁴</Note></>}<Note x={92} y={174}>zwitterion</Note><Note x={312} y={174}>uncharged</Note></>}
    </Stage>
  ),
  "half-of-a-helix-melts": (p) => { const f = (T) => { const k = Math.exp((-300000 + 900 * T) / (8.314 * T)); return k / (1 + k); }; return (
    <Plot {...p} label="The share of unfolded DNA against the temperature" x={[310, 360]} y={[0, 1.14]} zero={[310, 0]} names={["T (K)", "unfolded"]} xt={p.done ? [320, 330, 345] : [320, 330, 340]} yt={p.done ? [0.25, 0.5, 1] : [0.5, 1]} run={f} runs={[310, 330]} answer="K = e^(−3000/RT) = 0.33: 0.33/1.33 = 25%" then={{ curves: [[f, { to: 354 }]], drop: [[330, f(330)]] }} />
  ); },
};

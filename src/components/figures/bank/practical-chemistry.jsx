import { Arrow, Dot, Line, Note } from "../kit";
import { Flame, Thermometer } from "../things";
import { Bubbles, Burette, Crowd, Flask, Glass, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Chain, Filter, Lead } from "../organic";
import { Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, clamp, mix, range, soft, titrate } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const RED = "#c0453c"; const DARKBLUE = "#2f55c4"; const CHOC = "#7a4a2b"; const ROSE = "#d8637f"; const CLEAR = "var(--bg-tertiary)";
/** Test tubes in a row: [words, words after, colour of the liquid, colour of the solid, more]. Before the solution they are all clear. */
const tubes = (list, done, { w = 44, y = 126, on = [], h = 102 } = {}) => list.map(([words, after, color, solid, more], i) => { const x = 400 * ((i + 0.5) / list.length); return <g key={i}><Tube x={x} y={y} w={w} h={h} level={0.6} color={done && color ? color : LINE} deep={done && color ? 0.6 : 0.14} solid={done ? solid : undefined} />{done && more?.(x, y)}<Note x={x} y={y + 24} color={INK}>{words}</Note><Note x={x} y={y + 46} size={13} color={done && on.includes(i) ? GOOD : undefined}>{done ? after : "?"}</Note></g>; });
/** A titration at the left with words at the right: [words, colour, only after]. */
const titration = (t, done, { from = CLEAR, to, drop = INK, used = 0.6, words = [], ml }) => { const s = done ? go(t, 0.2, 3) : 0; return <><Burette x={100} y={92} h={78} used={0.05 + used * s} color={drop} drops={done && s > 0 && s < 1} /><Flask x={100} y={182} s={0.86} level={0.42} color={s > 0.98 ? to : from} deep={0.45} /><Note x={118} y={36} at="start" size={13}>{ml}</Note>{words.map(([w, color, only], i) => (done || !only) && <Note key={w} x={186} y={74 + i * 27} at="start" color={color ?? INK}>{w}</Note>)}</>; };

export default {
  "the-right-indicator": (p) => (
    <Plot {...p} label="Ammonia is titrated with hydrochloric acid. The ranges of three indicators are marked" x={[0, 42]} y={[0, 13]} names={["mL of HCl", "pH"]} low xt={[10, 20]} yt={[3.1, 4.4, [8.3, "8.3"], [10.5, "10.5"]]} area={[[() => 4.4, 0, 40, () => 3.1, p.done ? GOOD : LINE], [() => 10.5, 0, 40, () => 8.3, LINE]]} answer="NH₄⁺ makes the end point sour: methyl orange" then={{ curves: [[range(100).map((i) => i * 0.4 + 0.02).map((v) => [v, 14 - titrate(v, 20, 0.1, 0.1, [4.74])]), {}]] }} />
  ),
  "apple-green-fire": (p) => (
    <Stage {...p} label="Four salts in a flame" height={176} answer="Barium burns apple green">
      {(t, done) => [["Ba²⁺", "#8cc63f", "apple green"], ["Sr²⁺", RED, "crimson"], ["Ca²⁺", "#d9632f", "brick red"], ["K⁺", "#a77bd0", "lilac"]].map(([w, c, name], i) => <g key={w}><Flame x={52 + i * 99} y={112} s={3} color={done ? c : LINE} /><path d={`M${44 + i * 99} 146v-28h16v28`} stroke={LINE} strokeWidth="2.2" /><Note x={52 + i * 99} y={168} color={done && !i ? GOOD : INK}>{done ? name : w}</Note></g>)}
    </Stage>
  ),
  "acid-that-counts-twice": (p) => (
    <Stage {...p} label="20 mL of NaOH need 25 mL of 0.040 M H₂SO₄" seconds={3.4} height={196} answer="25·0.040·2 = 2.0 mmol in 20 mL: 0.10 M">
      {(t, done) => titration(t, done, { to: CLEAR, ml: "25 mL, 0.040 M H₂SO₄", words: [["20 mL of NaOH"], ["1.0 mmol H₂SO₄", HOT, true], ["2.0 mmol H⁺", GOOD, true]] })}
    </Stage>
  ),
  "brown-with-one-blue-with-the-other": (p) => (
    <Stage {...p} label="One solution with K₄[Fe(CN)₆] and with ammonia" height={186} answer="Cu₂[Fe(CN)₆] is brown, [Cu(NH₃)₄]²⁺ blue">
      {(t, done) => <><Tube x={120} y={126} w={50} h={104} level={0.6} color={LINE} deep={0.14} solid={CHOC} /><Note x={120} y={150}>+ K₄[Fe(CN)₆]</Note><Tube x={280} y={126} w={50} h={104} level={0.6} color={DARKBLUE} deep={0.75} /><Note x={280} y={150}>+ much NH₃</Note><Note x={200} y={80} color={done ? GOOD : undefined} size={18}>{done ? "Cu²⁺" : "?"}</Note></>}
    </Stage>
  ),
  "white-that-melts-away-in-hot-water": (p) => (
    <Stage {...p} label="A white precipitate, the same in hot water, and with K₂CrO₄" height={186} answer="Only PbCl₂ dissolves in hot water: Pb²⁺">
      {(t, done) => <>{[["cold", INK, 0], ["hot water", undefined, 1], ["+ K₂CrO₄", TINTS.yellow, 0]].map(([w, solid, hot], i) => <g key={w}><Tube x={76 + i * 124} y={122} w={48} h={102} level={0.6} color={LINE} deep={0.14} solid={solid} />{hot ? <Flame x={200} y={156} s={1.1} /> : null}<Note x={76 + i * 124} y={174} color={INK}>{w}</Note></g>)}{done && <Note x={138} y={70} color={GOOD}>PbCl₂</Note>}{done && <Note x={262} y={70} color={GOOD}>PbCrO₄</Note>}</>}
    </Stage>
  ),
  "heat-in-a-paper-cup": (p) => (
    <Stage {...p} label="50 mL of acid and 50 mL of base in a cup, from 25.0 °C to 31.7 °C" seconds={3} height={186} answer="100·4.2·6.7 = 2814 J for 0.050 mol">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; return <><path d="M66 40L82 160H178L194 40" stroke={LINE} strokeWidth="2.4" /><path d="M75 84L85 158H175L185 84Z" fill={HOT} fillOpacity={0.14 + 0.2 * s} /><Thermometer x={130} y={150} h={132} level={0.3 + 0.32 * s}>{`${mix(25, 31.7, s).toFixed(1)} °C`}</Thermometer><Rows x={[238, 238]} y={64} step={28} size={15} rows={[["", "50 mL, 1.0 M HCl"], ["", "50 mL, 1.0 M NaOH"], ["", "25.0 → 31.7 °C"]]} /></>; }}
    </Stage>
  ),
  "inside-the-brown-ring": (p) => (
    <Stage {...p} label="Two layers with a brown ring between them" height={186} answer="x + 5·0 + 1 = +2: iron has +1">
      {(t, done) => <><Tube x={92} y={150} w={56} h={124} level={0.75} color={LINE} deep={0.12} /><path d="M65 104V132Q65 149 83 149H101Q119 149 119 132V104Z" fill={TINTS.yellow} fillOpacity="0.14" /><rect x="65" y="98" width="54" height="9" fill={CHOC} /><Note x={258} y={62} color={INK} size={18}>[Fe(H₂O)₅(NO)]²⁺</Note><Rows x={[190, 250]} y={102} step={26} size={15} on={(i) => done && !i} rows={[["Fe", done ? "+1" : "?"], ["H₂O", "0"], ["NO", "+1"]]} /></>}
    </Stage>
  ),
  "four-anions-four-signs": (p) => (
    <Stage {...p} label="Tests for four anions" height={186} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => tubes([["P: S²⁻", "violet", TINTS.violet], ["Q: NO₃⁻", "brown ring", undefined, undefined, (x, y) => <rect x={x - 21} y={y - 40} width="42" height="8" fill={CHOC} />], ["R: Cl⁻", "red vapour", undefined, undefined, (x, y) => <Crowd x={x - 18} y={y - 98} w={36} h={34} n={8} r={3.4} color={RED} />], ["S: CH₃COO⁻", "blood red", RED]], done)}
    </Stage>
  ),
  "coloured-metals": (p) => (
    <Stage {...p} label="Tests for four cations" height={186} answer="P-3, Q-2, R-4, S-1">
      {(t, done) => tubes([["P: Fe³⁺", "blood red", RED], ["Q: Cu²⁺", "brown solid", undefined, CHOC], ["R: Ni²⁺", "rose solid", undefined, ROSE], ["S: Co²⁺", "blue", TINTS.blue]], done)}
    </Stage>
  ),
  "purple-is-its-own-signal": (p) => (
    <Stage {...p} label="Oxalic acid is titrated with permanganate" seconds={3.4} height={196} answer="R is false: MnO₄⁻ makes Cl₂ from HCl">
      {(t, done) => <>{titration(t, done, { to: TINTS.violet, drop: TINTS.violet, ml: "KMnO₄", words: [["H₂C₂O₄, H₂SO₄, warm"], ["one drop too much: violet", TINTS.violet, true], ["Mn²⁺ speeds it up", GOOD, true]] })}</>}
    </Stage>
  ),
  "why-ammonium-chloride-is-added": (p) => (
    <Stage {...p} label="0.10 M ammonia, alone and with 0.50 M NH₄Cl" height={186} answer="1.8·10⁻⁵·0.10/0.50 = 3.6·10⁻⁶">
      {(t, done) => <>{[["NH₃ alone", 14, "1300·10⁻⁶"], ["with NH₄Cl", 1, "3.6·10⁻⁶"]].map(([w, n, v], i) => <g key={w}><Glass x={110 + i * 180} y={136} w={110} h={108} level={0.8} color={LINE} deep={0.12} />{i === 1 && <Crowd x={240} y={54} w={100} h={78} n={16} r={6} color={HOT} seed={3} />}{(done || !i) && <Crowd x={60 + i * 180} y={54} w={100} h={78} n={n} r={4} color={INK} seed={1} />}<Note x={110 + i * 180} y={158} color={INK}>{w}</Note>{done && <Note x={110 + i * 180} y={180} size={13} color={i ? GOOD : undefined}>[OH⁻] = {v}</Note>}</g>)}{!done && <><Dot x={96} y={176} r={4} color={INK} /><Note x={106} y={181} at="start">OH⁻</Note><Dot x={270} y={176} r={6} color={HOT} /><Note x={282} y={181} at="start">NH₄⁺</Note></>}</>}
    </Stage>
  ),
  "a-salt-under-test": (p) => (
    <Stage {...p} label="A white salt with acid, with chromate and in the flame" seconds={4} height={186} answer="CO₂, yellow BaCrO₄ and a green flame: BaCO₃">
      {(t, done) => <><Lead from={[46, 136, 38, 78, 0.5, LINE, "+ HCl"]} to={[134, 136, 50, 78, 0.6, INK, "lime water"]} t={t} on={done} dark={0.16} solid={INK} /><Tube x={236} y={136} w={44} h={104} level={0.6} color={LINE} deep={0.14} solid={TINTS.yellow} /><Note x={236} y={160} color={INK} size={13}>+ K₂CrO₄</Note><Flame x={340} y={108} s={3} color="#8cc63f" /><path d="M332 142v-28h16v28" stroke={LINE} strokeWidth="2.2" /><Note x={340} y={160} color={INK} size={13}>flame</Note></>}
    </Stage>
  ),
  "vinegar-after-dilution": (p) => (
    <Stage {...p} label="10.0 mL of vinegar become 100 mL, and 20.0 mL of this need 16.0 mL of 0.100 M NaOH" height={146} answer="1.6·5 = 8.0 mmol in 10 mL: 0.80·60 = 48 g/L">
      {(t, done) => <><Chain y={58} done={done} first={4} list={[["10.0 mL", "vinegar"], ["100 mL", "with water"], ["20.0 mL", "taken out"], ["16.0 mL", "NaOH, 0.100 M"]]} />{done && <><Note x={56} y={128} color={GOOD}>8.0 mmol</Note><Note x={250} y={128} color={HOT}>1.6 mmol</Note></>}</>}
    </Stage>
  ),
  "hard-before-and-after-boiling": (p) => (
    <Stage {...p} label="50 mL of water need 8.0 mL of EDTA before and 5.0 mL after boiling" height={186} answer="3.0 mL·0.010 M = 0.030 mmol: 3 mg in 50 mL">
      {(t, done) => <>{[["before", 8], ["after boiling", 5]].map(([w, v], i) => <g key={w}><rect x={92 + i * 110} y={26} width="26" height="122" stroke={LINE} strokeWidth="2" /><rect x={93 + i * 110} y={147 - v * 13} width="24" height={v * 13} fill={HOT} fillOpacity="0.4" /><Note x={126 + i * 110} y={152 - v * 13} at="start" color={INK}>{v}.0 mL</Note><Note x={105 + i * 110} y={170}>{w}</Note></g>)}{done && <><Arrow both from={[304, 43]} to={[304, 82]} color={GOOD} /><Note x={314} y={60} at="start" color={GOOD}>3.0 mL</Note><Note x={314} y={82} at="start" color={GOOD}>60 mg/L</Note></>}</>}
    </Stage>
  ),
  "two-kinds-of-iron": (p) => (
    <Stage {...p} label="25 mL need 10 mL of KMnO₄, after zinc 25 mL" height={186} answer="(2.5 − 1.0) mmol in 25 mL: 0.060 mol/L">
      {(t, done) => <><Stack x={70} y={152} w={74} k={48} parts={[[1, done ? "Fe²⁺, 1.0" : "10 mL", TINTS.violet]]} size={12} /><Stack x={226} y={152} w={74} k={48} parts={done ? [[1, "Fe²⁺, 1.0", TINTS.violet], [1.5, "Fe³⁺, 1.5", GOOD]] : [[2.5, "25 mL", TINTS.violet]]} size={12} /><Note x={107} y={172} color={INK}>as it is</Note><Note x={263} y={172} color={INK}>after zinc</Note>{done && <Note x={316} y={60} at="start">mmol</Note>}</>}
    </Stage>
  ),
  "separate-by-behaviour": (p) => (
    <Stage {...p} label="Three white chlorides on a filter: hot water, then ammonia" seconds={5} height={196} answer="Hg₂Cl₂ turns black and stays">
      {(t, done) => { const n = done ? (t > 3.2 ? 2 : t > 1 ? 1 : 0) : 0; return [0, 1, 2].map((i) => <g key={i}>{(i === 0 || n >= i) ? <Filter x={74 + i * 126} y={114} s={1.05} parts={[[["#ddd", 30], ["#bbb", 22], ["#eee", 18]], [["#ddd", 30], ["#bbb", 22]], [["#4a4a4a", 26], [LINE, 4]]][i]} drop={i ? INK : undefined}>{["", "hot water", "NH₃"][i]}</Filter> : <Note x={74 + i * 126} y={90} size={20}>?</Note>}<Note x={74 + i * 126} y={184} size={13} color={i === 2 && n > 1 ? GOOD : undefined}>{i === 0 ? "AgCl, PbCl₂, Hg₂Cl₂" : n >= i ? ["", "PbCl₂ leaves", "AgCl leaves"][i] : ""}</Note></g>); }}
    </Stage>
  ),
  "making-a-sol": (p) => (
    <Stage {...p} label="FeCl₃ solution and water" seconds={4} height={186} answer="Drop by drop into boiling water: tiny grains">
      {(t, done) => { const s = done ? go(t, 0.5, 3.6) : 0; return <><Glass x={150} y={140} w={104} h={96} level={0.72} color={done ? CHOC : LINE} deep={0.12 + 0.6 * s} />{done && <><Bubbles x={150} y={136} w={80} h={60} n={8} t={t} /><Flame x={150} y={176} s={1.6} />{s < 1 && <Dot x={150} y={16 + ((t * 60) % 54)} r={4} color={TINTS.yellow} />}</>}<Note x={222} y={34} at="start" color={INK}>FeCl₃</Note><Note x={222} y={96} at="start" color={INK}>{done ? "water, 100 °C" : "water"}</Note>{done && s === 1 && <Note x={222} y={122} at="start" color={GOOD}>Fe(OH)₃, 1–100 nm</Note>}</>; }}
    </Stage>
  ),
  "gases-by-nose-and-paper": (p) => (
    <Stage {...p} label="Four gases and paper with K₂Cr₂O₇" seconds={2.6} height={166} answer="SO₂ and H₂S give electrons: Cr⁶⁺ → Cr³⁺">
      {(t, done) => { const s = done ? go(t, 0.4, 2.2) : 0; return ["CO₂", "SO₂", "H₂S", "NH₃"].map((w, i) => { const on = i === 1 || i === 2; return <g key={w}><rect x={32 + i * 99} y="28" width="40" height="84" rx="2" fill={HOT} fillOpacity={on ? 0.85 * (1 - s) : 0.85} /><rect x={32 + i * 99} y="28" width="40" height="84" rx="2" fill={TINTS.green} fillOpacity={on ? s : 0} stroke={LINE} strokeWidth="1.6" /><Note x={52 + i * 99} y={140} color={done && on ? GOOD : INK} size={16}>{w}</Note></g>; }); }}
    </Stage>
  ),
  "two-mistakes-in-the-salt-analysis": (p) => (
    <Stage {...p} label="Cu²⁺ with H₂S and with much ammonia" height={186} answer="CuS falls in acid. With NH₃ it is deep blue">
      {(t, done) => tubes([["Cu²⁺, H⁺, H₂S", "black CuS", undefined, "#4a4a4a"], ["Cu²⁺, much NH₃", "deep blue", DARKBLUE]], done, { w: 52 })}
    </Stage>
  ),
  "what-must-be-there": (p) => (
    <Stage {...p} label="A colourless solution goes through five tests" height={p.done ? 176 : 146} answer="A, B, C. No test here can see Na⁺">
      {(t, done) => <><Chain y={52} done={done} first={5} size={12} list={[["HCl", "nothing"], ["H₂S, acid", "nothing"], ["NH₃", "white jelly", done], ["H₂S", "nothing"], ["CO₃²⁻", "nothing"]]} />{done && <><Note x={125} y={136} color={INK} size={13}>no Cu²⁺</Note><Note x={200} y={136} color={GOOD} size={13}>Al(OH)₃</Note><Note x={350} y={136} color={INK} size={13}>no Ba²⁺</Note></>}</>}
    </Stage>
  ),
  "strength-of-a-bottle": (p) => (
    <Stage {...p} label="10 mL of hydrogen peroxide become 100 mL, and 10 mL of this need 20 mL of 0.020 M KMnO₄" height={146} answer="1.0 mmol per mL: 0.50 mol O₂ per litre, 11.2 L">
      {(t, done) => <><Chain y={58} done={done} first={4} list={[["10 mL", "H₂O₂"], ["100 mL", "with water"], ["10 mL", "taken out"], ["20 mL", "KMnO₄, 0.020 M"]]} />{done && <><Note x={56} y={128} color={GOOD}>10 mmol</Note><Note x={250} y={128} color={HOT}>1.0 mmol</Note><Note x={345} y={128} color={TINTS.violet}>0.40 mmol</Note></>}</>}
    </Stage>
  ),
  "two-chlorides-one-precipitate": (p) => (
    <Stage {...p} label="1.330 g of NaCl and KCl give 2.870 g of AgCl" height={186} answer="20 mmol Cl⁻: 10 of each, 585/1330 = 44%">
      {(t, done) => <><Stack x={90} y={156} w={84} k={0.1} parts={done ? [[585, "NaCl, 585", GOOD], [745, "KCl, 745", HOT]] : [[1330, "1.330 g", LINE]]} /><Tube x={280} y={150} w={54} h={120} level={0.65} color={LINE} deep={0.14} solid={INK} /><Note x={132} y={176} color={INK}>mixture</Note><Note x={280} y={174} color={INK}>AgCl, 2.870 g</Note></>}
    </Stage>
  ),
  "the-wrong-indicator": (p) => { const pts = range(97).map((i) => 0.02 + i * 0.01).map((s) => [s * 100, 4.74 + Math.log10(s / (1 - s))]); return (
    <Plot {...p} label="The pH of acetic acid against the share that is neutralised" x={[0, 118]} y={[2.6, 7.4]} zero={[0, 2.6]} names={["neutralised (%)", "pH"]} xt={p.done ? [31, 50] : [50]} low yt={[4.4]} dots={[[50, 4.74, "4.74", 10, -8]]} curves={[[() => 4.4, { from: 0, to: 100, dash: true, color: LINE }]]} answer="10^(4.40 − 4.74) = 0.457: 0.457/1.457 = 31%" then={{ curves: [[pts, {}]], drop: [[31.4, 4.4]] }} />
  ); },
  "when-does-the-red-appear": (p) => (
    <Stage {...p} label="Chloride is titrated with silver nitrate, chromate shows the end" seconds={3.4} height={196} answer="1.1·10⁻¹²/1.8·10⁻¹⁰ = 6.1·10⁻³ mol/L">
      {(t, done) => titration(t, done, { from: TINTS.yellow, to: BAD, ml: "AgNO₃", words: [["AgCl: 1.8·10⁻¹⁰"], ["Ag₂CrO₄: 1.1·10⁻¹²"], ["[Ag⁺]² = 1.8·10⁻¹⁰", HOT, true]] })}
    </Stage>
  ),
  "yellow-only-while-it-is-hot": (p) => (
    <Stage {...p} label="A powder that is yellow while hot and white when cold" height={186} answer="ZnO does this. Zn(OH)₂ dissolves in NaOH">
      {(t, done) => <>{[["cold", INK], ["hot", TINTS.yellow], ["cold again", INK]].map(([w, c], i) => <g key={w}><Tube x={76 + i * 124} y={122} w={48} h={102} level={0} color={LINE} solid={c} />{i === 1 && <Flame x={200} y={158} s={1.3} />}<Note x={76 + i * 124} y={178} color={INK}>{w}</Note></g>)}{done && <><Note x={138} y={74} color={GOOD}>ZnCO₃</Note><Note x={262} y={74} color={GOOD}>ZnO</Note></>}</>}
    </Stage>
  ),
  "how-much-iodide-is-left": (p) => (
    <Stage {...p} label="A solution with 0.10 M Cl⁻ and 0.010 M I⁻ gets more and more Ag⁺" height={166} answer="[I⁻] = 4.7·10⁻⁸: 4.7·10⁻⁴% of 0.010">
      {(t, done) => { const x = (v) => 40 + (v + 15) * 46; return <><Arrow from={[40, 92]} to={[368, 92]} color={LINE} /><Note x={366} y={118} at="end">log [Ag⁺]</Note>{[-14, -12, -10].map((v) => <g key={v}><Line d={`M${x(v)} 86V98`} color={LINE} /><Note x={x(v)} y={118}>−{-v}</Note></g>)}{done && <><rect x={x(-14.07)} y="82" width={x(-8.74) - x(-14.07)} height="20" fill={TINTS.yellow} fillOpacity="0.4" /><rect x={x(-8.74)} y="82" width={360 - x(-8.74)} height="20" fill={INK} fillOpacity="0.4" /><Note x={x(-14.07)} y={68} at="start" color={HOT}>AgI falls out</Note><Note x={x(-8.74) + 6} y={68} color={INK}>AgCl too</Note><Note x={x(-8.74)} y={46} color={GOOD}>1.8·10⁻⁹</Note></>}{!done && <Note x={200} y={52} color={INK}>AgI: 8.5·10⁻¹⁷, AgCl: 1.8·10⁻¹⁰</Note>}</>; }}
    </Stage>
  ),
  "acid-and-salt-of-the-same-kind": (p) => (
    <Stage {...p} label="The sample needs 20 mL of 0.10 M NaOH and then 40 mL of 0.030 M KMnO₄" height={186} answer="3.0 mmol oxalate − 1.0 mmol acid = 2.0 mmol">
      {(t, done) => <><Stack x={214} y={158} w={92} k={42} parts={done ? [[1, "acid, 1.0", HOT], [2, "salt, 2.0", GOOD]] : [[3, "?", LINE]]} /><Rows x={[24, 24]} y={52} step={26} size={15} rows={[["NaOH: 20 mL, 0.10 M"], [done ? "2.0 mmol OH⁻: 1.0 acid" : ""], ["KMnO₄: 40 mL, 0.030 M"], [done ? "1.2·5/2 = 3.0 in all" : ""]]} /><Note x={260} y={178}>oxalate, mmol</Note></>}
    </Stage>
  ),
};

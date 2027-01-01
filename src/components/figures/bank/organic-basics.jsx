import { Arrow, Dot, Line, Note } from "../kit";
import { Shape, Struct, To } from "../chem";
import { Choice, Fischer, Hexa, Newman, Route } from "../organic";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** The four molecules of the picture "chiral-four", with the places that they have there. */
const FOUR = [
  { at: [0, 0], lines: "M48.6 43.4L82.4 23.9L116.2 43.4V75.8", wedge: "M116.2 43.4L148.5 21.4L151.4 26.5Z", words: [[116, 88, "OH", "start", -6]], centre: [116.2, 43.4], order: [[116, 88], [60, 36], [150, 24]], clock: true },
  { at: [200, 0], lines: "M116.6 52.1L132.3 79.3M116.6 52.1H77.6M81 52.1L64.6 23.7M75.9 55L59.5 26.6M77.6 52.1L62 79.2", dash: [116.6, 52.1, 136.1, 18.3], words: [[132, 92, "NH₂", "start", -5], [58, 22, "O", "middle", 0], [58, 92, "HO", "end", 8]], centre: [116.6, 52.1], order: [[132, 92], [77, 52], [136, 18]] },
  { at: [0, 138], lines: "M103.4 45.1L71.6 26.8M103.4 45.1V77.5", dash: [103.4, 45.1, 131.5, 29], words: [[104, 90, "Br", "middle", 0], [64, 24, "Cl", "middle", 0], [138, 26, "F", "middle", 0]], centre: [103.4, 45.1], order: [[104, 90], [64, 24], [138, 26]] },
  { at: [200, 138], lines: "M141.3 56.7L156.9 29.7M141.3 56.7H102.3L82.8 22.9H43.8L24.3 56.7L43.8 90.4H82.8L102.3 56.7M95.6 56.7L79.5 28.7M47.2 28.7L31.1 56.7M47.2 84.6H79.5", dash: [141.3, 56.7, 161, 90.4], words: [[162, 24, "OH", "start", -6]], centre: [141.3, 56.7], order: [[162, 24], [102, 57], [161, 90]], clock: true },
];
const hash = ([a, b, c, d]) => { const [ux, uy] = [(c - a) / Math.hypot(c - a, d - b), (d - b) / Math.hypot(c - a, d - b)]; return range(9).map((i) => { const s = (i + 0.6) / 9; const [x, y, w] = [a + (c - a) * s, b + (d - b) * s, 0.4 + 2.8 * s]; return `M${x - uy * w} ${y + ux * w}L${x + uy * w} ${y - ux * w}`; }).join(""); };
const FACES = [[], [0], [0, 1], [0, 2], [0, 3], [0, 1, 2], [0, 1, 3], [0, 2, 3], [0, 2, 4]];

export default {
  "the-other-way-round": (p) => (
    <Stage {...p} label="Four carbanions" height={156} answer="CH₃ groups push: the charge hurts more">
      {(t, done) => [3, 2, 1, 0].map((n, i) => <g key={n}><Shape x={52 + i * 99} y={72} of="tetra" centre="C" ends={[null, ...range(3).map((k) => (k < n ? "CH₃" : "H"))]} s={38} r={12} color={{ "CH₃": HOT }} /><Note x={52 + i * 99} y={140} color={done && !n ? GOOD : undefined}>{"ABCD"[i]}</Note></g>)}
    </Stage>
  ),
  "what-the-formula-c8h8o-tells": (p) => (
    <Stage {...p} label="A molecule C₈H₈O against the chain C₈H₁₈O" height={176} answer="10 H too few, 2 for each ring or bond: 5">
      {(t, done) => done ? <><Struct of="CC(=O)c1ccccc1" x={130} y={84} k={32} size={16} /><Rows x={[256, 280]} y={56} step={28} rows={[["1", "ring"], ["3", "C=C"], ["1", "C=O"]]} /></> : <><Note x={200} y={74} color={INK} size={26}>C₈H₈O</Note><Note x={200} y={112}>full of H it would be C₈H₁₈O</Note></>}
    </Stage>
  ),
  "name-the-aldehyde": (p) => (
    <Stage {...p} label="CH₂=CH–CH(CH₃)–CHO" height={166} answer="C-1 is always the CHO group: but-3-enal">
      {(t, done) => <Struct of={done ? "C=CC(C*)[CHO]" : "C=CC(C)[CHO]"} x={200} y={84} k={52} size={19} nums={done ? { 0: "4", 1: "3", 2: "2", 4: "1" } : {}} />}
    </Stage>
  ),
  "pulling-makes-acids-stronger": (p) => (
    <Stage {...p} label="Ethanoic, chloroethanoic and fluoroethanoic acid" height={146} answer="F pulls more than Cl, H does not pull">
      {(t, done) => <Choice y={62} low={64} k={27} size={15} list={[["C[COOH]", done ? "pKₐ 4.8" : "ethanoic acid"], ["ClC[COOH]", done ? "pKₐ 2.9" : "chloro-"], ["FC[COOH]", done ? "pKₐ 2.6" : "fluoro-", done]]} />}
    </Stage>
  ),
  "helpers-around-a-double-bond": (p) => (
    <Stage {...p} label="2,3-Dimethylbut-2-ene" height={166} answer="4 CH₃ groups with 3 H each: 12">
      {(t, done) => <Struct of={done ? "[CH3]*C([CH3]*)=C([CH3]*)[CH3]*" : "CC(C)=C(C)C"} x={200} y={84} k={48} size={19} />}
    </Stage>
  ),
  "all-alcohols-of-one-formula": (p) => (
    <Stage {...p} label="All alcohols with the formula C₅H₁₂O" height={156} answer="3 + 4 + 1 = 8 places for OH">
      {(t, done) => done ? <Choice y={66} low={62} k={32} ends={false} list={[["C*C*C*CC", "3"], ["C*C*(C)C*C*", "4"], ["C*C(C)(C)C", "1"]]} /> : <Note x={200} y={86} color={INK} size={26}>C₅H₁₂O</Note>}
    </Stage>
  ),
  "two-sources-of-isomers": (p) => (
    <Stage {...p} label="Pent-3-en-2-ol" height={216} answer="2 at the double bond · 2 at C-2 = 4">
      {(t, done) => done ? <Choice cols={2} y={46} step={104} low={55} k={28} list={[["CC=CC(^O)C", "E"], ["CC=CC(_O)C", "E"], ["CC=C\\C(^O)C", "Z"], ["CC=C\\C(_O)C", "Z"]]} /> : <Struct of="CC=CC(O)C" x={200} y={100} k={46} size={18} />}
    </Stage>
  ),
  "electron-lovers": (p) => (
    <Stage {...p} label="Ammonia, boron trifluoride, cyanide and methoxide" height={166} answer="Boron has only 6 electrons: an empty orbital">
      {(t, done) => <><Shape x={56} y={76} of="tetra" centre="N" ends={[done ? null : undefined, "H", "H", "H"]} s={36} r={11} /><Shape x={154} y={76} of="flat" centre="B" ends={["F", "F", "F"]} s={36} r={11} color={done ? { centre: GOOD } : undefined} />{[["C≡N⁻", 250], ["CH₃O⁻", 344]].map(([w, x]) => <g key={w}><Note x={x} y={82} color={INK} size={18}>{w}</Note>{done && range(2).map((k) => <Dot key={k} x={x - 4 + k * 8} y={58} r={2.8} color={HOT} />)}</g>)}{["A", "B", "C", "D"].map((w, i) => <Note key={w} x={[56, 154, 250, 344][i]} y={146} color={done && i === 1 ? GOOD : undefined}>{done ? ["a pair", "a gap", "a pair", "a pair"][i] : w}</Note>)}</>}
    </Stage>
  ),
  "which-rings-are-aromatic": (p) => (
    <Stage {...p} label="Four rings: A with five atoms and a negative charge, B with seven atoms and a positive charge, C with eight atoms, D with three atoms and a positive charge" height={156} answer="6, 6 and 2 are 4n + 2. 8 is not">
      {(t, done) => <Choice y={64} low={74} k={25} size={13} list={[["[CH-]1C=CC=C1", done ? "A: 6 e⁻" : "A", done], ["[CH+]1C=CC=CC=C1", done ? "B: 6 e⁻" : "B", done], ["C1=CC=CC=CC=C1", done ? "C: 8 e⁻" : "C"], ["[CH+]1C=C1", done ? "D: 2 e⁻" : "D", done]]} />}
    </Stage>
  ),
  "right-or-left": (p) => (
    <Stage {...p} label="Four molecules drawn with wedge bonds: A butan-2-ol, B alanine, C bromochlorofluoromethane, D 1-phenylethanol" seconds={3} height={252} answer="A and D turn to the right: R">
      {(t, done) => { const s = done ? go(t, 0.4, 2.6) : 0; return FOUR.map(({ at: [x, y], lines, wedge, dash, words, centre: [cx, cy], order, clock }, i) => { const from = Math.atan2(order[0][1] - cy, order[0][0] - cx); const way = clock ? 1 : -1; const to = from + way * (clock ? 4 : 4) * s; const r = 17; const big = Math.abs(to - from) > Math.PI ? 1 : 0; return <g key={i} transform={`translate(${x} ${y - (i > 1 ? 10 : 0)})`}><Note x={14} y={26} color={HOT} size={15}>{"ABCD"[i]}</Note><path d={lines} stroke={INK} strokeWidth="2" strokeLinejoin="round" />{wedge && <path d={wedge} fill={INK} />}{dash && <path d={hash(dash)} stroke={INK} strokeWidth="1.6" />}{words.map(([a, b, w, side, move]) => <Note key={w} x={a + move} y={b} at={side} color={INK} size={14}>{w}</Note>)}{s > 0.05 && <path d={`M${cx + r * Math.cos(from)} ${cy + r * Math.sin(from)}A${r} ${r} 0 ${big} ${clock ? 1 : 0} ${cx + r * Math.cos(to)} ${cy + r * Math.sin(to)}`} stroke={clock ? GOOD : HOT} strokeWidth="2.6" />}{s === 1 && <Note x={cx + (i === 1 ? -4 : i === 3 ? 34 : -30)} y={i === 1 ? 110 : i === 3 ? 62 : 80} color={clock ? GOOD : HOT} size={17}>{clock ? "R" : "S"}</Note>}</g>; }); }}
    </Stage>
  ),
  "the-isomers-of-tartaric-acid": (p) => (
    <Stage {...p} label="Tartaric acid" height={176} answer="Two mirror twins and one with a mirror inside: 3">
      {(t, done) => done ? [[["H", "OH"], ["HO", "H"]], [["HO", "H"], ["H", "OH"]], [["H", "OH"], ["H", "OH"]]].map((sides, i) => <g key={i}><Fischer x={74 + i * 126} y={78} top="COOH" low="COOH" sides={sides} step={32} color={i === 2 ? GOOD : INK} />{i === 2 && <Line d="M278 78H374" color={GOOD} dash w={1.4} />}<Note x={74 + i * 126} y={164} color={i === 2 ? GOOD : undefined}>{["R,R", "S,S", "meso"][i]}</Note></g>) : <Struct of="[HOOC]C(O)C(O)[COOH]" x={200} y={88} k={46} size={18} />}
    </Stage>
  ),
  "a-group-that-pushes-from-afar": (p) => (
    <Stage {...p} label="Four benzyl cations with NO₂, CH₃, H and CH₃O in para position" height={196} answer="CH₃O gives a lone pair, NO₂ takes electrons">
      {(t, done) => [["NO₂", 4], ["CH₃", 2], ["H", 3], ["OCH₃", 1]].map(([w, n], i) => <g key={w}><Hexa x={52 + i * 99} y={84} r={25} at={{ 0: ["CH₂⁺", INK], 3: [w, done && n === 1 ? GOOD : HOT] }} size={14} />{done && <><Arrow from={n < 3 ? [52 + i * 99 + 34, 122] : n === 4 ? [52 + i * 99 + 34, 60] : [0, 0]} to={n < 3 ? [52 + i * 99 + 34, 60] : n === 4 ? [52 + i * 99 + 34, 122] : [0, 0]} color={n === 3 ? "none" : n === 4 ? HOT : GOOD} w={n === 1 ? 3.4 : 2} /><Note x={52 + i * 99} y={172} color={n === 1 ? GOOD : undefined}>{n}.</Note></>}</g>)}
    </Stage>
  ),
  "where-is-the-lone-pair": (p) => (
    <Stage {...p} label="Pyrrole, pyridine, aniline and cyclohexylamine" height={166} answer="The freer the lone pair, the stronger the base">
      {(t, done) => <><Choice y={62} low={66} k={26} list={[["[NH]1C=CC=C1", done ? "in the ring" : "pyrrole"], ["n1ccccc1", done ? "free, sp²" : "pyridine"], ["c1ccccc1[NH2]", done ? "half in the ring" : "aniline"], ["C1CCCCC1[NH2]", done ? "free, sp³" : "cyclohexyl-", done]]} />{done && ["4.", "2.", "3.", "1."].map((w, i) => <Note key={w} x={50 + i * 100} y={152} color={i === 3 ? GOOD : INK}>{w}</Note>)}</>}
    </Stage>
  ),
  "the-most-acidic-hydrocarbon": (p) => (
    <Stage {...p} label="Propene, toluene, cycloheptatriene and cyclopentadiene" height={156} answer="Without H⁺ this ring has 6 π electrons">
      {(t, done) => <Choice y={66} low={70} k={26} list={[["C=CC", done ? "pKₐ 43" : "A"], ["Cc1ccccc1", done ? "pKₐ 41" : "B"], ["C1C=CC=CC=C1", done ? "pKₐ 36" : "C"], ["C1C=CC=C1", done ? "pKₐ 16" : "D", done]]} />}
    </Stage>
  ),
  "one-chlorine-many-places": (p) => (
    <Stage {...p} label="2-Methylbutane reacts with chlorine in light" height={212} answer="2 + 1 + 2 + 1 = 6">
      {(t, done) => done ? <Choice cols={2} y={42} step={104} low={56} k={27} list={[["ClCC*(C)CC", "with a twin: 2"], ["CC(Cl)(C)CC", "1"], ["CC(C)C*(Cl)C", "with a twin: 2"], ["CC(C)CCCl", "1"]]} /> : <Route y={104} k={34} steps={[["CC(C)CC"], ["~C₅H₁₁Cl ?"]]} over={[["Cl₂, light"]]} />}
    </Stage>
  ),
  "not-quite-pure": (p) => (
    <Stage {...p} label="The rotation of light goes from −12.0° for pure S to +12.0° for pure R" height={156} answer="(7.2 + 12)/24 = 0.80">
      {(t, done) => { const x = (a) => 200 + a * 12.5; return <><Line d="M50 84H350" color={LINE} w={3} />{done && <Line d={`M50 84H${x(7.2)}`} color={GOOD} w={5} />}{[[-12, "−12.0°", "pure S"], [0, "0°", ""], [12, "+12.0°", "pure R"]].map(([a, w, n]) => <g key={w}><Line d={`M${x(a)} 76V92`} color={LINE} w={2.2} /><Note x={x(a)} y={112}>{w}</Note><Note x={x(a)} y={132} color={INK}>{n}</Note></g>)}<Dot x={x(7.2)} y={84} r={7} color={HOT} /><Note x={x(7.2)} y={62} color={HOT}>+7.2°</Note>{done && <Note x={x(-2.4)} y={62} color={GOOD}>80%</Note>}</>; }}
    </Stage>
  ),
  "more-enol-than-ketone": (p) => (
    <Stage {...p} label="Acetone, acetaldehyde, pentane-2,4-dione and cyclohexanone" height={186} answer="The enol has a ring with an H bond">
      {(t, done) => done ? <><Struct of="CC(=O)CC(=O)C" x={96} y={84} k={30} /><To x={200} y={84} both w={36} /><g transform="translate(306 84)"><path d="M0 34L-36 14M0 38L-35 18.5M-36 14V-12M36 14V-12M39.5 12V-12M0 34L36 14M-36 14L-64 30M36 14L64 30" stroke={INK} strokeWidth="2" /><Note x={-36} y={-18} color={HOT} size={16}>O</Note><Note x={36} y={-18} color={HOT} size={16}>O</Note><Note x={-8} y={-32} color={GOOD} size={16}>H</Note><Line d="M-26 -26L-15 -34" color={INK} /><Line d="M1 -36L26 -26" color={GOOD} dash /></g><Note x={306} y={154} color={GOOD}>about 80%</Note><Note x={96} y={154}>about 20%</Note></> : <Choice y={72} low={70} list={[["CC(=O)C", "A"], ["C[CHO]", "B"], ["CC(=O)CC(=O)C", "C"], ["C1CCCCC1=O", "D"]]} />}
    </Stage>
  ),
  "acidity-of-phenols": (p) => (
    <Stage {...p} label="Phenol, 4-methylphenol, 4-nitrophenol and 3-nitrophenol" height={196} answer="NO₂ in para takes the charge of O⁻">
      {(t, done) => [[{ 0: "OH" }, "10.0"], [{ 0: "OH", 3: "CH₃" }, "10.3"], [{ 0: "OH", 3: ["NO₂", HOT] }, "7.1"], [{ 0: "OH", 2: ["NO₂", HOT] }, "8.4"]].map(([at, pk], i) => <g key={pk}><Hexa x={50 + i * 97} y={80} r={25} at={at} size={14} />{done && <Note x={50 + i * 97} y={168} color={i === 2 ? GOOD : undefined}>pKₐ {pk}</Note>}</g>)}
    </Stage>
  ),
  "chlorine-and-its-distance": (p) => (
    <Stage {...p} label="2-Chlorobutanoic acid and 4-chlorobutanoic acid" height={156} answer="Chlorine nearby pulls more: II is false">
      {(t, done) => <Choice y={66} low={66} k={34} size={16} list={[["CCC(Cl)[COOH]", done ? "pKₐ 2.9" : "2-chloro", done], ["ClCCC[COOH]", done ? "pKₐ 4.5" : "4-chloro"]]} />}
    </Stage>
  ),
  "chiral-without-a-chiral-carbon": (p) => (
    <Stage {...p} label="Penta-2,3-diene, cis- and trans-1,2-dichlorocyclopropane and propadiene" height={156} answer="A and C have no mirror plane">
      {(t, done) => <Choice y={66} low={66} k={28} list={[["CC=C=CC", "A", done], ["C1C(^Cl)C1^Cl", "B"], ["C1C(^Cl)C1_Cl", "C", done], ["C=C=C", "D"]]} />}
    </Stage>
  ),
  "turning-around-a-bond": (p) => { const e = (a) => { const r = (a * Math.PI) / 180; return 9.43 + 2.6 * Math.cos(r) + 0.07 * Math.cos(2 * r) + 6.9 * Math.cos(3 * r); }; return (
    <Plot {...p} label="The energy of butane while it turns around the middle bond" x={[0, 390]} y={[0, 23]} box={[216, 34, 384, 156]} zero={[0, 0]} names={["", "energy"]} xt={[60, 180, 300]} yt={[]} curves={[[e, { from: 0, to: 360 }]]} run={e} runs={[60, 300]} seconds={6} answer="2·e^(−3800/RT) = 0.44 against 1: 30%">
      {(at, now, done) => <Newman x={98} y={94} r={30} turn={done ? now : 180} />}
    </Plot>
  ); },
  "the-one-in-the-middle": (p) => (
    <Stage {...p} label="Pentane-2,3,4-triol" height={196} answer="One pair of twins and two meso forms: 4">
      {(t, done) => done ? [[1, 1, 0], [0, 0, 1], [1, 1, 1], [1, 0, 1]].map((up, i) => <g key={i}><Fischer x={52 + i * 98} y={82} top="CH₃" low="CH₃" step={28} arm={14} size={12} sides={up.map((v) => (v ? ["H", "OH"] : ["HO", "H"]))} color={i > 1 ? GOOD : INK} /><Note x={52 + i * 98} y={176} color={i > 1 ? GOOD : undefined}>{["R,R", "S,S", "meso", "meso"][i]}</Note></g>) : <Struct of="CC(O)C(O)C(O)C" x={200} y={98} k={42} size={17} />}
    </Stage>
  ),
  "a-small-ring-with-a-large-dipole": (p) => (
    <Stage {...p} label="Cyclopropenone" height={156} answer="The ring keeps 2 π electrons, O gets the charge">
      {(t, done) => done ? <><Struct of="C1=CC1=O" x={96} y={78} k={44} size={18} /><To x={200} y={78} both w={44} /><g transform="translate(300 78)"><path d="M-20 -24V24L24 0ZM24 0H62" stroke={INK} strokeWidth="2" /><circle cx="-5" cy="0" r="10" stroke={GOOD} strokeWidth="2" /><Note x={-5} y={5} color={GOOD} size={14}>+</Note><Note x={76} y={6} color={HOT} size={18}>O⁻</Note></g></> : <Struct of="C1=CC1=O" x={200} y={78} k={50} size={20} />}
    </Stage>
  ),
  "three-different-guests": (p) => (
    <Stage {...p} label="A benzene ring with three different groups X, Y and Z" height={176} answer="Places for Z: 4 + 4 + 2 = 10">
      {(t, done) => done ? [[{ 0: "X", 1: "Y" }, [2, 3, 4, 5], "4"], [{ 0: "X", 2: "Y" }, [1, 3, 4, 5], "4"], [{ 0: "X", 3: "Y" }, [1, 2], "2"]].map(([at, z, n], i) => <g key={i}><Hexa x={72 + i * 128} y={78} r={34} at={{ ...at, ...Object.fromEntries(z.map((k) => [k, ["Z", GOOD]])) }} size={15} /><Note x={72 + i * 128} y={160} color={GOOD}>{n}</Note></g>) : <><Hexa x={140} y={88} r={40} /><Note x={236} y={94} at="start" color={INK} size={20}>X, Y, Z</Note></>}
    </Stage>
  ),
  "a-double-bond-that-turns": (p) => (
    <Stage {...p} label="Four molecules with a C=C double bond" height={156} answer="Turned by 90°, both rings are aromatic ions">
      {(t, done) => <><Choice y={66} low={70} k={24} list={[["C=C", "A"], ["C1=CC(C=C1)=C2C=C2", "B", done], ["C1CCCCC1=C2CCCCC2", "C"], ["C(c1ccccc1)=Cc2ccccc2", "D"]]} />{done && <Note x={150} y={24} color={GOOD} size={13}>6 e⁻ | 2 e⁻</Note>}</>}
    </Stage>
  ),
  "six-oh-groups-on-a-ring": (p) => (
    <Stage {...p} label="A flat ring with six OH groups, each up or down" height={206} answer="1 + 1 + 3 + 4 = 9 patterns">
      {(t, done) => done ? FACES.map((up, i) => <Hexa key={i} x={46 + (i % 5) * 77} y={54 + Math.floor(i / 5) * 98} r={26} ring={false} dots={range(6).map((k) => up.includes(k))} />) : <><Hexa x={140} y={100} r={56} ring={false} dots={range(6).map(() => false)} dot={9} /><Dot x={250} y={84} r={8} /><Note x={268} y={89} at="start">OH up</Note><circle cx="250" cy="118" r="8" fill="var(--stage)" stroke={INK} strokeWidth="1.6" /><Note x={268} y={123} at="start">OH down</Note></>}
    </Stage>
  ),
  "dioxins-by-the-dozen": (p) => (
    <Stage {...p} label="Dibenzo-p-dioxin with eight places for chlorine" height={186} answer="(70 + 3·6)/4 = 22">
      {(t, done) => { const [a, b] = [[128, 90], [272, 90]]; const r = 42; const h = r * 0.866; const ring = ([x, y]) => `M${x - h} ${y - r / 2}L${x} ${y - r}L${x + h} ${y - r / 2}V${y + r / 2}L${x} ${y + r}L${x - h} ${y + r / 2}Z`; const spots = [[a[0], a[1] - r], [a[0] - h, a[1] - r / 2], [a[0] - h, a[1] + r / 2], [a[0], a[1] + r], [b[0], b[1] + r], [b[0] + h, b[1] + r / 2], [b[0] + h, b[1] - r / 2], [b[0], b[1] - r]]; return <><path d={ring(a) + ring(b)} stroke={INK} strokeWidth="2" /><circle cx={a[0]} cy={a[1]} r={r * 0.56} stroke={INK} strokeWidth="1.5" /><circle cx={b[0]} cy={b[1]} r={r * 0.56} stroke={INK} strokeWidth="1.5" /><path d={`M${a[0] + h} ${a[1] - r / 2}L192 ${a[1] - 38}M208 ${a[1] - 38}L${b[0] - h} ${b[1] - r / 2}M${a[0] + h} ${a[1] + r / 2}L192 ${a[1] + 38}M208 ${a[1] + 38}L${b[0] - h} ${b[1] + r / 2}`} stroke={INK} strokeWidth="2" /><Note x={200} y={a[1] - 36} color={HOT} size={17}>O</Note><Note x={200} y={a[1] + 48} color={HOT} size={17}>O</Note>{spots.map(([x, y], i) => { const on = done && [1, 2, 5, 6].includes(i); return <g key={i}><circle cx={x} cy={y} r={on ? 12 : 7} fill={on ? GOOD : "var(--stage)"} stroke={on ? GOOD : LINE} strokeWidth="1.8" />{on && <Note x={x} y={y + 5} color="var(--stage)" size={12}>Cl</Note>}</g>; })}</>; }}
    </Stage>
  ),
};

import { Arrow, Dot, Line, Note } from "../kit";
import { Flame } from "../things";
import { Atom, Boxes, Bubbles, Burette, Flask, Shape, Stairs, Struct, To, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Levels, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const four = (name, n = 4) => range(n).map(() => name);
const titration = (t, done, { from, to, drop = INK, used = 0.6, words = [], ml }) => { const s = done ? go(t, 0.2, 3) : 0; return <><Burette x={120} y={92} h={78} used={0.05 + used * s} color={drop} drops={done && s < 1 && s > 0} /><Flask x={120} y={182} s={0.86} level={0.42} color={s > 0.98 ? to : from} deep={0.4} />{ml && <Note x={136} y={40} at="start" size={13}>{ml}</Note>}{words.map(([w, color, only], i) => (done || !only) && <Note key={w} x={196} y={76 + i * 26} at="start" color={color}>{w}</Note>)}</>; };
/** Boxes that stay empty before the solution. */
const spins = (done, list, { orbitals = 5, s = 22, y = 40, step = 36, x = 90, right } = {}) => list.map(([name, n, words, on], i) => <g key={name}><Note x={x - 12} y={y + i * step + 5} at="end" color={on && done ? GOOD : INK}>{name}</Note><Boxes x={x} y={y + i * step} orbitals={orbitals} n={done ? n : 0} s={s} color={on ? GOOD : HOT} />{(done || right) && words && <Note x={x + orbitals * s + 16} y={y + i * step + 5} at="start" color={on && done ? GOOD : undefined}>{words}</Note>}</g>);
const chain = (list, done, y = 60) => { const w = (360 - (list.length - 1) * 22) / list.length; return list.map(([top, low, on], i) => { const x = 20 + i * (w + 22); return <g key={top}><rect x={x} y={y - 24} width={w} height="48" rx="6" stroke={on && done ? GOOD : LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x + w / 2} y={y + 5} color={on && done ? GOOD : INK} size={13}>{top}</Note>{(done || !i) && <Note x={x + w / 2} y={y + 46} color={on ? GOOD : undefined}>{low}</Note>}{i > 0 && <To x={x - 11} y={y} w={16} />}</g>; }); };

export default {
  "the-colourless-ion": (p) => (
    <Stage {...p} label="Four ions and their five 3d boxes" height={186} answer="Zn²⁺ is d¹⁰: no electron can jump">
      {(t, done) => spins(done, [["Ti³⁺", 1, "violet"], ["Zn²⁺", 10, "colourless", true], ["Fe²⁺", 6, "green"], ["Cu²⁺", 9, "blue"]], { x: 120, y: 34 })}
    </Stage>
  ),
  "five-alone": (p) => (
    <Stage {...p} label="The 3d boxes of the ion Mn²⁺" height={150} answer="√(5·7) = 5.92">
      {(t, done) => <><Boxes x={115} y={76} orbitals={5} n={done ? 5 : 0} s={34} name="3d" color={GOOD} /><Note x={98} y={82} at="end" color={INK} size={17}>Mn²⁺</Note>{!done && <Note x={300} y={82} at="start">Z = 25</Note>}</>}
    </Stage>
  ),
  "five-oxygen-atoms-on-one-chromium": (p) => (
    <Stage {...p} label="CrO₅ with two peroxide groups and one ordinary oxygen atom" height={186} answer="2 from =O and 4·1 from the peroxides: +6">
      {(t, done) => <><path d="M197 92V40M203 92V40M200 96L122 76L138 138ZM200 96L278 76L262 138Z" stroke={INK} strokeWidth="2.2" /><Atom x={200} y={96} name="Cr" r={18} />{[[200, 34, "−2"], [122, 76, "−1"], [138, 138, "−1"], [278, 76, "−1"], [262, 138, "−1"]].map(([x, y, w], i) => <g key={i}><Atom x={x} y={y} name="O" r={13} />{done && <Note x={x + (i === 0 ? 30 : i < 3 ? -28 : 28)} y={y + 5} color={GOOD}>{w}</Note>}</g>)}</>}
    </Stage>
  ),
  "which-ion-fits": (p) => (
    <Stage {...p} label="Four ions and their 3d boxes" height={186} answer="3.87 = √(3·5): three alone, Co²⁺">
      {(t, done) => spins(done, [["Fe²⁺", 6, "4 alone"], ["Ni²⁺", 8, "2 alone"], ["Co²⁺", 7, "3 alone", true], ["Mn²⁺", 5, "5 alone"]], { x: 120, y: 34 })}
    </Stage>
  ),
  "oxygen-from-purple-crystals": (p) => (
    <Stage {...p} label="31.6 g of potassium permanganate are heated" seconds={4} height={196} answer="0.2 mol gives 0.1 mol O₂: 3.2 g">
      {(t, done) => { const s = done ? go(t, 0.4, 3.6) : 0; return <><Tube x={120} y={146} w={50} h={120} level={0} solid={s > 0.5 ? TINTS.green : TINTS.violet} />{done && s < 1 && <Bubbles x={120} y={128} w={34} h={100} n={8} t={t} />}<Flame x={120} y={184} s={1.5} /><rect x="222" y="104" width="120" height="44" rx="5" stroke={LINE} strokeWidth="2" /><Note x={282} y={132} color={s === 1 ? GOOD : INK} size={17}>{(31.6 - 3.2 * s).toFixed(1)} g</Note><Note x={282} y={84}>{done ? "O₂ leaves" : "KMnO₄"}</Note></>; }}
    </Stage>
  ),
  "orange-or-yellow": (p) => (
    <Stage {...p} label="Sodium hydroxide is added to an orange dichromate solution" seconds={3.4} height={196} answer="Cr₂O₇²⁻ + 2 OH⁻ → 2 CrO₄²⁻ + H₂O">
      {(t, done) => { const s = done ? go(t, 0.4, 3) : 0; return <><Burette x={150} y={82} h={70} used={0.1 + 0.6 * s} color={INK} drops={done && s > 0 && s < 1} /><Flask x={150} y={182} s={1} level={0.44} color={HOT} deep={0.6 * (1 - s)} /><Flask x={150} y={182} s={1} level={0.44} color={TINTS.yellow} deep={0.6 * s} /><Note x={222} y={60} at="start">NaOH</Note><Note x={222} y={146} at="start" color={INK}>{s === 1 ? "CrO₄²⁻, yellow" : "Cr₂O₇²⁻, orange"}</Note></>; }}
    </Stage>
  ),
  "half-of-the-f-electrons": (p) => (
    <Stage {...p} label="The seven 4f boxes of the ion Gd³⁺" height={150} answer="√(7·9) = 7.94">
      {(t, done) => <><Boxes x={100} y={76} orbitals={7} n={done ? 7 : 0} s={32} name="4f" color={GOOD} /><Note x={84} y={82} at="end" color={INK} size={17}>Gd³⁺</Note></>}
    </Stage>
  ),
  "iron-by-the-drop": (p) => (
    <Stage {...p} label="Permanganate drops into a solution of 0.980 g of Mohr's salt" seconds={3.4} height={196} answer="2.5 mmol Fe²⁺ : 5 = 0.5 mmol: 50 mL">
      {(t, done) => titration(t, done, { from: "var(--bg-tertiary)", to: TINTS.violet, drop: TINTS.violet, ml: "0.010 M KMnO₄", words: [["0.980 g : 392 g/mol", INK], ["2.5 mmol Fe²⁺", HOT, true], ["1 MnO₄⁻ for 5 Fe²⁺", GOOD, true]] })}
    </Stage>
  ),
  "it-depends-on-the-partner": (p) => (
    <Stage {...p} label="Four reactions of permanganate" height={176} answer="P-4, Q-2, R-3, S-1">
      {(t, done) => <Rows x={[30, 62, 146, 280]} y={40} step={34} rows={[["P", "I⁻", "in acid", "I₂"], ["Q", "I⁻", "neutral, basic", "IO₃⁻"], ["R", "S₂O₃²⁻", "neutral, basic", "SO₄²⁻"], ["S", "H₂S", "in acid", "S"]].map(([a, b, c, d]) => [a, b, c, done ? `→ ${d}` : "→ ?"])} />}
    </Stage>
  ),
  "the-unwilling-manganese": (p) => (
    <Stage {...p} label="Four ions of manganese and iron and their 3d boxes" height={186} answer="d⁵ is stable: Mn²⁺ and Fe³⁺ keep it">
      {(t, done) => spins(done, [["Mn²⁺", 5, "d⁵, likes to stay", true], ["Mn³⁺", 4, "d⁴"], ["Fe²⁺", 6, "d⁶"], ["Fe³⁺", 5, "d⁵, likes to form", true]], { x: 90, y: 34 })}
    </Stage>
  ),
  "what-is-in-the-brass": (p) => (
    <Stage {...p} label="The iodine set free by copper is titrated with 50 mL of 0.10 M thiosulfate" seconds={3.4} height={196} answer="5 mmol·63.5 = 317.5 mg of 500 mg: 63.5%">
      {(t, done) => titration(t, done, { from: TINTS.brown, to: "var(--bg-tertiary)", ml: "0.10 M S₂O₃²⁻, 50 mL", words: [["0.500 g brass", INK], ["5 mmol S₂O₃²⁻", INK, true], ["2.5 mmol I₂", HOT, true], ["5 mmol Cu²⁺", GOOD, true]] })}
    </Stage>
  ),
  "the-orange-volcano": (p) => (
    <Stage {...p} label="A heap of ammonium dichromate decomposes with sparks" seconds={5} height={196} answer="152/252 = 60.3% stays as Cr₂O₃">
      {(t, done) => { const s = done ? go(t, 0.4, 4.4) : 0; return <><path d="M110 168L186 82H214L290 168Z" fill={HOT} fillOpacity={0.8 * (1 - s)} /><path d={`M${110 - 34 * s} 168L${mix(186, 160, s)} ${mix(82, 98, s)}Q200 ${mix(82, 116, s)} ${mix(214, 240, s)} ${mix(82, 98, s)}L${290 + 34 * s} 168Z`} fill={TINTS.green} fillOpacity={0.85 * s} stroke={LINE} strokeWidth="1.6" />{done && s < 1 && range(18).map((i) => { const u = (t * 0.9 + i * 0.618) % 1; const a = ((i * 0.75488) % 1) * 2 - 1; return <Dot key={i} x={200 + a * 90 * u} y={92 - 110 * u + 90 * u * u} r={2.6} color={i % 3 ? HOT : TINTS.green} />; })}<Line d="M50 169H350" color={LINE} /><Note x={70} y={40} at="start">{done ? "N₂ and steam leave" : "(NH₄)₂Cr₂O₇, 252"}</Note><Note x={200} y={188} color={s === 1 ? GOOD : undefined}>{s === 1 ? "Cr₂O₃, 152" : ""}</Note></>; }}
    </Stage>
  ),
  "shrinking-along-the-row": (p) => { const r = [103, 101, 99, 98.3, 97, 95.8, 94.7, 93.8, 92.3, 91.2, 90.1, 89, 88, 86.8, 86.1]; return (
    <Plot {...p} label="The radii of the ions Ln³⁺ against the atomic number" x={[56, 72]} y={[84, 106]} zero={[56, 84]} names={["Z", "r (pm)"]} xt={[[57, "La"], [64, "Gd"], [71, "Lu"]]} yt={p.done ? [86, 103] : []} answer="P, Q, S. Lu³⁺ is f¹⁴ and colourless" then={{ curves: [[r.map((v, i) => [57 + i, v]), {}]], dots: r.map((v, i) => [57 + i, v]) }} />
  ); },
  "deep-purple-without-d-electrons": (p) => (
    <Stage {...p} label="The ion MnO₄⁻" seconds={3} height={186} answer="Light moves an electron from O to Mn">
      {(t, done) => { const s = done ? go((t % 3), 0.6, 1.8) : 0; return <><circle cx="200" cy="90" r="76" fill={TINTS.violet} fillOpacity="0.22" /><Shape x={200} y={92} of="tetra" centre="Mn" ends={four("O")} s={62} r={17} />{done && <Dot x={mix(200, 200, s) + 16 * Math.sin(Math.PI * s)} y={mix(34, 78, s)} r={5} color={GOOD} />}{done && <Note x={296} y={60} at="start" color={GOOD}>e⁻</Note>}<Note x={296} y={90} at="start">Mn(+7): d⁰</Note></>; }}
    </Stage>
  ),
  "green-becomes-purple": (p) => (
    <Stage {...p} label="Six manganese atoms with the oxidation number +6" seconds={3} height={186} answer="4 go up 1, 2 go down 2: 4 MnO₄⁻">
      {(t, done) => { const s = done ? go(t, 0.3, 2.4) : 0; const list = [7, 7, 4, 7, 7, 4]; const y = (v) => 66 - (v - 6) * 36; return <>{[7, 6, 4].map((v) => (done || v === 6) && <g key={v}><Line d={`M60 ${y(v)}H350`} color={LINE} dash={v !== 6} w={1.4} /><Note x={50} y={y(v) + 5} at="end" size={13}>+{v}</Note></g>)}{list.map((v, i) => <Atom key={i} x={90 + i * 46} y={mix(y(6), y(v), s)} name="Mn" r={14} color={s === 1 ? (v === 7 ? TINTS.violet : TINTS.brown) : TINTS.green} />)}<Note x={200} y={174}>{done ? "" : "6 MnO₄²⁻ in acid"}</Note></>; }}
    </Stage>
  ),
  "one-of-them-melts-easily": (p) => { const e = [326, 473, 515, 397, 281, 416, 425, 430, 339, 126]; return (
    <Plot {...p} label="The enthalpies of atomisation from scandium to zinc" x={[20, 30.6]} y={[0, 560]} zero={[20, 0]} names={["", "kJ/mol"]} xt={["Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn"].map((w, i) => [21 + i, w])} yt={p.done ? [126, 515] : []} answer="Zinc: 3d¹⁰ holds nothing together" then={{ curves: [[e.map((v, i) => [21 + i, v]), {}]], dots: e.map((v, i) => [21 + i, v, "", 0, 0, "start", i === 9 ? GOOD : INK]) }} />
  ); },
  "short-and-long-bonds-in-an-ion": (p) => (
    <Stage {...p} label="The ion Cr₂O₇²⁻, two tetrahedra that share one oxygen atom" height={186} answer="3 at each chromium atom: 6 short ones, 163 pm">
      {(t, done) => { const Cr = [[132, 96], [268, 96]]; const ends = [[[70, 60], [76, 134], [138, 162]], [[330, 60], [324, 134], [262, 162]]]; return <>{Cr.map(([x, y], i) => <g key={x}><Line d={`M${x} ${y}L200 56`} color={INK} w={2.4} />{ends[i].map(([a, b], k) => <Line key={k} d={`M${x} ${y}L${a} ${b}`} color={done ? GOOD : INK} w={done ? 4 : 2.4} />)}</g>)}{ends.flat().map(([a, b], i) => <Atom key={i} x={a} y={b} name="O" r={12} />)}<Atom x={200} y={56} name="O" r={12} />{Cr.map(([x, y]) => <Atom key={x} x={x} y={y} name="Cr" r={17} />)}{done && <Note x={200} y={34} size={13}>bridge: 179 pm</Note>}</>; }}
    </Stage>
  ),
  "stable-in-a-different-way": (p) => (
    <Stage {...p} label="Ce⁴⁺ and Eu²⁺" height={196} answer="Both want to become Ln³⁺, from two sides">
      {(t, done) => done ? <><Levels x={150} w={90} list={[[30, "+1.7 V", "Ce⁴⁺ takes an electron"], [122, "0", ""], [150, "−0.4 V", "Eu²⁺ gives one"]]} /></> : spins(false, [["Ce⁴⁺", 0], ["Eu²⁺", 7]], { orbitals: 7, x: 120, y: 60, step: 54 })}
    </Stage>
  ),
  "seven-with-oxygen-only": (p) => (
    <Stage {...p} label="Manganese with four oxygen atoms and with seven fluorine atoms" height={186} answer="Four O with double bonds, but no room for 7 F">
      {(t, done) => <>{done ? <Struct of="O=[Mn](=O)(=O)O" x={110} y={88} k={46} size={17} /> : <Shape x={110} y={88} of="tetra" centre="Mn" ends={four("O")} s={52} r={14} />}<Shape x={290} y={88} of="seven" centre="Mn" ends={four("F", 7)} s={52} r={14} opacity={done ? 0.35 : 1} /><Note x={110} y={174} color={INK}>+7</Note><Note x={290} y={174} color={INK}>{done ? "does not exist" : "+7 ?"}</Note></>}
    </Stage>
  ),
  "from-ore-to-dichromate": (p) => (
    <Stage {...p} label="From chromite ore over chromate to dichromate" height={146} answer="1 mol FeCr₂O₄ gives 1 mol K₂Cr₂O₇: 294 g">
      {(t, done) => chain([["ore, 80%", "280 g"], ["FeCr₂O₄", "224 g, 1 mol"], ["Na₂CrO₄", "2 mol"], ["K₂Cr₂O₇", "1 mol", true]], done)}
    </Stage>
  ),
  "why-copper-stays": (p) => (
    <Stage {...p} label="From the metal to the ion in water, for copper and for zinc" height={206} answer="921 − 711 = 210 kJ/mol">
      {(t, done) => <>{[["Cu", 339, 2703, -2121, 40], ["Zn", 130, 2640, -2059, 226]].map(([name, a, b, c, x]) => <g key={name}><Stairs x={x} y={172} k={0.05} w={42} steps={[[a, `${a}`], [b, `${b}`], [c, `−${-c}`]]} />{done && <Note x={x + 122} y={172 - (a + b + c) * 0.05 + 18} color={GOOD}>{a + b + c}</Note>}<Note x={x + 4} y={192} color={INK}>{name}</Note></g>)}</>}
    </Stage>
  ),
  "one-plus-or-two-plus": (p) => (
    <Stage {...p} label="The 3d boxes of Cu⁺ and Cu²⁺" height={176} answer="Only D: 2 Cu⁺ → Cu + Cu²⁺">
      {(t, done) => <>{spins(done, [["Cu⁺", 10, "none alone"], ["Cu²⁺", 9, "one alone"]], { x: 110, y: 44, step: 48, s: 26 })}{done && <Note x={200} y={148} size={13}>water holds the small Cu²⁺ much more tightly</Note>}</>}
    </Stage>
  ),
  "two-oxidisers-in-one-flask": (p) => (
    <Stage {...p} label="1198 mg of a mixture oxidise 28 mmol of iron(II)" height={196} answer="3 mmol·294 + 2 mmol·158 = 1198: 26.4%">
      {(t, done) => <><Stack x={80} y={164} w={90} k={0.115} parts={done ? [[882, "882 mg", HOT], [316, "316 mg", GOOD]] : [[1198, "1198 mg", LINE]]} /><Stack x={240} y={164} w={90} k={4.9} parts={done ? [[18, "3·6 e⁻", HOT], [10, "2·5 e⁻", GOOD]] : [[28, "28 mmol e⁻", LINE]]} /><Note x={125} y={184} size={13}>mass</Note><Note x={285} y={184} size={13}>electrons</Note></>}
    </Stage>
  ),
  "metals-with-gaps-and-guests": (p) => (
    <Stage {...p} label="Layers of metal atoms with gaps" seconds={4} live height={176} answer="A and B: guests stop the layers from sliding">
      {(t, done) => { const shift = done ? 1.5 * Math.sin(t * 5) : 11 * Math.sin(t * 1.6); return <>{range(4).map((r) => <g key={r} transform={`translate(${r < 2 ? shift : 0} 0)`}>{range(8).map((c) => <circle key={c} cx={76 + c * 34 + (r % 2) * 17} cy={36 + r * 30} r="16" fill={LINE} fillOpacity="0.28" stroke={LINE} strokeWidth="1.6" />)}</g>)}{done && [[93, 57], [161, 57], [246, 57], [127, 81], [212, 81], [297, 81], [110, 111], [178, 111], [263, 111]].map(([x, y]) => <Dot key={`${x}${y}`} x={x} y={y - 2} r={4.6} color={GOOD} />)}<Note x={200} y={160}>{done ? "C or N in the gaps" : "the layers slide"}</Note></>; }}
    </Stage>
  ),
  "one-purple-salt-three-results": (p) => (
    <Stage {...p} label="Permanganate in acid, in neutral and in strongly basic solution" height={196} answer="5, 3 and 1 electron: A, B, D">
      {(t, done) => [["acid", "Mn²⁺", 5, "var(--bg-tertiary)"], ["neutral", "MnO₂", 3, TINTS.brown], ["very basic", "MnO₄²⁻", 1, TINTS.green]].map(([where, to, e, color], i) => { const x = 80 + i * 120; return <g key={where}><Tube x={x} y={130} w={56} h={106} level={0.7} color={done ? color : TINTS.violet} deep={0.55} solid={done && i === 1 ? TINTS.brown : undefined} /><Note x={x} y={152} color={INK}>{where}</Note><Note x={x} y={176} size={13} color={done ? GOOD : undefined}>{done ? `${to}, ${e} e⁻` : to}</Note></g>; })}
    </Stage>
  ),
  "stop-at-green": (p) => (
    <Stage {...p} label="The voltages of the steps of vanadium and of four reducing agents" height={216} answer="Below 0.34 V, but above −0.26 V: tin">
      {(t, done) => { const y = (e) => 100 - e * 78; return <><Line d="M200 12V200" color={LINE} />{[[1, "yellow → blue", TINTS.yellow], [0.34, "blue → green", TINTS.blue], [-0.26, "green → violet", TINTS.green]].map(([e, w, color]) => <g key={w}><Line d={`M150 ${y(e)}H200`} color={color} w={3} /><Note x={142} y={y(e) + 5} at="end" size={13} color={INK}>{w}</Note><Note x={175} y={y(e) - 7} size={12}>{e < 0 ? `−${-e}` : e.toFixed(2)}</Note></g>)}{[[0.77, "Fe²⁺"], [0.54, "I⁻"], [-0.14, "Sn", true], [-0.76, "Zn"]].map(([e, w, on]) => <g key={w}><Line d={`M200 ${y(e)}H250`} color={on && done ? GOOD : INK} w={3} /><Note x={258} y={y(e) + 5} at="start" color={on && done ? GOOD : INK}>{w}</Note><Note x={296} y={y(e) + 5} at="start" size={13}>{e < 0 ? `−${-e}` : e}</Note></g>)}{done && <rect x="200" y={y(0.34)} width="50" height={y(-0.26) - y(0.34)} fill={GOOD} fillOpacity="0.2" />}</>; }}
    </Stage>
  ),
  "where-yellow-meets-orange": (p) => { const f = (ph) => { const k = 4e14 * 10 ** (-2 * ph); return (Math.sqrt(1 + 0.8 * k) - 1) / (4 * k) / 0.1; }; return (
    <Plot {...p} label="The share of chromium that is yellow chromate against the pH" x={[4, 10]} y={[0, 1.08]} zero={[4, 0]} names={["pH", "yellow"]} xt={p.done ? [5, 6.8, 9] : [5, 7, 9]} yt={[0.5, 1]} answer="[H⁺]² = 0.025/(4·10¹⁴·0.05²): pH 6.8" run={p.done ? f : undefined} runs={[4, 6.8]} then={{ curves: [[f]], drop: [[6.8, 0.5]] }} />
  ); },
  "when-the-orbit-counts-too": (p) => (
    <Stage {...p} label="The three 4f electrons of Nd³⁺ with S = 3/2 and L = 6" height={176} answer="J = 4.5, g = 0.727: μ = 3.6">
      {(t, done) => <><Boxes x={30} y={60} orbitals={7} n={3} s={26} name="4f³" /><Note x={121} y={128} color={INK}>S = 3/2, L = 6</Note><Arrow from={[290, 140]} to={[290, 24]} color={INK} w={3} /><Note x={300} y={80} at="start" color={INK}>L</Note><Arrow from={[272, 24]} to={[272, 53]} color={HOT} w={3} /><Note x={262} y={44} at="end" color={HOT}>S</Note>{done && <><Arrow from={[330, 140]} to={[330, 53]} color={GOOD} w={3} /><Note x={340} y={100} at="start" color={GOOD}>J = L − S</Note></>}</>}
    </Stage>
  ),
};

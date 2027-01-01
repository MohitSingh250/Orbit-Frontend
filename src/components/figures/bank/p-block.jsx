import { Arrow, Dot, Line, Note } from "../kit";
import { Flame } from "../things";
import { Atom, Boxes, Bubbles, Burette, Cage, Crowd, Elements, Flask, Shape, Struct, Tiles, To, Tube } from "../chem";
import { TINTS } from "../molecule";
import { Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, clamp, mix, rad, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const shapes = (list, { y = 82, s = 38, r = 11, gap = 96, x = 56, low = 156 } = {}) => list.map(([name, of, centre, ends, on, words], i) => <g key={name}><Shape x={x + i * gap} y={y} of={of} centre={centre} ends={ends} s={s} r={r} /><Note x={x + i * gap} y={low} color={on ? GOOD : INK}>{name}</Note>{words && <Note x={x + i * gap} y={low + 20} size={13} color={on ? GOOD : undefined}>{words}</Note>}</g>);
const four = (name, n = 4) => range(n).map(() => name);
/** Atoms that start on one oxidation number and go to others: `list` are the numbers they reach. */
const split = (s, name, from, list, k = 24, y0 = 96) => { const step = 280 / list.length; const levels = [...new Set([from, ...list])]; return <>{levels.map((v) => <g key={v}><Line d={`M56 ${y0 - (v - from) * k}H360`} color={LINE} dash={v !== from} w={1.4} /><Note x={48} y={y0 - (v - from) * k + 5} at="end" size={13}>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0"}</Note></g>)}{list.map((v, i) => <Atom key={i} x={76 + step * (i + 0.5)} y={y0 - (v - from) * k * s} name={name} r={12} color={s === 1 ? (v > from ? HOT : GOOD) : undefined} />)}</>; };
/** A titration: a burette over a flask, with words beside it. */
const titration = (t, done, { from, to, drop = INK, used = 0.6, words = [], seconds = 3, ml }) => { const s = done ? go(t, 0.2, seconds) : 0; return <><Burette x={120} y={92} h={78} used={0.05 + used * s} color={drop} drops={done && s < 1 && s > 0} /><Flask x={120} y={182} s={0.86} level={0.42} color={s > 0.98 ? to : from} deep={0.4} />{ml && <Note x={136} y={40} at="start" size={13}>{ml}</Note>}{words.map(([w, color, only], i) => (done || !only) && <Note key={w} x={196} y={76 + i * 26} at="start" color={color}>{w}</Note>)}</>; };

export default {
  "five-bonds-or-not": (p) => (
    <Stage {...p} label="PCl₅ exists, NCl₅ does not" height={186} answer="Nitrogen has only 4 places, phosphorus also 3d">
      {(t, done) => done ? <><Note x={36} y={57} color={INK} size={17}>N</Note><Boxes x={70} y={52} orbitals={1} n={2} name="2s" /><Boxes x={106} y={52} orbitals={3} n={3} name="2p" /><Note x={36} y={135} color={INK} size={17}>P</Note><Boxes x={70} y={130} orbitals={1} n={2} name="3s" /><Boxes x={106} y={130} orbitals={3} n={3} name="3p" /><Boxes x={188} y={130} orbitals={5} n={0} name="3d" /><Note x={324} y={135} color={GOOD}>free</Note></> : <><Shape x={120} y={84} of="bipy" centre="P" ends={four("Cl", 5)} s={50} r={13} /><Note x={270} y={92} color={INK} size={18}>NCl₅ ?</Note></>}
    </Stage>
  ),
  "three-h-but-how-many-acidic": (p) => (
    <Stage {...p} label="Phosphorous acid, H₃PO₃" height={176} answer="Two H sit on oxygen, one on phosphorus: 2">
      {(t, done) => done ? <Struct of="O=P([H])(O*)O*" x={200} y={88} k={48} size={18} /> : <Note x={200} y={96} color={INK} size={26}>H₃PO₃</Note>}
    </Stage>
  ),
  "copper-in-dilute-acid": (p) => (
    <Stage {...p} label="Copper in dilute nitric acid" seconds={5} live height={196} answer="3 Cu + 8 HNO₃ → 3 Cu(NO₃)₂ + 2 NO + 4 H₂O">
      {(t, done) => <><Tube x={150} y={178} w={64} h={156} level={0.5} color={TINTS.blue} deep={done ? 0.35 : 0.12} />{range(4).map((i) => <rect key={i} x={128 + i * 11} y={160 - (i % 2) * 7} width="14" height="9" rx="2" fill={HOT} />)}<Bubbles x={150} y={156} w={44} h={54} n={9} t={t} /><Crowd x={121} y={30} w={58} h={64} n={10} t={t} r={3} color={INK} />{done && <Crowd x={112} y={0} w={76} h={26} n={8} t={t} r={4} color={TINTS.brown} seed={3} />}<Note x={216} y={62} at="start" color={done ? GOOD : INK}>{done ? "NO, colourless" : "which gas?"}</Note>{done && <Note x={216} y={22} at="start" size={13}>brown with air</Note>}<Note x={216} y={146} at="start">dilute HNO₃</Note></>}
    </Stage>
  ),
  "more-oxygen-more-acid": (p) => (
    <Stage {...p} label="Four acids of chlorine" height={186} answer="Every =O pulls: 0, 1, 2, 3 of them">
      {(t, done) => done ? ["OCl", "OCl=O", "OCl(=O)=O", "OCl(=O)(=O)=O"].map((of, i) => <g key={of}><Struct of={of} x={56 + i * 97} y={78} k={29} size={13} /><Note x={56 + i * 97} y={150} color={i === 3 ? GOOD : INK}>{["HClO", "HClO₂", "HClO₃", "HClO₄"][i]}</Note></g>) : <Tiles y={70} list={[["HClO"], ["HClO₂"], ["HClO₃"], ["HClO₄"]]} />}
    </Stage>
  ),
  "white-phosphorus-in-lye": (p) => (
    <Stage {...p} label="The four phosphorus atoms of P₄" seconds={3} height={196} answer="One takes 3 e⁻, three give 1 each: 3 to 1">
      {(t, done) => done ? <>{split(go(t, 0.3, 2.4), "P", 0, [1, 1, -3, 1], 26, 66)}{t > 2.4 && <><Note x={150} y={28} color={HOT} size={13}>H₂PO₂⁻</Note><Note x={241} y={170} color={GOOD} size={13}>PH₃</Note></>}</> : <><Cage x={120} y={92} s={52} /><Note x={250} y={80} color={INK}>→ PH₃</Note><Note x={264} y={108} color={INK}>+ NaH₂PO₂</Note></>}
    </Stage>
  ),
  "which-acid-turns-silver-ions-into-metal": (p) => (
    <Stage {...p} label="Four acids of phosphorus" height={186} answer="H₃PO₂ has two P–H bonds: they give electrons">
      {(t, done) => done ? [["O=P(O)(O)O", "H₃PO₄"], ["O=P([H]*)([H]*)O", "H₃PO₂"], ["OP(=O)(O)OP(=O)(O)O", "H₄P₂O₇"], ["O=P(=O)O", "HPO₃"]].map(([of, name], i) => <g key={name}><Struct of={of} x={[48, 146, 254, 352][i]} y={80} k={i === 2 ? 25 : 28} size={i === 2 ? 11 : 13} /><Note x={[48, 146, 254, 352][i]} y={154} color={i === 1 ? GOOD : INK}>{name}</Note></g>) : <Tiles y={70} list={[["H₃PO₄"], ["H₃PO₂"], ["H₄P₂O₇"], ["HPO₃"]]} />}
    </Stage>
  ),
  "the-heavy-one-takes-electrons": (p) => (
    <Stage {...p} label="Carbon, silicon, tin and lead in the table" height={186} answer="Lead prefers +2, so PbO₂ takes electrons">
      {(t, done) => <><Elements x={30} y={18} f={false} on={{ 6: ["C", HOT], 14: ["Si", HOT], 50: ["Sn", HOT], 82: ["Pb", done ? GOOD : HOT] }} />{done && <><Arrow from={[370, 48]} to={[370, 136]} color={GOOD} /><Note x={334} y={162} color={GOOD} size={13}>+2 gets better</Note></>}</>}
    </Stage>
  ),
  "hydrogen-from-diborane": (p) => (
    <Stage {...p} label="Diborane with its six hydrogen atoms" seconds={3} height={186} answer="Each H of B₂H₆ takes one H of water: 6 H₂">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; const at = [[96, 48], [96, 112], [304, 48], [304, 112], [200, 46], [200, 114]]; return <>{s < 0.05 && <path d="M150 80L96 48M150 80L96 112M250 80L304 48M250 80L304 112" stroke={INK} strokeWidth="2.4" />}{s < 0.05 && <path d="M150 80Q200 20 250 80M150 80Q200 140 250 80" stroke={INK} strokeWidth="2" strokeDasharray="5 5" />}{[150, 250].map((x) => <Atom key={x} x={x} y={80} name="B" r={16} />)}{at.map(([x, y], i) => { const [cx, cy] = [mix(x, 50 + i * 60, s), mix(y, 154, s)]; return <g key={i}><Atom x={cx} y={cy} name="H" r={10} />{s > 0.6 && <Atom x={cx + 15} y={cy} name="H" r={10} color={GOOD} />}</g>; })}{!done && <Note x={200} y={166}>+ water</Note>}</>; }}
    </Stage>
  ),
  "xenon-in-four-shapes": (p) => (
    <Stage {...p} label="Four compounds of xenon" height={186} answer="P-2, Q-4, R-1, S-3">
      {(t, done) => done ? shapes([["XeO₃", "tetra", "Xe", [null, "O", "O", "O"], false, "1"], ["XeOF₄", "octa", "Xe", ["O", null, ...four("F")], false, "1"], ["XeF₄", "octa", "Xe", [null, null, ...four("F")], false, "2"], ["XeF₂", "bipy", "Xe", ["F", "F", null, null, null], false, "3"]], { y: 74, low: 146 }) : <Tiles y={70} list={[["XeO₃"], ["XeOF₄"], ["XeF₄"], ["XeF₂"]]} />}
    </Stage>
  ),
  "four-gases-with-nitrogen": (p) => (
    <Stage {...p} label="Four ways to make a gas" height={176} answer="P-3, Q-1, R-4, S-2">
      {(t, done) => <Rows x={[30, 60, 270]} y={40} step={34} rows={[["1", "NH₄NO₃, heated", "N₂O"], ["2", "Pb(NO₃)₂, heated", "NO₂ (and O₂)"], ["3", "(NH₄)₂Cr₂O₇, heated", "N₂"], ["4", "Cu + dilute HNO₃", "NO"]].map(([a, b, c]) => [a, b, done ? c : "→ ?"])} />}
    </Stage>
  ),
  "hot-or-cold": (p) => (
    <Stage {...p} label="Six chlorine atoms of 3 Cl₂ in hot lye" seconds={3} height={196} answer="One goes up 5, five go down 1: 5 NaCl">
      {(t, done) => <>{split(done ? go(t, 0.3, 2.4) : 0, "Cl", 0, done ? [-1, -1, 5, -1, -1, -1] : [0, 0, 0, 0, 0, 0], done ? 23 : 0, done ? 140 : 90)}{done && t > 2.4 && <><Note x={216} y={44} at="start" color={HOT} size={13}>ClO₃⁻</Note><Note x={300} y={188} color={GOOD} size={13}>5 Cl⁻</Note></>}{!done && <Note x={210} y={140}>3 Cl₂ + 6 NaOH, hot</Note>}</>}
    </Stage>
  ),
  "weak-but-not-simple": (p) => (
    <Stage {...p} label="A molecule of boric acid with three OH groups" seconds={3} height={186} answer="P, R, S. It takes one OH⁻, so it is not tribasic">
      {(t, done) => { const s = done ? go(t, 0.3, 2.4) : 0; return <><Struct of={s === 1 ? "OB(O)(O)O*" : "OB(O)O"} x={mix(200, 160, s)} y={86} k={42} size={17} />{done && s < 1 && <Note x={mix(360, 240, s)} y={mix(60, 86, s)} color={GOOD} size={17}>OH⁻</Note>}{s === 1 && <Note x={250} y={36} color={INK} size={18}>−</Note>}{s === 1 && <Note x={262} y={92} at="start" size={13}>+ H⁺ from the water</Note>}</>; }}
    </Stage>
  ),
  "acid-from-ammonia": (p) => (
    <Stage {...p} label="From ammonia to nitric acid in three steps" height={176} answer="6 NH₃ → 6 NO → 6 NO₂ → 4 HNO₃ (+ 2 NO)">
      {(t, done) => { const list = [["6 NH₃", 50], ["NO", 146], ["NO₂", 242], ["HNO₃", 342]]; return <>{list.map(([w, x], i) => <g key={x}><rect x={x - 34} y="52" width="68" height="42" rx="6" stroke={done && i === 3 ? GOOD : LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x} y={78} color={done && i === 3 ? GOOD : INK}>{done && i ? `${[0, 6, 6, 4][i]} ${w}` : w}</Note>{i < 3 && <To x={x + 49 + (i === 2 ? 1 : 0)} y={73} w={20} />}</g>)}<Note x={98} y={34} size={13}>O₂</Note><Note x={194} y={34} size={13}>O₂</Note><Note x={292} y={34} size={13}>H₂O</Note>{done && <><To x={342} y={116} w={0} /><Note x={342} y={122} size={13}>+ 2 NO, lost</Note></>}</>; }}
    </Stage>
  ),
  "making-hydrogen-iodide": (p) => (
    <Stage {...p} label="Concentrated sulfuric acid on NaCl and on NaI" seconds={5} live height={196} answer="H₂SO₄ takes the electrons of I⁻: iodine, no HI">
      {(t, done) => <>{[[120, "NaCl", INK], [280, "NaI", done ? TINTS.violet : INK]].map(([x, name, color], i) => <g key={x}><Tube x={x} y={168} w={62} h={146} level={0.34} color={i && done ? TINTS.brown : INK} deep={i && done ? 0.5 : 0.1} solid={INK} /><Bubbles x={x} y={150} w={44} h={40} n={6} t={t} /><Crowd x={x - 28} y={26} w={56} h={84} n={12} t={t} r={4} color={color} seed={i + 1} /><Note x={x} y={190} color={INK}>{name}</Note>{done && <Note x={x + 42} y={66} at="start" color={i ? INK : undefined}>{i ? "I₂" : "HCl"}</Note>}</g>)}</>}
    </Stage>
  ),
  "ozone-in-the-air-sample": (p) => (
    <Stage {...p} label="The iodine that ozone sets free is titrated with 40 mL of 0.10 M thiosulfate" seconds={3.4} height={196} answer="2 mmol O₃ = 44.8 mL of 1000 mL: 4.5%">
      {(t, done) => titration(t, done, { from: TINTS.brown, to: "var(--bg-tertiary)", ml: "0.10 M S₂O₃²⁻, 40 mL", words: [["4 mmol S₂O₃²⁻", INK, true], ["2 mmol I₂", HOT, true], ["2 mmol O₃", GOOD, true]] })}
    </Stage>
  ),
  "what-is-a-chain-made-of": (p) => (
    <Stage {...p} label="A silicone chain with ten silicon atoms" height={176} answer="8 in the middle, 2 at the ends: 4 to 1">
      {(t, done) => { const at = (i) => [22 + i * 18.7, i % 2 ? 72 : 92]; return <><Line d={range(19).map((i) => `${i ? "L" : "M"}${at(i).join(" ")}`).join("")} color={LINE} />{range(19).map((i) => { const [x, y] = at(i); const end = i === 0 || i === 18; return i % 2 ? <Atom key={i} x={x} y={y} name="O" r={7.5} /> : <g key={i}><Line d={`M${x - 4} ${y}l-3 24M${x + 4} ${y}l3 24`} color={LINE} w={1.6} />{end && done && <Line d={`M${x} ${y}V${y - 28}`} color={GOOD} />}<Atom x={x} y={y} name="Si" r={10} color={end && done ? GOOD : undefined} /></g>; })}<Note x={200} y={146}>{done ? "(CH₃)₃Si– closes both ends" : "each line below: a CH₃ group"}</Note></>; }}
    </Stage>
  ),
  "the-ring-in-beryl": (p) => (
    <Stage {...p} label="A ring of six tetrahedra that share corners" height={216} answer="2 free corners each, 6·2 = 12 charges">
      {(t, done) => { const at = (a, k) => [200 + k * Math.cos(rad(a)), 106 + k * Math.sin(rad(a))]; return <>{range(6).map((i) => { const a = i * 60 + 30; const [u, v, w] = [at(a - 30, 54), at(a + 30, 54), at(a, 92)]; const m = at(a, 62); return <g key={i}><path d={`M${u.join(" ")}L${v.join(" ")}L${w.join(" ")}Z`} fill={LINE} fillOpacity="0.16" stroke={LINE} strokeWidth="1.8" /><Atom x={m[0]} y={m[1]} name="Si" r={8} /><Atom x={u[0]} y={u[1]} name="O" r={7} />{[[-5, 0], [5, 0]].map(([d], k) => { const q = [w[0] - d * Math.sin(rad(a)) * 1.5, w[1] + d * Math.cos(rad(a)) * 1.5]; return <Atom key={k} x={q[0]} y={q[1]} name="O" r={7} color={done ? GOOD : HOT} words={done ? "−" : "O"} />; })}</g>; })}<Note x={200} y={111} color={INK}>Si₆O₁₈</Note></>; }}
    </Stage>
  ),
  "strength-of-bleaching-powder": (p) => (
    <Stage {...p} label="100 of 1000 mL are titrated with 35 mL of 0.10 M thiosulfate" seconds={3.4} height={196} answer="17.5 mmol Cl₂ = 1.24 g of 3.55 g: 35%">
      {(t, done) => titration(t, done, { from: TINTS.brown, to: "var(--bg-tertiary)", ml: "0.10 M S₂O₃²⁻, 35 mL", words: [["3.55 g in 1000 mL", INK], ["100 mL of it", INK], ["1.75 mmol Cl₂", GOOD, true], ["in all 17.5 mmol", GOOD, true]] })}
    </Stage>
  ),
  "from-ammonia-to-bismuthine": (p) => (
    <Stage {...p} label="The hydrides of group 15" height={186} answer="The bond gets weaker: hydrogen leaves easily">
      {(t, done) => ["N", "P", "As", "Sb", "Bi"].map((name, i) => { const x = 42 + i * 79; const s = 19 + i * 2; return <g key={name}><Shape x={x} y={66} of="tetra" centre={name} ends={[null, "H", "H", "H"]} s={s + 4} r={9 + i} color={{ centre: undefined }} /><Note x={x} y={126} color={INK}>{name}H₃</Note>{done && <><Note x={x} y={148} size={13}>{["107°", "94°", "92°", "91°", "90°"][i]}</Note><Note x={x} y={170} size={13} color={GOOD}>{["389", "322", "297", "255", "–"][i]}</Note></>}</g>; })}
    </Stage>
  ),
  "a-salt-that-vanishes": (p) => (
    <Stage {...p} label="A white salt is heated in a tube" seconds={5} live height={196} answer="NH₄NO₃ → N₂O + 2 H₂O">
      {(t, done) => { const s = done ? go(t, 0.4, 4) : 0; return <><Tube x={150} y={150} w={54} h={128} level={0} />{range(9).map((i) => i / 9 >= s && <rect key={i} x={130 + (i % 4) * 10} y={134 - Math.floor(i / 4) * 9} width="8" height="8" rx="1.5" fill={INK} />)}<Flame x={150} y={186} s={1.5} />{done && <Crowd x={125} y={26} w={50} h={90} n={12} t={t} r={3.6} color={INK} />}<path d={`M250 30L${done ? 186 : 214} 30`} stroke={LINE} strokeWidth="4" /><Dot x={done ? 184 : 212} y={30} r={4} color={HOT} />{done && s > 0.3 && <Flame x={184} y={34} s={1} />}<Note x={214} y={64} at="start" color={INK}>{done ? "N₂O: the splint flares" : "a glowing splint"}</Note><Note x={214} y={140} at="start">X: nothing is left</Note></>; }}
    </Stage>
  ),
  "a-weak-single-bond": (p) => (
    <Stage {...p} label="A single bond between two nitrogen and two phosphorus atoms" height={186} answer="Close lone pairs push: 159 against 213 kJ/mol">
      {(t, done) => [["N", 100, 26, 15], ["P", 290, 42, 22]].map(([name, x, d, r]) => <g key={name}><Line d={`M${x - d} 86H${x + d}`} color={INK} w={2.6} /><Atom x={x - d} y={86} name={name} r={r} /><Atom x={x + d} y={86} name={name} r={r} />{done && [-1, 1].map((k) => [-1, 1].map((v) => <Dot key={`${k}${v}`} x={x + k * d + v * 4} y={86 - r - 8} r={3} color={HOT} />))}{done && name === "N" && <Arrow both from={[x - d + 10, 86 - r - 22]} to={[x + d - 10, 86 - r - 22]} color={BAD} w={1.8} />}<Note x={x} y={138} color={INK}>{name}–{name}</Note>{done && <Note x={x} y={160} color={name === "N" ? HOT : GOOD}>{name === "N" ? "159" : "213"}</Note>}</g>)}
    </Stage>
  ),
  "four-acids-with-hydrogen": (p) => (
    <Stage {...p} label="The four hydrogen halides" height={196} answer="Both true: the strongest bond, the weakest acid">
      {(t, done) => [["F", 92, 574], ["Cl", 127, 432], ["Br", 141, 366], ["I", 161, 298]].map(([name, d, e], i) => { const x = 52 + i * 94; const k = d * 0.2; return <g key={name}><Line d={`M${x - k} 44H${x + k}`} color={INK} w={2.4} /><Atom x={x - k} y={44} name="H" r={9} /><Atom x={x + k} y={44} name={name} r={11 + i * 2.4} />{done && <><rect x={x - 20} y={164 - e * 0.14} width="40" height={e * 0.14} fill={i ? LINE : GOOD} fillOpacity="0.25" stroke={i ? LINE : GOOD} strokeWidth="1.8" /><Note x={x} y={182} size={13} color={i ? undefined : GOOD}>{e}</Note></>}</g>; })}
    </Stage>
  ),
  "chlorine-is-stronger-than-iodine": (p) => (
    <Stage {...p} label="The two sulfur atoms of thiosulfate and chlorine" height={176} answer="2·(6 − 2) = 8 e⁻, each Cl₂ takes 2: 4">
      {(t, done) => <>{[90, 146].map((x) => <g key={x}><Atom x={x} y={48} name="S" r={18} color={HOT} />{done && range(4).map((k) => <Dot key={k} x={x - 8 + (k % 2) * 16} y={84 + Math.floor(k / 2) * 16} r={4.5} color={GOOD} />)}</g>)}<Note x={118} y={144}>{done ? "+2 → +6" : "S₂O₃²⁻ → 2 HSO₄⁻"}</Note>{done ? range(4).map((i) => <g key={i}>{[0, 1].map((k) => <Atom key={k} x={240 + (i % 2) * 76 + k * 24} y={54 + Math.floor(i / 2) * 46} name="Cl" r={12} />)}</g>) : <Note x={290} y={54} color={INK}>+ ? Cl₂</Note>}{done && <Note x={290} y={144}>4 Cl₂ → 8 Cl⁻</Note>}</>}
    </Stage>
  ),
  "xenon-tetrafluoride-in-water": (p) => (
    <Stage {...p} label="Six xenon atoms with the oxidation number +4" seconds={3} height={206} answer="4 Xe take 16 e⁻: 4 from 2 XeO₃, 12 from 3 O₂">
      {(t, done) => <>{split(done ? go(t, 0.3, 2.4) : 0, "Xe", 4, done ? [0, 6, 0, 0, 6, 0] : [4, 4, 4, 4, 4, 4], 24, done ? 74 : 90)}{!done && <Note x={210} y={140}>6 XeF₄ + water → Xe, XeO₃, HF, 3 O₂</Note>}</>}
    </Stage>
  ),
  "two-fluorides-together": (p) => (
    <Stage {...p} label="Ten xenon atoms set free 14 I₂" height={186} answer="x + 2·(10 − x) = 14: 6 XeF₂ and 4 XeF₄, 40%">
      {(t, done) => range(10).map((i) => { const [x, y] = [56 + (i % 5) * 72, 46 + Math.floor(i / 5) * 78]; const two = i > 5; return <g key={i}><Atom x={x} y={y} name="Xe" r={16} color={done ? (two ? GOOD : HOT) : undefined} />{done && range(two ? 2 : 1).map((k) => <Dot key={k} x={x + (two ? (k ? 8 : -8) : 0)} y={y + 28} r={5} color={TINTS.violet} />)}</g>; })}
    </Stage>
  ),
  "two-acids-of-phosphorus": (p) => (
    <Stage {...p} label="8 mmol of acidic hydrogen and 1 mmol of iodine" height={186} answer="1 mmol H₃PO₃ gives 2, so 6 = 3·2: 2 to 1">
      {(t, done) => <><Stack x={70} y={164} w={90} k={16.5} parts={done ? [[2, "2: H₃PO₃", HOT], [3, "3: H₃PO₄", GOOD], [3, "3: H₃PO₄", GOOD]] : [[8, "8 mmol H", LINE]]} /><Note x={220} y={66} at="start">8 mmol NaOH</Note><Note x={220} y={94} at="start" color={HOT}>1 mmol I₂: H₃PO₃</Note></>}
    </Stage>
  ),
  "phosphorus-and-its-oxides": (p) => (
    <Stage {...p} label="The molecule P₄ and its highest oxide" height={206} answer="A, B, D: six bridges, angles of 60° in P₄">
      {(t, done) => <><Cage x={100} y={100} s={50} />{done ? <Cage x={290} y={92} s={46} o={10} hot={GOOD} /> : <Note x={290} y={106} color={INK} size={22}>P₄O₁₀</Note>}<Note x={100} y={190} color={INK}>P₄</Note>{done && <Note x={290} y={190} color={INK}>P₄O₁₀</Note>}</>}
    </Stage>
  ),
  "concentrated-and-hot": (p) => (
    <Stage {...p} label="Concentrated sulfuric acid on copper, salt, carbon and potassium bromide" seconds={5} live height={196} answer="Cu, C and Br⁻ are oxidised, SO₂ forms">
      {(t, done) => [["Cu", HOT, "SO₂", INK], ["NaCl", INK, "HCl", INK], ["C", LINE, "CO₂, SO₂", INK], ["KBr", INK, "Br₂, SO₂", TINTS.brown]].map(([name, solid, gas, color], i) => { const x = 56 + i * 96; return <g key={name}><Tube x={x} y={138} w={44} h={112} level={0.36} color={INK} deep={0.1} solid={solid} />{done && <Crowd x={x - 20} y={30} w={40} h={62} n={9} t={t} r={3.4} color={color} />}{i % 2 === 0 && <Flame x={x} y={164} s={0.9} />}<Note x={x} y={184} color={done && i !== 1 ? GOOD : INK}>{name}</Note>{done && <Note x={x} y={18} size={12}>{gas}</Note>}</g>; })}
    </Stage>
  ),
  "blue-in-the-cold": (p) => (
    <Stage {...p} label="A colourless gas and a brown gas are cooled together" seconds={4} live height={186} answer="N₂O₃ + 2 NaOH → 2 NaNO₂ + H₂O">
      {(t, done) => { const s = done ? go(t, 0.5, 3.2) : 0; return <><rect x="70" y="24" width="150" height="120" rx="10" stroke={LINE} strokeWidth="2.2" />{s < 0.9 && <g opacity={1 - s}><Crowd x={74} y={28} w={142} h={110} n={9} t={t * 1.4} r={5} color={INK} /><Crowd x={74} y={28} w={142} h={110} n={9} t={t * 1.4} r={5} color={TINTS.brown} seed={4} /></g>}{s > 0 && <path d={`M72 ${142 - 32 * s}H218V136Q218 142 212 142H78Q72 142 72 136Z`} fill={TINTS.blue} fillOpacity="0.75" />}<Note x={246} y={58} at="start" color={INK}>{done ? "NO + NO₂" : "X and brown gas"}</Note><Note x={246} y={84} at="start">−30 °C</Note>{s === 1 && <Note x={246} y={128} at="start" color={GOOD}>Y = N₂O₃</Note>}</>; }}
    </Stage>
  ),
  "hidden-o-o-bonds": (p) => (
    <Stage {...p} label="Seven substances" height={186} answer="H₂SO₅, H₂S₂O₈, CrO₅ and BaO₂: 4">
      {(t, done) => <>{<Tiles y={40} list={[["H₂SO₅", 1], ["H₂S₂O₇"], ["H₂S₂O₈", 1], ["CrO₅", 1], ["H₄P₂O₇"], ["BaO₂", 1], ["PbO₂"]].map(([w, on]) => [w, done && Boolean(on)])} />}{done && <Struct of="O*O*" x={326} y={114} k={30} size={14} ends={false} />}</>}
    </Stage>
  ),
  "bleach-is-not-for-ever": (p) => (
    <Plot {...p} label="Chlorine with the oxidation numbers −1, +1 and +5. The steps have 0.89 V and 0.50 V" height={204} box={[64, 26, 336, 176]} x={[-1.2, 5.6]} y={[0, 4.4]} zero={[-1.2, 0]} names={["oxidation number", "n·E (V)"]} xt={[-1, 1, 5]} yt={[]} curves={[[[[-1, 0], [1, 1.78], [5, 3.78]], { color: LINE }]]} dots={[[-1, 0, "Cl⁻", 8, -8], [1, 1.78, "ClO⁻", 0, -12, "middle"], [5, 3.78, "ClO₃⁻", 0, -12, "middle"]]} answer="ClO⁻ lies too high: 4·0.39/0.059 = 26.4" then={{ curves: [[[[-1, 0], [5, 3.78]], { color: GOOD, w: 3 }]] }} />
  ),
  "the-brown-gas-and-its-twin": (p) => (
    <Stage {...p} label="Nitrogen dioxide and its pairs at 1.0 bar with 3.10 g/L" seconds={5} live height={186} answer="Mean mass 77.3: 68% N₂O₄, that is 81% of the N">
      {(t, done) => <><rect x="50" y="20" width="200" height="130" rx="8" stroke={LINE} strokeWidth="2.2" />{done ? range(10).map((i) => { const [x, y] = [75 + (i % 4) * 50 + (i > 7 ? 50 : 0) + 3 * Math.sin(t * 1.3 + i * 2), 46 + Math.floor(i / 4) * 39 + 3 * Math.cos(t * 1.1 + i * 3)]; const twin = ![2, 5, 9].includes(i); return <g key={i}>{twin ? <>{[[-15, -9], [-15, 9], [15, -9], [15, 9]].map(([a, b]) => <Dot key={`${a}${b}`} x={x + a} y={y + b} r={5} color={LINE} />)}<Atom x={x - 7} y={y} name="N" r={7.5} /><Atom x={x + 7} y={y} name="N" r={7.5} /></> : <><Dot x={x - 9} y={y + 7} r={5} color={TINTS.brown} /><Dot x={x + 9} y={y + 7} r={5} color={TINTS.brown} /><Atom x={x} y={y - 2} name="N" r={7.5} color={TINTS.brown} /></>}</g>; }) : <Crowd x={54} y={24} w={192} h={122} n={16} t={t} r={7} color={TINTS.brown} />}<Note x={274} y={62} at="start" color={INK}>3.10 g/L</Note><Note x={274} y={88} at="start">300 K, 1.0 bar</Note></>}
    </Stage>
  ),
};

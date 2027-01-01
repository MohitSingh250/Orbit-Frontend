import { Arrow, Line, Note } from "../kit";
import { Cylinder, Flame, Gas, Thermometer } from "../things";
import { Atom, Crowd, Mol, Stairs, Struct, To } from "../chem";
import { Jump, Levels, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const box = (x, y, w, h, color = LINE) => <rect x={x} y={y} width={w} height={h} rx="4" stroke={color} strokeWidth="2.2" />;
const block = (x, y, w, h, words, color = LINE, deep = 0.18) => <g key={`${x}${y}`}><rect x={x} y={y} width={w} height={h} rx="4" fill={color} fillOpacity={deep} stroke={color} strokeWidth="2" /><Note x={x + w / 2} y={y + h / 2 + 5} color={INK}>{words}</Note></g>;

export default {
  "heat-at-constant-volume": (p) => (
    <Stage {...p} label="Four reactions and their moles of gas" seconds={3.4} height={186} answer="Only CaCO₃ makes gas: ΔH = ΔU + 1·RT">
      {(t, done) => <><Rows x={[24, 180]} y={40} step={34} on={(i) => done && i === 2} rows={[["H₂ + Cl₂ → 2 HCl", "2 → 2"], ["N₂ + 3 H₂ → 2 NH₃", "4 → 2"], ["CaCO₃ → CaO + CO₂", "0 → 1"], ["C(s) + O₂ → CO₂", "1 → 1"]].map(([a, b]) => [a, done ? b : ""])} /><Cylinder x={310} y={160} w={84} h={126} gas={done ? mix(24, 74, go(t, 0.3, 2.8)) : 24} s={t * 50} n={done ? 8 : 0}><rect x={284} y={148} width="52" height="10" rx="2" fill={INK} /></Cylinder></>}
    </Stage>
  ),
  "ethanol-on-the-burner": (p) => (
    <Stage {...p} label="The energies of ethanol and of its products, measured from the elements" height={206} answer="−1646 − (−278) = −1368 kJ/mol">
      {(t, done) => <><Levels x={130} w={80} list={[[30, "elements", "0"], [54, "C₂H₅OH + 3 O₂", "−278"]]} /><Levels x={130} w={80} list={[[176, "2 CO₂ + 3 H₂O", done ? "−1646" : "2·(−394) + 3·(−286)"]]} />{done && <Jump x={170} from={56} to={174} color={GOOD}>−1368</Jump>}<Flame x={330} y={92} s={1.8} /></>}
    </Stage>
  ),
  "into-single-atoms": (p) => (
    <Stage {...p} label="An ethane molecule, one C–C bond and six C–H bonds" seconds={3} height={186} answer="347 + 6·414 = 2831 kJ">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; const c = mix(27, 52, s); const list = [[-1, 0, 1], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 1, 0], [1, -1, 0]]; return <g transform="translate(200 92)">{s < 0.04 && <><Line d="M-27 0H27M-27 0H-72M27 0H72M-27 -44V44M27 -44V44" color={INK} w={2.4} /><Note x={0} y={-12} color={HOT} size={13}>347</Note><Note x={58} y={-12} color={HOT} size={13}>414</Note></>}{[-1, 1].map((k) => <Atom key={k} x={k * c} y={0} name="C" r={15} />)}{list.map(([k, v, side], i) => <Atom key={i} x={k * (c + side * mix(48, 100, s) + (v ? s * 26 : 0))} y={v * mix(46, 70, s)} name="H" r={10} />)}</g>; }}
    </Stage>
  ),
  "from-the-bomb-to-the-open-flask": (p) => (
    <Stage {...p} label="Benzene burns with 7.5 moles of oxygen in a closed vessel" seconds={3} live height={186} answer="−3263.9 − 1.5·RT = −3267.6 kJ/mol">
      {(t, done) => <>{[["7½ O₂", 15, HOT], ["6 CO₂", 12, INK]].map(([words, n, color], i) => <g key={words}><rect x={40 + i * 200} y={26} width="120" height="100" rx="12" stroke={INK} strokeWidth="5" /><Gas x={46 + i * 200} y={32} w={108} h={68} n={n} s={t * 50} r={4} color={color} seed={i} /><path d={`M${46 + i * 200} 104H${154 + i * 200}V114Q${154 + i * 200} 120 ${146 + i * 200} 120H${54 + i * 200}Q${46 + i * 200} 120 ${46 + i * 200} 114Z`} fill={LINE} fillOpacity="0.4" /><Note x={100 + i * 200} y={150} color={INK}>{i ? `${words} + 3 H₂O(l)` : `C₆H₆(l) + ${words}`}</Note></g>)}<To x={200} y={76} w={44} />{done && <Note x={200} y={176} color={GOOD}>gas: 6 − 7.5 = −1.5 mol</Note>}</>}
    </Stage>
  ),
  "work-against-the-air": (p) => (
    <Plot {...p} label="A gas grows from 5 L to 20 L against 1 bar" x={[0, 22]} y={[0, 1.5]} names={["V (L)", "p outside (bar)"]} xt={[5, 20]} yt={[1]} curves={[[() => 1, { from: 5, to: 20 }]]} run={() => 1} runs={[5, 20]} sweep answer="1 bar · 15 L = 1500 J" />
  ),
  "when-does-it-start-by-itself": (p) => (
    <Plot {...p} label="ΔG starts at 90 kJ/mol at 0 K" x={[0, 900]} y={[-50, 105]} names={["T (K)", "ΔG (kJ/mol)"]} xt={p.done ? [[600, ""]] : []} yt={[90]} dots={[[0, 90]]} answer="90 000/150 = 600 K" run={p.done ? (x) => 90 - 0.15 * x : undefined} runs={[0, 900]} then={(now) => ({ curves: [[(x) => 90 - 0.15 * x, { from: 0, to: now }]], dots: now >= 600 ? [[600, 0, "600 K", 6, -10, "start", GOOD]] : [] })} />
  ),
  "the-heat-of-neutralising": (p) => (
    <Stage {...p} label="The heats of two neutralisations: 57.1 and 55.2 kJ/mol" height={196} answer="57.1 − 55.2 = 1.9 kJ to split the acid first">
      {(t, done) => <><Levels x={60} w={100} list={[[30, "", ""], [170, "", ""]]} /><Jump x={110} from={32} to={168}>−57.1</Jump><Note x={110} y={190} size={13}>strong acid</Note><Levels x={240} w={100} list={[[done ? 48 : 30, "", ""], [170, "", ""]]} /><Jump x={290} from={done ? 50 : 32} to={168}>−55.2</Jump><Note x={290} y={190} size={13}>acetic acid</Note>{done && <><Line d="M160 30H270" color={LINE} dash /><Jump x={262} from={30} to={47} color={GOOD} left>1.9</Jump></>}</>}
    </Stage>
  ),
  "more-disorder-or-less": (p) => (
    <Stage {...p} label="2 SO₂ and one O₂ become 2 SO₃, and three other processes" seconds={5} live height={186} answer="3 moles of gas become 2: less disorder">
      {(t, done) => done ? <>{[0, 1].map((i) => <g key={i}>{box(40 + i * 190, 30, 130, 110)}</g>)}<Crowd x={44} y={34} w={122} h={102} n={6} t={t} r={13} seed={2}><Mol x={0} y={0} kind="SO2" s={0.72} /></Crowd><Crowd x={44} y={34} w={122} h={102} n={3} t={t} r={12} seed={3.6}><Mol x={0} y={0} kind="O2" s={0.72} /></Crowd><Crowd x={234} y={34} w={122} h={102} n={6} t={t} r={14} seed={2}><Mol x={0} y={0} kind="SO3" s={0.72} /></Crowd><To x={200} y={86} w={36} /><Note x={105} y={164} color={INK}>2 SO₂ + O₂</Note><Note x={295} y={164} color={INK}>2 SO₃</Note></> : <Rows x={[60, 90]} y={42} step={34} rows={[["A", "N₂O₄(g) → 2 NO₂(g)"], ["B", "water evaporates at 25 °C"], ["C", "NH₄NO₃ dissolves in water"], ["D", "2 SO₂(g) + O₂(g) → 2 SO₃(g)"]]} />}
    </Stage>
  ),
  "a-ladder-of-ions": (p) => (
    <Stage {...p} label="The steps from potassium and chlorine to solid KCl" height={206} answer="−437 − 89 − 419 − 121 + 349 = −717">
      {(t, done) => done ? <><Stairs x={46} y={134} k={0.17} w={62} end steps={[[89, "89"], [419, "419"], [121, "121"], [-349, "−349"], [-717, "−717", GOOD]]} /><Note x={40} y={156} at="start" size={13}>K + ½ Cl₂</Note></> : <Rows x={[60, 280]} y={40} step={30} rows={[["formation of KCl", "−437"], ["K: solid to gas", "+89"], ["K → K⁺", "+419"], ["Cl₂ → 2 Cl", "+242"], ["Cl → Cl⁻", "−349"]]} />}
    </Stage>
  ),
  "more-stable-than-drawn": (p) => (
    <Stage {...p} label="Hydrogenation of cyclohexene and of benzene" height={206} answer="3·120 − 208 = 152 kJ/mol">
      {(t, done) => { const y = (e) => 164 - e * 0.36; return <><Line d={`M40 ${y(0)}H360`} color={INK} w={2.4} /><Note x={200} y={y(0) + 22} size={13}>cyclohexane</Note><Struct of="C1=CCCCC1" x={80} y={y(120) - 26} k={18} /><Jump x={80} from={y(120)} to={y(0) - 2}>−120</Jump><Line d={`M50 ${y(120)}H110`} color={INK} w={2.4} /><Struct of="c1ccccc1" x={180} y={y(208) - 26} k={18} /><Line d={`M150 ${y(208)}H210`} color={INK} w={2.4} /><Jump x={180} from={y(208)} to={y(0) - 2}>−208</Jump>{done && <><Line d={`M270 ${y(360)}H330`} color={LINE} w={2.4} /><Line d={`M210 ${y(208)}H330`} color={LINE} dash /><Jump x={300} from={y(360)} to={y(208)} color={GOOD}>152</Jump><Note x={300} y={y(360) - 10} size={13}>3·120 = 360</Note></>}</>; }}
    </Stage>
  ),
  "two-ways-to-the-same-place": (p) => (
    <Stage {...p} label="A gas in 10 litres and a vacuum of 10 litres beside it" seconds={4} live height={176} answer="R·ln 2 = 5.76 J/K">
      {(t, done) => { const s = done ? go(t, 0.4, 2.2) : 0; return <>{box(50, 26, 300, 110)}<Gas x={54} y={30} w={mix(142, 292, s)} h={102} n={22} s={t * 60} r={3.6} color={HOT} />{s < 0.02 ? <><Line d="M200 26V136" color={INK} w={4} /><Note x={275} y={86}>vacuum</Note></> : <Line d="M200 26V40M200 122V136" color={INK} w={4} />}<Note x={125} y={160}>10 L</Note><Note x={275} y={160}>+ 10 L</Note></>; }}
    </Stage>
  ),
  "ice-in-a-warm-room": (p) => (
    <Stage {...p} label="Ice at 0 °C in a room of 27 °C" seconds={3} height={186} answer="3340/273 − 3340/300 = 12.23 − 11.13 = 1.1 J/K">
      {(t, done) => <>{block(50, 30, 300, 126, "", HOT, 0.08)}<Note x={70} y={52} at="start" color={HOT}>27 °C</Note>{block(158, 84, 84, 50, "0 °C", INK, 0.2)}{[70, 290].map((x, i) => <Arrow key={x} from={[i ? x + 24 : x, 108]} to={[i ? 250 : 150, 108]} color={HOT} />)}{done ? <><Note x={318} y={86} color={INK}>−11.13</Note><Note x={200} y={74} color={GOOD}>+12.23</Note></> : <Note x={200} y={72}>10 g</Note>}</>}
    </Stage>
  ),
  "from-g-to-k": (p) => (
    <Stage {...p} label="A and 2 B, the standard Gibbs energy is 5.74 kJ/mol higher for B" height={186} answer="K = e^(−5740/(8.314·300)) = e^(−2.3) = 0.1">
      {(t, done) => <><Levels x={60} w={80} list={[[140, "A"]]} /><Levels x={190} w={80} list={[[66, "", "2 B"]]} /><Jump x={230} from={140} to={68}>+5.74</Jump><Line d="M140 140H250" color={LINE} dash />{done && <Note x={312} y={130} color={GOOD} size={17}>K = 0.1</Note>}<Note x={312} y={106}>300 K</Note></>}
    </Stage>
  ),
  "at-another-temperature": (p) => (
    <Stage {...p} label="The reaction of nitrogen and hydrogen at 300 K and at 700 K" height={196} answer="−92 + 28.8 − 46.4 = −109.6 kJ">
      {(t, done) => <>{[["N₂ + 3 H₂", 112, 40], ["2 NH₃", 330, 40], ["N₂ + 3 H₂", 112, 150], ["2 NH₃", 330, 150]].map(([w, x, y], i) => <Note key={i} x={x} y={y + 5} color={INK}>{w}</Note>)}<To x={226} y={40} w={110} color={done ? GOOD : HOT}>{done ? "−109.6" : "?"}</To><To x={226} y={150} w={110} color={HOT}>−92</To><Note x={18} y={45} at="start">700 K</Note><Note x={18} y={155} at="start">300 K</Note><Arrow from={[112, 56]} to={[112, 132]} color={LINE} /><Arrow from={[330, 132]} to={[330, 56]} color={LINE} /><Note x={122} y={100} at="start" size={13}>{done ? "−46.4" : "29 and 3·29"}</Note><Note x={320} y={100} at="end" size={13}>{done ? "+28.8" : "2·36"}</Note></>}
    </Stage>
  ),
  "average-not-equal": (p) => (
    <Stage {...p} label="The energies of methane and of its atoms, measured from the elements" height={206} answer="(717 + 4·218 + 75)/4 = 416 kJ/mol">
      {(t, done) => <><Levels x={120} w={110} list={[[34, "C + 4 H", "717 + 4·218"], [160, "elements", "0"], [170, "", ""]]} /><Note x={238} y={184} at="start" size={13}>−75</Note><Note x={112} y={186} at="end" size={13}>CH₄</Note>{done && <Jump x={175} from={170} to={36} color={GOOD}>1664</Jump>}</>}
    </Stage>
  ),
  "four-processes-four-signs": (p) => (
    <Stage {...p} label="Four fields: ΔH and ΔS with their signs" height={196} answer="P-2, Q-3, R-1, S-4">
      {(t, done) => <><Line d="M40 98H360M200 22V176" color={LINE} /><Note x={360} y={90} at="end" size={13}>ΔS</Note><Note x={210} y={28} at="start" size={13}>ΔH</Note>{[["3", 290, 56, "Q", "only when hot"], ["4", 110, 56, "S", "never"], ["1", 110, 134, "R", "only when cold"], ["2", 290, 134, "P", "always"]].map(([n, x, y, who, words]) => <g key={n}><Note x={x - 60} y={y + 5}>{n}</Note>{done && <><Note x={x} y={y} color={GOOD} size={17}>{who}</Note><Note x={x} y={y + 22} size={13} color={INK}>{words}</Note></>}</g>)}</>}
    </Stage>
  ),
  "melting-point-from-two-numbers": (p) => (
    <Stage {...p} label="The lattice of sodium chloride" seconds={4} height={186} answer="28 900/26.9 = 1074 K = 801 °C">
      {(t, done) => { const s = done ? go(t, 1.2, 3) : 0; return <>{range(28).map((i) => { const [a, b] = [i % 7, Math.floor(i / 7)]; const na = (a + b) % 2 === 0; const shake = done ? Math.min(1, t) * 1.6 : 0; const u = (k) => ((i * k) % 1) - 0.5; return <circle key={i} cx={70 + a * 27 + shake * Math.sin(t * 9 + i * 2) + s * u(0.618) * 26} cy={46 + b * 27 + shake * Math.cos(t * 8 + i * 3) + s * (u(0.3247) * 18 + 8)} r={na ? 9 : 14} fill={na ? HOT : LINE} fillOpacity={na ? 0.9 : 0.35} stroke={na ? HOT : LINE} strokeWidth="1.4" />; })}<Thermometer x={310} y={160} h={120} level={done ? mix(0.15, 0.8, clamp(t / 1.4)) : 0.15}>{done && t > 1.2 ? "801 °C" : ""}</Thermometer></>; }}
    </Stage>
  ),
  "what-decides": (p) => (
    <Plot {...p} label="ΔG against the temperature" x={[0, 10]} y={[-5, 10]} names={["T", "ΔG"]} xt={[]} yt={[]} answer="I is false (freezing), II is true: ΔG stays above 0" then={{ curves: [[(x) => 3 + 0.5 * x, { name: [6, "ΔH > 0, ΔS < 0", -10, -12, "end"] }], [(x) => -4 + 0.62 * x, { color: LINE, name: [2, "freezing", 14, 14] }]] }} />
  ),
  "the-same-end-a-different-way": (p) => (
    <Plot {...p} label="Two ways from 10 bar and 2.5 L to 1 bar and 25 L" x={[0, 27]} y={[0, 11]} names={["V (L)", "p (bar)"]} xt={[2.5, 25]} yt={[1, 10]} curves={[[(v) => 25 / v, { from: 2.5, to: 25, name: [7, "reversible", 8, -8] }], [[[2.5, 10], [2.5, 1], [25, 1]], { color: LINE, name: [[9.4, 1], "against 1 bar", 0, 29] }]]} dots={[[2.5, 10], [25, 1]]} answer="A, B, D: W = 5.74 kJ and 2.24 kJ, ΔS is equal" then={{ area: [[(v) => 25 / v, 2.5, 25, () => 0, GOOD]] }} low />
  ),
  "two-steps-one-free-choice": (p) => (
    <Plot {...p} label="A gas goes from 16 bar to 1 bar in two steps with the pressures p and 1 bar" x={[0, 17]} y={[0, 17]} names={["V", "p (bar)"]} xt={[]} yt={[1, 16]} seconds={5} live curves={[[(v) => 16 / v, { from: 1, to: 16 }]]} answer="p = √(16·1) = 4 bar" low>
      {(at, now, done) => { const s = clamp((now - 0) / 17); const q = done ? (s < 0.6 ? 11 - 9 * (s / 0.6) : mix(2, 4, soft((s - 0.6) / 0.4))) : 6.5 - 4 * Math.cos(s * 6.283); const [a, b] = [at([1, q]), at([16 / q, 0])]; const [c, d] = [at([16 / q, 1]), at([16, 0])]; return <><rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill={done ? GOOD : HOT} fillOpacity="0.25" stroke={done ? GOOD : HOT} strokeWidth="1.6" /><rect x={c[0]} y={c[1]} width={d[0] - c[0]} height={d[1] - c[1]} fill={done ? GOOD : HOT} fillOpacity="0.25" stroke={done ? GOOD : HOT} strokeWidth="1.6" /><Note x={at([0, q])[0] - 8} y={at([0, clamp(q, 2.4, 14)])[1] + 5} at="end" color={done ? GOOD : HOT}>p</Note><Note x={300} y={60} at="end" color={done ? GOOD : undefined} size={13}>work = area</Note></>; }}
    </Plot>
  ),
  "a-flame-s-temperature": (p) => (
    <Stage {...p} label="Hydrogen burns with half a mole of oxygen and two moles of nitrogen" seconds={3} height={186} answer="242 000/(44 + 2·33) = 2200, + 300 = 2500 K">
      {(t, done) => <><Note x={24} y={60} at="start" color={INK}>H₂</Note><Note x={24} y={88} at="start" color={INK}>½ O₂</Note><Note x={24} y={116} at="start">2 N₂</Note><Arrow from={[72, 84]} to={[112, 84]} color={LINE} /><Flame x={162} y={124} s={3.4 + 0.1 * Math.sin(t * 14)} /><Arrow from={[204, 84]} to={[240, 84]} color={LINE} /><Note x={250} y={74} at="start" color={INK}>H₂O</Note><Note x={250} y={102} at="start">2 N₂</Note><Thermometer x={322} y={156} h={124} level={done ? mix(0.1, 0.92, go(t, 0.2, 2.4)) : 0.1}>{done ? `${Math.round(mix(300, 2500, go(t, 0.2, 2.4)))} K` : "300 K"}</Thermometer></>}
    </Stage>
  ),
  "freezing-below-zero": (p) => (
    <Stage {...p} label="Water freezes at minus 10 °C, or on a way over 0 °C" height={196} answer="2.80 − 21.98 − 1.38 = −20.6 J/K">
      {(t, done) => <>{[["water", 90, 150], ["ice", 310, 150], ["water", 90, 40], ["ice", 310, 40]].map(([w, x, y], i) => <Note key={i} x={x} y={y + 5} color={INK}>{w}</Note>)}<Note x={18} y={45} at="start" size={13}>0 °C</Note><Note x={18} y={155} at="start" size={13}>−10 °C</Note><To x={200} y={150} w={130} color={done ? GOOD : HOT}>{done ? "−20.6" : "?"}</To><To x={200} y={40} w={130} color={LINE}>{done ? "−6000/273 = −21.98" : "−6000 J/mol"}</To><Arrow from={[90, 132]} to={[90, 56]} color={LINE} /><Arrow from={[310, 56]} to={[310, 132]} color={LINE} /><Note x={100} y={100} at="start" size={13}>{done ? "+2.80" : "75"}</Note><Note x={300} y={100} at="end" size={13}>{done ? "−1.38" : "37"}</Note></>}
    </Stage>
  ),
  "two-gases-one-wall": (p) => (
    <Stage {...p} label="2 mol of helium and 3 mol of argon with a wall between them" seconds={4} live height={176} answer="−8.314·(2 ln 0.4 + 3 ln 0.6) = 28.0 J/K">
      {(t, done) => { const s = done ? go(t, 0.4, 2.6) : 0; return <>{box(50, 26, 300, 110)}<Gas x={54} y={30} w={mix(112, 292, s)} h={102} n={12} s={t * 60} r={3.4} color={INK} /><Gas x={mix(174, 54, s)} y={30} w={mix(172, 292, s)} h={102} n={18} s={t * 40} r={5} color={HOT} seed={3} />{s < 0.02 && <Line d="M170 26V136" color={INK} w={4} />}<Note x={110} y={160}>2 mol He</Note><Note x={260} y={160}>3 mol Ar</Note></>; }}
    </Stage>
  ),
  "work-from-a-fuel-cell": (p) => (
    <Stage {...p} label="The reaction heat of 286 kJ/mol in a fuel cell at 298 K" height={196} answer="(286 − 298·0.163)/286 = 237.4/286 = 83%">
      {(t, done) => <><Stack x={90} y={170} w={100} k={0.5} parts={done ? [[48.6, "heat 48.6", LINE], [237.4, "work 237.4", GOOD]] : [[286, "286 kJ", HOT]]} /><Note x={230} y={80} at="start" color={INK}>H₂ + ½ O₂ → H₂O</Note><Note x={230} y={106} at="start" size={13}>ΔS = −163 J/(K mol)</Note></>}
    </Stage>
  ),
  "two-lines-and-one-crossing": (p) => (
    <Plot {...p} label="Standard Gibbs energy in kJ/mol against T in K: line P falls from +60 at 0 K through 0 at 400 K; line Q rises from -60 at 0 K through 0 at 600 K; the lines cross at 480 K" x={[0, 800]} y={[-66, 66]} height={216} box={[60, 26, 340, 196]} names={["T (K)", "ΔG° (kJ/mol)"]} xt={[400, 600]} yt={[-60, 60]} curves={[[(x) => 60 - 0.15 * x, { name: [120, "P"] }], [(x) => -60 + 0.1 * x, { color: INK, name: [120, "Q", 6, 20] }]]} answer="A, B, C. Above 600 K only P has K > 1" then={{ drop: [[480, -12]], dots: [[480, -12, "same K", 0, 40, "middle", GOOD]] }} />
  ),
  "strain-in-a-triangle": (p) => (
    <Stage {...p} label="Cyclopropane gives 2091 kJ, cyclohexane 3952 kJ" height={196} answer="(697 − 658.7)·3 = 115 kJ/mol">
      {(t, done) => <>{[["C1CC1", 110, "2091 kJ", "2091/3 = 697"], ["C1CCCCC1", 270, "3952 kJ", "3952/6 = 658.7"]].map(([of, x, v, each], i) => <g key={of}><Struct of={of} x={x} y={62} k={32} /><Note x={x} y={126} color={INK}>{v}</Note>{done && <Note x={x} y={150} size={13} color={i ? undefined : HOT}>{each}</Note>}</g>)}{done && <Note x={190} y={178} color={GOOD} size={13}>each CH₂ carries 38.3 kJ too much</Note>}</>}
    </Stage>
  ),
  "entropy-from-two-constants": (p) => (
    <Plot {...p} label="ln K at 300 K and at 400 K against 1000/T" x={[0, 4]} y={[0, 11]} names={["1000/T", "ln K"]} xt={[[2.5, "400 K"], [3.333, "300 K"]]} yt={[]} dots={[[2.5, 2.996, "ln 20"], [3.333, 0.693, "ln 2"]]} answer="At 1/T = 0: ΔS/R = 9.9, so ΔS = 82" then={{ curves: [[(x) => 9.9 - 2.763 * x, { from: 0, to: 3.5 }]], dots: [[0, 9.9, "9.9", 10, 2, "start", GOOD]] }} />
  ),
  "cold-and-hot-same-blocks": (p) => (
    <Stage {...p} label="Two blocks of 400 K and 225 K with a machine between them" seconds={4} height={196} answer="T = √(400·225) = 300 K: W = 100 − 75 = 25 kJ">
      {(t, done) => { const s = done ? go(t, 0.3, 3.4) : 0; const [a, b] = [mix(400, 300, s), mix(225, 300, s)]; return <>{block(40, 50, 90, 74, `${Math.round(a)} K`, HOT, mix(0.5, 0.24, s))}{block(270, 50, 90, 74, `${Math.round(b)} K`, HOT, mix(0.06, 0.24, s))}<circle cx="200" cy="87" r="24" stroke={INK} strokeWidth="2.4" fill="var(--bg-tertiary)" />{!done || s < 0.98 ? <><Arrow from={[134, 87]} to={[172, 87]} /><Arrow from={[228, 87]} to={[266, 87]} color={LINE} /></> : null}<Arrow from={[200, 112]} to={[200, 146]} color={done ? GOOD : INK} /><Note x={200} y={166} color={done ? GOOD : INK}>{done ? `W = ${Math.round(1000 * (625 - a - b) / 1000)} kJ` : "W"}</Note><Note x={85} y={146} size={13}>{done ? `gives ${Math.round(400 - a)} kJ` : "1000 J/K"}</Note><Note x={315} y={146} size={13}>{done ? `takes ${Math.round(b - 225)} kJ` : "1000 J/K"}</Note></>; }}
    </Stage>
  ),
  "when-does-the-mixture-stop": (p) => { const g = (x) => -2.74 * x + 2.494 * ((x > 0 ? x * Math.log(x) : 0) + (x < 1 ? (1 - x) * Math.log(1 - x) : 0)); return (
    <Plot {...p} label="The Gibbs energy between pure A and pure B" x={[0, 1.02]} y={[-4, 0.6]} zero={[0, -4]} names={["share of B", "G (kJ)"]} xt={[0, 0.5, 1]} yt={[[0, "0"], [-2.74, "−2.74"]]} dots={[[0, 0, "A"], [1, -2.74, "B", 0, -12]]} answer="K = e^(1.1) = 3: 75% B" run={p.done ? g : undefined} runs={[0, 0.75]} then={{ curves: [[g, { from: 0, to: 1 }]] }} />
  ); },
  "correct-or-not": (p) => (
    <Stage {...p} label="A gas in the left half of a box; the right half is empty" seconds={4} height={150} answer="Q fails: no heat, but the disorder grows. P, R, S">
      {(t, done) => { const w = done ? mix(130, 268, soft(clamp((t - 0.4) / 2))) : 130; return <><rect x="60" y="26" width="280" height="88" rx="4" stroke={LINE} strokeWidth="2.6" />{(!done || t < 0.4) && <Line d="M200 26V114" color={INK} w={4} />}<Gas x={66} y={32} w={w} h={76} n={16} s={t * 50} r={3.2} color={HOT} /><Note x={130} y={136}>{done ? "" : "gas"}</Note><Note x={done ? 200 : 270} y={136} color={done ? GOOD : undefined}>{done ? "q = 0, w = 0, but ΔS > 0" : "empty"}</Note></>; }}
    </Stage>
  ),
};

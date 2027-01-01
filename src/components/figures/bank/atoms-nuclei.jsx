import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Force, Size } from "../things";
import { Jump, Levels, Nucleus, Orbit, Photon, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, along, clamp, inkOn, mix, range, soft, through } from "../math";

const { cos, sin, sqrt, floor, max, min, log } = Math;
/** The way of an alpha particle that passes a heavy nucleus at the distance `b`. */
const pass = ([cx, cy], b, push = 900) => {
  let [x, y, u, v] = [-10, cy + b, 3, 0];
  const points = [[x, y]];
  for (let i = 0; i < 400 && x > -30 && x < 420 && y > -20 && y < 220; i++) {
    const [dx, dy] = [x - cx, y - cy];
    const d = max(3, sqrt(dx * dx + dy * dy));
    u += (push * dx) / d ** 3 / 9; v += (push * dy) / d ** 3 / 9;
    x += u; y += v;
    points.push([x, y]);
  }
  return points;
};
const SHOTS = [-76, -48, -22, -2, 14, 40, 68].map((b) => pass([200, 98], b));
/** The spectrum of an X-ray tube at 31 kV: nothing below 40 pm, two sharp lines above. */
const xray = (l) => (l < 40 ? 0 : 1.9 * (1 - 40 / l) * (40 / l) ** 0.9 * 1.15 + 0.42 * Math.exp(-(((l - 82) / 1.6) ** 2)) + 0.24 * Math.exp(-(((l - 72) / 1.5) ** 2)));
/** The binding energy per nucleon in MeV, through the known values. */
const KNOWN = [[2, 1.1], [3, 2.7], [4, 7.07], [6, 5.4], [12, 7.7], [20, 8.0], [40, 8.6], [56, 8.8], [90, 8.7], [120, 8.5], [160, 8.2], [200, 7.9], [235, 7.6], [260, 7.4]];
const held = (a) => { const i = max(1, KNOWN.findIndex(([x]) => x >= a)); const [[p, u], [q, v]] = [KNOWN[i - 1], KNOWN[i]]; return a < 2 ? 0 : mix(u, v, (a - p) / (q - p)); };

export default {
  "bouncing-off-gold": (p) => (
    <Stage {...p} label="Alpha particles fly at a thin foil of gold atoms" seconds={5} live height={196} answer="Only a tiny, heavy, positive core can throw them back">
      {(t, done) => <>{[[200, 98], [200, 10], [200, 186]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="43" stroke={LINE} strokeWidth="1.8" fill={HOT} fillOpacity="0.05" />)}{SHOTS.map((way, i) => { const s = (t * 0.36 + i * 0.618) % 1; const at = along(way, s * 420); return <g key={i}>{done && <Line d={through(way.filter(([x, y]) => x > 14 && x < 386 && y > 2 && y < 194))} color={i === 3 ? GOOD : SOFT} w={1.4} />}{at[0] > 14 && at[0] < 386 && at[1] > 4 && at[1] < 192 && <Dot x={at[0]} y={at[1]} r={4.5} color={i === 3 && done ? GOOD : HOT} />}</g>; })}{done && [10, 98, 186].map((y) => <Dot key={y} x={200} y={y} r={3.5} color={INK} />)}<Note x={20} y={20} at="start" size={13}>alpha</Note></>}
    </Stage>
  ),
  "a-third-of-a-month": (p) => (
    <Plot {...p} label="What is left of a radioactive sample against the time" x={[0, 36]} y={[0, 1.1]} names={["days", ""]} xt={p.done ? [10, 20, 30] : [30]} yt={p.done ? [[1, "1"], [0.5, "½"], [0.25, "¼"], [0.125, "⅛"]] : [[1, "1"], [0.125, "⅛"]]} dots={[[0, 1], [30, 0.125]]} drop={[[30, 0.125]]} answer="⅛ = three times one half: 30/3 = 10 days" then={{ curves: [[(t) => 2 ** (-t / 10)]], drop: [[10, 0.5], [20, 0.25]], dots: [[10, 0.5, "", 0, 0, "start", GOOD], [20, 0.25, "", 0, 0, "start", GOOD]] }} />
  ),
  "as-fast-as-in-hydrogen": (p) => (
    <Stage {...p} label="A hydrogen atom and the ion Li²⁺ with its electron" seconds={8} live height={196} answer="v ~ Z/n: 1/1 = 3/3, so n = 3">
      {(t, done) => { const u = 0.55 * t; return <><Orbit x={70} y={98} r={24} a={u} /><Dot x={70} y={98} r={5} color={HOT} /><Note x={70} y={146} color={INK}>H, n = 1</Note><Nucleus x={262} y={98} p={3} n={4} r={3.4} />{done ? <><Orbit x={262} y={98} r={8 * 1.6} dash /><Orbit x={262} y={98} r={32} dash /><Orbit x={262} y={98} r={72} a={u / 3} color={GOOD} /><Note x={262 + 80} y={102} at="start" color={GOOD}>n = 3</Note></> : <Note x={262} y={146} color={INK}>Li²⁺, n = ?</Note>}</>; }}
    </Stage>
  ),
  "from-one-series-to-the-next": (p) => (
    <Stage {...p} label="The three lowest levels of hydrogen" height={196} answer="(1 − ¼)/(¼ − 1/9) = 5.4 times as long: 656.6 nm">
      {(t, done) => <><Levels x={90} w={220} list={[[172, "n = 1"], [64, "n = 2"], [44 - 6, "n = 3"]]} /><Jump x={170} from={64} to={170}>121.6 nm</Jump><Jump x={262} from={38} to={62} color={done ? GOOD : LINE}>{done ? "" : ""}</Jump><Note x={318} y={55} at="start" color={done ? GOOD : INK}>{done ? "656.6 nm" : "?"}</Note></>}
    </Stage>
  ),
  "how-many-betas": (p) => (
    <Stage {...p} label="From uranium 238 with 92 protons to lead 206 with 82 protons" seconds={5} height={206} answer="238 − 206 = 8·4; 92 − 16 + 6 = 82: six betas">
      {(t, done) => { const steps = [0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0]; const at = (A, Z) => [60 + (Z - 78) * 19.5, 180 - (A - 206) * 4.8]; const way = steps.reduce((all, s) => { const [A, Z] = all[all.length - 1]; return [...all, s ? [A, Z + 1] : [A - 4, Z - 2]]; }, [[238, 92]]); const n = done ? min(14, (t / 4.4) * 14) : 0; return <><Line d="M46 14V190H370" color={LINE} w={1.6} /><Note x={374} y={186} at="end" size={13}>protons</Note><Note x={54} y={20} at="start" size={13}>mass number</Note>{done && range(14).map((i) => { const k = clamp(n - i); if (!k) return null; const [a, b] = [at(...way[i]), at(...way[i + 1])]; return <Line key={i} d={`M${a.join(" ")}L${mix(a[0], b[0], k)} ${mix(a[1], b[1], k)}`} color={steps[i] ? GOOD : HOT} w={2.4} />; })}<Dot {...{ x: at(238, 92)[0], y: at(238, 92)[1] }} r={6} color={INK} /><Dot {...{ x: at(206, 82)[0], y: at(206, 82)[1] }} r={6} color={INK} /><Note x={at(238, 92)[0] + 10} y={at(238, 92)[1] + 5} at="start" color={INK}>U</Note><Note x={at(206, 82)[0] - 10} y={at(206, 82)[1] + 1} at="end" color={INK}>Pb</Note>{done && <><Note x={300} y={110} at="start" color={HOT}>8 alpha</Note><Note x={300} y={132} at="start" color={GOOD}>6 beta</Note></>}</>; }}
    </Stage>
  ),
  "how-large-is-a-nucleus": (p) => (
    <Stage {...p} label="A small nucleus X and a nucleus Y with eight times as many nucleons" height={186} answer="R ~ ∛A: twice the radius, the same density">
      {(t, done) => <><Nucleus x={90} y={92} p={5} n={6} r={7} /><Note x={90} y={150} color={INK}>X: A</Note>{done ? <><g>{range(40).map((i) => { const r = 7.8 * sqrt(i); const a = i * 2.39996; return <circle key={i} cx={262 + r * cos(a)} cy={92 + r * sin(a)} r="7" fill={i % 2 ? HOT : "var(--bg-tertiary)"} stroke={i % 2 ? "var(--bg-secondary)" : INK} strokeWidth="1.4" />; })}</g><Size from={[90, 34]} to={[118, 34]} color={GOOD}>R</Size><Size from={[262, 26]} to={[318, 26]} color={GOOD}>2R</Size></> : <Note x={262} y={97}>?</Note>}<Note x={262} y={170} color={INK}>Y: 8A</Note></>}
    </Stage>
  ),
  "energy-from-fusion": (p) => (
    <Stage {...p} label="Two deuterium nuclei join to one helium nucleus" seconds={3.6} height={170} answer="4·7.0 − 4·1.1 = 23.6 MeV">
      {(t, done) => { const s = done ? soft(clamp(t / 1.8)) : 0; const glow = done ? clamp((t - 1.8) / 1.4) : 0; return <>{s < 1 ? <><Nucleus x={mix(80, 188, s)} y={82} p={1} n={1} r={12} /><Nucleus x={mix(320, 212, s)} y={82} p={1} n={1} r={12} />{s === 0 && <><Arrow from={[116, 82]} to={[146, 82]} color={INK} /><Arrow from={[284, 82]} to={[254, 82]} color={INK} /><Note x={80} y={126} size={13}>1.1 MeV per nucleon</Note><Note x={320} y={126} size={13}>1.1 MeV per nucleon</Note></>}</> : <>{range(8).map((i) => { const a = (i / 8) * TAU + 0.4; const r = 40 + 56 * glow; return <Line key={i} d={`M${200 + r * cos(a)} ${82 + r * 0.7 * sin(a)}L${200 + (r + 14) * cos(a)} ${82 + (r + 14) * 0.7 * sin(a)}`} color={GOOD} w={2.4} opacity={1 - glow * 0.4} />; })}<Nucleus x={200} y={82} p={2} n={2} r={12} /><Note x={330} y={87} color={INK} size={13}>7.0 per nucleon</Note></>}</>; }}
    </Stage>
  ),
  "the-same-light-from-helium": (p) => (
    <Stage {...p} label="The levels of hydrogen beside those of the helium ion" height={206} answer="E ~ Z²/n²: 4→2 in He⁺ is like 2→1 in H">
      {(t, done) => { const y = (n, z) => 18 + (174 * z * z) / 4 / (n * n); return <><Note x={110} y={204} color={INK}>H</Note><Levels x={70} w={80} list={[[y(1, 1), "1"], [y(2, 1), "2"]]} /><Jump x={110} from={y(2, 1)} to={y(1, 1) - 2} />{done ? <><Levels x={230} w={80} list={[[y(1, 2), "1"], [y(2, 2), "2"], [y(3, 2), ""], [y(4, 2), "4"]]} /><Jump x={270} from={y(4, 2)} to={y(2, 2) - 2} color={GOOD}><tspan dx="38">same light</tspan></Jump><Line d={`M150 ${y(1, 1)}H214M150 ${y(2, 1)}H214`} color={SOFT} dash /></> : <Note x={270} y={90}>?</Note>}<Note x={330} y={196} color={INK}>He⁺</Note></>; }}
    </Stage>
  ),
  "when-both-are-equal": (p) => (
    <Plot {...p} label="The number of the atoms X and Y against the time" x={[0, 52]} y={[0, 4.4]} names={["days", "atoms"]} xt={p.done ? [10, 20, 30, 40] : [10, 20]} yt={[1, 4]} dots={[[0, 4, "X", 10, 0], [0, 1, "Y", 10, -4]]} answer="4·2^(−t/10) = 2^(−t/20): t = 40 days" then={{ curves: [[(t) => 4 * 2 ** (-t / 10)], [(t) => 2 ** (-t / 20), { color: INK }]], drop: [[40, 0.25]], dots: [[40, 0.25, "equal", 0, -12, "middle", GOOD]] }} />
  ),
  "the-age-of-a-rock": (p) => (
    <Stage {...p} label="Sixteen atoms in a rock: uranium and the lead that came from it" seconds={4} height={186} answer="A quarter is left: two half-lives, 9 billion years">
      {(t, done) => { const s = done ? clamp(t / 3.6) * 2 : 2; const left = 16 * 2 ** -s; const order = [3, 9, 14, 0, 6, 11, 5, 12, 1, 15, 8, 2, 7, 4, 10, 13]; return <><path d="M112 40L196 18L288 34L300 110L244 160L140 152L98 98Z" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />{range(16).map((i) => { const lead = order[i] >= Math.round(left); const [x, y] = [148 + (i % 4) * 35, 48 + floor(i / 4) * 30]; return <g key={i}><circle cx={x} cy={y} r="11" fill={lead ? "var(--bg-secondary)" : HOT} stroke={lead ? LINE : HOT} strokeWidth="1.6" />{lead ? <Note x={x} y={y + 4} size={11}>Pb</Note> : <Note x={x} y={y + 4} size={11} color={inkOn(HOT)}>U</Note>}</g>; })}{done ? <Note x={384} y={90} at="end" color={GOOD}>{(4.5 * s).toFixed(1)}</Note> : <Note x={384} y={90} at="end">1 : 3</Note>}</>; }}
    </Stage>
  ),
  "a-gram-of-uranium-a-day": (p) => (
    <Stage {...p} label="A neutron splits a uranium nucleus" seconds={4} height={180} answer="2.56·10²¹·3.2·10⁻¹¹ J in 86 400 s: 0.95 MW">
      {(t, done) => { const a = done ? clamp(t / 1.1) : 0.2; const s = done ? clamp((t - 1.1) / 2.6) : 0; return <>{s === 0 ? <><Nucleus x={210} y={86} p={14} n={22} r={6.5} />{a < 1 && <circle cx={mix(20, 166, a)} cy="86" r="6" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" />}<Note x={210} y={154} color={INK}>U-235</Note></> : <><Nucleus x={mix(196, 90, s)} y={mix(82, 46, s)} p={7} n={9} r={6.5} turn={s * 90} /><Nucleus x={mix(224, 318, s)} y={mix(90, 122, s)} p={7} n={10} r={6.5} turn={-s * 90} />{[-0.6, 0.9, 2.3].map((b) => <circle key={b} cx={210 + 120 * s * cos(b)} cy={86 - 86 * s * sin(b)} r="6" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" />)}<Note x={210} y={164} color={GOOD}>200 MeV</Note></>}</>; }}
    </Stage>
  ),
  "who-gets-the-energy": (p) => (
    <Stage {...p} label="A resting nucleus with mass number 224 sends out an alpha particle" seconds={3.4} height={160} answer="5.6·220/224 = 5.5 MeV, only 0.1 for the big one">
      {(t, done) => { const s = done ? clamp((t - 0.4) / 2.6) : 0; return <><Nucleus x={150 - 14 * s} y={80} p={14} n={22} r={6.5} />{s === 0 ? <Note x={150} y={148} color={INK}>224</Note> : <><Nucleus x={mix(196, 330, s)} y={80} p={2} n={2} r={6.5} /><Note x={mix(196, 330, s)} y={52} color={GOOD}>5.5 MeV</Note><Note x={136} y={148} color={INK}>220</Note><Arrow from={[90, 80]} to={[78, 80]} color={INK} /></>}</>; }}
    </Stage>
  ),
  "when-rutherford-s-formula-fails": (p) => (
    <Stage {...p} label="An alpha particle flies straight towards an aluminium nucleus" seconds={3} height={170} answer="1.44·2·13/(3.6 + 1.9) = 6.8 MeV">
      {(t, done) => { const s = done ? 1 - (1 - clamp(t / 2.4)) ** 2 : 0; const [R, r] = [56, 29.6]; const x = mix(70, 280 - R - r, s); return <><circle cx="280" cy="84" r={R} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={280} y={89} color={INK}>+13e</Note><circle cx={x} cy="84" r={r} stroke={HOT} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={x} y={89} color={HOT}>+2e</Note>{s === 0 && <Arrow from={[108, 84]} to={[148, 84]} color={HOT} />}{s === 1 && <Size from={[x, 154]} to={[280, 154]} gap={12} color={GOOD}>5.5 fm</Size>}</>; }}
    </Stage>
  ),
  "powers-of-n": (p) => (
    <Stage {...p} label="The first three orbits of Bohr's hydrogen atom" seconds={9} live height={206} answer="P-1, Q-2, R-3, S-4">
      {(t, done) => <><Dot x={104} y={100} r={5} color={HOT} />{[1, 2, 3].map((n) => <Orbit key={n} x={104} y={100} r={10 * n * n} a={(t * 1.6) / n ** 3} size={4} />)}{done ? <Rows x={[232, 330]} y={42} step={34} size={14} rows={[["radius", "n²"], ["speed", "1/n"], ["time", "n³"], ["field ~ v/r²", "1/n⁵"]]} /> : <Rows x={[232, 330]} y={42} step={34} size={14} rows={[["radius", ""], ["speed", ""], ["time", ""], ["field", ""]]} />}</>}
    </Stage>
  ),
  "electrons-hit-hydrogen": (p) => (
    <Stage {...p} label="The levels of hydrogen above the ground state" height={206} answer="12.5 eV reaches n = 3: three lines">
      {(t, done) => { const y = (e) => 190 - e * 13.2; return <><Levels x={120} w={200} list={[[y(0), "n = 1", "0"], [y(10.2), "n = 2", "10.2 eV"], [y(12.09), "", "12.1 eV"], [y(12.75), "", ""]]} /><Note x={112} y={y(12.09) + 7} at="end" size={13}>n = 3</Note><Note x={112} y={y(12.75) - 2} at="end" size={13}>n = 4</Note><Note x={328} y={y(12.75) - 5} at="start" size={13}>12.75 eV</Note><Jump x={90 - 50} from={y(0)} to={y(12.5)} color={INK}>12.5 eV</Jump>{done && <><Jump x={180} from={y(12.09)} to={y(0) - 2} color={GOOD} /><Jump x={230} from={y(12.09)} to={y(10.2) - 1} color={GOOD} /><Jump x={280} from={y(10.2)} to={y(0) - 2} color={GOOD} /></>}</>; }}
    </Stage>
  ),
  "the-shortest-x-ray": (p) => (
    <Plot {...p} label="The spectrum of an X-ray tube: how much of each wavelength" x={[0, 170]} y={[0, 1.2]} names={["pm", "intensity"]} xt={p.done ? [40, 80, 120] : []} curves={p.done ? [] : [[xray, { from: 40 }]]} dots={p.done ? [] : [[40, 0, "?", 0, 22, "middle"]]} answer="All 31 keV in one photon: 1240/31 000 nm = 40 pm" then={{ curves: [[xray, { from: 40 }]], dots: [[40, 0, "31 keV", -6, -14, "middle", GOOD]] }} />
  ),
  "which-metal-is-it": (p) => (
    <Plot {...p} label="One over the root of the wavelength against the atomic number" x={[0, 24]} y={[0, 1.15]} names={["Z", "1/√λ"]} xt={p.done ? [1, 11, 21] : [21]} yt={p.done ? [0.5, 1] : [1]} drop={[[21, 1]]} dots={[[21, 1]]} answer="Z − 1 is halved: 20 → 10, so Z = 11" then={{ curves: [[(z) => (z - 1) / 20, { from: 1, to: 23 }]], drop: [[11, 0.5]], dots: [[11, 0.5, "", 0, 0, "start", GOOD]] }} />
  ),
  "how-much-blood": (p) => (
    <Stage {...p} label="The activity that is put into the blood and that of a small sample 30 hours later" height={196} answer="20 000 Bq are left, 4 in each cm³: 5 litres">
      {(t, done) => <><Stack x={36} y={160} w={52} k={0.0016} parts={[[80000, "80 000", HOT]]} /><Note x={62} y={182} size={13}>0 h</Note>{done ? <><Stack x={112} y={160} w={52} k={0.0016} parts={[[40000, "40 000", HOT]]} /><Stack x={188} y={160} w={52} k={0.0016} parts={[[20000, "20 000", GOOD]]} /><Note x={138} y={182} size={13}>15 h</Note><Note x={214} y={182} size={13}>30 h</Note></> : <Note x={176} y={150}>?</Note>}<path d="M312 60V140Q312 158 326 158Q340 158 340 140V60M304 60H348" stroke={INK} strokeWidth="2.2" /><path d="M313 104H339V140Q339 157 326 157Q313 157 313 140Z" fill={HOT} fillOpacity="0.4" /><Note x={326} y={46} color={INK}>4 Bq</Note><Note x={326} y={182} size={13}>1 cm³, 30 h</Note></>}
    </Stage>
  ),
  "slowing-down-a-neutron": (p) => (
    <Stage {...p} label="A neutron hits deuterium nuclei at rest head-on" seconds={5} height={170} answer="Each hit leaves ⅑: 2000 → 222 → 25 keV">
      {(t, done) => { const [a, b, c] = [clamp(t / 0.9), clamp((t - 0.9) / 1.6), clamp((t - 2.5) / 2)]; const hit = 236; const back = 116; const x = !done ? 60 : a < 1 ? mix(60, hit, a) : b < 1 ? mix(hit, back, b) : mix(back, back + 46, c); return <><Nucleus x={done && b > 0 ? min(360, 262 + 98 * b) : 262} y={84} p={1} n={1} r={10} /><Nucleus x={done && c > 0 ? 88 - 60 * c : 88 } y={done ? 84 : -40} p={1} n={1} r={10} /><circle cx={x} cy="84" r="10" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{!done && <Arrow from={[76, 84]} to={[126, 84]} color={INK} />}<Note x={done ? 200 : 60} y={50} color={done ? GOOD : INK} size={15}>{!done || a < 1 ? "2 MeV" : b < 1 ? "222 keV" : "25 keV"}</Note>{done && b === 1 && <Arrow from={[x + 14, 84]} to={[x + 30, 84]} color={GOOD} />}<Note x={x} y={122} size={13}>neutron</Note></>; }}
    </Stage>
  ),
  "stable-or-not": (p) => (p.done ? (
    <Plot {...p} label="The binding energy per nucleon against the mass number" x={[0, 250]} y={[0, 10]} names={["A", "MeV"]} xt={[56, 238]} yt={[8.8]} answer="Q is false: the electron is made in the decay" then={{ curves: [[held]], drop: [[56, 8.8]], dots: [[56, 8.8, "Fe", 0, -12, "middle", GOOD], [235, held(235), "U", 0, -12, "middle"]] }} />
  ) : (
    <Stage {...p} label="A heavy nucleus with its protons and neutrons" height={186}>
      {() => <><Nucleus x={200} y={92} p={26} n={38} r={7.2} /><Note x={300} y={60} at="start" color={HOT}>protons</Note><Note x={300} y={126} at="start" color={INK}>neutrons</Note></>}
    </Stage>
  )),
  "a-heavy-electron": (p) => (
    <Stage {...p} label="An electron and a muon, each caught by a proton" seconds={7} live height={186} answer="Reduced mass 186: 186·13.6 eV = 2.53 keV">
      {(t, done) => <><Dot x={110} y={92} r={6} color={HOT} /><Orbit x={110} y={92} r={62} a={t * 0.4} /><Note x={110} y={178} color={INK}>electron: 13.6 eV</Note><Dot x={290 - 3 * cos(t * 7)} y={92 + 3 * sin(t * 7)} r={6} color={HOT} />{done ? <Orbit x={290} y={92} r={14} a={(t * 7) / TAU} color={GOOD} e={GOOD} size={6} /> : <Dot x={290 + 62 * cos(t)} y={92 - 62 * sin(t)} r={8} color={INK} />}<Note x={290} y={178} color={done ? GOOD : INK}>muon: {done ? "2530 eV" : "207 m, ?"}</Note></>}
    </Stage>
  ),
  "the-reactor-is-switched-off": (p) => (
    <Plot {...p} label="The activity in the reactor against the time" x={[0, 24]} y={[0, 112]} names={["hours", "%"]} xt={p.done ? [5, 10, 20] : [10, 20]} yt={p.done ? [18.75, 50, 75, 100] : [75, 100]} drop={[[10, 75]]} dots={[[10, 75, "off", 8, -8]]} answer="75% in two half-lives; two more: 75/4 = 18.75" then={{ curves: [[(t) => 100 * (1 - 2 ** (-t / 5)), { to: 10 }], [(t) => 75 * 2 ** (-(t - 10) / 5), { from: 10 }], [(t) => 100 * (1 - 2 ** (-t / 5)), { from: 10, color: SOFT, dash: true }]], drop: [[20, 18.75]], dots: [[20, 18.75, "", 0, 0, "start", GOOD]] }} />
  ),
  "the-nucleus-kicks-back": (p) => (
    <Stage {...p} label="An iron nucleus at rest sends out one photon" seconds={3.4} height={160} answer="(14.4 keV)²/(2·57·931.5 MeV) = 1.95·10⁻³ eV">
      {(t, done) => { const s = done ? clamp((t - 0.4) / 2.6) : 0; return <><Nucleus x={150 - 26 * s} y={78} p={12} n={14} r={7} /><Note x={150 - 26 * s} y={138} color={INK}>57 u</Note>{s > 0 ? <><Photon at={[mix(216, 340, s), 78]} len={52} l={9} /><Note x={mix(216, 340, s)} y={54} color={HOT}>14.4 keV</Note><Force at={[80 - 26 * s, 78]} dir={180} len={26} color={GOOD} /></> : <circle cx="150" cy="78" r="48" stroke={HOT} strokeWidth="1.6" strokeDasharray="3 5" />}</>; }}
    </Stage>
  ),
  "a-different-law-of-attraction": (p) => (
    <Stage {...p} label="A particle circles round a centre that attracts it with C/r" seconds={6} live height={196} answer="v is the same, r ~ n, E ~ ln n: all four">
      {(t, done) => <><Dot x={106} y={98} r={5} color={HOT} />{done ? [1, 2, 3, 4].map((n) => <Orbit key={n} x={106} y={98} r={21 * n} a={(t * 0.9) / n + n * 0.2} size={4} />) : <><Orbit x={106} y={98} r={60} a={t * 0.3} /><Note x={106} y={82} size={13}>C/r</Note></>}{done && <><Levels x={262} w={76} list={[[176, "1"], [176 - 104 * log(2), "2"], [176 - 104 * log(3), "3"], [176 - 104 * log(4), "4"]]} /><Jump x={284} from={176 - 104 * log(2)} to={174} color={GOOD} /><Jump x={314} from={176 - 104 * log(4)} to={174 - 104 * log(2)} color={GOOD} /></>}</>}
    </Stage>
  ),
  "two-substances-in-one-sample": (p) => (
    <Plot {...p} label="The activity of a sample with two substances against the time" x={[0, 5]} y={[0, 112]} names={["hours", ""]} xt={[3]} yt={p.done ? [[40, "40"], 60, 100] : [35, 100]} drop={[[3, 35]]} dots={[[0, 100], [3, 35]]} answer="a/8 + (100 − a)/2 = 35, so a = 40" then={{ curves: [[(t) => 40 * 2 ** -t + 60 * 2 ** (-t / 3), { color: INK }], [(t) => 60 * 2 ** (-t / 3), { color: LINE, name: [4.3, "3 h", 0, -8, "middle"] }], [(t) => 40 * 2 ** -t, { name: [1.4, "1 h", 8, -4] }]], dots: [[0, 40, "", 0, 0, "start", GOOD]] }} />
  ),
  "a-substance-that-comes-and-goes": (p) => (
    <Plot {...p} label="The atoms of X and of Y against the time, in percent" x={[0, 24]} y={[0, 112]} names={["hours", "%"]} xt={p.done ? [3, 6, 12] : [3, 6, 12]} yt={p.done ? [50, 100] : [100]} curves={[[(t) => 100 * 2 ** (-t / 3), { color: INK, name: [2, "X", 10, -4] }]]} dots={p.done ? [] : [[0, 0, "Y", 10, -8]]} answer="Y = 2(u − u²), most at u = ½: 50% after 6 hours" then={{ curves: [[(t) => 200 * (2 ** (-t / 6) - 2 ** (-t / 3)), { name: [14, "Y", 6, -8] }]], drop: [[6, 50]], dots: [[6, 50, "", 0, 0, "start", GOOD]] }} />
  ),
  "finding-heavy-hydrogen": (p) => (
    <Stage {...p} label="A piece of the spectrum round the red line of hydrogen" height={170} answer="656.3·(1/1836 − 1/3671) = 0.179 nm">
      {(t, done) => { const X = (l) => 300 + (l - 656.3) * 1000; return <><rect x="40" y="30" width="320" height="78" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="1.6" /><Line d={`M${X(656.3)} 31V107`} color={HOT} w={6} strokeLinecap="butt" />{done && <Line d={`M${X(656.121)} 31V107`} color={GOOD} w={4} strokeLinecap="butt" />}{range(7).map((i) => <Line key={i} d={`M${50 + i * 50} 108v6`} color={LINE} w={1.5} />)}<Note x={X(656.3)} y={134} color={HOT}>H 656.3 nm</Note>{done ? <><Note x={X(656.121)} y={134} color={GOOD}>D</Note><Size from={[X(656.121), 20]} to={[X(656.3), 20]} gap={-3} color={GOOD}>0.179</Size></> : <Note x={120} y={74}>D: ?</Note>}</>; }}
    </Stage>
  ),
};

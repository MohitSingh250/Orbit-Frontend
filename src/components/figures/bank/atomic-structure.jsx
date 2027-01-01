import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Size } from "../things";
import { Atom, Boxes, Orbital } from "../chem";
import { Cloud, Jump, Levels, Orbit, Photon, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, inkOn, mix, range, soft, through, trace, wave } from "../math";

const { sin, cos, exp } = Math;
/** Heights of the levels of hydrogen in a picture. */
const level = (n, z = 1) => 16 + (168 * z * z) / (n * n);

export default {
  "a-subshell-that-does-not-exist": (p) => (
    <Stage {...p} label="The subshells of the first shells" height={186} answer="In shell n the number l ends at n − 1: no 3f">
      {(t, done) => done ? <>{range(4).map((n) => <g key={n}><Note x={60} y={40 + n * 38} color={INK}>n = {n + 1}</Note>{range(4).map((l) => <g key={l}><rect x={100 + l * 64} y={22 + n * 38} width="54" height="28" rx="4" stroke={l <= n ? LINE : SOFT} strokeWidth="1.6" strokeDasharray={l <= n ? undefined : "3 4"} fill={l <= n ? "var(--bg-tertiary)" : "none"} />{(l <= n || (n === 2 && l === 3)) && <Note x={127 + l * 64} y={41 + n * 38} color={l <= n ? INK : GOOD}>{n + 1}{"spdf"[l]}</Note>}</g>)}</g>)}</> : ["2p", "3f", "4d", "5s"].map((name, i) => <g key={name}><rect x={48 + i * 80} y="64" width="62" height="50" rx="6" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={79 + i * 80} y={95} color={INK} size={18}>{name}</Note></g>)}
    </Stage>
  ),
  "a-small-ion-in-a-high-orbit": (p) => (
    <Stage {...p} label="The first orbit of hydrogen and an electron of Be³⁺ in orbit 3" seconds={7} live height={190} answer="r = a₀·n²/Z = 9/4 = 2.25 a₀">
      {(t, done) => <><Orbit x={90} y={92} r={32} a={t * 0.5} /><Dot x={90} y={92} r={6} color={HOT} /><Note x={90} y={152} color={INK}>H, n = 1</Note><Dot x={270} y={92} r={8} color={HOT} /><Note x={270} y={96} size={10} color={inkOn(HOT)}>4+</Note>{done ? <><Orbit x={270} y={92} r={8} dash /><Orbit x={270} y={92} r={32} dash /><Orbit x={270} y={92} r={72} a={t * 0.4} color={GOOD} /><Size from={[270, 92]} to={[335, 60]} gap={9} color={GOOD}>2.25</Size></> : <Note x={270} y={152} color={INK}>Be³⁺, n = 3</Note>}</>}
    </Stage>
  ),
  "at-the-nucleus-itself": (p) => (
    <Stage {...p} label="Four orbitals: 2p, 3d, 3s and 4f" height={160} answer="Only s orbitals are not zero at the nucleus">
      {(t, done) => [["2p", "p", 1], ["3d", "d", 1], ["3s", "s", 3], ["4f", "f", 1]].map(([name, kind, n], i) => <g key={name}>{done ? <><Orbital x={56 + i * 96} y={66} kind={kind} n={n} />{kind === "s" && <Dot x={56 + i * 96} y={66} r={4} color={GOOD} />}</> : <circle cx={56 + i * 96} cy="66" r="34" stroke={LINE} strokeWidth="1.8" strokeDasharray="4 5" />}<Note x={56 + i * 96} y={134} color={done && kind === "s" ? GOOD : INK}>{name}</Note></g>)}
    </Stage>
  ),
  "why-chromium-moves-an-electron": (p) => (
    <Stage {...p} label="The electrons of chromium in both arrangements" height={186} answer="5 parallel spins: 10 pairs, 4 spins: 6 pairs">
      {(t, done) => <><Boxes x={60} y={46} orbitals={5} n={4} s={26} name="3d⁴" /><Boxes x={226} y={46} orbitals={1} n={2} s={26} name="4s²" color={INK} /><Boxes x={60} y={122} orbitals={5} n={5} s={26} name="3d⁵" color={done ? GOOD : HOT} /><Boxes x={226} y={122} orbitals={1} n={1} s={26} name="4s¹" color={INK} /><Note x={284} y={51} at="start">{done ? "6 pairs" : "? pairs"}</Note><Note x={284} y={127} at="start" color={done ? GOOD : undefined}>{done ? "10 pairs" : "? pairs"}</Note></>}
    </Stage>
  ),
  "lines-you-can-see": (p) => (
    <Stage {...p} label="The levels of hydrogen from 1 to 5" height={206} answer="5→2, 4→2 and 3→2">
      {(t, done) => <><Levels x={90} w={240} list={[[level(1) - 2, "1"], [level(2), "2"], [level(3), "3"], [level(4) - 4, "4"], [level(5) - 12, "5"]]} />{done ? <>{[[5, 1], [4, 1], [3, 1], [2, 1]].map(([a], i) => <Jump key={a} x={110 + i * 18} from={a === 5 ? level(5) - 12 : a === 4 ? level(4) - 4 : level(a)} to={level(1) - 4} color={LINE} w={1.4} />)}{[5, 4, 3].map((a, i) => <Jump key={a} x={220 + i * 32} from={a === 5 ? level(5) - 12 : a === 4 ? level(4) - 4 : level(a)} to={level(2) - 1} color={GOOD} />)}<Note x={252} y={84} color={GOOD}>Balmer</Note></> : <Dot x={210} y={level(5) - 12} r={5} color={HOT} />}</>}
    </Stage>
  ),
  "how-long-is-the-wave-in-orbit-two": (p) => (
    <Stage {...p} label="The electron in the second orbit of hydrogen" seconds={6} live height={200} answer="2π·4a₀ = 2λ, so λ = 4π·a₀ = 6.65 Å">
      {(t, done) => <><Dot x={200} y={98} r={6} color={HOT} /><Ring x={200} y={98} r={18} color={SOFT} dash /><Ring x={200} y={98} r={72} color={LINE} dash={done} />{done ? <path d={through(range(181).map((i) => { const a = (i / 180) * TAU; const r = 72 + 15 * sin(2 * a) * cos(t * 3); return [200 + r * cos(a), 98 - r * sin(a)]; }), true)} stroke={GOOD} strokeWidth="2.4" /> : <Dot x={200 + 72 * cos(t)} y={98 - 72 * sin(t)} r={5} color={INK} />}<Size from={[200, 98]} to={[263, 63]} gap={9}>4a₀</Size>{done && <Note x={310} y={102} at="start" color={GOOD}>two waves</Note>}</>}
    </Stage>
  ),
  "all-with-the-same-direction-number": (p) => (
    <Stage {...p} label="The filled orbitals of argon" height={196} answer="One orbital in each of 5 subshells: 10 electrons">
      {(t, done) => <>{[["1s", 1, 60, 168], ["2s", 1, 60, 114], ["2p", 3, 160, 100], ["3s", 1, 60, 50], ["3p", 3, 160, 36]].map(([name, n, x, y]) => <g key={name}><Boxes x={x} y={y} orbitals={n} n={2 * n} s={26} color={done ? LINE : HOT} />{done && <Boxes x={n === 3 ? x + 26 : x} y={y} orbitals={1} n={2} s={26} color={GOOD} />}<Note x={x - 12} y={y + 5} at="end" color={INK}>{name}</Note></g>)}{done && <Note x={199} y={72} color={GOOD} size={13}>m = 0</Note>}<Note x={284} y={172} at="start">Ar, Z = 18</Note></>}
    </Stage>
  ),
  "only-in-hydrogen": (p) => (
    <Stage {...p} label="The levels of the shell 2 in hydrogen and in helium" height={176} answer="Without a second electron 2s and 2p are equal">
      {(t, done) => <><Note x={110} y={166} color={INK}>H</Note><Note x={290} y={166} color={INK}>He</Note><Levels x={70} w={80} list={[[140, "1s"]]} /><Levels x={250} w={80} list={[[144, "1s"]]} />{done ? <><Line d="M70 40H104M116 40H150" color={GOOD} w={2.6} /><Note x={87} y={28} color={GOOD}>2s</Note><Note x={133} y={28} color={GOOD}>2p</Note><Line d="M250 64H284" color={INK} w={2.4} /><Line d="M296 48H330" color={INK} w={2.4} /><Note x={267} y={82}>2s</Note><Note x={313} y={36}>2p</Note></> : <><Note x={110} y={50}>2s, 2p ?</Note><Note x={290} y={50}>2s, 2p ?</Note></>}</>}
    </Stage>
  ),
  "the-same-colour-from-another-atom": (p) => (
    <Stage {...p} label="The transition from 2 to 1 in hydrogen beside the ion He⁺" height={196} answer="4·(¼ − 1/n²) = ¾, so n = 4">
      {(t, done) => { const h = (n, z) => 18 + (164 * z * z) / 4 / (n * n); return <><Levels x={64} w={84} list={[[h(1, 1) + 60, "1"], [h(2, 1), "2"]]} /><Jump x={106} from={h(2, 1)} to={h(1, 1) + 58} /><Note x={106} y={188} color={INK}>H</Note><Levels x={246} w={84} list={done ? [[h(1, 1) + 60, "2"], [h(2, 1), "4"], [h(2, 1) + 26, "3"]] : [[h(1, 1) + 60, "2"]]} />{done ? <Jump x={288} from={h(2, 1)} to={h(1, 1) + 58} color={GOOD} /> : <Note x={288} y={66}>n = ?</Note>}<Note x={288} y={188} color={INK}>He⁺</Note></>; }}
    </Stage>
  ),
  "the-first-line-of-each-series": (p) => (
    <Stage {...p} label="The levels 1, 2 and 3 of hydrogen with the first line of each series" height={190} answer="¾ : 5/36 = 5.4">
      {(t, done) => <><Levels x={90} w={220} list={[[168, "1"], [60, "2"], [36, "3"]]} /><Jump x={170} from={60} to={166}>{done ? "¾" : "Lyman"}</Jump><Jump x={256} from={36} to={58} color={done ? GOOD : INK}>{""}</Jump><Note x={318} y={53} at="start" color={done ? GOOD : INK}>{done ? "5/36" : "Balmer"}</Note></>}
    </Stage>
  ),
  "hit-by-an-electron": (p) => (
    <Stage {...p} label="The levels of hydrogen and an electron with 12.5 eV" height={206} answer="It is enough for n = 3: 3→1, 3→2, 2→1">
      {(t, done) => { const y = (e) => 190 - e * 13.2; return <><Levels x={120} w={200} list={[[y(0), "n = 1", "0"], [y(10.2), "n = 2", "10.2 eV"], [y(12.09), "", "12.1 eV"], [y(12.75), "", ""]]} /><Note x={112} y={y(12.09) + 7} at="end" size={13}>n = 3</Note><Note x={112} y={y(12.75) - 2} at="end" size={13}>n = 4</Note><Note x={328} y={y(12.75) - 5} at="start" size={13}>12.75 eV</Note><Jump x={40} from={y(0)} to={y(12.5)} color={INK}>12.5 eV</Jump>{done && <><Jump x={180} from={y(12.09)} to={y(0) - 2} color={GOOD} /><Jump x={230} from={y(12.09)} to={y(10.2) - 1} color={GOOD} /><Jump x={280} from={y(10.2)} to={y(0) - 2} color={GOOD} /></>}</>; }}
    </Stage>
  ),
  "round-and-round": (p) => (
    <Stage {...p} label="Hydrogen in its ground state and He⁺ in the state 2" seconds={8} live height={186} answer="T ~ n³/Z² = 8/4 = 2">
      {(t, done) => <><Orbit x={100} y={88} r={34} a={t / 2} /><Dot x={100} y={88} r={5} color={HOT} /><Note x={100} y={146} color={INK}>H, n = 1</Note><Orbit x={276} y={88} r={17} dash /><Orbit x={276} y={88} r={68} a={done ? t / 4 : 0} color={done ? GOOD : LINE} /><Dot x={276} y={88} r={7} color={HOT} /><Note x={276} y={176} color={INK}>He⁺, n = 2</Note></>}
    </Stage>
  ),
  "the-second-one-is-missing": (p) => (
    <Stage {...p} label="All three ionisation energies of lithium together make 203.5 eV" height={196} answer="203.5 − 5.4 − 9·13.6 = 75.7 eV">
      {(t, done) => <><Stack x={150} y={176} w={96} k={0.78} parts={done ? [[122.4, "122.4: third", LINE], [75.7, "75.7: second", GOOD], [5.4, "5.4", HOT]] : [[198.1, "second and third", LINE], [5.4, "5.4", HOT]]} /><Size from={[118, 176]} to={[118, 176 - 203.5 * 0.78]} gap={8}>203.5</Size></>}
    </Stage>
  ),
  "not-sharper-than-this": (p) => (
    <Stage {...p} label="An electron as a wave that is confined to 10⁻¹⁰ m" seconds={6} live height={166} answer="Δv = h/(4π·m·Δx) = 5.8·10⁵ m/s">
      {(t, done) => <><Line d={through(trace((x) => [x, 74 - 40 * exp(-(((x - 200) / 46) ** 2)) * cos(x / 6 - t * 3)], 40, 360, 200))} color={HOT} w={2.2} /><Line d={`${through(trace((x) => [x, 74 - 40 * exp(-(((x - 200) / 46) ** 2))], 40, 360, 80))}`} color={SOFT} dash /><Size from={[154, 132]} to={[246, 132]} gap={-3}>10⁻¹⁰ m</Size>{done && <><Arrow from={[262, 40]} to={[300, 40]} color={GOOD} both /><Note x={308} y={45} at="start" color={GOOD}>Δv</Note></>}</>}
    </Stage>
  ),
  "count-the-surfaces": (p) => (
    <Stage {...p} label="The orbitals 3s, 3p, 3d and 4d" height={186} answer="Angular = l, radial = n − l − 1: P-4, Q-2, R-1, S-3">
      {(t, done) => done ? <Rows x={[50, 140, 270]} y={36} step={32} size={14} rows={[["", "radial", "angular"], ["3s", "3 − 0 − 1 = 2", "0"], ["3p", "3 − 1 − 1 = 1", "1"], ["3d", "3 − 2 − 1 = 0", "2"], ["4d", "4 − 2 − 1 = 1", "2"]]} /> : [["3s", "s"], ["3p", "p"], ["3d", "d"], ["4d", "d"]].map(([name], i) => <g key={name}><circle cx={56 + i * 96} cy="78" r="34" stroke={LINE} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={56 + i * 96} y={84} color={INK} size={17}>{name}</Note></g>)}
    </Stage>
  ),
  "two-ways-to-ask-where": (p) => (
    <Plot {...p} label="The density and the probability of a distance against the distance from the nucleus" x={[0, 4.4]} y={[0, 1.15]} names={["r / a₀", ""]} xt={[1, 2, 3]} yt={[]} answer="R is false: there is no last distance. P, Q, S" then={{ curves: [[(r) => exp(-2 * r), { color: INK, name: [0.16, "ψ²", 12, -4] }], [(r) => r * r * exp(2 - 2 * r) * 0.8, { name: [2.1, "4πr²ψ²", 10, -8] }]], drop: [[1, 0.8]], dots: [[0, 1, "", 0, 0, "start", GOOD], [1, 0.8, "", 0, 0, "start", GOOD]] }}>
      {(at, now, done) => !done && <><Cloud x={200} y={84} r={56} /><Dot x={200} y={84} r={5} color={HOT} /></>}
    </Plot>
  ),
  "light-that-breaks-a-molecule": (p) => (
    <Stage {...p} label="Light hits a chlorine molecule" seconds={3.6} height={150} answer="0.1196/242 000 m = 494 nm">
      {(t, done) => { const s = done ? clamp(t / 1.3) : 0.2; const u = done ? clamp((t - 1.3) / 2) : 0; return <>{u === 0 && <Photon at={[mix(40, 186, s), 74]} len={56} l={14} amp={7} />}<Atom x={236 - 60 * u} y={74 + 24 * u} name="Cl" r={20} /><Atom x={274 + 60 * u} y={74 - 24 * u} name="Cl" r={20} />{u === 0 && <Note x={255} y={124} color={INK}>242 kJ/mol</Note>}</>; }}
    </Stage>
  ),
  "which-ion-is-it": (p) => (
    <Stage {...p} label="The levels 2 and 3 of an ion with one electron and its photon of 17.0 eV" height={180} answer="17.0 = 13.6·Z²·5/36, so Z² = 9">
      {(t, done) => <><Levels x={80} w={150} list={[[140, "n = 2"], [44, "n = 3"]]} /><Jump x={130} from={44} to={138}>17.0 eV</Jump><Photon at={[290, 92]} len={56} l={11} />{done && <Note x={290} y={136} color={GOOD} size={16}>Li²⁺, Z = 3</Note>}</>}
    </Stage>
  ),
  "lifted-by-one-colour": (p) => (
    <Stage {...p} label="The levels of hydrogen: light with 2.55 eV lifts the atoms" height={206} answer="From 2 to 4. The three lines to n = 1 have more">
      {(t, done) => <><Levels x={90} w={230} list={[[186, "1"], [66, "2"], [36, "3"], [18, "4"]]} />{done ? <><Jump x={110} from={66} to={20} color={INK} /><Note x={122} y={56} at="start" size={12}>2.55</Note>{[[18, 160], [36, 190], [66, 220]].map(([a, x]) => <Jump key={x} x={x} from={a} to={184} color={GOOD} />)}{[[18, 64, 252], [36, 64, 276], [18, 35, 300]].map(([a, b, x]) => <Jump key={x} x={x} from={a} to={b} color={LINE} />)}</> : <><Photon at={[40, 110]} len={48} l={10} /><Note x={40} y={92} size={13}>2.55 eV</Note></>}</>}
    </Stage>
  ),
  "what-is-left-goes-into-speed": (p) => (
    <Stage {...p} label="Light of 450 nm splits an iodine molecule" seconds={3.6} height={186} answer="265.8 − 240 = 25.8, half of it each: 12.9">
      {(t, done) => { const u = done ? clamp((t - 0.6) / 2.6) : 0; return <><Stack x={54} y={160} w={70} k={0.5} parts={done ? [[240, "240 bond", LINE], [25.8, "25.8", GOOD]] : [[265.8, "photon", HOT]]} /><Atom x={262 - 52 * u} y={90} name="I" r={20} /><Atom x={300 + 52 * u} y={90} name="I" r={20} />{u > 0 && <><Note x={262 - 52 * u} y={136} color={GOOD}>12.9</Note><Note x={300 + 52 * u} y={136} color={GOOD}>12.9</Note></>}</>; }}
    </Stage>
  ),
  "first-in-first-out": (p) => (
    <Stage {...p} label="The electrons of an iron atom in 3d and 4s" seconds={3} height={180} answer="Iron loses the 4s electrons. I true, II false">
      {(t, done) => { const s = done ? clamp((t - 0.4) / 2) : 0; return <><Boxes x={50} y={90} orbitals={5} n={6} s={30} name="3d⁶" /><Boxes x={230} y={90} orbitals={1} n={done ? 0 : 2} s={30} name={done ? "4s⁰" : "4s²"} />{done && [0, 1].map((i) => <Arrow key={i} from={[mix(240, 320, s) + i * 12, mix(100, 50, s) - (i ? 20 : 0)]} to={[mix(240, 320, s) + i * 12, mix(80, 30, s) + (i ? 20 : 0)]} color={GOOD} w={2} />)}<Note x={330} y={136} color={INK}>{done ? "Fe²⁺" : "Fe"}</Note></>; }}
    </Stage>
  ),
  "three-peaks": (p) => (
    <Plot {...p} label="A radial probability with three peaks that touches zero twice in between" x={[0, 28]} y={[0, 1.15]} names={["r", "4πr²R²"]} xt={[]} yt={[]} curves={[[(x) => (x * (27 - 18 * x + 2 * x * x) * exp(-x / 3)) ** 2 / 500, {}]]} answer="n − l peaks: 3 for 3s, 4p, 5d and 6f" then={{ dots: [[0.74, 0.146, "1", 0, -10, "middle", GOOD], [4.19, 0.38, "2", 0, -10, "middle", GOOD], [13.07, 1, "3", 0, -10, "middle", GOOD]] }} />
  ),
  "the-outer-empty-shell": (p) => (
    <Plot {...p} label="The radial part of the 3s orbital against the distance" x={[0, 21]} y={[-7, 28]} zero={[0, 0]} names={["r / a₀", "R"]} xt={p.done ? [[1.9, "1.9"], [7.1, "7.1"], 14] : [7, 14]} yt={[27]} dots={[[0, 27]]} answer="2x² − 18x + 27 = 0: x = (9 + √27)/2 = 7.1" then={{ curves: [[(x) => (27 - 18 * x + 2 * x * x) * exp(-x / 3)]], dots: [[1.9, 0, "", 0, 0, "start", INK], [7.1, 0, "", 0, 0, "start", GOOD]] }} />
  ),
  "inside-the-first-radius": (p) => (
    <Plot {...p} label="The probability of a distance from the nucleus in the ground state" x={[0, 4.6]} y={[0, 0.62]} names={["r / a₀", "4πr²ψ²"]} xt={[1, 2, 3]} yt={[]} curves={[[(r) => 4 * r * r * exp(-2 * r)]]} answer="1 − 5e⁻² = 0.32" then={{ area: [[(r) => 4 * r * r * exp(-2 * r), 0, 1, () => 0, GOOD]], drop: [[1, 4 * exp(-2)]] }} />
  ),
  "a-world-with-three-spins": (p) => (
    <Stage {...p} label="The first two shells, with room for three electrons in each orbital" height={180} answer="5 orbitals with 3 electrons each: 15">
      {(t, done) => [["1s", 1, 70, 136], ["2s", 1, 70, 66], ["2p", 3, 170, 52]].map(([name, n, x, y]) => <g key={name}>{range(n).map((i) => <g key={i}><rect x={x + i * 48} y={y - 18} width="48" height="36" stroke={LINE} strokeWidth="1.8" fill="var(--bg-tertiary)" />{done && range(3).map((k) => <Dot key={k} x={x + i * 48 + 12 + k * 12} y={y} r={4.5} color={[HOT, INK, GOOD][k]} />)}</g>)}<Note x={x - 12} y={y + 5} at="end" color={INK}>{name}</Note></g>)}
    </Stage>
  ),
  "how-much-does-the-other-one-hide": (p) => (
    <Stage {...p} label="A helium atom with its two electrons" seconds={7} live height={180} answer="2·13.6·Z*² = 79.0, so Z* = 1.70">
      {(t, done) => <><Cloud x={150} y={88} r={66} /><Orbit x={150} y={88} r={50} a={t * 0.3} dash /><Dot x={150 - 50 * cos(t * 1.885)} y={88 + 50 * sin(t * 1.885)} r={4.5} color={INK} /><circle cx="150" cy="88" r="13" fill={HOT} /><Note x={150} y={93} size={13} color={inkOn(HOT)}>2+</Note><Note x={250} y={76} at="start" color={INK}>79.0 eV for both</Note>{done && <Note x={250} y={106} at="start" color={GOOD}>each feels 1.70</Note>}</>}
    </Stage>
  ),
  "bohr-against-schro-dinger": (p) => (
    <Stage {...p} label="Hydrogen as Bohr saw it and as quantum mechanics sees it" seconds={6} live height={186} answer="Same energies, same lines: A and D">
      {(t, done) => <><Orbit x={110} y={84} r={48} a={t * 0.4} /><Dot x={110} y={84} r={6} color={HOT} /><Note x={110} y={164} color={INK}>Bohr</Note>{range(150).map((i) => { const u = (k) => 0.02 + (Math.abs(sin((i + 1) * k) * 43758.5) % 1); const r = -14 * Math.log(u(12.9898) * u(78.233)); const a = u(39.425) * TAU + t * 0.05; return r < 74 ? <Dot key={i} x={290 + r * cos(a)} y={84 + r * sin(a)} r={1.8} color={INK} opacity="0.7" /> : null; })}<Dot x={290} y={84} r={6} color={HOT} /><Note x={290} y={176} color={INK}>quantum mechanics</Note>{done && <Note x={200} y={24} color={GOOD}>−13.6 eV/n²</Note>}</>}
    </Stage>
  ),
  "once-through-zero": (p) => (
    <Plot {...p} label="R against r: it starts high, falls, crosses the axis once and comes back to zero from below" x={[0, 13]} y={[-0.42, 2.1]} zero={[0, 0]} names={["r", "R"]} xt={[]} yt={[]} curves={[[(r) => (2 - r) * exp(-r / 2)]]} answer="Not zero at r = 0: an s. One node: n = 2" then={{ dots: [[0, 2, "not zero", 12, 4, "start", GOOD], [2, 0, "one node", 8, -12, "start", GOOD]] }} />
  ),
  "light-from-helium-hits-hydrogen": (p) => (
    <Stage {...p} label="A photon from He⁺ hits a hydrogen atom" seconds={3.6} height={170} answer="40.8 − 13.6 = 27.2 eV: v = 3.1·10⁶ m/s">
      {(t, done) => { const s = done ? clamp(t / 1.4) : 0.15; const u = done ? clamp((t - 1.4) / 2) : 0; return <><Dot x={60} y={80} r={7} color={HOT} /><Ring x={60} y={80} r={18} color={LINE} /><Note x={60} y={126} color={INK}>He⁺ 2→1</Note>{u === 0 && <><Photon at={[mix(106, 216, s), 80]} len={48} l={8} />{done && <Note x={mix(106, 216, s)} y={56} color={HOT}>40.8 eV</Note>}</>}<Dot x={270} y={80} r={6} color={HOT} /><Ring x={270} y={80} r={26} color={LINE} dash={u > 0} /><Dot x={270 + 26 * 0.8 + 90 * u} y={80 - 26 * 0.6 - 40 * u} r={5} color={u ? GOOD : INK} /><Note x={270} y={136} color={INK}>H</Note></>; }}
    </Stage>
  ),
  "colour-from-a-box": (p) => (
    <Stage {...p} label="The levels of six electrons in a box" seconds={3} height={200} answer="ΔE = 7h²/(8mL²): λ = 332 nm">
      {(t, done) => { const y = (n) => 186 - 10.5 * n * n; const up = done ? soft(clamp((t - 0.6) / 1.4)) : 0; return <><Line d="M110 10V190M270 10V190" color={INK} w={4} />{[1, 2, 3, 4].map((n) => <g key={n}><Line d={`M112 ${y(n)}H268`} color={n === 4 ? SOFT : LINE} />{<Line d={wave(112, 268, y(n), 312 / n, 7)} color={SOFT} w={1.3} />}<Note x={98} y={y(n) + 5} at="end" size={13}>n = {n}</Note>{n < 4 && [0, 1].map((k) => (n === 3 && k ? <Dot key={k} x={210} y={mix(y(3), y(4), up)} r={5.5} color={done ? GOOD : HOT} /> : <Dot key={k} x={170 + k * 40} y={y(n)} r={5.5} color={HOT} />))}</g>)}{done && <Jump x={300} from={y(3)} to={y(4)} color={GOOD}>16 − 9 = 7</Jump>}</>; }}
    </Stage>
  ),
  "why-the-atom-does-not-collapse": (p) => (
    <Plot {...p} label="The energy of the atom against the distance r" x={[0, 2.6]} y={[-17, 14]} zero={[0, 0]} names={["r in Å", "E in eV"]} xt={p.done ? [[0.53, "0.53"], 1, 2] : [1, 2]} yt={p.done ? [-13.6] : []} answer="Smallest at r = 0.53 Å: −13.6 eV" then={{ curves: [[(r) => 3.81 / (r * r) - 14.4 / r, { from: 0.224 }], [(r) => 3.81 / (r * r), { from: 0.53, color: SOFT, dash: true }], [(r) => -14.4 / r, { from: 0.87, color: SOFT, dash: true }]], drop: [[0.53, -13.6]], dots: [[0.53, -13.6, "", 0, 0, "start", GOOD]] }} />
  ),
};

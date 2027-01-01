import { Arrow, Dot, Floor, Line, Note, Ring } from "../kit";
import { Angle, Charge, Field, Force, Size } from "../things";
import { Beam, Nucleus, Photon, Plate, Stack } from "../quanta";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, wave } from "../math";

const { sin, cos, PI, sqrt, max, min } = Math;
/** The current of a photocell against the voltage: zero at the stopping voltage, then it fills up. */
const cell = (stop, full) => (v) => (v < -stop ? 0 : full * min(1, sin((PI / 2) * min(1, (v + stop) / (stop + 1.4)))));

export default {
  "bright-red-weak-blue": (p) => (
    <Stage {...p} label="Many red photons and a few blue ones hit a metal" seconds={6} live height={190} answer="One photon works on one electron, never together">
      {(t, done) => <><Floor y={150} from={20} to={380} /><Note x={100} y={22} color={HOT}>bright red</Note><Note x={300} y={22} color={INK}>weak blue</Note><Line d="M200 14V146" color={SOFT} dash />{range(9).map((i) => { const s = (t * 0.5 + i * 0.618) % 1; return <Photon key={i} at={[30 + ((i * 67) % 150), mix(52, 128, s)]} dir={-90} len={38} l={13} opacity={min(1, 4 * s, 6 * (1 - s))} />; })}{range(2).map((i) => { const s = (t * 0.32 + i * 0.5) % 1; const x = 262 + i * 66; return <g key={i}>{s < 0.6 ? <Photon at={[x, mix(54, 128, s / 0.6)]} dir={-90} len={38} l={6} color={INK} /> : <Charge x={x + (s - 0.6) * 70} y={146 - (s - 0.6) * 240} sign={-1} r={7} color={GOOD} />}</g>; })}{done && <><Note x={100} y={184} size={13}>each too weak</Note><Note x={300} y={184} size={13} color={GOOD}>each strong enough</Note></>}</>}
    </Stage>
  ),
  "photons-from-a-laser": (p) => (
    <Stage {...p} label="A green laser of 2 milliwatts with 497 nm" seconds={5} live height={150} answer="0.002 J/(4·10⁻¹⁹ J) = 5·10¹⁵ photons">
      {(t) => <><rect x="16" y="52" width="96" height="40" rx="6" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={64} y={77} color={INK}>2 mW</Note><Beam d="M112 62H384V82H112Z" opacity="0.14" />{range(5).map((i) => { const s = (t * 0.3 + i / 5) % 1; return <Photon key={i} at={[mix(126, 372, s), 72]} len={40} l={9} opacity={min(1, 8 * s, 8 * (1 - s))} />; })}<Note x={248} y={116}>497 nm each</Note></>}
    </Stage>
  ),
  "the-wave-of-a-slow-electron": (p) => (
    <Stage {...p} label="An electron is brought from rest through 150 volts" seconds={3.6} height={170} answer="λ = h/√(2meU) = 1·10⁻¹⁰ m">
      {(t, done) => { const s = clamp(t / 1.4); const x = done ? (s < 1 ? 60 + 84 * s * s : min(330, 144 + (t - 1.4) * 100)) : 60; return <><Plate x={42} y={76} h={50} /><Line d="M150 26V66M150 86V126" color={INK} w={6} strokeLinecap="butt" /><Size from={[50, 146]} to={[150, 146]} gap={-3}>150 V</Size>{done && x > 160 && <Line d={wave(156, x - 8, 76, 34, 15)} color={GOOD} w={2.2} />}<Charge x={x} y={76} sign={-1} r={9} />{done && x > 300 && <Size from={[190, 44]} to={[224, 44]} color={GOOD}>1·10⁻¹⁰ m</Size>}</>; }}
    </Stage>
  ),
  "two-colours-one-metal": (p) => (
    <Plot {...p} label="The largest energy of the electrons against the energy of one photon" x={[0, 6]} y={[-0.4, 3]} zero={[0, 0]} names={["photon in eV", "electron in eV"]} xt={p.done ? [2.5, 4, 5] : [4]} yt={p.done ? [1.5, 2.5] : [1.5]} dots={[[4, 1.5, "310 nm", 8, 14]]} answer="248 nm: 1 eV more per photon, so 2.5 V" then={{ curves: [[(x) => x - 2.5, { from: 2.5, to: 5.5 }]], drop: [[4, 1.5], [5, 2.5]], dots: [[5, 2.5, "248 nm", 8, 14, "start", GOOD]] }} />
  ),
  "lamp-at-twice-the-distance": (p) => (
    <Plot {...p} label="The current of a photocell against the voltage" x={[-2, 4]} y={[0, 1.2]} names={["U", "I"]} xt={[]} curves={[[cell(1.2, 1), { from: -2, color: INK, name: [2.6, "near", 0, -10, "middle"] }]]} dots={p.done ? [] : [[-1.2, 0, "stops here", 0, 20, "middle"]]} answer="A quarter of the photons, each as strong as before" then={{ curves: [[cell(1.2, 0.25), { from: -2, name: [2.6, "twice as far", 0, -10, "middle"] }]], dots: [[-1.2, 0, "same", -6, -12, "end", GOOD]] }} />
  ),
  "same-wavelength": (p) => (
    <Stage {...p} label="An electron and a photon with the same wavelength" seconds={6} live height={170} answer="1000 eV and 0.98 eV: 1020 times">
      {(t, done) => <><Note x={20} y={30} at="start" color={HOT}>photon</Note><Line d={wave(20, 250, 56, 46, 14, -t * 5)} color={HOT} w={2.2} /><Note x={20} y={112} at="start" color={INK}>electron</Note><Line d={wave(20, 250, 138, 46, 14, -t * 1.2)} color={INK} w={2.2} /><Size from={[110, 90]} to={[156, 90]} gap={-5}>1.24 nm</Size>{done && <><Note x={272} y={62} at="start" color={GOOD} size={17}>1000 eV</Note><Note x={272} y={144} at="start" color={GOOD} size={17}>0.98 eV</Note></>}</>}
    </Stage>
  ),
  "same-voltage-two-wavelengths": (p) => (
    <Stage {...p} label="A proton and an alpha particle after the same voltage, with their waves" seconds={5} live height={164} answer="λ ~ 1/√(mq): √(4·2) = 2.83 pm">
      {(t, done) => <><Nucleus x={36} y={46} p={2} n={2} r={7} /><Line d={wave(70, 380, 46, 24, 12, -t * 3)} color={HOT} w={2} /><Size from={[214, 74]} to={[238, 74]} gap={-5}>1 pm</Size><Nucleus x={36} y={122} p={1} n={0} r={7} />{done ? <><Line d={wave(70, 380, 122, 24 * 2.83, 12, -t * 3)} color={GOOD} w={2} /><Size from={[138, 150]} to={[138 + 24 * 2.83, 150]} gap={-3} color={GOOD}>2.83 pm</Size></> : <Note x={225} y={127}>?</Note>}</>}
    </Stage>
  ),
  "reading-planck-s-constant": (p) => (
    <Plot {...p} label="Stopping voltage against the frequency of the light, two measured points" x={[0, 12.5]} y={[-2.4, 3]} zero={[0, 0]} names={["10¹⁴ Hz", "U in V"]} xt={p.done ? [5, 7, 11] : [7, 11]} yt={p.done ? [-2, 0.8, 2.4] : [0.8, 2.4]} drop={[[7, 0.8], [11, 2.4]]} dots={[[7, 0.8], [11, 2.4]]} answer="0.4 V per 10¹⁴ Hz, back to zero: −2 V, so 2 eV" then={{ curves: [[(f) => 0.4 * f - 2, { to: 12, from: 0 }]], dots: [[0, -2, "2 eV", 10, 4, "start", GOOD]] }} />
  ),
  "twice-as-fast": (p) => (
    <Stage {...p} label="The energy of a photon of 400 nm and of 200 nm as bars" height={196} answer="6.2 − W = 4·(3.1 − W), so W = 2.07 eV">
      {(t, done) => <>{done ? <><Stack x={90} y={168} w={56} k={24} parts={[[2.07, "W", LINE], [1.03, "1.03", HOT]]} side={-1} /><Stack x={250} y={168} w={56} k={24} parts={[[2.07, "W", LINE], [4.13, "4·1.03", HOT]]} /><Line d={`M80 ${168 - 2.07 * 24}H320`} color={GOOD} dash /><Note x={200} y={168 - 2.07 * 24 + 20} color={GOOD}>2.07 eV</Note></> : <><Stack x={90} y={168} w={56} k={24} parts={[[3.1, "3.1 eV", INK]]} /><Stack x={250} y={168} w={56} k={24} parts={[[6.2, "6.2 eV", INK]]} /></>}<Note x={118} y={188} size={13}>400 nm: v</Note><Note x={278} y={188} size={13}>200 nm: 2v</Note></>}
    </Stage>
  ),
  "when-do-the-electrons-stop-leaving": (p) => (
    <Stage {...p} label="A metal ball alone in empty space is lit and loses electrons" seconds={7} live height={196} answer="Until +4 V: q = 4·0.09/(9·10⁹) C, 2.5·10⁸ electrons">
      {(t, done) => { const [x, y, r] = [220, 98, 52]; return <><circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{range(3).map((i) => { const s = (t * 0.5 + i / 3) % 1; return <Photon key={i} at={[mix(24, 146, s), 74 + i * 24]} len={40} l={7} opacity={min(1, 6 * s, 6 * (1 - s))} />; })}{range(5).map((i) => { const s = (t * 0.28 + i / 5) % 1; const a = -0.9 + i * 0.45; const back = done && t > 3; const d = back ? 46 * 4 * s * (1 - s) : 120 * s; return <Charge key={i} x={x + (r + 8 + d) * cos(a)} y={y - (r + 8 + d) * sin(a)} sign={-1} r={6} color={back ? LINE : HOT} />; })}{done && range(min(6, Math.floor(t * 2))).map((i) => <Charge key={i} x={x + 30 * cos(i * 1.047)} y={y + 30 * sin(i * 1.047)} sign={1} r={6} color={GOOD} />)}{done ? <Note x={x} y={y + 5} color={GOOD}>+4 V</Note> : <Note x={x} y={y + 5}>9 cm</Note>}</>; }}
    </Stage>
  ),
  "few-photons-are-lucky": (p) => (
    <Stage {...p} label="Violet light on a photocell and the current that it gives" height={180} answer="6.25·10¹⁵ photons, 3.1·10¹³ electrons: 1 in 200">
      {(t, done) => done ? <>{range(200).map((i) => <Dot key={i} x={52 + (i % 25) * 12.4} y={36 + Math.floor(i / 25) * 15} r={i === 112 ? 6.5 : 3.4} color={i === 112 ? GOOD : HOT} opacity={i === 112 ? 1 : 0.5} />)}<Note x={200} y={166} color={GOOD}>0.5%</Note></> : <><rect x="90" y="30" width="220" height="96" rx="44" stroke={LINE} strokeWidth="2" /><path d="M128 48Q104 78 128 108" stroke={INK} strokeWidth="5" /><Line d="M270 52V104" color={INK} w={3} />{range(3).map((i) => <Photon key={i} at={[174 + i * 6, 58 + i * 20]} dir={180} len={56} l={7} />)}<Line d="M112 78H60V160H176M224 160H340V78H270" color={LINE} /><circle cx="200" cy="160" r="15" stroke={INK} strokeWidth="2" /><Note x={200} y={165} size={13} color={INK}>5 µA</Note><Note x={320} y={34} at="start" color={HOT}>3.1 mW</Note></>}
    </Stage>
  ),
  "light-pushes": (p) => (
    <Stage {...p} label="A laser beam of 30 watts falls straight on a small mirror" seconds={5} live height={156} answer="1.8·30/(3·10⁸) = 1.8·10⁻⁷ N">
      {(t, done) => <><Line d="M300 24V126" color={INK} w={6} />{range(5).map((i) => { const s = (t * 0.35 + i / 5) % 1; return <Photon key={i} at={[mix(40, 272, s), 56]} len={36} l={9} opacity={min(1, 8 * s, 8 * (1 - s))} />; })}{range(4).map((i) => { const s = (t * 0.35 + i / 5) % 1; return <Photon key={i} at={[mix(272, 40, s), 98]} dir={180} len={36} l={9} opacity={min(1, 8 * s, 8 * (1 - s)) * 0.8} />; })}<Note x={70} y={32} color={INK}>30 W</Note><Note x={70} y={132}>80% back</Note>{done && <Force at={[304, 77]} dir={0} len={42} color={GOOD} />}</>}
    </Stage>
  ),
  "three-graphs-of-a-photocell": (p) => (
    <Plot {...p} label="Current against voltage of a photocell for the beams X, Y and Z" x={[-3, 4]} y={[0, 1.2]} names={["U", "I"]} xt={[]} curves={[[cell(1, 1), { from: -3, color: INK, name: [2.6, "X", 0, -9, "middle"] }], [cell(1, 0.5), { from: -3, name: [2.9, "Y", 0, 18, "middle"] }], [cell(2.1, 0.5), { from: -3, color: LINE, dash: true, name: [-0.6, "Z", 0, -9, "middle"] }]]} answer="Z: as many photons as Y, but each is stronger. S is false" then={{ dots: [[-1, 0, "X, Y", 4, 20, "middle", GOOD], [-2.1, 0, "Z", 0, 20, "middle", GOOD]] }} />
  ),
  "an-electron-in-a-magnetic-field": (p) => (
    <Stage {...p} label="An electron moves on a circle of 1 cm in a magnetic field" seconds={5} live height={196} answer="p = eBr, λ = h/(eBr) = 1 nm">
      {(t, done) => { const a = (t / 5) * TAU * 2; return <><Field x={90} y={12} w={220} h={172} nx={7} ny={6} /><Ring x={200} y={98} r={66} color={LINE} dash />{done && <path d={`M${range(181).map((k) => { const b = (k / 180) * TAU; const r = 66 + 6 * sin(14 * b - t * 4); return `${(200 + r * cos(b)).toFixed(1)} ${(98 - r * sin(b)).toFixed(1)}`; }).join("L")}Z`} stroke={GOOD} strokeWidth="1.8" />}<Charge x={200 + 66 * cos(a)} y={98 + 66 * sin(a)} sign={-1} r={9} /><Size from={[200, 98]} to={[258, 66]} gap={8}>1 cm</Size></>; }}
    </Stage>
  ),
  "waves-of-warm-neutrons": (p) => (
    <Plot {...p} label="The wavelength of neutrons against the temperature" x={[0, 1350]} y={[0, 2]} names={["K", "λ"]} xt={[300, 1200]} yt={p.done ? [0.725, 1.45] : [1.45]} drop={[[300, 1.45]]} dots={[[300, 1.45]]} answer="λ ~ 1/√T: 4 times as hot, half as long" then={{ curves: [[(T) => (1.45 * sqrt(300)) / sqrt(T), { from: 165, to: 1320 }]], drop: [[1200, 0.725]], dots: [[1200, 0.725, "0.725", 0, -12, "middle", GOOD]] }} />
  ),
  "who-has-the-longest-wave": (p) => (
    <Stage {...p} label="A proton and an alpha particle" height={180} answer="λ = h/p: P-2, Q-3, R-4, S-2">
      {(t, done) => <><Nucleus x={done ? 60 : 130} y={done ? 24 : 70} p={1} n={0} r={done ? 8 : 13} /><Nucleus x={done ? 340 : 270} y={done ? 24 : 70} p={2} n={2} r={done ? 8 : 13} />{done ? [["same energy", 2, "2 : 1"], ["same speed", 4, "4 : 1"], ["same voltage", 2.83, "2√2 : 1"], ["same circle", 2, "2 : 1"]].map(([words, k, ratio], i) => <g key={words}><Note x={20} y={64 + i * 32} at="start" size={13}>{words}</Note><Line d={wave(136, 136 + 34 * k, 59 + i * 32, 34 * k, 8)} color={HOT} /><Line d={wave(290, 324, 59 + i * 32, 34, 8)} color={INK} /><Note x={384} y={64 + i * 32} at="end" color={GOOD} size={13}>{ratio}</Note></g>) : <><Note x={130} y={124} color={INK}>proton: m, q</Note><Note x={270} y={124} color={INK}>alpha: 4m, 2q</Note></>}</>}
    </Stage>
  ),
  "rings-of-electrons": (p) => (
    <Stage {...p} label="Electron waves hit two planes of atoms at 30 degrees" height={186} answer="2d·sin 30° = 0.1 nm, so d = 0.1 nm">
      {(t, done) => { const [x, y, d] = [200, 84, 62]; const c = cos(rad(30)); const s = 0.5; const foot = d * s; return <>{[0, 1].map((j) => range(9).map((i) => <Dot key={`${j}${i}`} x={24 + i * 44} y={y + j * d} r={6} color={LINE} />))}<Line d={`M24 ${y}H376M24 ${y + d}H376`} color={SOFT} /><Line d={`M${x - 130 * c} ${y - 130 * s}L${x} ${y}L${x + 130 * c} ${y - 130 * s}`} color={HOT} /><Line d={`M${x - 176 * c} ${y + d - 176 * s}L${x} ${y + d}L${x + 176 * c} ${y + d - 176 * s}`} color={HOT} /><Angle at={[x, y]} from={150} to={180} r={40}>30°</Angle>{done ? <><Line d={`M${x} ${y}L${x - foot * c} ${y + d - foot * s}L${x} ${y + d}L${x + foot * c} ${y + d - foot * s}Z`} color={GOOD} w={2.6} /><Note x={x} y={y + d + 26} color={GOOD}>longer way = one wave</Note></> : null}<Size from={[x + 158, y + d - 6]} to={[x + 158, y + 6]} gap={-9} color={done ? GOOD : LINE}>{done ? "" : "d"}</Size></>; }}
    </Stage>
  ),
  "light-of-two-colours": (p) => (
    <Stage {...p} label="The energies of the two photons and the work function as bars" height={186} answer="5 − 2.3 = 2.7 V; the photons of 2 eV free none">
      {(t, done) => { const k = 28; const y = 160; return <><Stack x={90} y={y} w={56} k={k} parts={done ? [[2.3, "2.3", LINE], [2.7, "2.7", GOOD]] : [[5, "", HOT]]} /><Stack x={240} y={y} w={56} k={k} parts={[[2, done ? "2 eV" : "", HOT]]} /><Line d={`M60 ${y - 2.3 * k}H340`} color={INK} dash /><Note x={344} y={y - 2.3 * k + 5} at="start" color={INK} size={13}>2.3 eV</Note><Note x={118} y={y + 20} size={13}>248 nm</Note><Note x={268} y={y + 20} size={13}>620 nm</Note></>; }}
    </Stage>
  ),
  "more-light-more-speed": (p) => (
    <Stage {...p} label="The same light on two photocells, on the right twice as bright" seconds={6} live height={180} answer="Twice as many electrons, none faster. I false, II true">
      {(t, done) => <>{[[20, 2, "1 ×"], [210, 4, "2 ×"]].map(([x, n, words]) => <g key={x}><Floor y={140} from={x} to={x + 170} /><Note x={x + 85} y={20} color={INK}>{words}</Note>{range(n).map((i) => { const s = (t * 0.5 + i * 0.618) % 1; return <Photon key={i} at={[x + 24 + (i * 80) / n, mix(38, 122, s)]} dir={-90} len={32} l={8} opacity={min(1, 5 * s, 6 * (1 - s))} />; })}{done && range(n).map((i) => { const s = (t * 0.5 + i * 0.618) % 1; return <Charge key={i} x={x + 100 + (i * 70) / n} y={132 - 96 * s} sign={-1} r={6} color={GOOD} />; })}</g>)}</>}
    </Stage>
  ),
  "electrons-between-two-plates": (p) => (
    <Stage {...p} label="A lit metal plate and a second plate 1 cm away with different voltages" seconds={3.4} height={196} answer="2 eV at the start. More light: only more electrons">
      {(t, done) => { const [a, b] = [96, 306]; return done ? <>{[["+3 V", 5, 40], ["−2 V", 0, 98], ["−3 V", -1, 156]].map(([words, left, y]) => { const s = clamp(t / 3); const u = words === "+3 V" ? min(1, 1.6 * s * (0.45 + 0.55 * s)) : words === "−2 V" ? 1 - (1 - s) ** 2 : (2 / 3) * (1 - (1 - s) ** 2); return <g key={words}><Line d={`M${a} ${y - 24}V${y + 24}M${b} ${y - 24}V${y + 24}`} color={INK} w={5} /><Line d={`M${a} ${y}H${b}`} color={SOFT} dash /><Charge x={mix(a + 10, b - 10, u)} y={y} sign={-1} r={7} /><Note x={b + 12} y={y + 5} at="start" color={INK}>{words}</Note><Note x={a - 12} y={y + 5} at="end" size={13} color={GOOD}>{left > 0 ? "5 eV there" : left < 0 ? "turns" : "just not"}</Note>{left < 0 && <Size from={[mix(a, b, 2 / 3), y + 18]} to={[b, y + 18]} color={GOOD} gap={9} size={12}>3.3 mm</Size>}</g>; })}</> : <><Line d={`M${a} 40V150M${b} 40V150`} color={INK} w={6} /><Photon at={[a + 44, 66]} dir={200} len={60} l={10} /><Charge x={a + 26} y={112} sign={-1} r={8} /><Arrow from={[a + 38, 112]} to={[a + 78, 112]} color={INK} /><Size from={[a, 172]} to={[b, 172]} gap={-3}>1 cm</Size><Note x={a - 12} y={100} at="end">2 eV</Note><Note x={b + 12} y={100} at="start">U = ?</Note></>; }}
    </Stage>
  ),
  "the-wave-gets-shorter-on-the-way": (p) => (
    <Plot {...p} label="The wavelength of the electron against the time" x={[0, 3.2]} y={[0, 14]} names={["t in ns", "λ in nm"]} xt={[1]} yt={[6]} drop={[[1, 6]]} dots={[[1, 6]]} answer="λ ~ 1/t: it falls by λ/t = 6 nm per ns" then={{ curves: [[(t) => 6 / t, { from: 0.44 }], [(t) => 12 - 6 * t, { from: 0.1, to: 1.9, color: GOOD, dash: true }]] }} />
  ),
  "atom-stand-still": (p) => (
    <Stage {...p} label="A hydrogen atom at rest sends out one photon" seconds={3.6} height={150} answer="13.06 eV/c = m·v, so v = 4.17 m/s">
      {(t, done) => { const s = done ? clamp((t - 0.5) / 2.8) : 0; const x = 200 - 60 * s; return <><Ring x={x} y={74} r={24} color={LINE} /><Dot x={x} y={74} r={5} color={HOT} /><Dot x={x + 24 * cos(t * 6)} y={74 - 24 * sin(t * 6)} r={4} color={INK} /><Note x={x} y={36} color={INK}>{s > 0 ? "n = 1" : "n = 5"}</Note>{s > 0 && <><Photon at={[mix(240, 356, s), 74]} len={48} l={9} /><Arrow from={[x - 30, 74]} to={[x - 62, 74]} color={GOOD} w={2.4} /><Note x={x - 66} y={79} at="end" color={GOOD}>4.17 m/s</Note></>}</>; }}
    </Stage>
  ),
  "one-electron-one-photon-more": (p) => (
    <Stage {...p} label="The energy of the photons compared with the work function W" height={196} answer="λ₀/3: 2K. λ₀/5: 4K, twice as fast. 2λ₀: none. A">
      {(t, done) => { const k = 29; const y = 166; return <>{[["2λ₀", 0.5], ["λ₀/2", 2], ["λ₀/3", 3], ["λ₀/5", 5]].map(([words, e], i) => { const x = 46 + i * 84; return <g key={words}>{done ? <Stack x={x} y={y} w={48} k={k} parts={[[min(1, e), e < 1 ? "" : "W", LINE], [max(0, e - 1), `${e - 1 === 1 ? "" : e - 1}K`, words === "λ₀/2" ? GOOD : HOT]]} /> : <rect x={x} y={y - 24} width="48" height="24" stroke={LINE} strokeWidth="1.6" strokeDasharray="4 4" />}<Note x={x + 24} y={y + 20} color={INK} size={13}>{words}</Note></g>; })}<Line d={`M28 ${y - k}H372`} color={INK} dash /><Note x={376} y={y - k - 6} at="end" size={13}>W</Note></>; }}
    </Stage>
  ),
  "a-grain-floats-on-light": (p) => (
    <Stage {...p} label="A thin black disc floats in a wide beam of light that comes from below" seconds={6} live height={196} answer="I/c = ρ·d·g, so I = 6·10⁶ W/m²">
      {(t, done) => { const y = 84 + 4 * sin(t * 2.1); return <><Beam d="M110 186V14H290V186Z" opacity="0.1" />{range(6).map((i) => { const s = (t * 0.4 + i * 0.41) % 1; const x = 126 + i * 29.6; const inner = x > 148 && x < 252; return <Photon key={i} at={[x, mix(172, inner ? y + 26 : 30, s)]} dir={90} len={32} l={9} opacity={min(1, 5 * s, 6 * (1 - s))} />; })}<ellipse cx="200" cy={y} rx="56" ry="9" fill={INK} stroke={LINE} strokeWidth="1.6" />{done && <><Force at={[312, y]} dir={90} len={34} color={GOOD}><tspan dx="22" dy="18">I/c</tspan></Force><Force at={[312, y]} dir={-90} len={34} color={INK}><tspan dx="24" dy="-18">ρdg</tspan></Force></>}<Note x={88} y={y + 5} at="end" size={13}>1 µm</Note></>; }}
    </Stage>
  ),
  "standing-waves-in-a-box": (p) => (
    <Stage {...p} label="The three longest standing waves between two walls" seconds={6} live height={190} answer="E ~ n²: 100 nm·(9 − 1)/(4 − 1) = 267 nm">
      {(t, done) => <><Line d="M80 14V176M280 14V176" color={INK} w={5} />{[1, 2, 3].map((n) => { const y = 190 - n * 50 - 8; return <g key={n}><Line d={`M80 ${y}H280`} color={SOFT} dash /><Line d={wave(80, 280, y, 400 / n, 18 * cos(t * (1.4 + n * 0.5)))} color={HOT} w={2.4} /><Note x={66} y={y + 5} at="end" color={INK}>n = {n}</Note>{done && <Note x={296} y={y + 5} at="start" color={GOOD}>{n * n}·E₁</Note>}</g>; })}{done && <Note x={376} y={70} at="end" size={13}>8 ↔ 100 nm</Note>}{done && <Note x={376} y={120} at="end" size={13}>3 ↔ 267 nm</Note>}</>}
    </Stage>
  ),
  "the-photon-bounces-off": (p) => (
    <Stage {...p} label="A photon hits an electron at rest and flies straight back" seconds={3.4} height={150} answer="0.51/(1 + 2) = 0.17 MeV">
      {(t, done) => { const s = done ? clamp(t / 1.2) : 0.12; const u = done ? clamp((t - 1.2) / 1.9) : 0; return <><Charge x={230 + 120 * u} y={74} sign={-1} r={11} />{u === 0 ? <><Photon at={[mix(50, 186, s), 74]} len={60} l={8} amp={9} /><Note x={mix(50, 186, s)} y={46} color={HOT}>0.51 MeV</Note></> : <><Photon at={[mix(180, 70, u), 74]} dir={180} len={92} l={24} amp={9} color={GOOD} /><Note x={mix(180, 76, u)} y={46} color={GOOD}>0.17 MeV</Note><Arrow from={[248 + 120 * u - 2, 74]} to={[248 + 120 * u + 16, 74]} color={INK} /></>}</>; }}
    </Stage>
  ),
};

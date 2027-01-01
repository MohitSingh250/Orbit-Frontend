import { Arrow, Dot, Floor, Line, Note } from "../kit";
import { Balloon, Cylinder, Flame, Force, Gas, Size, Thermometer, Water } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, clamp, mix, part, range, soft, through, trace } from "../math";

const { sin, cos, exp, sqrt, abs, min, floor, PI } = Math;
/** A box for gas. */
const box = (x, y, w, h) => <rect x={x} y={y} width={w} height={h} rx="4" stroke={LINE} strokeWidth="2.4" />;
/** Maxwell's curve for a temperature, with the most likely speed at 1 for the temperature 1. */
const maxwell = (T) => (v) => (v * v * exp((-v * v) / T)) / T ** 1.5;

export default {
  "light-and-heavy-molecules": (p) => (
    <Stage {...p} label="A vessel with a mixture of light hydrogen and heavy oxygen molecules" seconds={5} height={170} answer="The same energy on average, so H₂ is 4 times as fast">
      {(t) => <>{box(40, 20, 210, 130)}<Gas x={42} y={22} w={206} h={126} n={9} s={t * 88} pair r={2.4} color={HOT} /><Gas x={42} y={22} w={206} h={126} n={9} s={t * 22} seed={11} pair r={5.4} /><Dot x={284} y={62} r={2.4} color={HOT} /><Dot x={288.4} y={62} r={2.4} color={HOT} /><Note x={304} y={67} at="start">H₂</Note><Dot x={281} y={104} r={5.4} /><Dot x={291} y={104} r={5.4} /><Note x={304} y={109} at="start">O₂</Note></>}
    </Stage>
  ),
  "filling-balloons": (p) => (
    <Stage {...p} label="A cylinder of 10 litres with helium at 10 bar and balloons of 2 litres at 1 bar" seconds={4.6} height={186} answer="100 − 10 stay behind: 90/2 = 45 balloons">
      {(t, done) => {
        const n = done ? floor(45 * clamp(t / 4.2)) : 0;
        const bar = 10 - n / 5;
        return <><path d="M40 168V62Q40 40 64 38V26H84V38Q108 40 108 62V168Z" stroke={INK} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Line d="M58 26H90" w={4} color={INK} /><rect x="43" y={166 - 100 * (bar / 10)} width="62" height={100 * (bar / 10)} fill={HOT} fillOpacity="0.3" /><Note x={74} y={110} color={INK}>10 L</Note><Note x={74} y={130} color={done && n === 45 ? GOOD : INK}>{bar.toFixed(bar % 1 ? 1 : 0)} bar</Note><Floor y={170} />{done ? range(n).map((i) => <ellipse key={i} cx={150 + (i % 9) * 26} cy={34 + floor(i / 9) * 27} rx="10" ry="12" fill={HOT} fillOpacity="0.35" stroke={HOT} strokeWidth="1.5" />) : <><Balloon x={200} y={70} r={20} /><Note x={236} y={76} at="start">2 L, 1 bar each</Note></>}{done && <Note x={262} y={16} color={n === 45 ? GOOD : INK} size={16}>{n}</Note>}</>;
      }}
    </Stage>
  ),
  "hotter-in-the-same-box": (p) => (
    <Stage {...p} label="The same closed box with gas at the temperature T and at 4T" seconds={5} height={176} answer="The same free path, twice the speed: twice the hits">
      {(t, done) => <>{[[40, 30, "T"], [220, 60, "4T"]].map(([x, v, words], i) => <g key={x}>{box(x, 20, 140, 120)}<Gas x={x + 2} y={22} w={136} h={116} n={14} s={(done ? t : 0) * v} color={i ? HOT : INK} r={4} /><Note x={x + 70} y={164} color={i ? HOT : INK} size={16}>{words}</Note></g>)}</>}
    </Stage>
  ),
  "counting-the-ways-to-move": (p) => (
    <Stage {...p} label="A molecule of a gas with gamma equal to 9/7" seconds={5} height={150} answer="1 + 2/f = 9/7, so f = 7">
      {(t, done) => {
        const one = (x, words, dx, a, stretch) => <g key={words}><g transform={`translate(${x + dx} 60) rotate(${a})`}><Line d={`M${-15 - stretch} 0H${15 + stretch}`} color={LINE} w={3} /><circle cx={-15 - stretch} cy="0" r="9" fill={HOT} /><circle cx={15 + stretch} cy="0" r="9" fill={HOT} /></g><Note x={x} y={124} color={INK}>{words}</Note></g>;
        return done ? <>{one(70, "3 ways to fly", 14 * sin(t * 2.2), 0, 0)}{one(200, "2 ways to turn", 0, t * 80, 0)}{one(326, "2 to vibrate", 0, 0, 7 * sin(t * 8))}</> : <><g><Line d="M170 60H230" color={LINE} w={3} /><circle cx="170" cy="60" r="13" fill={HOT} /><circle cx="230" cy="60" r="13" fill={HOT} /></g><Note x={200} y={118} size={16}>γ = 9/7, f = ?</Note></>;
      }}
    </Stage>
  ),
  "opening-the-tap": (p) => (
    <Stage {...p} label="Two vessels joined by a closed tap: 2 litres at 3 bar and 4 litres at 1.5 bar" seconds={4} height={170} answer="(2·3 + 4·1.5)/6 = 2 bar">
      {(t, done) => {
        const s = done ? soft(clamp((t - 0.5) / 2.6)) : 0;
        const turn = done ? part(t, 0, 0.5) * 90 : 0;
        const n = Math.round(4 * s);
        return <>{box(40, 40, 90, 90)}{box(214, 26, 140, 118)}<Line d="M130 85H214" w={12} /><Line d="M129 85H215" w={8} color="var(--stage)" /><g transform={`rotate(${turn} 172 85)`}><Line d="M172 72V98" color={HOT} w={4} /></g><Gas x={42} y={42} w={86} h={86} n={12 - n} s={t * 50} color={HOT} /><Gas x={216} y={28} w={136} h={114} n={12 + n} s={t * 50} seed={20} color={HOT} />{done && s > 0 && s < 1 && range(3).map((i) => <Dot key={i} x={132 + ((t * 60 + i * 27) % 80)} y={85} r={2.6} color={HOT} />)}<Note x={85} y={150} color={s === 1 ? GOOD : INK}>2 L, {mix(3, 2, s).toFixed(s === 0 || s === 1 ? 0 : 1)} bar</Note><Note x={284} y={164} color={s === 1 ? GOOD : INK}>4 L, {mix(1.5, 2, s).toFixed(s === 1 ? 0 : 1)} bar</Note></>;
      }}
    </Stage>
  ),
  "three-molecules": (p) => (
    <Stage {...p} label="Three molecules with the speeds 1, 5 and 7" seconds={3.4} height={150} answer="√((1 + 25 + 49)/3) = √25 = 5">
      {(t, done) => <>{[1, 5, 7].map((v, i) => { const x = 50 + (done ? v * 11 * min(3, t) : 0); return <g key={v}><Dot x={x} y={30 + i * 44} r={7} color={HOT} /><Force at={[x + 9, 30 + i * 44]} dir={0} len={v * 11} color={INK}>{v}</Force></g>; })}</>}
    </Stage>
  ),
  "a-beam-on-a-wall": (p) => (
    <Stage {...p} label="Molecules fly onto a wall at 60 degrees to its normal and bounce off" seconds={4} live height={196} answer="Each gives 2mv·cos 60°: 80 mN on 4 cm², 200 Pa">
      {(t) => <><Line d="M300 14V182" color={INK} w={5} /><Line d="M150 98H296" color={SOFT} dash />{range(4).map((k) => range(5).map((i) => { const s = ((t * 0.4 + i / 5 + k * 0.05) % 1) * 200 - 100; const y0 = 98 + (k - 1.5) * 12; const [x, y] = [296 - abs(s) * 0.5, y0 + s * 0.866]; return y > 8 && y < 190 && <Dot key={`${k} ${i}`} x={x} y={y} r={3} color={HOT} />; }))}<Line d={through(trace((a) => [296 - 34 * cos((a * PI) / 180), 98 - 34 * sin((a * PI) / 180)], 0, 60, 16))} color={LINE} w={1.5} /><Note x={222} y={78} color={INK}>60°</Note><Note x={120} y={50}>800 m/s</Note><Note x={318} y={102} at="start">4 cm²</Note></>}
    </Stage>
  ),
  "when-molecules-break-up": (p) => (
    <Stage {...p} label="A closed vessel with molecules of two atoms is heated to three times the temperature" seconds={4.4} height={186} answer="3 times as hot, 1.5 times as many: 4.5 times p">
      {(t, done) => {
        const broken = done && t > 1.8;
        return <>{box(90, 14, 220, 126)}<Gas x={92} y={16} w={216} h={122} n={broken ? 6 : 12} s={t * (done ? 60 : 0)} pair r={5} color={INK} />{broken && <Gas x={92} y={16} w={216} h={122} n={12} s={t * 80} seed={30} r={5} color={HOT} />}{range(3).map((i) => <Flame key={i} x={160 + i * 40} y={180} s={done ? 1.2 : 0.9} />)}</>;
      }}
    </Stage>
  ),
  "damp-air-is-lighter": (p) => (
    <Stage {...p} label="100 molecules of damp air, 4 of them are water with 18 g/mol, the others have 29 g/mol" height={170} answer="4% of them are lighter by 11 of 29: 1.5%">
      {(t, done) => <>{range(100).map((i) => { const wet = [13, 38, 66, 81].includes(i); return <Dot key={i} x={40 + (i % 20) * 11.4} y={36 + floor(i / 20) * 24} r={4} color={wet ? (done ? GOOD : HOT) : LINE} />; })}<Dot x={290} y={56} r={4} color={LINE} /><Note x={304} y={61} at="start" size={13}>air, 29</Note><Dot x={290} y={92} r={4} color={done ? GOOD : HOT} /><Note x={304} y={97} at="start" size={13}>water, 18</Note></>}
    </Stage>
  ),
  "the-thread-of-mercury": (p) => (
    <Stage {...p} label="A closed tube with a thread of mercury of 10 cm between two columns of air of 45 cm each" seconds={4} height={214} answer="45p/36 − 45p/54 = 10, so p = 24 cm of mercury">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2)) : 0;
        const fall = done ? soft(part(t, 1, 3)) * 9 : 0;
        const k = 1.95;
        const at = (v) => v * k - 97.5;
        return <><g transform={`rotate(${90 * s} 200 107)`}><rect x="102.5" y="99" width="195" height="16" rx="3" stroke={LINE} strokeWidth="2.4" /><rect x={200 + at(45 + fall)} y="100.5" width={10 * k} height="13" fill={INK} /></g>{s === 0 && !done && <><Size from={[102.5, 88]} to={[190, 88]}>45 cm</Size><Size from={[210, 88]} to={[297.5, 88]}>45 cm</Size><Note x={200} y={136} size={13}>10 cm</Note></>}{done && fall === 9 && <><Size from={[222, 107 + 97.5]} to={[222, 107 + at(64)]} gap={-9}>36 cm</Size><Size from={[222, 107 + at(54)]} to={[222, 9.5]} gap={-9}>54 cm</Size></>}</>;
      }}
    </Stage>
  ),
  "hot-nitrogen-cooler-helium": (p) => (
    <Stage {...p} label="5 mol of helium at 300 K and 3 mol of nitrogen at 500 K" seconds={4.4} height={180} answer="Both hold 7.5R per kelvin: the middle, 400 K">
      {(t, done) => {
        const s = done ? soft(part(t, 0.6, 3.8)) : 0;
        const open = done && t > 0.6;
        return <>{box(50, 24, 300, 110)}{!open && <Line d="M200 25V133" color={INK} w={3} />}<Gas x={52} y={26} w={146 + 150 * s} h={106} n={15} s={t * 50} color={HOT} r={3} /><Gas x={200 - 148 * s} y={26} w={148 + 148 * s} h={106} n={9} s={t * 34} seed={7} pair r={4.2} /><Note x={125} y={162} color={s === 1 ? GOOD : INK}>He, {Math.round(mix(300, 400, s))} K</Note><Note x={275} y={162} color={s === 1 ? GOOD : INK}>N₂, {Math.round(mix(500, 400, s))} K</Note></>;
      }}
    </Stage>
  ),
  "the-curve-of-the-speeds": (p) => (
    <Plot {...p} label="Maxwell's curve: the number of molecules by speed at the temperature T" x={[0, 4]} y={[0, 0.42]} names={["speed", "number"]} seconds={3.6} curves={[[maxwell(1), { color: p.done ? LINE : HOT, name: [1.1, "T", 6, -4] }]]} answer="Peak √2 times as far, lower, the same area: P, Q, R" then={(now) => ({ curves: [[maxwell(1 + now / 4), { name: [1.9, now === 4 ? "2T" : "", 14, -2] }]], area: [[maxwell(1 + now / 4), 0, 4]], drop: now === 4 ? [[sqrt(2), maxwell(2)(sqrt(2))]] : [] })} />
  ),
  "a-bubble-on-its-way-up": (p) => (
    <Stage {...p} label="A bubble of air on the ground of a lake, 40 m deep and 7 °C cold. The surface has 35 °C." seconds={4.4} height={206} answer="Pressure 5 → 1, times 308/280 = 1.1: 5.5 times">
      {(t, done) => {
        const s = done ? clamp(t / 4) : 0;
        const V = (50 / (50 - 40 * s)) * ((280 + 28 * s) / 280);
        const y = 188 - 156 * s;
        return <><Water x={20} y={20} w={360} h={176} t={t} /><Line d="M20 196H380" w={2.4} /><circle cx={200 + 5 * sin(s * 20)} cy={y} r={8 * V ** (1 / 3)} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Size from={[60, 194]} to={[60, 24]}>40 m</Size><Note x={330} y={188}>7 °C</Note><Note x={330} y={44}>35 °C</Note>{done && <Note x={230} y={y + 6} at="start" color={s === 1 ? GOOD : INK}>{V.toFixed(1)} V</Note>}</>;
      }}
    </Stage>
  ),
  "three-strokes-of-the-pump": (p) => (
    <Stage {...p} label="A vessel of 4 litres with air at 1000 mbar, joined to a pump with a cylinder of 1 litre" seconds={5.4} height={170} answer="Each stroke leaves 4/5: 1000·0.8³ = 512 mbar">
      {(t, done) => {
        const u = done ? min(2.999, t / 1.7) : 0;
        const n = floor(u);
        const f = u - n;
        const out = f < 0.5 ? soft(f * 2) : 1 - soft((f - 0.5) * 2);
        const P = done ? 1000 * 0.8 ** n * (f < 0.5 ? 1 / (1 + 0.25 * soft(f * 2)) : 0.8) : 1000;
        return <>{box(40, 24, 150, 116)}<Gas x={42} y={26} w={146} h={112} n={Math.round((24 * P) / 1000)} s={t * 50} color={HOT} /><Line d="M190 82H236" w={9} /><Line d="M189 82H237" w={5} color="var(--stage)" /><Line d="M320 52H236V112H320" w={2.4} /><rect x={238 + 66 * out} y="53.5" width="9" height="57" rx="2" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" /><Line d={`M${247 + 66 * out} 82h48`} color={INK} w={3} />{out > 0.1 && <Gas x={238} y={55} w={64 * out} h={54} n={5} s={t * 50} color={HOT} />}{done && f > 0.5 && range(3).map((i) => <Dot key={i} x={244 + i * 12} y={50 - (f - 0.5) * 70} r={2.6} color={HOT} opacity={1.9 - 1.8 * f} />)}<Note x={115} y={160} color={done && t > 5 ? GOOD : INK}>4 L, {Math.round(P)} mbar</Note><Note x={278} y={134}>1 L</Note></>;
      }}
    </Stage>
  ),
  "four-times-as-hot": (p) => (
    <Stage {...p} label="A gas under a piston is heated at constant pressure to four times its temperature" seconds={4.4} height={200} answer="Speed 2, free path 4, hits 1/2, energy per m³ 1">
      {(t, done) => {
        const s = done ? clamp(t / 3.6) : 0;
        const T = 1 + 3 * s;
        return <><Cylinder x={130} y={170} w={96} h={160} gas={34 * T} s={t * 30 + s * 60} n={14} load={12} /><Flame x={110} y={198} s={0.9} /><Flame x={150} y={198} s={0.9} /><Thermometer x={250} y={174} h={140} level={T / 4.4} color={s === 1 ? GOOD : INK}>{s === 1 ? "4T" : s ? `${T.toFixed(1)} T` : "T"}</Thermometer></>;
      }}
    </Stage>
  ),
  "a-wall-that-finds-its-place": (p) => (
    <Stage {...p} label="A level cylinder of 85 cm with a piston between 1 g of hydrogen and 1 g of oxygen" seconds={3.8} height={150} answer="1/2 mol and 1/32 mol, 16 : 1, so 80 cm and 5 cm">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3)) : 0;
        const x = 30 + 340 * mix(0.5, 80 / 85, s);
        return <>{box(30, 34, 340, 70)}<Gas x={32} y={36} w={x - 36} h={66} n={32} s={t * 44} color={HOT} pair r={1.7} /><Gas x={x + 6} y={36} w={362 - x} h={66} n={2} s={t * 12} pair r={4} /><rect x={x - 4} y="35.5" width="9" height="67" rx="2" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" /><Note x={110} y={128}>1 g H₂</Note><Note x={done && s > 0.5 ? 344 : 290} y={128}>1 g O₂</Note>{done && s === 1 ? <Note x={200} y={24} color={GOOD}>80 cm</Note> : !done && <Size from={[30, 20]} to={[370, 20]}>85 cm</Size>}</>;
      }}
    </Stage>
  ),
  "the-open-bottle": (p) => (
    <Stage {...p} label="An open bottle with air is heated from 300 K to 400 K" seconds={4} height={196} answer="300/400 stay inside, so 25% leave">
      {(t, done) => {
        const s = done ? clamp(t / 3.4) : 0;
        const T = 300 + 100 * s;
        const n = Math.round((24 * 300) / T);
        return <><path d="M154 16V44Q120 56 120 84V150Q120 164 134 164H206Q220 164 220 150V84Q220 56 186 44V16" stroke={LINE} strokeWidth="2.6" /><Gas x={123} y={72} w={94} h={88} n={n} s={t * 50} color={HOT} />{done && range(6).map((i) => { const u = part(t, i * 0.55, i * 0.55 + 0.9); return u > 0 && u < 1 && <Dot key={i} x={170 + (i % 2 ? 26 : -26) * u} y={56 - 50 * u} r={2.6} color={HOT} opacity={1 - u} />; })}<Flame x={156} y={194} /><Flame x={186} y={194} /><Thermometer x={284} y={166} h={130} level={(T - 200) / 240}>{Math.round(T)} K</Thermometer></>;
      }}
    </Stage>
  ),
  "two-rooms-and-a-tiny-hole": (p) => (
    <Stage {...p} label="Two vessels of 100 K and 400 K joined by a tiny hole" seconds={5} height={170} answer="As many each way: p/√T is equal, so 2 Pa">
      {(t, done) => <>{box(40, 24, 160, 110)}{box(200, 24, 160, 110)}<Line d="M200 75V83" color="var(--stage)" w={6} /><Gas x={42} y={26} w={154} h={106} n={20} s={(done ? t : 0) * 26} color={INK} /><Gas x={204} y={26} w={154} h={106} n={10} s={(done ? t : 0) * 52} seed={5} color={HOT} />{done && range(3).map((i) => { const u = (t * 0.5 + i / 3) % 1; return <g key={i}><Dot x={170 + 60 * u} y={76} r={2.6} opacity={sin(u * PI)} /><Dot x={230 - 60 * u} y={82} r={2.6} color={HOT} opacity={sin(u * PI)} /></g>; })}<Note x={120} y={158} color={INK}>100 K, 1.0 Pa</Note><Note x={280} y={158} color={done ? GOOD : INK}>400 K, {done ? "2 Pa" : "?"}</Note></>}
    </Stage>
  ),
  "half-of-the-air-below-you": (p) => (
    <Stage {...p} label="A column of air that gets thinner with the height" height={206} answer="h = RT/(Mg)·ln 2 = 8.31·ln 2 = 5.76 km">
      {(t, done) => { const y = (km) => 190 - km * 9; return <><Line d="M120 8V190H260V8" color={LINE} w={2} />{range(90).map((i) => { const k = (i + 0.5) / 90; const h = -8.31 * Math.log(1 - k); return h < 19.5 && <Dot key={i} x={126 + ((i * 0.618) % 1) * 128} y={y(h) - 3} r={2.4} color={done ? (h < 5.76 ? HOT : INK) : HOT} />; })}<Arrow from={[100, 190]} to={[100, 14]} color={LINE} w={1.5} /><Note x={92} y={24} at="end" size={13}>height</Note>{done && <><Line d={`M94 ${y(5.76)}H280`} color={GOOD} dash /><Note x={288} y={y(5.76) + 5} at="start" color={GOOD}>5.76 km</Note><Note x={288} y={y(2.4)} at="start" size={13}>one half</Note><Note x={288} y={y(12)} at="start" size={13}>the other half</Note></>}</>; }}
    </Stage>
  ),
  "hydrogen-from-cold-to-hot": (p) => (
    <Plot {...p} label="The molar heat capacity of hydrogen in units of R: 1.5 up to 100 K, 2.5 up to 1000 K, 3.5 above" x={[1, 3.7]} y={[0, 4]} zero={[1, 0]} names={["T (K)", "Cᵥ / R"]} xt={[[2, "100"], [3, "1000"]]} yt={[1.5, 2.5, 3.5]} curves={[[[[1, 1.5], [2, 1.5]]], [[[2, 2.5], [3, 2.5]]], [[[3, 3.5], [3.6, 3.5]]], [[[2, 0], [2, 2.5]], { color: SOFT, dash: true }], [[[3, 0], [3, 3.5]], { color: SOFT, dash: true }]]} answer="A, D. From 50 K to 150 K: 75R + 125R = 200R">
      {(at, now, done) => done && [[1.5, 1.5, "only flying"], [2.5, 2.5, "+ turning"], [3.3, 3.5, "+ vibrating"]].map(([x, y, words]) => <Note key={words} x={at([x, y])[0]} y={at([x, y])[1] - 9} color={GOOD} size={13}>{words}</Note>)}
    </Plot>
  ),
  "hot-at-one-end": (p) => (
    <Stage {...p} label="A closed insulated tube with air, 300 K at one end and 600 K at the other" seconds={4} height={150} answer="p = 100·450·ln 2/300 = 104 kPa">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3.4)) : 0;
        return <><defs><linearGradient id="tube-warm"><stop offset="0" stopColor={HOT} stopOpacity={0.05 + 0.22 * s} /><stop offset="1" stopColor={HOT} stopOpacity={0.5 - 0.23 * s} /></linearGradient></defs><rect x="40" y="40" width="320" height="50" rx="4" fill="url(#tube-warm)" stroke={LINE} strokeWidth="2.4" />{range(44).map((i) => { const k = (i + 0.5) / 44; return <Dot key={i} x={46 + 308 * mix(2 ** k - 1, k, s)} y={48 + ((i * 0.618) % 1) * 34} r={2.4} />; })}<Note x={60} y={116} color={s === 1 ? GOOD : INK}>{Math.round(mix(300, 450, s))} K</Note><Note x={340} y={116} color={s === 1 ? GOOD : INK}>{Math.round(mix(600, 450, s))} K</Note><Note x={200} y={116}>{done && s === 1 ? "" : "100 kPa"}</Note></>;
      }}
    </Stage>
  ),
  "a-mixture-in-one-flask": (p) => (
    <Stage {...p} label="A flask with 4 g of helium and 32 g of oxygen" seconds={5} height={190} answer="Both 1 mol: the same pressure, √8 the speed: A and B">
      {(t, done) => <><path d="M150 14V54Q90 74 90 118Q90 172 170 172Q250 172 250 118Q250 74 190 54V14" stroke={LINE} strokeWidth="2.6" /><Gas x={112} y={76} w={118} h={84} n={9} s={(done ? t : 0) * 62} color={HOT} r={3} /><Gas x={112} y={76} w={118} h={84} n={9} s={(done ? t : 0) * 22} seed={17} pair r={4.4} /><Dot x={292} y={82} r={3} color={HOT} /><Note x={306} y={87} at="start">4 g He</Note><Dot x={288} y={118} r={4.4} /><Dot x={296} y={118} r={4.4} /><Note x={308} y={123} at="start">32 g O₂</Note></>}
    </Stage>
  ),
  "one-ball-between-two-walls": (p) => (
    <Stage {...p} label="A small ball flies to and fro between two walls. One wall is moved slowly towards the other." seconds={6} height={156} answer="v·L stays: twice the speed, F = mv²/L is 8 times">
      {(t, done) => {
        // L falls evenly from 1 to 1/2, and v·L stays, so the phase is the integral of 1/L²
        const s = done ? clamp(t / 5.6) : 0;
        const L = 1 - s / 2;
        const phase = done ? 5.6 * 2 * (1 / L - 1) * 0.72 : 0;
        const u = 1 - abs(((phase + 0.45) % 2) - 1);
        const right = 60 + 280 * L;
        return <><Line d="M56 30V120" color={INK} w={5} /><Line d={`M${right + 4} 30V120`} color={INK} w={5} /><Dot x={68 + (right - 76) * u} y={75} r={7} color={HOT} />{!done && <Force at={[348 + 26, 75]} dir={180} len={24} color={INK} />}<Size from={[58, 138]} to={[right + 2, 138]} gap={-13}>{s === 1 ? "L/2" : s === 0 ? "L" : ""}</Size>{s === 1 && <Note x={270} y={80} at="start" color={GOOD} size={16}>8 F</Note>}</>;
      }}
    </Stage>
  ),
  "the-fast-ones-leave-first": (p) => (
    <Stage {...p} label="An insulated vessel with helium at 600 K and a tiny hole" seconds={5} height={176} answer="T falls with N¹ᐟ³: (1/8)¹ᐟ³ = 1/2, so 300 K">
      {(t, done) => {
        const s = done ? clamp(t / 4.4) : 0;
        const N = 8 ** -s;
        const T = 600 * N ** (1 / 3);
        return <><rect x="56" y="26" width="168" height="124" rx="6" stroke={SOFT} strokeWidth="9" />{box(60, 30, 160, 116)}<Line d="M220 84V94" color="var(--stage)" w={14} /><Gas x={62} y={32} w={154} h={112} n={Math.round(32 * N)} s={s ? (4.4 / 0.693) * 60 * (1 - 2 ** -s) * 1.4 : 0} color={HOT} />{done && s < 1 && range(5).map((i) => { const u = (t * 0.9 + i / 5) % 1; return <Dot key={i} x={226 + 80 * u} y={89 + (i - 2) * 8 * u} r={2.6} color={HOT} opacity={1 - u} />; })}<Note x={316} y={60} color={s === 1 ? GOOD : INK} size={16}>{Math.round(T)} K</Note><Note x={316} y={126} size={13}>{done ? `${Math.round(100 * N)}% inside` : "100% inside"}</Note></>;
      }}
    </Stage>
  ),
  "energy-from-the-pressure-alone": (p) => (
    <Stage {...p} label="A closed box with one litre of helium at 2 · 10⁵ Pa" seconds={8} live height={160} answer="U = 3/2·pV = 1.5 · 2·10⁵ · 10⁻³ = 300 J">
      {(t, done) => <><rect x="60" y="24" width="120" height="116" rx="4" stroke={LINE} strokeWidth="2.6" /><Gas x={66} y={30} w={108} h={104} n={18} s={t * 45} r={3.4} color={HOT} /><Note x={210} y={56} at="start" color={INK}>He, 1 L</Note><Note x={210} y={82} at="start" color={INK}>2 · 10⁵ Pa</Note>{done && <Note x={210} y={120} at="start" color={GOOD} size={19}>300 J</Note>}</>}
    </Stage>
  ),
  "which-gas-is-it": (p) => (
    <Stage {...p} label="Two bars for the heat capacities 5200 and 3120" height={172} answer="R/M = 2080: M = 8.32/2080 = 4 g/mol, helium">
      {(t, done) => <>{[[90, 5200, HOT, "c", "p"], [170, 3120, INK, "c", "V"]].map(([x, v, color, a, b]) => <g key={b}><rect x={x} y={140 - v / 46} width="46" height={v / 46} fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.8" /><Note x={x + 23} y={140 - v / 46 - 8} color={color}>{v}</Note><Note x={x + 23} y={158}>{a}<tspan dy="3" fontSize="10">{b}</tspan></Note></g>)}<Line d="M70 140H240" />{done && <><Line d={`M216 ${140 - 3120 / 46}H262M136 ${140 - 5200 / 46}H262`} dash w={1.4} /><Arrow from={[254, 140 - 3120 / 46]} to={[254, 140 - 5200 / 46]} color={GOOD} both /><Note x={270} y={54} at="start" color={GOOD}>2080 = R/M</Note></>}</>}
    </Stage>
  ),
};

import { Arrow, Block, Dot, Line, Note } from "../kit";
import { Angle, Ball, Flame, Force, Rod, Scale, Size, Wall, Water } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, soft, through, trace } from "../math";

const { sin, cos, PI, sqrt, exp, log, min, max, abs } = Math;
/** A vessel that is open at the top. `x` is its left side, `y` its bottom, `level` the height of the water. */
const vessel = (x, y, w, h, level, t = 0) => <g><Water x={x + 1} y={y - level} w={w - 2} h={level} t={t} waves={0.8} /><Line d={`M${x} ${y - h}V${y}H${x + w}V${y - h}`} w={2.4} /></g>;
const ice = (x, y, w, h) => <path d={`M${x - w / 2} ${y}l${w * 0.12} ${-h * 0.9}l${w * 0.36} ${-h * 0.1}l${w * 0.4} ${h * 0.16}l${w * 0.12} ${h * 0.6}l${-w * 0.16} ${h * 0.24}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />;
/** The light of a black body by wavelength, highest at 1. */
const planck = (x) => 142.3 / (x ** 5 * (exp(4.965 / x) - 1));

export default {
  "the-stone-in-the-ice": (p) => (
    <Stage {...p} label="A piece of ice with a stone inside floats in a glass of water" seconds={4} height={196} answer="On the ground it displaces less: the level falls">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3)) : 0;
        const level = 108 - 10 * s;
        const y = 180 - level;
        return <>{vessel(120, 180, 160, 150, level, t)}{s < 0.98 && <g opacity={1 - s * 0.4}>{ice(200, y + 36 * (1 - s) + 4, 84 * (1 - s) + 6, 48 * (1 - s) + 3)}</g>}<path d="M-11 6Q-13 -6 -2 -8Q11 -9 12 1Q12 8 0 8Z" transform={`translate(200 ${done && s > 0.85 ? min(171, y + 18 + (s - 0.85) * 900) : y + 14})`} fill={LINE} /><Line d="M108 72H292" color={SOFT} dash />{done && s === 1 && <Force at={[306, 72]} dir={-90} len={14} color={GOOD} />}</>;
      }}
    </Stage>
  ),
  "longer-and-thicker": (p) => (
    <Stage {...p} label="Two wires under the same load. The second one is twice as long and has twice the diameter." seconds={3} height={200} answer="2 times as long, 4 times the area: 2·2/4 = 1 mm">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2)) : 0;
        return <>{[[130, 60, 2, 14, "2 mm"], [270, 120, 5, 7, "1 mm"]].map(([x, L, w, more, words], i) => <g key={x}><Wall x={x} y={16} w={70} /><Line d={`M${x} 16V${16 + L + more * s}`} color={HOT} w={w} /><Block x={x} y={32 + L + more * s} w={38} h={32}>F</Block><Line d={`M${x - 34} ${16 + L}h68`} color={SOFT} dash />{(i === 0 || done) && <Note x={x + 40} y={26 + L} at="start" size={13} color={i ? GOOD : undefined}>{words}</Note>}<Note x={x + 14} y={16 + L / 2 + 4} at="start" size={13}>{i ? "2L, 2d" : "L, d"}</Note></g>)}</>;
      }}
    </Stage>
  ),
  "ice-in-warm-water": (p) => (
    <Stage {...p} label="100 g of ice at −10 °C are put into 200 g of water at 50 °C" seconds={4.4} height={186} answer="10000 = 500 + 8000 + 300·T, so T = 5 °C">
      {(t, done) => {
        const s = done ? clamp(t / 4) : 0;
        const T = 50 - 45 * s;
        return <>{vessel(70, 170, 130, 130, 84, t)}{range(4).map((i) => { const k = 1 - s; return k > 0.03 && <rect key={i} x={86 + i * 26} y={done ? 88 - 12 * k + (i % 2) * 4 : 20 + (i % 2) * 6} width={22 * k} height={22 * k} rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />; })}<rect x="286" y="24" width="14" height="120" rx="7" stroke={LINE} strokeWidth="2" /><circle cx="293" cy="152" r="13" fill={HOT} /><Line d={`M293 146V${140 - T * 2.1}`} color={HOT} w={6} /><Note x={312} y={145 - T * 2.1} at="start" color={done && s === 1 ? GOOD : INK}>{T.toFixed(0)} °C</Note>{!done && <Note x={216} y={40} at="start" size={13}>−10 °C</Note>}</>;
      }}
    </Stage>
  ),
  "twenty-seven-drops": (p) => (
    <Stage {...p} label="Twenty-seven small drops fall at 2 cm/s and join to one drop" seconds={4} height={200} answer="Radius 3 times, speed 3² times: 18 cm/s">
      {(t, done) => {
        const s = done ? soft(clamp(t / 1.6)) : 0;
        const fall = done ? (t < 1.6 ? t * 8 : 12.8 + (t - 1.6) * 34) : 0;
        return <>{s < 1 ? range(27).map((i) => <circle key={i} cx={200 + ((i % 9) - 4) * 17 * (1 - s)} cy={40 + (Math.floor(i / 9) - 1) * 20 * (1 - s) + fall} r="6" fill={HOT} fillOpacity="0.75" />) : <><circle cx="200" cy={40 + fall} r="18" fill={HOT} fillOpacity="0.75" /><Force at={[232, 28 + fall]} dir={-90} len={34} color={GOOD}>18 cm/s</Force></>}{!done && <Force at={[200, 78]} dir={-90} len={28}>2 cm/s</Force>}</>;
      }}
    </Stage>
  ),
  "a-tube-that-is-too-short": (p) => (
    <Stage {...p} label="Water in a thin glass tube. It would rise 6 cm, but only 3 cm of the tube stand above the water." seconds={3} height={200} answer="cos θ = 3/6, so θ = 60°">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2.4)) : 0;
        const top = (x, y, theta) => { const k = 15 * Math.tan((PI / 2 - theta) / 2); return `M${x - 14} ${y}Q${x} ${y + 2 * k} ${x + 14} ${y}`; };
        const Y = 160;
        const cut = mix(20, 80, s);
        return <><Water x={40} y={Y} w={320} h={30} waves={0.6} />{[[130, 20, 40, 0], [270, cut, max(40, cut), done ? mix(0, rad(60), clamp((cut - 40) / 40)) : 0]].map(([x, tube, y, theta], i) => (i === 0 || done) ? <g key={x}><Line d={`M${x - 15} ${tube}V190M${x + 15} ${tube}V190`} w={2.4} /><rect x={x - 14} y={y + 6} width="28" height={Y - y} fill={HOT} fillOpacity="0.2" /><Line d={top(x, y, theta)} color={HOT} /></g> : <g key={x}><Line d={`M${x - 15} 80V190M${x + 15} 80V190`} w={2.4} /><Note x={x} y={144} size={16}>?</Note></g>)}<Size from={[98, 160]} to={[98, 40]} gap={-9}>6 cm</Size><Size from={[304, 160]} to={[304, 80]} gap={9}>3 cm</Size>{done && s === 1 && <Note x={270} y={66} color={GOOD}>60°</Note>}</>;
      }}
    </Stage>
  ),
  "a-gap-for-the-rail": (p) => (
    <Stage {...p} label="A steel rail of 1 m between two walls with a gap of 0.3 mm. It is heated by 50 °C." seconds={3} height={140} answer="0.6 − 0.3 = 0.3 mm too long: Y·3·10⁻⁴ = 60 MPa">
      {(t, done) => {
        const s = done ? clamp(t / 2.6) : 0;
        const right = min(330, 312 + 36 * s);
        const tight = done && s > 0.5;
        return <><Wall x={40} y={62} w={80} side="left" /><Wall x={330} y={62} w={80} side="right" /><rect x="41" y="46" width={right - 41} height="30" stroke={tight ? GOOD : INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{range(5).map((i) => <g key={i}><Flame x={74 + i * 54} y={124} s={done ? 0.8 + 0.2 * sin(t * 9 + i) : 0.8} /></g>)}{tight ? <><Force at={[86, 61]} dir={180} len={38 * (s - 0.5) * 2} color={GOOD} /><Force at={[284, 61]} dir={0} len={38 * (s - 0.5) * 2} color={GOOD} /></> : <Note x={362} y={30} size={13}>0.3 mm</Note>}<Note x={186} y={66} size={13}>1 m of steel, +{(50 * (done ? s : 1)).toFixed(0)} °C</Note></>;
      }}
    </Stage>
  ),
  "a-hot-star-and-a-cool-one": (p) => (
    <Plot {...p} label="Star X with half the radius and twice the temperature, star Y, and the light of both by wavelength" x={[0, 4]} y={[0, 1]} box={[190, 26, 346, 140]} names={["wavelength", ""]} low height={176} answer="Area 1/4, T⁴ = 16: 4 times the power, λ/2" then={{ curves: [[(x) => planck(x), { from: 0.12, color: HOT }], [(x) => planck(x / 2) / 8, { from: 0.12, color: INK }]] }}>
      {(at, now, done) => <><Dot x={48} y={84} r={22} color={HOT} /><Note x={48} y={128} color={INK}>X: 2T</Note><circle cx="124" cy="84" r="44" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={124} y={148} color={INK}>Y: T</Note>{done && <><Note x={at([1, 1])[0] + 14} y={at([0, 0.9])[1]} at="start" size={13} color={HOT}>X</Note><Note x={at([2.4, 0])[0]} y={at([0, 0.2])[1] - 14} at="start" size={13} color={INK}>Y</Note></>}</>}
    </Plot>
  ),
  "material-or-piece": (p) => (
    <Stage {...p} label="A steel wire and a rubber band under the same load" seconds={3} height={196} answer="I: true. II: false, Y belongs to the material">
      {(t, done) => {
        const s = done ? soft(clamp(t / 2)) : 0;
        return <>{[["steel", 130, 3, INK], ["rubber", 270, 62, HOT]].map(([name, x, more, color]) => <g key={name}><Wall x={x} y={16} w={70} /><Line d={`M${x} 16V${76 + more * s}`} color={color} w={name === "steel" ? 2.4 : 5 - 2 * s} /><Block x={x} y={92 + more * s} w={38} h={32}>F</Block><Note x={x + 14} y={50} at="start">{name}</Note></g>)}<Line d="M90 76H320" color={SOFT} dash /></>;
      }}
    </Stage>
  ),
  "the-turning-u-tube": (p) => (
    <Stage {...p} label="A U-tube with water turns about one of its arms. The arms are 20 cm apart." seconds={5} height={206} answer="h = ω²r²/2g = 4/20 m = 20 cm">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3)) : 0;
        const c = done ? cos(0.9 * t * t * 0.7) : 1;
        const [x0, x1] = [180, 180 + 110 * c];
        const [low, high] = [120 + 27 * s, 120 - 27 * s];
        return <><Line d="M180 4V200" color={done ? GOOD : SOFT} dash /><Line d={`M${x0} 40V180H${x1}V40`} w={13} color={LINE} /><Line d={`M${x0} 40V180H${x1}V40`} w={9} color="var(--stage)" /><Line d={`M${x0} ${low}V180H${x1}V${high}`} w={9} color={HOT} opacity="0.55" /><Note x={346} y={60} size={13}>10 rad/s</Note>{!done && <Size from={[180, 196]} to={[290, 196]} gap={0}>20 cm</Size>}{done && s === 1 && <Size from={[100, low]} to={[100, high]} gap={-9} color={GOOD}>20 cm</Size>}</>;
      }}
    </Stage>
  ),
  "when-the-oil-is-taken-away": (p) => (
    <Stage {...p} label="A cube floats completely covered between oil above and water below" seconds={4} height={200} answer="5 cm in water with oil, 9 cm without: 4 cm deeper">
      {(t, done) => {
        const s = done ? soft(clamp((t - 0.6) / 2.6)) : 0;
        const deep = mix(5, 9, s) * 7;
        const oil = mix(64, 0, s);
        return <><rect x="101" y={110 - oil} width="198" height={oil} fill={INK} fillOpacity="0.09" />{oil > 3 && <><Line d={`M101 ${110 - oil}H299`} color={LINE} w={1.5} /><Note x={126} y={110 - oil + 22} size={13}>oil</Note></>}<Water x={101} y={110} w={198} h={78} t={t} waves={0.7} /><Line d="M100 24V188H300V24" w={2.4} /><rect x="165" y={110 - 70 + deep} width="70" height="70" rx="3" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={200} y={110 - 40 + deep} color={INK} size={13}>10 cm</Note><Note x={128} y={176} size={13}>water</Note>{done && s === 1 && <Size from={[252, 173]} to={[252, 110]} gap={-9} color={GOOD}>9 cm</Size>}</>;
      }}
    </Stage>
  ),
  "holding-the-gate-shut": (p) => (
    <Stage {...p} label="An upright gate, 3 m high, is hinged along its upper edge. Water stands up to the hinge." height={196} answer="90 kN at 2 m below the hinge: F·3 = 90·2, F = 60 kN">
      {(t, done) => <><Water x={30} y={34} w={166} h={136} waves={0.7} /><Line d="M30 20V172H372" w={2.4} /><Line d="M200 34V168" color={INK} w={6} /><Dot x={200} y={32} r={6} color={HOT} /><Note x={214} y={30} at="start" size={13}>hinge</Note><Size from={[340, 170]} to={[340, 36]} gap={-9}>3 m</Size><Force at={[268, 160]} dir={180} len={62} color={done ? GOOD : HOT} dx={62} dy={-13}>{done ? "60 kN" : "F"}</Force>{range(5).map((i) => <Arrow key={i} from={[190 - (i + 1) * 12, 50 + i * 27]} to={[194, 50 + i * 27]} color={done ? INK : SOFT} />)}{done && <Note x={110} y={126} color={INK} clear>90 kN</Note>}</>}
    </Stage>
  ),
  "a-tank-under-pressure": (p) => (
    <Stage {...p} label="A closed tank with compressed air above the water and a small hole 5 m below the surface" seconds={4} live height={206} answer="v² = 2(1.5·10⁵/1000 + 50) = 400: v = 20 m/s">
      {(t) => <><rect x="60" y="20" width="150" height="166" rx="4" stroke={LINE} strokeWidth="2.6" /><Water x={61} y={74} w={148} h={111} t={t} />{range(14).map((i) => <Dot key={i} x={72 + ((i * 41 + t * 30 * (i % 2 ? 1 : 0.6)) % 126)} y={28 + ((i * 17) % 38)} r={2} color={INK} />)}<Note x={135} y={100} size={13}>2.5·10⁵ Pa above</Note><Size from={[180, 164]} to={[180, 76]} gap={9}>5 m</Size><path d="M208 160h6v8h-6z" fill="var(--stage)" />{range(16).map((i) => { const s = (t * 0.9 + i / 16) % 1; return <Dot key={`j${i}`} x={212 + s * 160} y={164 + s * s * 38} r={2.4} color={HOT} />; })}<Note x={290} y={140}>v = ?</Note></>}
    </Stage>
  ),
  "the-second-part-of-the-emptying": (p) => (
    <Stage {...p} label="An upright tank with a small hole in its bottom. After 10 minutes a quarter of the water is left." seconds={4.4} height={200} answer="√h falls evenly: 1 → ½ in 10 min, ½ → 0 in 10 min">
      {(t, done) => {
        const m = done ? min(20, t * 5) : 0;
        const h = (1 - m / 20) ** 2;
        return <><Water x={121} y={164 - 136 * h} w={108} h={136 * h} t={t} waves={h > 0.02 ? 0.8 : 0} /><Line d="M120 20V164H170M180 164H230V20" w={2.4} />{done && h > 0.001 && range(5).map((i) => <Dot key={i} x={175} y={168 + ((t * 40 * sqrt(h) + i * 6) % 30)} r={2} color={HOT} />)}<Line d="M112 130H238" color={SOFT} dash /><Note x={104} y={134} at="end" size={13}>¼</Note><Note x={290} y={90} color={done ? GOOD : undefined} size={16}>{done ? `${m.toFixed(0)} min` : "after 10 min: ¼"}</Note></>;
      }}
    </Stage>
  ),
  "two-bubbles-side-by-side": (p) => (
    <Stage {...p} label="Two soap bubbles with radii of 4 cm and 12 cm touch and have a common wall" height={206} answer="1/4 − 1/12 = 1/6: the wall has 6 cm">
      {(t, done) => {
        // Films meet at 120°: the centres are √(r² + R² − rR) apart
        const k = 7.4;
        const [r, R] = [4 * k, 12 * k];
        const d = sqrt(r * r + R * R - r * R);
        const [x2, y] = [240, 103];
        const x1 = x2 - d;
        const a = (d * d + r * r - R * R) / (2 * d);
        const h = sqrt(max(0, r * r - a * a));
        const W = 6 * k;
        const cut = x1 + a;
        return <><path d={`M${cut} ${y - h}A${r} ${r} 0 1 0 ${cut} ${y + h}`} stroke={INK} strokeWidth="2" /><path d={`M${cut} ${y - h}A${R} ${R} 0 1 1 ${cut} ${y + h}`} stroke={INK} strokeWidth="2" /><path d={`M${cut} ${y - h}A${W} ${W} 0 0 1 ${cut} ${y + h}`} stroke={done ? GOOD : HOT} strokeWidth="2.6" /><Dot x={x1} y={y} r={2.5} color={LINE} /><Dot x={x2} y={y} r={2.5} color={LINE} /><Note x={x1 - 40} y={y - 14} at="end" size={13}>4 cm</Note><Note x={x2} y={y - 12} size={13}>12 cm</Note>{done && <Note x={cut + 18} y={y + 5} at="start" color={GOOD} size={13}>6 cm</Note>}</>;
      }}
    </Stage>
  ),
  "the-longest-rope-into-the-sea": (p) => (
    <Stage {...p} label="A steel wire hangs from a ship into the sea" height={200} answer="8·10⁸ = 7000·10·L, so L = 11.4 km">
      {(t, done) => <><Water x={16} y={56} w={368} h={138} waves={1.4} /><path d="M150 38H258L244 62H164ZM180 38V24H212V38M192 24V14H200V24" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Line d="M204 62V182" color={HOT} w={3} /><Force at={[204, 130]} dir={-90} len={34} color={INK} size={13} dx={30} dy={-14}>8000 g</Force><Force at={[190, 150]} dir={90} len={22} color={INK} size={13} dx={-30} dy={14}>1000 g</Force><Size from={[290, 182]} to={[290, 62]} gap={9} color={done ? GOOD : LINE}>{done ? "11.4 km" : "L"}</Size></>}
    </Stage>
  ),
  "where-does-it-freeze-in-the-wall": (p) => (
    <Stage {...p} label="A wall of 20 cm of brick and 5 cm of foam. Inside 20 °C, outside −7 °C." height={196} answer="18 W/m²: 15.5 °C at the joint, 0 °C after 3.4 cm of foam">
      {(t, done) => {
        const at = (cm, T) => [60 + cm * 10.6, 120 - T * 4];
        return <><rect x="60" y="24" width="212" height="136" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><rect x="272" y="24" width="53" height="136" stroke={LINE} strokeWidth="2" fill={HOT} fillOpacity="0.12" /><Note x={166} y={180} size={13}>brick, 20 cm</Note><Note x={299} y={180} size={13}>foam, 5 cm</Note><Line d="M40 120H345" color={SOFT} dash /><Note x={362} y={124} size={13}>0 °C</Note><Note x={34} y={at(0, 20)[1] + 5} size={13}>20 °C</Note><Note x={352} y={at(0, -7)[1] + 5} size={13}>−7 °C</Note><Dot x={60} y={at(0, 20)[1]} r={4} /><Dot x={325} y={at(0, -7)[1]} r={4} />{done && <><Line d={through([at(0, 20), at(20, 15.5), at(25, -7)])} color={HOT} w={2.6} /><Dot x={at(23.44, 0)[0]} y={120} r={5} color={GOOD} /><Note x={at(23.44, 0)[0] - 10} y={140} at="end" color={GOOD} size={13}>3.4 cm</Note></>}</>;
      }}
    </Stage>
  ),
  "the-ice-grows-slowly": (p) => (
    <Stage {...p} label="A lake with a layer of ice that is 10 cm thick after 20 hours" seconds={4.4} height={186} answer="Thickness² grows evenly: 4·20 = 80 h, so 60 h more">
      {(t, done) => {
        const h = done ? mix(20, 80, clamp(t / 4)) : 20;
        const d = 10 * sqrt(h / 20) * 4;
        return <><rect x="40" y="50" width="220" height="124" fill={HOT} fillOpacity="0.13" /><rect x="40" y="50" width="220" height={d} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d="M40 40V174H260V40" /><Note x={150} y={50 + d / 2 + 5} color={INK}>ice</Note><Note x={150} y={158}>water, 0 °C</Note><Size from={[280, 50 + d]} to={[280, 50]} gap={-9} color={done && t > 4 ? GOOD : LINE}>{(d / 4).toFixed(0)} cm</Size><Note x={150} y={32} size={13}>very cold air</Note><Note x={350} y={32} color={done && t > 4 ? GOOD : INK}>{h.toFixed(0)} h</Note></>;
      }}
    </Stage>
  ),
  "tea-in-two-steps": (p) => (
    <Plot {...p} label="A cup of tea cools from 80 °C to 50 °C in 10 minutes. The room has 20 °C." x={[0, 20]} y={[0, 80]} names={["min", "°C"]} xt={[10, 20]} yt={[20, 50, 80]} box={[56, 26, 260, 156]} height={182} curves={[[() => 20, { color: SOFT, dash: true }]]} dots={[[0, 80], [10, 50]]} seconds={4} run={(x) => 20 + 60 * 0.5 ** (x / 10)} then={(now) => ({ curves: [[(x) => 20 + 60 * 0.5 ** (x / 10), { from: 0, to: max(0.1, now) }]] })} answer="60 → 30 → 15 above the room: 35 °C">
      {(at, now, done) => <><path d="M308 88H352V118Q352 134 336 134H324Q308 134 308 118ZM352 96q14 0 12 12t-14 10" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{range(3).map((i) => <Line key={i} d={through(trace((y) => [320 + i * 11 + 3 * sin(y / 5 + now + i), 82 - y], 0, 24, 14))} color={SOFT} />)}<Note x={332} y={156} color={done && now > 19.9 ? GOOD : INK}>{(20 + 60 * 0.5 ** ((done ? now : 0) / 10)).toFixed(0)} °C</Note></>}
    </Plot>
  ),
  "always-the-same-free-space": (p) => (
    <Stage {...p} label="A glass vessel of 1000 cm³ with some mercury. The free volume above it stays the same when it gets warm." seconds={4} live height={200} answer="V·18 = 1000·2.7, so V = 150 cm³">
      {(t, done) => {
        const s = 0.5 - 0.5 * cos(t * 1.57);
        const [w, h] = [120 + 6 * s, 140 + 7 * s];
        const m = (done ? 21 : 40) + 7 * s;
        return <><rect x={200 - w / 2} y={174 - h} width={w} height={h} stroke={LINE} strokeWidth="3" /><rect x={201 - w / 2} y={174 - m} width={w - 2} height={m - 1} fill={INK} fillOpacity="0.5" /><Size from={[284, 174 - m]} to={[284, 174 - h]} gap={-9}>always the same</Size><Note x={200} y={100}>1000 cm³</Note>{range(3).map((i) => <g key={i} opacity={0.25 + 0.75 * s}><Flame x={170 + i * 30} y={198} s={0.7} /></g>)}{done && <Note x={124} y={168} at="end" color={GOOD}>150 cm³</Note>}</>;
      }}
    </Stage>
  ),
  "a-narrow-place-in-the-pipe": (p) => (
    <Stage {...p} label="A level pipe shrinks from 40 cm² to 20 cm². Two open tubes show 15 cm of difference." seconds={4} live height={206} answer="v² = 1, so 1 m/s · 40 cm² = 4 litres a second">
      {(t) => {
        const half = (x) => 30 - 15 * soft(clamp((x - 170) / 40)) + 15 * soft(clamp((x - 300) / 40));
        const edge = (s) => through(trace((x) => [x, 150 + s * half(x)], 20, 384, 90));
        return <><Line d={edge(1)} w={2.6} /><Line d={edge(-1)} w={2.6} />{[[96, 46], [250, 92]].map(([x, y]) => <g key={x}><rect x={x - 8} y={y} width="16" height={150 - half(x) - y} fill={HOT} fillOpacity="0.2" /><Line d={`M${x - 9} 20V${150 - half(x)}M${x + 9} 20V${150 - half(x)}M${x - 8} ${y}h16`} /></g>)}{range(4).map((k) => range(11).map((i) => { let s = ((t * 0.2 + i / 11 + k * 0.03) % 1) * 1.36; const x = s < 0.41 ? 20 + s * 366 : s < 0.41 + 0.18 * 1 ? 170 + ((s - 0.41) / 0.18) * 132 : 302 + (s - 0.59) * 366; return x < 384 && <Dot key={`${k} ${i}`} x={x} y={150 + (k - 1.5) * half(x) * 0.5} r={2.2} color={HOT} />; }))}<Line d="M110 46H292M264 92H292" color={SOFT} dash /><Size from={[300, 92]} to={[300, 46]} gap={-9}>15 cm</Size><Note x={96} y={198} size={13}>40 cm²</Note><Note x={250} y={198} size={13}>20 cm²</Note></>;
      }}
    </Stage>
  ),
  "a-ball-in-the-beaker": (p) => (
    <Stage {...p} label="A beaker with water on a scale. A ball of 1 kg hangs on a thread in the water." seconds={4} height={206} answer="Hanging: 20 + 2 = 22 N. On the ground: 20 + 10 = 30 N">
      {(t, done) => {
        const y = done && t > 1.6 ? min(150, 104 + 90 * (t - 1.6) ** 2) : 104;
        const cut = done && t > 1.6;
        return <>{vessel(130, 166, 140, 120, 90, t)}<Scale x={200} y={188} w={150}>{done ? (y > 149 ? "30 N" : cut ? "" : "22 N") : "20 N without the ball"}</Scale><Line d={cut ? "M200 10V60" : `M200 10V${y - 14}`} color={INK} /><Ball x={200} y={y} r={14} size={12}>1 kg</Ball>{done && !cut && <Force at={[232, 104]} dir={90} len={28} color={GOOD} size={13}>2 N</Force>}</>;
      }}
    </Stage>
  ),
  "a-small-and-a-large-ball": (p) => (
    <Stage {...p} label="Two hot black balls of the same metal with the radii r and 2r" seconds={4} live height={176} answer="P 4 · Q 1/2 · R 1 · S 8">
      {(t) => <>{[[110, 24, 8, "r"], [270, 48, 16, "2r"]].map(([x, r, n, words]) => <g key={x}><circle cx={x} cy="86" r={r} fill={HOT} fillOpacity="0.35" stroke={HOT} strokeWidth="2.2" /><Note x={x} y={91} color={INK}>{words}</Note>{range(n).map((i) => { const a = (i / n) * TAU; const s = (t * 0.8) % 1; const [a1, a2] = [r + 6 + s * 16, r + 14 + s * 16]; return <Line key={i} d={`M${x + a1 * cos(a)} ${86 + a1 * sin(a)}L${x + a2 * cos(a)} ${86 + a2 * sin(a)}`} color={HOT} opacity={1 - s} />; })}</g>)}</>}
    </Stage>
  ),
  "water-in-a-spinning-glass": (p) => (
    <Stage {...p} label="A glass with a radius of 10 cm and a height of 30 cm, filled up to 15 cm, turns about its axis" seconds={5} height={206} answer="A, B, D: 20 cm between middle and wall">
      {(t, done) => {
        const s = done ? soft(clamp(t / 3.6)) : 0;
        const k = 5.6;
        const f = (x) => 188 - (15 - 10 * s + 20 * s * (x / 10) ** 2) * k;
        const pts = trace((x) => [200 + x * k, f(x)], -10, 10, 40);
        return <><path d={`${through(pts)}V188H${200 - 10 * k}Z`} fill={HOT} fillOpacity="0.18" /><Line d={through(pts)} color={HOT} /><Line d={`M${200 - 10 * k} ${188 - 30 * k}V188H${200 + 10 * k}V${188 - 30 * k}`} w={2.6} /><Line d="M200 10V200" color={SOFT} dash /><Line d={`M${200 - 10 * k - 14} ${188 - 15 * k}h${20 * k + 28}`} color={SOFT} dash /><Note x={284} y={188 - 15 * k + 5} at="start" size={13}>15 cm</Note><Note x={80} y={60} size={13}>20 rad/s</Note>{done && s === 1 && <><Note x={284} y={188 - 25 * k + 5} at="start" color={GOOD}>25 cm</Note><Note x={210} y={182} at="start" color={GOOD} size={13} clear>5 cm</Note></>}</>;
      }}
    </Stage>
  ),
  "the-rod-on-the-ground-of-the-pond": (p) => (
    <Stage {...p} label="A thin rod of 2 m is hinged to the ground of a pond that is 60 cm deep" seconds={3} height={190} answer="Part in the water: 2·√0.36 = 1.2 m, sin θ = 0.5: 30°">
      {(t, done) => {
        const a = rad(done ? 30 + 18 * cos(t * 3) * exp(-t * 0.9) : 55);
        return <><Water x={20} y={118} w={360} h={54} t={t} /><Line d="M20 172H380" w={2.6} /><Rod from={[130, 170]} to={[130 + 178 * cos(a), 170 - 178 * sin(a)]} color={HOT} /><Dot x={130} y={170} r={5} /><Size from={[60, 172]} to={[60, 118]} gap={-9}>60 cm</Size><Angle at={[130, 170]} from={0} to={done ? 30 : 55} r={34} color={done ? GOOD : undefined}>{done ? "" : "θ"}</Angle>{done && <Note x={186} y={160} at="start" color={GOOD} size={13}>30°</Note>}</>;
      }}
    </Stage>
  ),
  "halfway-is-not-halfway": (p) => (
    <Plot {...p} label="A hollow ball with the inner radius 1 cm at 100 °C and the outer radius 3 cm at 0 °C" x={[1, 3]} y={[0, 100]} zero={[1, 0]} names={["r (cm)", "°C"]} xt={p.done ? [1, [1.5, "1.5"], 3] : [1, 3]} yt={[50, 100]} box={[222, 26, 340, 144]} height={180} answer="T falls with 1/r: 50 °C where 1/r = 2/3, r = 1.5 cm" dots={[[1, 100], [3, 0]]} then={{ curves: [[(r) => 150 / r - 50]], drop: [[1.5, 50]], dots: [[1.5, 50, "", 0, 0, "start", GOOD]] }}>
      {(at, now, done) => <><circle cx="96" cy="90" r="78" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" /><circle cx="96" cy="90" r="26" stroke={HOT} strokeWidth="2.2" fill="var(--stage)" /><Note x={96} y={95} size={13} color={HOT}>100 °C</Note><Note x={160} y={172} at="start" size={13}>0 °C</Note>{done && <><circle cx="96" cy="90" r="39" stroke={GOOD} strokeWidth="2" strokeDasharray="4 5" /><Note x={96} y={144} color={GOOD} size={13}>50 °C</Note></>}</>}
    </Plot>
  ),
  "the-slider-in-the-soap-film": (p) => (
    <Stage {...p} label="A soap film in an upright frame. Its lower side is a light wire of 10 cm that can slide." seconds={3.4} height={200} answer="B and C: 2·0.03·0.1 = 6 mN at every length">
      {(t, done) => {
        const y = done ? mix(104, 150, soft(clamp(t / 2.6))) : 104;
        return <><rect x="140" y="26" width="120" height={y - 26} fill={HOT} fillOpacity="0.16" /><Line d="M140 188V26H260V188" w={4} /><Line d={`M130 ${y}H270`} color={INK} w={4} /><Line d={`M200 ${y}V${y + 12}`} color={INK} /><rect x="190" y={y + 12} width="20" height="16" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{[164, 236].map((x) => <Force key={x} at={[x, y]} dir={90} len={30} color={done ? GOOD : HOT} />)}<Note x={200} y={20} size={13}>10 cm</Note>{done && <Line d="M110 104H290" color={SOFT} dash />}</>;
      }}
    </Stage>
  ),
  "a-wooden-ball-dives": (p) => (
    <Stage {...p} label="A light ball falls from 1.25 m above a deep lake" seconds={4.6} height={206} answer="5 m/s in, 2.5 m/s² up: 2 s down and 2 s back, 4 s">
      {(t, done) => {
        const u = done ? min(4.5, t) - 0.5 : -0.5;
        const y = u < 0 ? 1.25 - 5 * (u + 0.5) ** 2 : -(5 * u - 1.25 * u * u);
        return <><Water x={20} y={50} w={360} h={152} t={t} /><Ball x={200} y={42 - y * 26} r={9} />{!done && <Size from={[232, 50]} to={[232, 10]} gap={9}>1.25 m</Size>}{done && u > 0 && <Note x={300} y={36} color={GOOD}>{min(4, u).toFixed(1)} s</Note>}{done && <Line d="M150 180H250" color={SOFT} dash />}</>;
      }}
    </Stage>
  ),
  "the-diver-who-cannot-come-back": (p) => (
    <Stage {...p} label="A small tube of glass hangs upside down in deep water, with some air inside" seconds={4} height={206} answer="It floats with 12 cm³ or more: 15·10/12.5, 2.5 m deep">
      {(t, done) => {
        const m = done ? 4 * clamp(t / 3.6) : 0.8;
        const air = 10 / (10 + m);
        const y = 34 + m * 25;
        return <><Water x={20} y={26} w={360} h={178} t={t} /><path d={`M184 ${y + 46}V${y + 8}Q184 ${y} 200 ${y}Q216 ${y} 216 ${y + 8}V${y + 46}`} stroke={INK} strokeWidth="3" /><path d={`M186 ${y + 44 * air ** 2}V${y + 8}Q186 ${y + 2} 200 ${y + 2}Q214 ${y + 2} 214 ${y + 8}V${y + 44 * air ** 2}Z`} fill="var(--stage)" /><Note x={234} y={y + 20} at="start" size={13}>{(15 * air).toFixed(1)} cm³ of air</Note>{done && <><Line d={`M30 ${34 + 62.5 + 24}H180`} color={GOOD} dash /><Note x={36} y={34 + 62.5 + 18} at="start" color={GOOD} size={13}>2.5 m</Note><Force at={[164, y + 30]} dir={m < 2.5 ? 90 : -90} len={26} color={m < 2.5 ? GOOD : HOT} /></>}</>;
      }}
    </Stage>
  ),
  "two-vessels-become-equal": (p) => (
    <Stage {...p} label="Two equal vessels joined at the bottom by a small hole. The water stands 80 cm higher in one of them." seconds={4.6} height={196} answer="√d falls evenly: t = 250·√(2·0.8/10) = 100 s">
      {(t, done) => {
        const s = done ? clamp(t / 4.2) : 0;
        const d = 100 * (1 - s) ** 2;
        return <><Water x={91} y={66 + (100 - d) / 2} w={98} h={114 - (100 - d) / 2} t={t} waves={0.7} /><Water x={211} y={166 - (100 - d) / 2} w={98} h={14 + (100 - d) / 2} t={t} waves={0.7} /><Line d="M90 24V180H310V24M190 24V166M210 24V166" w={2.4} /><Line d="M190 172H210" color={HOT} w={5} opacity="0.4" /><Size from={[330, 166 - (100 - d) / 2]} to={[330, 66 + (100 - d) / 2]} gap={-9}>{done ? "" : "80 cm"}</Size>{done && <Note x={350} y={36} color={GOOD}>{(100 * s).toFixed(0)} s</Note>}</>;
      }}
    </Stage>
  ),
  "the-water-clock": (p) => (
    <Stage {...p} label="A round vessel with a small hole in the bottom. Its level falls by the same amount every hour." seconds={5} height={200} answer="r⁴ grows with h: r = 10·(81/16)^¼ = 15 cm">
      {(t, done) => {
        const k = 1.9;
        const r = (h) => 5 * max(0, h) ** 0.25 * 3.2 * 1.9 * 0.95;
        const at = (h) => 182 - h * k;
        const level = done ? 81 * (1 - clamp(t / 4.6)) : 81;
        const side = (s, to) => trace((u) => [200 + s * r(to * u ** 4), at(to * u ** 4)], 0, 1, 40);
        return <><path d={through([...side(-1, level), ...side(1, level).reverse()], true)} fill={HOT} fillOpacity="0.18" /><Line d={through(side(-1, 86))} w={2.6} /><Line d={through(side(1, 86))} w={2.6} /><Line d={`M${200 - r(level)} ${at(level)}H${200 + r(level)}`} color={HOT} />{range(6).map((i) => <Line key={i} d={`M${200 + r(81 - i * 16) + 4} ${at(81 - i * 16)}h8`} color={SOFT} />)}<Size from={[106, 182]} to={[106, at(16)]} gap={9}>16 cm</Size><Note x={200} y={at(16) - 6} size={13}>10 cm</Note><Size from={[330, 182]} to={[330, at(81)]} gap={-9}>81 cm</Size>{done && <Note x={200} y={at(81) - 6} color={GOOD} size={13}>15 cm</Note>}</>;
      }}
    </Stage>
  ),
  "the-drop-that-grows": (p) => (
    <Stage {...p} label="A tiny drop falls through mist and takes up all of it on its way" seconds={4} height={206} answer="r grows with the way: a = g/7 = 1.43 m/s²">
      {(t, done) => {
        const s = done ? clamp(t / 3.8) ** 2 : 0.12;
        const y = 16 + 170 * s;
        const r = 2 + 18 * s;
        return <>{range(150).map((i) => { const [x, z] = [30 + abs(sin(i * 78.2 + 1) * 4375) % 340, 8 + abs(sin(i * 12.9) * 9143) % 190]; const wide = 2 + 18 * clamp((z - 16) / 170); return !(done && z < y && abs(x - 200) < wide) && <circle key={i} cx={x} cy={z} r="1.3" fill={LINE} opacity="0.6" />; })}<circle cx="200" cy={y} r={r} fill={HOT} fillOpacity="0.8" /></>;
      }}
    </Stage>
  ),
  "a-bar-that-gets-thicker": (p) => (
    <Stage {...p} label="A metal bar that gets thicker from left to right, and four graphs of the temperature: A a straight line; B steep at first, then gentle; C gentle at first, then steep; D with a level part in the middle" height={212} answer="B: the same heat needs a steeper fall where it is thin">
      {(t, done) => {
        const f = { A: (x) => 1 - x, B: (x) => 1 - log(1 + 5 * x) / log(6), C: (x) => 1 - (Math.pow(6, x) - 1) / 5, D: (x) => (x < 0.3 ? 1 - (x / 0.3) * 0.5 : x < 0.7 ? 0.5 : 0.5 - ((x - 0.7) / 0.3) * 0.5) };
        return <><path d="M80 44L320 24V74L80 54Z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={70} y={54} at="end" size={13} color={HOT}>100 °C</Note><Note x={330} y={54} at="start" size={13}>0 °C</Note>{["A", "B", "C", "D"].map((name, i) => { const x0 = 26 + i * 94; const good = done && name === "B"; return <g key={name}><Line d={`M${x0} 110V190H${x0 + 74}`} color={LINE} w={1.6} /><Line d={through(trace((x) => [x0 + x * 70, 190 - 70 * f[name](x)], 0, 1, 50))} color={good ? GOOD : HOT} w={2.4} /><Note x={x0 + 52} y={122} color={good ? GOOD : INK}>{name}</Note></g>; })}</>;
      }}
    </Stage>
  ),
};

import { Arrow, Dot, Floor, Line, Note, Ring } from "../kit";
import { Field, Force, Size, Wall } from "../things";
import { Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, range, through, trace } from "../math";

const { sin, cos, PI, abs, max, min } = Math;
/** A wave in space that runs to the right: the electric field up and, with `b`, the magnetic field towards the viewer. */
const wave = (t, { b, x0 = 30, x1 = 370, y = 95, a = 50, k = TAU / 130, both = true }) => {
  const e = (x) => a * sin(k * (x - x0) - t * 3);
  return <><Arrow from={[x0 - 10, y]} to={[x1 + 14, y]} color={LINE} w={1.5} />{range(Math.floor((x1 - x0) / 16)).map((i) => { const x = x0 + 8 + i * 16; return <g key={i}>{both && <Line d={`M${x} ${y}V${y - e(x)}`} color={HOT} w={1.2} />}{b && <Line d={`M${x} ${y}l${-e(x) * 0.42} ${e(x) * 0.42}`} color={INK} w={1.2} />}</g>; })}{both && <Line d={through(trace((x) => [x, y - e(x)], x0, x1, 120))} color={HOT} />}{b && <Line d={through(trace((x) => [x - e(x) * 0.42, y + e(x) * 0.42], x0, x1, 120))} color={INK} />}</>;
};
/** A short piece of a wave as a ray of light. */
const ray = (x, y, l, k, color = HOT, a = 6) => <Line d={through(trace((v) => [x + v, y + a * sin(v * k) * sin((v / l) * PI)], 0, l, 60))} color={color} />;
const lamp = (x, y, on = 1) => <g><circle cx={x} cy={y} r="26" fill={HOT} opacity={0.2 * on} /><circle cx={x} cy={y} r="11" fill={HOT} fillOpacity={0.8 * on} stroke={HOT} strokeWidth="2" /></g>;
const star = (x, y, r) => <><circle cx={x} cy={y} r={r * 1.5} fill={HOT} opacity="0.18" /><circle cx={x} cy={y} r={r} fill={HOT} /></>;

export default {
  "who-is-first": (p) => (
    <Stage {...p} label="A star sends out radio waves, visible light and gamma rays at the same moment. A satellite waits far away." seconds={4} height={176} answer="In empty space all of them run with c">
      {(t, done) => { const x = 70 + (done ? min(1, t / 3.6) * 200 : 0); return <>{star(34, 88, 16)}{[["radio", 0.12, 40], ["light", 0.4, 88], ["gamma", 1.1, 136]].map(([name, k, y]) => <g key={name}>{ray(x, y, 56, k)}<Note x={x + 28} y={y - 14} size={13}>{name}</Note></g>)}<path d="M352 80h16v18h-16zM334 82h14v14h-14zM372 82h14v14h-14z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done && t > 3.6 && <Line d="M328 20V160" color={GOOD} dash />}</>; }}
    </Stage>
  ),
  "the-weak-partner": (p) => (
    <Stage {...p} label="A light wave whose electric field has an amplitude of 60 V/m" seconds={4} live height={190} answer="B = E/c = 60/(3·10⁸) = 0.2 µT">
      {(t, done) => <>{wave(t, { b: done })}<Note x={62} y={28} at="start" color={HOT}>E, 60 V/m</Note>{done && <Note x={300} y={166} color={INK}>B, 0.2 µT</Note>}</>}
    </Stage>
  ),
  "a-radio-station": (p) => (
    <Stage {...p} label="An antenna that sends radio waves of 100 MHz" seconds={4} live height={190} answer="λ = 3 m, a quarter of it is 75 cm">
      {(t, done) => { const l = 160; const y = (x) => 90 - 46 * sin((x / l) * TAU - t * 4); return <><Floor y={170} from={14} to={140} /><Line d="M60 170V70" color={INK} w={4} /><Dot x={60} y={68} r={5} color={HOT} />{range(3).map((i) => <path key={i} d={`M${72 + i * 9} ${56 - i * 6}a${20 + i * 9} ${20 + i * 9} 0 0 1 0 ${24 + i * 12}`} stroke={HOT} strokeWidth="1.8" opacity={0.3 + 0.7 * abs(sin(t * 3 - i))} />)}<Line d={through(trace((x) => [130 + x, y(x)], 0, 250, 100))} color={HOT} />{done ? <><Size from={[150, 156]} to={[310, 156]} gap={-13}>3 m</Size><Size from={[92, 168]} to={[92, 70]} gap={-6} color={GOOD}>75 cm</Size></> : <Note x={42} y={124} at="end" color={INK}>¼ λ</Note>}</>; }}
    </Stage>
  ),
  "a-field-grows-between-round-plates": (p) => (
    <Stage {...p} label="Two round plates with a radius of 10 cm. The electric field between them grows." seconds={3} height={186} answer="ε₀·πr²·dE/dt = 0.28 A">
      {(t, done) => { const s = done ? 0.25 + 0.75 * clamp(t / 2.6) : 0.35; return <>{[[40, HOT], [146, INK]].map(([y, c]) => <ellipse key={y} cx="190" cy={y} rx="110" ry="20" stroke={c} strokeWidth="2.6" fill="var(--bg-tertiary)" />)}{range(7).map((i) => <Arrow key={i} from={[106 + i * 28, 62]} to={[106 + i * 28, 124]} color={done ? GOOD : HOT} w={0.8 + 3 * s} />)}<Line d="M190 40H300" color={SOFT} dash /><Note x={250} y={34} size={13}>10 cm</Note><Line d="M190 20V4M190 166V182" /></>; }}
    </Stage>
  ),
  "which-way-does-the-magnetic-field-point": (p) => (
    <Stage {...p} label="A wave moves along +x, its electric field points along +y" height={190} answer="E × B points along +x, so B points along +z">
      {(t, done) => { const [x, y] = [170, 120]; return <><Arrow from={[x, y]} to={[x + 160, y]} color={LINE} w={1.6} /><Arrow from={[x, y]} to={[x, 16]} color={LINE} w={1.6} /><Arrow from={[x, y]} to={[x - 74, y + 60]} color={LINE} w={1.6} /><Note x={x + 168} y={y + 5} at="start">x</Note><Note x={x + 12} y={24} at="start">y</Note><Note x={x - 84} y={y + 66} at="end">z</Note><Force at={[x, y]} dir={90} len={72} color={HOT} w={4}><tspan dx="-18" dy="12">E</tspan></Force><Force at={[x, y]} dir={0} len={96} color={INK} w={3} dy={-16} dx={-24}>c</Force>{done && <><Line d={`M${x} ${y}L${x - 46} ${y + 37}`} color={GOOD} w={4} /><Arrow from={[x - 40, y + 32]} to={[x - 52, y + 42]} color={GOOD} w={4} /><Note x={x - 34} y={y + 50} at="start" color={GOOD}>B</Note></>}</>; }}
    </Stage>
  ),
  "light-of-a-lamp": (p) => (
    <Stage {...p} label="A small lamp sends 5 watts of visible light evenly to all sides" seconds={4} live height={200} answer="5 W on 4π·5² = 314 m²: 15.9 mW/m²">
      {(t) => <>{range(4).map((i) => { const s = (t / 2 + i / 4) % 1; return <Ring key={i} x={190} y={100} r={14 + 84 * s} color={HOT} w={2.4 - 1.8 * s} opacity={1 - 0.8 * s} />; })}<Ring x={190} y={100} r={96} color={LINE} dash />{lamp(190, 100)}<Line d="M190 100H286" color={LINE} w={1.5} /><Note x={244} y={92} color={INK} clear>5 m</Note></>}
    </Stage>
  ),
  "slow-waves-and-fast-electrons": (p) => (
    <Stage {...p} label="Fast electrons hit a metal and are stopped there" seconds={4} live height={186} answer="I true. II false: microwaves are far below ultraviolet">
      {(t, done) => { const s = (t * 0.9) % 1; return <><path d="M40 24H250Q264 24 264 38V84Q264 98 250 98H40Q26 98 26 84V38Q26 24 40 24Z" stroke={LINE} strokeWidth="2.2" /><Line d="M46 46V76" color={INK} w={5} /><path d="M236 40L250 82H236Z" fill={INK} />{range(4).map((i) => { const u = (s + i / 4) % 1; return <Dot key={i} x={52 + 186 * u ** 1.6} y={54 + i * 5} r={3} color={HOT} />; })}{range(2).map((i) => { const u = (s + i / 2) % 1; return <g key={i} transform={`translate(${240 + 26 * u} ${86 + 40 * u}) rotate(${56 + i * 14})`} opacity={1 - u}>{ray(0, 0, 44, 0.7, INK, 5)}</g>; })}<Note x={150} y={16} size={13}>an X-ray tube</Note>{["radio", "micro", "infrared", "light", "UV", "X"].map((name, i) => <Note key={name} x={34 + i * 66} y={170} size={13} color={done && (i === 1 || i === 4) ? GOOD : undefined}>{name}</Note>)}<Arrow from={[18, 150]} to={[386, 150]} color={LINE} w={1.5} /><Note x={386} y={142} at="end" size={12}>frequency</Note></>; }}
    </Stage>
  ),
  "a-field-between-the-plates": (p) => (
    <Stage {...p} label="Between two round plates of 10 cm radius, seen along the axis. A point is 5 cm from the axis." seconds={3} height={200} answer="A quarter of the area: µ₀·1 A/(2π·0.05 m) = 4 µT">
      {(t, done) => { const [x, y] = [200, 100]; const a = done ? t * 1.6 : 0; return <><Ring x={x} y={y} r={90} color={INK} w={3} /><Field x={x - 84} y={y - 84} w={168} h={168} nx={7} ny={7} out color={HOT} /><Ring x={x} y={y} r={45} color={done ? GOOD : LINE} dash={!done} w={done ? 2.6 : 1.8} />{done && range(3).map((i) => { const b = a + (i * TAU) / 3; return <Arrow key={i} from={[x + 45 * cos(b - 0.24), y - 45 * sin(b - 0.24)]} to={[x + 45 * cos(b), y - 45 * sin(b)]} color={GOOD} />; })}<Line d={`M${x} ${y}H${x + 45}`} color={LINE} /><Dot x={x + 45} y={y} r={4.5} color={INK} /><Note x={x + 22} y={y - 8} size={13} clear>5 cm</Note><Note x={320} y={40} size={13}>4 A in all</Note></>; }}
    </Stage>
  ),
  "where-do-they-come-from": (p) => (
    <Stage {...p} label="Five sources: 1 a nucleus, 2 a vibrating molecule, 3 an antenna, 4 electrons stopped in a metal, 5 outer electrons" seconds={4} live height={170} answer="Radio 3, infrared 2, X-rays 4, gamma 1">
      {(t, done) => { const s = (t * 0.7) % 1; return <>{["gamma", "infrared", "radio", "X-rays", ""].map((name, i) => <g key={i}><rect x={8 + i * 78} y="20" width="72" height="96" rx="4" stroke={SOFT} strokeWidth="1.6" /><Note x={16 + i * 78} y={36} at="start" size={13} color={INK}>{i + 1}</Note>{done && name && <Note x={44 + i * 78} y={138} color={GOOD} size={13}>{name}</Note>}</g>)}{range(7).map((i) => <circle key={i} cx={44 + (i ? 10 * cos(i * 1.05) : 0)} cy={72 + (i ? 10 * sin(i * 1.05) : 0)} r="6" fill={i % 2 ? HOT : LINE} />)}<Line d={`M${108 - 4 * sin(t * 12)} 72H${136 + 4 * sin(t * 12)}`} /><circle cx={106 - 4 * sin(t * 12)} cy="72" r="8" fill={HOT} /><circle cx={138 + 4 * sin(t * 12)} cy="72" r="8" fill={INK} /><Line d="M200 104V52" color={INK} w={4} /><Dot x={200} y={78 - 20 * sin(t * 7)} r={4} color={HOT} /><path d="M296 48L308 100H296Z" fill={INK} /><Dot x={248 + 46 * min(1, s * 1.6)} y={74} r={4} color={HOT} /><Ring x={356} y={72} r={12} color={LINE} w={1.5} /><Ring x={356} y={72} r={24} color={LINE} w={1.5} /><Dot x={356} y={72} r={4} color={HOT} /><Dot x={356 + (s < 0.5 ? 24 : 12) * cos(t * 3)} y={72 + (s < 0.5 ? 24 : 12) * sin(t * 3)} r={3.4} /></>; }}
    </Stage>
  ),
  "light-in-glass": (p) => (
    <Stage {...p} label="A wave comes from the air into a clear material" seconds={4} live height={180} answer="v = c/1.5, and E = v·B = 600 V/m">
      {(t, done) => { const y = (x) => 88 - 38 * (x < 180 ? sin((x - 180) * (TAU / 96) - t * 4) : 0.8 * sin((x - 180) * (TAU / 64) - t * 4)); return <><rect x="180" y="20" width="204" height="136" fill={HOT} fillOpacity="0.09" stroke={LINE} strokeWidth="2" /><Line d={through(trace((x) => [x, y(x)], 16, 384, 200))} color={HOT} /><Note x={90} y={34}>air</Note><Note x={286} y={36}>ε = 2.25</Note><Note x={286} y={148} color={INK}>B = 3 µT</Note>{done && <Note x={286} y={56} color={GOOD}>v = 2·10⁸ m/s</Note>}</>; }}
    </Stage>
  ),
  "a-flash-on-a-mirror": (p) => (
    <Stage {...p} label="A flash of light with 30 J falls on a mirror of 1 g that hangs at rest" seconds={4} height={190} answer="p = 2E/c = 2·10⁻⁷ = m·v: 0.2 mm/s">
      {(t, done) => { const hit = 1.6; const a = done && t > hit ? 0.12 * sin((t - hit) * 1.4) : 0; const x = done ? (t < hit ? mix(20, 214, t / hit) : mix(214, 20, clamp((t - hit) / hit))) : 40; return <><Wall x={280} y={16} w={70} /><g transform={`rotate(${(-a * 180) / PI} 280 16)`}><Line d="M280 16V84" color={INK} /><rect x="274" y="84" width="12" height="66" rx="2" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /></g><g>{ray(x, 116, 60, 0.42, HOT, 9)}</g>{!done && <Force at={[110, 116]} dir={0} len={36} color={INK} />}<Note x={74} y={90} color={HOT}>30 J</Note><Note x={306} y={122} at="start" color={INK}>1 g</Note></>; }}
    </Stage>
  ),
  "statements-about-a-wave": (p) => (
    <Stage {...p} label="An electromagnetic wave in empty space" seconds={4} live height={190} answer="Both highest together, both the same energy: P and S">
      {(t, done) => <>{wave(t, { b: done })}<Note x={40} y={28} at="start" color={HOT}>E</Note>{done && <Note x={360} y={166} color={INK}>B</Note>}</>}
    </Stage>
  ),
  "an-alternating-voltage-on-a-capacitor": (p) => (
    <Stage {...p} label="Two plates 1 mm apart on an alternating voltage of 200 V" seconds={4} live height={180} answer="C·ω·V = 88.5 pF·10⁶·200 V = 17.7 mA">
      {(t, done) => { const e = sin(t * 2.6); return <><Line d="M200 40V14H60V74M200 124V156H60V104" /><Line d="M120 44H280" color={HOT} w={6} /><Line d="M120 122H280" color={INK} w={6} />{range(6).map((i) => <Force key={i} at={[138 + i * 25, e > 0 ? 50 : 116]} dir={e > 0 ? -90 : 90} len={58 * abs(e)} color={done ? GOOD : HOT} />)}<circle cx="60" cy="89" r="15" fill="var(--stage)" stroke={LINE} strokeWidth="2" /><path d="M52 89q4 -9 8 0q4 9 8 0" stroke={HOT} strokeWidth="2" /><Note x={82} y={94} at="start">200 V</Note><Size from={[300, 122]} to={[300, 44]} gap={-9}>1 mm</Size></>; }}
    </Stage>
  ),
  "a-flashlight-on-the-earth": (p) => (
    <Stage {...p} label="A laser beam of 1 W spreads so that its radius grows by 1 mm for each metre" seconds={4} live height={170} answer="1 W on π·(0.1 m)² = 31.8 W/m²: E = 155 V/m">
      {(t) => <><rect x="16" y="70" width="50" height="24" rx="3" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><path d="M66 82L340 34V130Z" fill={HOT} fillOpacity="0.18" />{range(6).map((i) => { const s = (t * 0.35 + i / 6) % 1; return <ellipse key={i} cx={66 + 274 * s} cy="82" rx={2 + 5 * s} ry={2 + 46 * s} stroke={HOT} strokeWidth="1.8" opacity={1 - 0.6 * s} />; })}<ellipse cx="340" cy="82" rx="8" ry="48" stroke={INK} strokeWidth="2.2" /><Note x={41} y={114}>1 W</Note><Size from={[66, 150]} to={[340, 150]} gap={-13}>100 m</Size><Note x={356} y={62} at="start" size={13}>10 cm</Note><Line d="M340 82V34" color={INK} w={1.5} /></>}
    </Stage>
  ),
  "a-wave-at-an-angle": (p) => (
    <Stage {...p} label="A plane wave with the parts 3 along x and 4 along y" seconds={4} height={206} answer="k = 5·10⁶ at 53°: ω = 1.5·10¹⁵. Only A">
      {(t, done) => { const [ux, uy] = [0.6, -0.8]; const [x0, y0] = [130, 176]; return <><Arrow from={[40, y0]} to={[380, y0]} color={LINE} w={1.5} /><Arrow from={[x0, 200]} to={[x0, 10]} color={LINE} w={1.5} /><Note x={376} y={y0 - 8} at="end">x</Note><Note x={x0 + 9} y={18} at="start">y</Note>{done && range(6).map((i) => { const d = ((t * 26 + i * 30) % 180) + 6; const [x, y] = [x0 + d * ux, y0 + d * uy]; return <Line key={i} d={`M${x - 46 * 0.8} ${y - 46 * 0.6}L${x + 46 * 0.8} ${y + 46 * 0.6}`} color={HOT} w={1.8} opacity={0.8} />; })}<Line d={`M${x0} ${y0}h54v-72`} color={LINE} dash /><Note x={x0 + 27} y={y0 + 18} size={13}>3</Note><Note x={x0 + 64} y={y0 - 32} at="start" size={13}>4</Note><Arrow from={[x0, y0]} to={[x0 + (done ? 92 : 54), y0 - (done ? 122.7 : 72)]} color={done ? GOOD : INK} w={3} /></>; }}
    </Stage>
  ),
  "sailing-with-sunlight": (p) => (
    <Stage {...p} label="A space probe of 100 kg with a sail that reflects all sunlight" seconds={4} height={186} answer="2IA/c = 0.09 N, so A = 10000 m²">
      {(t, done) => { const x = done ? 210 + 5 * t * t : 210; return <>{star(20, 92, 26)}{range(5).map((i) => { const s = done ? (t * 0.8 + i * 0.2) % 1 : 0.55; const y = 40 + i * 26; const [a, b] = [60, x - 8]; const u = s < 0.5 ? mix(a, b, s * 2) : mix(b, a, (s - 0.5) * 2); return done ? <g key={i} opacity={s < 0.5 ? 1 : 0.5}>{ray(max(a, u - 22), y, 24, 0.7, HOT, 5)}</g> : <Arrow key={i} from={[70, y]} to={[150, y]} color={HOT} w={1.6} />; })}<path d={`M${x} 24Q${x + 14} 92 ${x} 160`} stroke={INK} strokeWidth="4" /><Line d={`M${x} 24L${x + 56} 92L${x} 160M${x + 7} 92H${x + 56}`} color={LINE} w={1.5} /><rect x={x + 54} y="82" width="24" height="20" rx="3" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done && x < 290 && <Force at={[x + 80, 92]} dir={0} len={34} color={GOOD} />}</>; }}
    </Stage>
  ),
  "energy-from-the-side": (p) => (
    <Stage {...p} label="A straight wire with 10 A. The voltage falls by 0.5 V on each metre." seconds={4} live height={186} answer="E·B/µ₀ = 0.5·2 mT/µ₀ = 796 W/m², inwards">
      {(t, done) => <><rect x="20" y="70" width="360" height="42" rx="21" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" />{range(9).map((i) => <Dot key={i} x={30 + ((t * 30 + i * 40) % 344)} y={91} r={3} color={HOT} />)}<Force at={[150, 91]} dir={0} len={0} />{done ? range(8).map((i) => { const s = (t * 0.8 + i * 0.13) % 1; const x = 50 + i * 43; return <g key={i}><Arrow from={[x, 18 + 20 * s]} to={[x, 42 + 20 * s]} color={GOOD} /><Arrow from={[x, 164 - 20 * s]} to={[x, 140 - 20 * s]} color={GOOD} /></g>; }) : <><Arrow from={[150, 52]} to={[230, 52]} color={HOT} /><Note x={240} y={57} at="start" color={HOT}>E, 0.5 V/m</Note><path d="M96 70A10 21 0 0 0 96 112" stroke={INK} strokeWidth="2.6" /><Note x={96} y={134} color={INK}>B</Note></>}</>}
    </Stage>
  ),
  "half-of-the-capacitor": (p) => (
    <Stage {...p} label="A capacitor whose left half is filled with a material, the right half holds air. It is charged with 8 A." seconds={4} height={186} answer="Shared like 3 : 1, so 2 A go through the air">
      {(t, done) => <><rect x="100" y="54" width="100" height="78" fill={HOT} fillOpacity="0.16" /><Line d="M100 50H300" color={HOT} w={6} /><Line d="M100 136H300" color={INK} w={6} /><Line d="M200 48V14M200 138V174" /><Note x={216} y={30} at="start" color={INK}>8 A</Note>{done ? <>{range(8).map((i) => { const [x, c] = i < 6 ? [110 + i * 16, 1] : [226 + (i - 6) * 46, 0]; const s = (t * 0.7 + i * 0.3) % 1; return <Arrow key={i} from={[x, 56 + 48 * s]} to={[x, 80 + 48 * s]} color={c ? HOT : GOOD} />; })}<Note x={88} y={98} at="end" color={HOT}>6 A</Note><Note x={312} y={98} at="start" color={GOOD}>2 A</Note></> : <><Note x={150} y={98} color={INK}>ε = 3</Note><Note x={250} y={98}>air</Note></>}</>}
    </Stage>
  ),
  "a-standing-wave-of-microwaves": (p) => (
    <Stage {...p} label="Microwaves of 10 cm wavelength fall straight on a metal plate" seconds={5} height={190} answer="E: zero at 0 and 5 cm, double at 2.5 cm. All four">
      {(t, done) => { const X = 340; const k = 24; const lam = 10 * k; const w = t * 5; return <><rect x={X} y="16" width="14" height="150" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done ? <><Line d={through(trace((x) => [X - x, 92 - 60 * sin((x / lam) * TAU) * sin(w)], 0, 310, 140))} color={HOT} w={2.8} /><Line d={through(trace((x) => [X - x, 92 - 60 * sin((x / lam) * TAU)], 0, 310, 140))} color={SOFT} dash /><Line d={through(trace((x) => [X - x, 92 + 60 * sin((x / lam) * TAU)], 0, 310, 140))} color={SOFT} dash />{[0, 5, 10].map((c) => <Dot key={c} x={X - c * k} y={92} r={4.5} color={GOOD} />)}</> : <><Line d={through(trace((x) => [X - x, 92 - 30 * sin((x / lam) * TAU)], 0, 310, 140))} color={HOT} /><Arrow from={[60, 30]} to={[120, 30]} color={INK} /></>}{[2.5, 5, 7.5, 10].map((c) => <g key={c}><Line d={`M${X - c * k} 164v8`} color={LINE} /><Note x={X - c * k} y={186} size={13}>{c}</Note></g>)}<Note x={30} y={186} at="start" size={13}>cm</Note></>; }}
    </Stage>
  ),
  "dust-that-the-sun-blows-away": (p) => (
    <Stage {...p} label="A round grain of dust near the Sun, pulled by gravity and pushed by light" seconds={4} height={176} answer="r = 3L/(16πcρGM) = 0.284 µm">
      {(t, done) => { const x = done ? 200 + 6 * t * t : 200; return <>{star(20, 88, 40)}{range(5).map((i) => { const s = done ? (t * 0.7 + i * 0.2) % 1 : 0.4; return <g key={i} opacity={0.8}>{ray(72 + s * 90, 44 + i * 22, 22, 0.7, HOT, 4)}</g>; })}<circle cx={x} cy="88" r="13" fill={LINE} stroke={INK} strokeWidth="2" /><Force at={[x - 15, 88]} dir={180} len={34} color={INK} /><Force at={[x + 15, 88]} dir={0} len={done ? 48 : 34} color={done ? GOOD : HOT} /><Note x={x} y={64}>r = ?</Note></>; }}
    </Stage>
  ),
  "light-pushes-a-mirror-at-full-speed": (p) => (
    <Stage {...p} label="A mirror flies away from a lamp at 1% of the speed of light" seconds={4} height={176} answer="600·1.01/0.99 = 612 nm">
      {(t, done) => { const u = done ? (t / 3.8) * 2 : 0; const x = 250 + 40 * u; const s = u < 1 ? u : 2 - u; const at = u < 1 ? mix(60, 226, s) : mix(60, 226, s); return <>{lamp(36, 88)}<rect x={x} y="30" width="9" height="116" rx="2" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Force at={[x + 14, 40]} dir={0} len={34} color={INK} />{done ? u < 1 ? ray(at, 80, 60, 0.72, HOT, 9) : ray(at, 100, 66, 0.6, GOOD, 9) : ray(80, 88, 60, 0.72, HOT, 9)}<Note x={done && u > 1 ? 150 : 110} y={u > 1 ? 136 : 62} color={u > 1 ? GOOD : HOT}>{u > 1 ? "612 nm" : "600 nm"}</Note></>; }}
    </Stage>
  ),
  "reading-a-wave": (p) => (
    <Stage {...p} label="A light wave runs through a clear material" seconds={4} live height={160} answer="v = 6·10¹⁵/3·10⁷ = 2·10⁸ m/s: n = 3/2">
      {(t, done) => { const l = done ? 40 : 50; return <><rect x="110" y="24" width="180" height="104" fill="#6fa8dc" fillOpacity="0.16" stroke={LINE} strokeWidth="1.8" /><Line d="M20 76H384" w={1.3} /><Line d={through(trace((x) => [x, 76 - 32 * Math.sin((x < 110 ? (x - 110) / 60 : x < 290 ? (x - 110) / l : 180 / l + (x - 290) / 60) * TAU - (t % 4) * TAU)], 20, 372, 240))} color={HOT} w={2.4} /><Note x={200} y={146}>clear material</Note>{done && <><Note x={200} y={17} color={GOOD}>2 · 10⁸ m/s</Note><Note x={336} y={30} size={13}>3 · 10⁸ m/s</Note></>}</>; }}
    </Stage>
  ),
  "the-field-in-a-laser-beam": (p) => (
    <Stage {...p} label="A laser beam falls on a square metre; 1.33 kW arrive" seconds={4} live height={160} answer="I = ½ε₀cE₀²: E₀ = √(2I/ε₀c) = 1000 V/m">
      {(t, done) => <><rect x="20" y="56" width="70" height="40" rx="5" stroke={LINE} strokeWidth="2.4" /><Note x={55} y={81}>laser</Note><rect x="90" y="62" width="232" height="28" fill={HOT} fillOpacity="0.14" /><Line d={through(trace((x) => [x, 76 - 34 * Math.sin((x - 90) / 29 * TAU - (t % 4) * TAU)], 90, 322, 200))} color={HOT} w={2.2} /><rect x="322" y="34" width="9" height="84" fill={LINE} /><Note x={340} y={80} at="start" color={INK} size={13}>1.33</Note><Note x={340} y={97} at="start" color={INK} size={13}>kW/m²</Note>{done && <><Line d="M110 42H300M110 76H300" dash w={1.4} /><Arrow from={[206, 76]} to={[206, 42]} color={GOOD} /><Note x={206} y={32} color={GOOD}>1000 V/m</Note></>}</>}
    </Stage>
  ),
  "how-strong-is-sunlight": (p) => (
    <Stage {...p} label="A wave with the amplitude 100 V/m runs through a cube with the side 1 m" seconds={4} live height={176} answer="½ε₀E₀² = ½ · 8.85·10⁻¹² · 10⁴ = 44.3 nJ">
      {(t, done) => <><path d="M140 60H250V160H140ZM140 60L172 30H282V130L250 160M250 60L282 30" stroke={LINE} strokeWidth="1.8" /><Line d={through(trace((x) => [x, 96 - 30 * Math.sin((x - 30) / 72 * TAU - (t % 4) * TAU)], 30, 376, 200))} color={HOT} w={2.4} /><Note x={195} y={176} size={13}>1 m</Note><Note x={34} y={42} at="start" color={HOT}>100 V/m</Note>{done && <Note x={300} y={42} at="start" color={GOOD} size={17}>44.3 nJ</Note>}</>}
    </Stage>
  ),
};

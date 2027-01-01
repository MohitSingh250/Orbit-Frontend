import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Angle, Force, Size, Tree, Water } from "../things";
import { Eye, Fringes, Lens, Mirror, Ray, Screen, Slits, Source, Thing } from "../light";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, bend, bounce, clamp, mix, rad, range, soft, through, trace } from "../math";

const { sin, cos, tan, PI, sqrt, asin, atan2, abs, max, min, exp } = Math;
const axis = (y = 98, from = 14, to = 386) => <Line d={`M${from} ${y}H${to}`} color={SOFT} dash />;
/** The brightness behind one slit; fringes are 1 apart, the first dark place is at 5. */
const band = (x) => (abs(x) < 0.01 ? 1 : (sin((PI * x) / 5) / ((PI * x) / 5)) ** 2);
/** The way of a level ray that enters a round drop of index `n` at the height `b` (in radii), with one reflection inside. */
const drop = (b, n) => {
  const p1 = [-sqrt(1 - b * b), -b];
  let d = bend([1, 0], p1, 1 / n);
  const go = (p, v) => { const s = -2 * (p[0] * v[0] + p[1] * v[1]); return [p[0] + s * v[0], p[1] + s * v[1]]; };
  const p2 = go(p1, d);
  d = bounce(d, [-p2[0], -p2[1]]);
  const p3 = go(p2, d);
  const out = bend(d, [-p3[0], -p3[1]], n);
  return { points: [p1, p2, p3], out };
};

export default {
  "half-of-the-lens-is-covered": (p) => (
    <Stage {...p} label="A lens throws a sharp image of a tree on a screen. Its upper half is covered with black paper." seconds={3.4} height={196} answer="Every point still sends light through the lower half">
      {(t, done) => { const s = done ? soft(clamp(t / 1.4)) : 0; const bright = 1 - 0.55 * s; return <>{axis()}<Tree x={50} y={98} h={54} color={INK} />{[[-36, s], [0, 0], [36, 0]].map(([v, off]) => off < 0.6 && <g key={v} opacity={0.8}><Ray points={[[50, 44], [190, 98 + v]]} w={1.4} /><Ray points={[[190, 98 + v], [340, 156]]} w={1.4} /></g>)}<Lens x={190} y={98} h={66} /><g opacity={bright}><g transform="translate(340 98) scale(1 -1)"><Tree x={0} y={0} h={58} color={HOT} /></g></g><Screen x={352} y={98} h={80} />{done && <rect x="178" y={-62 + 90 * s} width="9" height="68" fill={INK} stroke={LINE} strokeWidth="1.5" />}</>; }}
    </Stage>
  ),
  "a-coin-in-the-water": (p) => (
    <Stage {...p} label="A coin lies 12 cm deep in water and is seen from straight above" height={206} answer="12 cm / (4/3) = 9 cm">
      {(t, done) => { const k = 9; const y = 66; const b = 12 * k; return <><Water x={40} y={y} w={320} h={132} waves={0.6} /><Line d="M40 40V198H360V40" w={2.4} /><Eye x={200} y={18} turn={-90} />{done && [-1, 1].map((s) => <g key={s}><Line d={`M200 ${y + b}L${200 + s * 22} ${y}L${200 + s * 34} ${y - 40}`} color={HOT} w={1.6} /><Line d={`M${200 + s * 22} ${y}L200 ${y + 9 * k}`} color={GOOD} w={1.4} dash /></g>)}<ellipse cx="200" cy={y + b} rx="17" ry="5" stroke={INK} strokeWidth="2.4" fill="var(--bg-tertiary)" />{done && <ellipse cx="200" cy={y + 9 * k} rx="17" ry="5" stroke={GOOD} strokeWidth="2" strokeDasharray="4 4" />}<Size from={[110, y + b]} to={[110, y]} gap={9}>12 cm</Size>{done && <Size from={[286, y + 9 * k]} to={[286, y]} gap={-9} color={GOOD}>9 cm</Size>}</>; }}
    </Stage>
  ),
  "the-light-spot-on-the-wall": (p) => (
    <Stage {...p} label="A beam falls on a small mirror and returns to a wall 10 m away. Then the mirror is turned by 5 degrees." seconds={3.4} height={186} answer="The beam turns by 10°: 10·tan 10° = 1.76 m">
      {(t, done) => { const a = done ? 5 * soft(clamp((t - 0.4) / 2.2)) : 0; const y = 130; const up = 290 * tan(rad(2 * a)) * 1.7; return <><Line d="M40 12V172" color={INK} w={4} /><g transform={`rotate(${a * 1.7} 330 ${y})`}><Line d={`M330 ${y - 26}V${y + 26}`} color={INK} w={4} /><Line d={range(4).map((i) => `M333 ${y - 20 + i * 12}l7 6`).join("")} color={SOFT} w={1.5} /></g><Ray points={[[44, y], [328, y]]} />{a > 0.1 && <Ray points={[[328, y], [44, y - up]]} color={GOOD} />}<Source x={42} y={y - up} r={4} color={done ? GOOD : HOT} /><Size from={[44, 164]} to={[326, 164]} gap={-3}>10 m</Size>{a === 5 && <Size from={[60, y]} to={[60, y - up]} gap={-9} color={GOOD}>1.76 m</Size>}{done && <Note x={352} y={y + 5} at="start" color={INK}>5°</Note>}</>; }}
    </Stage>
  ),
  "fringes-in-another-colour": (p) => (
    <Stage {...p} label="Twelve bright fringes with light of 600 nm on a piece of the screen" height={166} answer="12·600 = 18·400">
      {(t, done) => <><Note x={30} y={26} at="start" color={INK}>600 nm: 12 fringes</Note><Fringes x={30} y={36} w={340} h={34} f={(v) => sin(v * 12 * PI) ** 2} n={200} /><Note x={30} y={106} at="start" color={done ? GOOD : INK}>400 nm: {done ? "18 fringes" : "?"}</Note>{done ? <Fringes x={30} y={116} w={340} h={34} f={(v) => sin(v * 18 * PI) ** 2} n={240} color={GOOD} /> : <rect x="30" y="116" width="340" height="34" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />}</>}
    </Stage>
  ),
  "as-much-bending-as-opening": (p) => (
    <Stage {...p} label="A light ray goes through a glass prism with n = √3" height={200} answer="sin A = √3·sin(A/2), so cos(A/2) = √3/2: 60°">
      {(t, done) => { const A = done ? 60 : 48; const h = 140; const half = h * tan(rad(A / 2)); const y = 110; const x1 = 200 - (y - 30) * tan(rad(A / 2)); const x2 = 400 - x1; const down = rad(A / 2); return <><path d={`M200 30L${200 + half} ${30 + h}H${200 - half}Z`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Angle at={[200, 30]} from={-90 - A / 2} to={-90 + A / 2} r={26} gap={14} color={done ? GOOD : undefined}>{done ? "60°" : "A"}</Angle><Ray points={[[x1 - 110 * cos(down), y + 110 * sin(down)], [x1, y]]} /><Line d={`M${x1} ${y}H${x2}`} color={HOT} w={1.8} /><Ray points={[[x2, y], [x2 + 110 * cos(down), y + 110 * sin(down)]]} />{done && <><Line d={`M${x1} ${y}L${x1 + 150 * cos(down)} ${y - 150 * sin(down)}`} color={SOFT} dash /><Note x={300} y={60} color={GOOD}>bent by 60°</Note></>}</>; }}
    </Stage>
  ),
  "a-third-sheet-lets-light-through": (p) => (
    <Stage {...p} label="Three polarising filters: the middle one makes 30 degrees with the first, the last one 90 degrees" height={186} answer="64 → 32 → 32·¾ = 24 → 24·¼ = 6 W/m²">
      {(t, done) => <><Ray points={[[14, 88], [90, 88]]} w={7} at={0} /><Line d="M90 88H200" color={HOT} w={4} opacity="0.75" /><Line d="M200 88H310" color={HOT} w={3} opacity="0.6" /><Line d="M310 88H388" color={HOT} w={1.4} opacity={done ? 0.7 : 0.25} />{[[90, 0], [200, 30], [310, 90]].map(([x, a]) => <g key={x}><ellipse cx={x} cy="88" rx="24" ry="56" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" fillOpacity="0.85" />{range(5).map((i) => { const d = (i - 2) * 9; return <Line key={i} d={`M-24 ${d}H24`} color={LINE} w={1.4} transform={`translate(${x} 88) scale(0.42 1) rotate(${-90 + a})`} />; })}<Note x={x} y={166} size={13}>{a}°</Note></g>)}{[[46, "64"], [146, done ? "32" : ""], [256, done ? "24" : ""], [352, done ? "6" : "?"]].map(([x, words]) => <Note key={x} x={x} y={66} color={done && words === "6" ? GOOD : INK} size={16}>{words}</Note>)}</>}
    </Stage>
  ),
  "hiding-a-lamp-in-the-pool": (p) => (
    <Stage {...p} label="A lamp lies √7 m deep in water, a round disc floats above it" height={200} answer="sin θ = 3/4: r = √7·3/√7 = 3 m">
      {(t, done) => { const [x, y, d] = [200, 60, 106]; const k = d / sqrt(7); const R = done ? 3 * k : 70; return <><Water x={20} y={y} w={360} h={134} waves={0.7} /><Source x={x} y={y + d} /><Line d={`M${x - R} ${y - 3}H${x + R}`} color={INK} w={6} />{done ? <>{[-1, 1].map((s) => <g key={s}><Ray points={[[x, y + d], [x + s * R, y]]} /><Ray points={[[x + s * R, y], [x + s * 180, y - 1]]} at={0.8} /><Ray points={[[x, y + d], [x + s * 152, y], [x + s * 180, y + 20]]} color={LINE} at={0.4} /></g>)}<Size from={[x, 38]} to={[x + R, 38]} color={GOOD}>3 m</Size><Line d={`M${x} ${y}V${y + d}`} color={SOFT} dash /></> : <><Size from={[x, y + d - 8]} to={[x, y + 4]} gap={9}>√7 m</Size><Size from={[x, 38]} to={[x + R, 38]}>r = ?</Size></>}</>; }}
    </Stage>
  ),
  "the-film-turns-black": (p) => (
    <Stage {...p} label="An upright soap film that is very thin at its upper end" height={196} answer="Front turned over, back not: they cancel">
      {(t, done) => <><path d="M196 18H200L226 182H170Z" stroke={INK} strokeWidth="2" fill={HOT} fillOpacity="0.14" />{[60, 88, 116, 144, 172].map((y, i) => <Line key={y} d={`M${197 - (y - 18) * 0.15} ${y}L${200 + (y - 18) * 0.155} ${y}`} color={HOT} w={8} opacity={0.3 + (i % 2) * 0.35} />)}{done ? <><Ray points={[[330, 30], [204, 36]]} /><Line d={through(trace((x) => [206 + x, 62 + 7 * sin(x / 6)], 0, 110, 80))} color={INK} /><Line d={through(trace((x) => [206 + x, 62 - 7 * sin(x / 6)], 0, 110, 80))} color={HOT} /><Note x={322} y={58} at="start" size={13} color={INK}>front</Note><Note x={322} y={76} at="start" size={13} color={HOT}>back</Note><Note x={262} y={104} color={GOOD} size={13} at="start">together nothing</Note></> : <><Ray points={[[330, 30], [204, 36]]} /><Note x={186} y={36} at="end">black</Note></>}</>}
    </Stage>
  ),
  "two-places-the-same-size": (p) => (
    <Stage {...p} label="A concave mirror and an object on its axis" height={200} answer="At 4f/3 and 2f/3: ⅔f = 10 cm, so f = 15 cm">
      {(t, done) => { const [X, y] = [340, 100]; const k = 7.4; return <>{axis(y)}<Mirror x={X} y={y} h={80} deep={12} />{done ? <><Thing x={X - 20 * k} y={y} h={28} color={GOOD} /><Thing x={X - 10 * k} y={y} h={28} color={HOT} /><Dot x={X - 15 * k} y={y} r={4} /><Note x={X - 15 * k} y={y + 22} color={INK}>F</Note><Size from={[X - 20 * k, 34]} to={[X - 10 * k, 34]}>10 cm</Size><Note x={X - 20 * k} y={y + 40} color={GOOD} size={13}>image −3</Note><Note x={X - 10 * k + 8} y={y + 40} color={HOT} size={13}>image +3</Note></> : <><Thing x={X - 24 * k} y={y} h={28} /><Note x={X - 24 * k} y={y + 24} size={13}>object</Note></>}</>; }}
    </Stage>
  ),
  "focusing-a-camera": (p) => (
    <Stage {...p} label="A camera with a lens of 50 mm and a flower 1.05 m away" seconds={3} height={186} answer="1/v = 1/50 − 1/1050: v = 52.5 mm, 2.5 mm more">
      {(t, done) => { const s = done ? soft(clamp(t / 2.4)) : 0; const x = 256 - 22 * s; return <>{axis(96)}<path d="M236 34H372V158H236" stroke={LINE} strokeWidth="2.6" /><Line d="M346 46V146" color={INK} w={5} /><Note x={358} y={176} size={13}>sensor</Note><Lens x={x} y={96} h={46} /><Tree x={40} y={96} h={44} color={HOT} /><Line d={`M40 52L${x} 96L346 ${96 + 26}`} color={HOT} w={1.4} /><Line d={`M40 52L${x} ${66}L346 ${96 + 26 + 14 * (1 - s)}M40 52L${x} ${124}L346 ${96 + 26 - 14 * (1 - s)}`} color={HOT} w={1.2} opacity="0.7" /><Size from={[44, 128]} to={[x - 4, 128]} gap={-13}>1.05 m</Size>{done && s === 1 && <Note x={298} y={64} color={GOOD}>52.5 mm</Note>}</>; }}
    </Stage>
  ),
  "the-lens-becomes-a-mirror": (p) => (
    <Stage {...p} label="A lens that is flat on the left and silvered on its curved right side. An object stands in front of the flat side." height={196} answer="Straight on the silver: 30 cm/1.5 = 20 cm">
      {(t, done) => { const [X, y] = [310, 98]; const k = 11; const o = X - (done ? 20 : 25) * k; return <>{axis(y)}<path d={`M${X} ${y - 74}Q${X + 40} ${y} ${X} ${y + 74}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><path d={`M${X} ${y - 74}Q${X + 40} ${y} ${X} ${y + 74}`} stroke={INK} strokeWidth="5" /><Thing x={o} y={y} h={24} color={done ? GOOD : INK} />{done && <>{[-44, 44].map((v) => <Ray key={v} points={[[o, y], [X, y + v], [X + 14, y + v * (1 + 14 / (30 * k))]]} at={0.55} />)}<Size from={[o, 170]} to={[X, 170]} gap={-13} color={GOOD}>20 cm</Size></>}{!done && <Size from={[o, 170]} to={[X, 170]} gap={-13}>?</Size>}<Note x={X + 34} y={40} at="start" size={13}>silver</Note></>; }}
    </Stage>
  ),
  "what-the-fish-sees": (p) => (
    <Stage {...p} label="A fish swims up at 3 m/s, a bird above it dives down at 9 m/s" seconds={2.6} height={206} answer="The bird seems 4/3 as high: 3 + 9·4/3 = 15 m/s">
      {(t, done) => { const s = done ? min(1, t / 2.4) : 0; return <><Water x={20} y={104} w={360} h={98} t={t} /><g transform={`translate(200 ${20 + 26 * s})`}><path d="M-24 -10Q-10 -14 0 0Q10 -14 24 -10Q10 -6 0 10Q-10 -6 -24 -10Z" fill={INK} /></g><g transform={`translate(200 ${178 - 18 * s}) rotate(-90)`}><path d="M18 0Q4 -12 -12 0L-22 -9V9L-12 0Q4 12 18 0Z" stroke={HOT} strokeWidth="2.2" fill="var(--bg-tertiary)" /></g><Force at={[234, 14 + 26 * s]} dir={-90} len={45} color={INK}><tspan dx="34" dy="-22">9 m/s</tspan></Force><Force at={[234, 190 - 18 * s]} dir={90} len={18} color={HOT}><tspan dx="34" dy="18">3 m/s</tspan></Force></>; }}
    </Stage>
  ),
  "no-coloured-edges": (p) => (
    <Stage {...p} label="Two thin lenses of different glass in contact" height={186} answer="0.02/f₁ = −0.03/f₂ and 1/f₁ + 1/f₂ = 1/60: 20 cm">
      {(t, done) => <>{axis(92)}{[-44, 44].map((v) => <g key={v}><Ray points={[[30, 92 + v], [172, 92 + v], [350, 92]]} /></g>)}<path d="M172 28Q196 92 172 156Q148 92 172 28Z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><path d="M172 28Q196 92 172 156H200V28Z" stroke={HOT} strokeWidth="2" fill={HOT} fillOpacity="0.15" /><Size from={[186, 170]} to={[350, 170]} gap={-3}>60 cm</Size><Note x={150} y={22} at="end" color={INK}>{done ? "f₁ = 20 cm" : "0.02"}</Note><Note x={212} y={22} at="start" color={HOT}>{done ? "f₂ = −30 cm" : "0.03"}</Note></>}
    </Stage>
  ),
  "looking-at-the-moon": (p) => (
    <Stage {...p} label="A telescope with an objective of 150 cm and an eyepiece of 5 cm" height={186} answer="150/5·(1 + 5/25) = 30·1.2 = 36">
      {() => <>{axis(92)}<Lens x={90} y={92} h={56} w={8} /><Lens x={332} y={92} h={40} w={7} /><Eye x={378} y={94} turn={-30} />{[-34, 0, 34].map((v) => { const on = 118 + ((26 - v) * 40) / 202; return <Line key={v} d={`M16 ${92 + v - 74 * 0.13}L90 ${92 + v}L292 118L332 ${on}L368 ${on - 23.4}`} color={HOT} w={1.4} />; })}<Thing x={292} y={92} h={-26} color={INK} /><Size from={[90, 160]} to={[292, 160]} gap={-13}>150 cm</Size><Note x={332} y={44}>5 cm</Note></>}
    </Stage>
  ),
  "a-plate-in-front-of-one-slit": (p) => (
    <Stage {...p} label="Two slits, a glass plate in front of the upper one, a screen on the right" seconds={3.4} height={196} answer="0.5·d = 5·600 nm, so d = 6 µm">
      {(t, done) => { const s = done ? soft(clamp(t / 2.6)) : 0; const y = 98; const step = 14; return <>{range(4).map((i) => <Line key={i} d={`M${24 + i * 14} 40V156`} color={HOT} w={1.6} opacity="0.7" />)}<Slits x={120} y={y} h={80} at={[-20, 20]} /><rect x="100" y={y - 32} width={done ? 14 : 14} height="24" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={92} y={y - 38} at="end" size={13}>n = 1.5</Note><Fringes x={306} y={18} w={26} h={160} upright f={(v) => cos((((v - 0.5) * 160 + 5 * step * s) / step) * PI) ** 2 * exp(-((((v - 0.5) * 160 + 5 * step * s) / 90) ** 2))} n={160} /><Line d={`M122 ${y - 20}L304 ${y - 5 * step * s}M122 ${y + 20}L304 ${y - 5 * step * s}`} color={done ? GOOD : LINE} w={1.6} /><Note x={340} y={y - 5 * step * s + 5} at="start" color={done ? GOOD : INK} size={13}>centre</Note>{s === 1 && <Note x={340} y={y + 5} at="start" size={13}>before</Note>}</>; }}
    </Stage>
  ),
  "brightness-on-the-screen": (p) => (
    <Plot {...p} label="The brightness on the screen of two slits against the path difference" x={[0, 1.1]} y={[0, 1.15]} names={["path / λ", "I / I₀"]} xt={[[1 / 6, "⅙"], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], 1]} yt={p.done ? [[0.25, "¼"], [0.5, "½"], [0.75, "¾"], 1] : [1]} dots={[[0, 1]]} answer="cos²(180°·path/λ): ¾, ½, ¼, 0" then={{ curves: [[(x) => cos(PI * x) ** 2]], drop: [[1 / 6, 0.75], [0.25, 0.5], [1 / 3, 0.25]], dots: [[1 / 6, 0.75, "P", 9, 2, "start", GOOD], [0.25, 0.5, "Q", 9, 2, "start", GOOD], [1 / 3, 0.25, "R", 9, 2, "start", GOOD], [0.5, 0, "S", 0, -10, "middle", GOOD]] }} />
  ),
  "two-colours-meet": (p) => (
    <Stage {...p} label="The fringes of 650 nm and of 520 nm on the same screen, from the central fringe on" height={176} answer="4·650 = 5·520: 4·0.39 mm = 1.56 mm">
      {(t, done) => { const k = 180; const strip = (y, step, words, n) => <g key={words}><rect x="24" y={y} width="352" height="34" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="1.5" />{range(n).map((i) => 34 + i * step * k < 372 && <rect key={i} x={31 + i * step * k} y={y} width="6" height="34" fill={HOT} fillOpacity={0.9} />)}<Note x={24} y={y - 8} at="start" size={13}>{words}</Note></g>; return done ? <>{strip(34, 0.39, "650 nm: a fringe every 0.39 mm", 9)}{strip(104, 0.312, "520 nm: a fringe every 0.312 mm", 9)}<Line d={`M${34 + 1.56 * k} 22V148`} color={GOOD} w={2.4} /><Note x={34 + 1.56 * k} y={166} color={GOOD}>1.56 mm</Note></> : <>{strip(34, 9, "650 nm", 1)}{strip(104, 9, "520 nm", 1)}<Note x={60} y={56} at="start">?</Note><Note x={60} y={126} at="start">?</Note></>; }}
    </Stage>
  ),
  "counting-inside-the-bright-band": (p) => (
    <Plot {...p} label="The brightness behind a double slit whose slits are five widths apart" x={[-7.5, 7.5]} y={[0, 1.12]} names={["fringe", ""]} xt={p.done ? [-5, 0, 5] : [0]} curves={[[(x) => band(x), { color: SOFT, dash: true }], ...(p.done ? [[(x) => band(x) * cos(PI * x) ** 2, { from: -7.5, to: -2.5 }], [(x) => band(x) * cos(PI * x) ** 2, { from: -2.5, to: 2.5 }], [(x) => band(x) * cos(PI * x) ** 2, { from: 2.5, to: 7.5 }]] : [])]} dots={p.done ? range(9).map((i) => [i - 4, band(i - 4), "", 0, 0, "start", GOOD]) : []} answer="The 5th fringes fall on its dark edges: 9 are left" />
  ),
  "light-with-one-direction": (p) => (
    <Stage {...p} label="Sunlight falls on a flat glass plate and is partly reflected, partly refracted" height={200} answer="The two rays make 90°. Q is false: P, R, S">
      {(t, done) => { const a = rad(56.3); const b = rad(33.7); const [x, y] = [190, 104]; return <><rect x="20" y={y} width="360" height="90" fill={HOT} fillOpacity="0.09" /><Line d={`M20 ${y}H380`} w={2.4} /><Line d={`M${x} 14V190`} color={SOFT} dash /><Ray points={[[x - 110 * sin(a), y - 110 * cos(a)], [x, y]]} /><Ray points={[[x, y], [x + 120 * sin(a), y - 120 * cos(a)]]} color={done ? GOOD : HOT} at={0.7} /><Ray points={[[x, y], [x + 94 * sin(b), y + 94 * cos(b)]]} at={0.7} />{done && <>{range(4).map((i) => <Dot key={i} x={x + (30 + i * 24) * sin(a)} y={y - (30 + i * 24) * cos(a)} r={3.4} color={GOOD} />)}<path d={`M${x + 16 * sin(a)} ${y - 16 * cos(a)}l${16 * sin(b)} ${16 * cos(b)}L${x + 16 * sin(b)} ${y + 16 * cos(b)}`} stroke={INK} strokeWidth="1.6" /><Note x={316} y={72} at="start" color={GOOD} size={13}>level only</Note></>}<Note x={50} y={184} at="start" size={13}>glass</Note></>; }}
    </Stage>
  ),
  "a-bubble-in-the-glass-ball": (p) => (
    <Stage {...p} label="A glass ball of radius 10 cm with a bubble 5 cm below the surface, seen from the right" height={200} answer="1/v = 0.5/10 − 1.5/5 = −1/4: 4 cm">
      {(t, done) => { const [x, y, r] = [160, 100, 90]; const s = x + r; const at = (cm) => s - cm * 9; const h = 34; const edge = x + sqrt(r * r - h * h); return <>{axis(y)}<circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" fillOpacity="0.6" /><Dot x={x} y={y} r={3} color={LINE} /><circle cx={at(5)} cy={y} r="5" stroke={HOT} strokeWidth="2" /><Eye x={372} y={y} turn={0} />{done && [-1, 1].map((k) => { const p1 = [edge, y + k * h * 0.9]; const v = [at(4), y]; const d = [p1[0] - v[0], p1[1] - v[1]]; return <g key={k}><Line d={`M${at(5)} ${y}L${p1.join(" ")}L${p1[0] + d[0] * 1.6} ${p1[1] + d[1] * 1.6}`} color={HOT} w={1.6} /><Line d={`M${v.join(" ")}L${p1.join(" ")}`} color={GOOD} w={1.4} dash /></g>; })}{done && <Dot x={at(4)} y={y} r={4.5} color={GOOD} />}<Size from={[at(5), y + 62]} to={[s, y + 62]} color={done ? GOOD : LINE} /><Note x={s + 8} y={y + 67} at="start" color={done ? GOOD : undefined}>{done ? "seen at 4 cm" : "5 cm"}</Note></>; }}
    </Stage>
  ),
  "the-glass-ball-collects-light": (p) => (
    <Stage {...p} label="A narrow parallel beam falls on a solid glass ball along a line through its centre" height={190} answer="f = nR/(2(n − 1)) = 15 cm from the centre: 5 cm behind">
      {(t, done) => { const [x, y, r] = [160, 95, 82]; const F = x + 1.5 * r; return <>{axis(y)}<circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" fillOpacity="0.6" /><Dot x={x} y={y} r={3} color={LINE} />{[-1, 0, 1].map((k) => { const h = 20 * k; const a = [x - sqrt(r * r - h * h), y + h]; const h2 = h * 0.334; const b = [x + sqrt(r * r - h2 * h2), y + h2]; return done ? <g key={k}><Ray points={[[14, y + h], a]} /><Line d={`M${a.join(" ")}L${b.join(" ")}L${F + 90} ${y + h2 * (1 - (F + 90 - b[0]) / (F - b[0]))}`} color={HOT} w={1.8} /></g> : <Ray key={k} points={[[14, y + h], a]} />; })}{done && <><Dot x={F} y={y} color={GOOD} /><Size from={[x + r, 146]} to={[F, 146]} gap={-13} color={GOOD}>5 cm</Size></>}</>; }}
    </Stage>
  ),
  "an-image-on-the-run": (p) => (
    <Stage {...p} label="An object 15 cm in front of a concave mirror of 10 cm focal length moves towards it" seconds={3} height={196} answer="v = 30 cm, twice as large: 2²·2 = 8 cm/s">
      {(t, done) => { const [X, y] = [360, 92]; const k = 8.6; const u = done ? 15 - 0.75 * soft(clamp(t / 2.6)) : 15; const v = (10 * u) / (u - 10); return <>{axis(y)}<Mirror x={X} y={y} h={72} deep={8} /><Dot x={X - 10 * k} y={y} r={3.5} /><Note x={X - 10 * k} y={y + 20} size={13}>F</Note><Thing x={X - u * k} y={y} h={24} /><Force at={[X - u * k - 6, y - 38]} dir={0} len={14} color={INK}>2 cm/s</Force>{done && <><Thing x={max(20, X - v * k)} y={y} h={-24 * (v / u)} color={GOOD} /><Force at={[max(20, X - v * k) + 10, y + 66]} dir={180} len={0} /></>}{!done && <Size from={[X - 15 * k, 152]} to={[X, 152]} gap={-13}>15 cm</Size>}{done && <Note x={94} y={150} at="start" color={GOOD}>8 cm/s away</Note>}</>; }}
    </Stage>
  ),
  "glasses-that-do-not-shine": (p) => (
    <Stage {...p} label="A thin layer with n = 1.38 on glass, light falls straight on it" height={190} answer="2nd = λ/2, so d = 552/(4·1.38) = 100 nm">
      {(t, done) => { const x = 170; return <><rect x={x} y="16" width="64" height="150" fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="1.8" /><rect x={x + 64} y="16" width="140" height="150" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x + 32} y={186} size={13}>1.38</Note><Note x={x + 134} y={186} size={13}>glass, 1.5</Note><Ray points={[[30, 46], [x, 46]]} />{done ? <><Ray points={[[x, 92], [30, 92]]} color={INK} /><Ray points={[[x + 64, 124], [30, 124]]} color={INK} /><Line d={through(trace((v) => [30 + v, 92 + 9 * sin(v / 9)], 0, 70, 60))} color={INK} w={1.6} /><Line d={through(trace((v) => [30 + v, 124 - 9 * sin(v / 9)], 0, 70, 60))} color={INK} w={1.6} /><Size from={[x, 154]} to={[x + 64, 154]} color={GOOD}>100 nm</Size></> : <Size from={[x, 100]} to={[x + 64, 100]}>d</Size>}</>; }}
    </Stage>
  ),
  "a-prism-as-a-mirror": (p) => (
    <Stage {...p} label="A glass prism with 90, 45 and 45 degrees. Light enters at right angles and hits the long side." height={196} answer="sin 45° > 1/n, so n > 1.414: 1.42">
      {(t, done) => <><path d="M130 24V170H276Z" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Ray points={[[30, 96], [202, 96]]} /><Ray points={done ? [[202, 96], [202, 192]] : [[202, 96], [202, 168]]} color={done ? GOOD : HOT} /><Line d="M172 126L236 62" color={SOFT} dash /><Angle at={[202, 96]} from={180} to={225} r={26}>45°</Angle><Note x={146} y={160} size={13} at="start">n = ?</Note></>}
    </Stage>
  ),
  "seeing-two-lamps-on-the-moon": (p) => (
    <Stage {...p} label="A telescope mirror of 1.22 m looks at two lamps on the Moon" height={190} answer="1.22·λ/D = 6·10⁻⁷, times 4·10⁸ m: 240 m">
      {(t, done) => <><circle cx="60" cy="92" r="48" stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" />{[[44, 70, 7], [74, 108, 10], [40, 112, 5]].map(([x, y, r]) => <Ring key={x} x={x} y={y} r={r} color={SOFT} w={1.6} />)}<Source x={86} y={80} r={3.5} /><Source x={86} y={104} r={3.5} /><Line d="M86 80L320 100M86 104L320 84" color={HOT} w={1.2} /><Line d="M320 60V124" color={INK} w={5} /><Note x={320} y={146} color={INK}>1.22 m</Note><Note x={104} y={64} at="start" color={done ? GOOD : INK}>{done ? "240 m" : "?"}</Note><Note x={204} y={146} size={13}>4·10⁸ m</Note></>}
    </Stage>
  ),
  "where-does-the-light-go": (p) => (
    <Stage {...p} label="Light from two slits meets on a screen" seconds={4} live height={196} answer="It only moves to the bright fringes: I false, II true">
      {(t) => <><Slits x={110} y={98} h={84} at={[-22, 22]} />{range(4).map((i) => <Line key={i} d={`M${20 + ((t * 26 + i * 22) % 88)} 30V166`} color={HOT} w={1.6} opacity="0.7" />)}{[-22, 22].map((v) => range(9).map((i) => { const r = ((t * 26 + i * 22) % 200) + 2; return <path key={`${v}${i}`} d={through(trace((a) => [110 + r * cos(a), 98 + v + r * sin(a)], -1.1, 1.1, 24).filter(([x, y]) => x < 310 && y > 6 && y < 190))} stroke={HOT} strokeWidth="1.3" opacity={0.75 - r / 340} />; }))}<Fringes x={322} y={18} w={26} h={160} upright f={(v) => cos((v - 0.5) * 6 * PI) ** 2} /></>}
    </Stage>
  ),
  "two-halves-two-images": (p) => (
    <Stage {...p} label="A lens cut into two halves that are 1 mm apart. A point source 40 cm in front, a screen 140 cm behind." height={196} answer="Images 2 mm apart, 1 m before the screen: 0.25 mm">
      {(t, done) => { const y = 98; const [S, L, I, X] = [20, 100, 180, 380]; return <>{axis(y)}<Source x={S} y={y} r={4} /><path d={`M${L} ${y - 60}Q${L + 16} ${y - 30} ${L + 12} ${y - 8}H${L - 12}Q${L - 16} ${y - 30} ${L} ${y - 60}ZM${L} ${y + 60}Q${L + 16} ${y + 30} ${L + 12} ${y + 8}H${L - 12}Q${L - 16} ${y + 30} ${L} ${y + 60}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />{done && [-1, 1].map((k) => <g key={k}>{[16, 48].map((v) => { const p1 = [L, y + k * v]; const im = [I, y + k * 16]; const f = (x) => p1[1] + ((im[1] - p1[1]) * (x - L)) / (I - L); return <Line key={v} d={`M${S} ${y}L${p1.join(" ")}L${X} ${f(X)}`} color={HOT} w={1.2} opacity="0.85" />; })}<Dot x={I} y={y + k * 16} r={4.5} color={GOOD} /></g>)}<Screen x={X} y={y} h={84} /><Size from={[S, 184]} to={[L, 184]} gap={12} size={12}>40 cm</Size><Size from={[L, 184]} to={[X, 184]} gap={12} size={12}>140 cm</Size></>; }}
    </Stage>
  ),
  "the-bending-ray": (p) => (
    <Stage {...p} label="A ray enters a thick plate exactly level. The refractive index grows upwards." seconds={3.6} height={208} answer="y = x²/(4a): at y = 1 m, x = 2 m">
      {(t, done) => { const k = 130; const s = done ? 2 * clamp(t / 3) : 0.14; const at = (x) => [70 + x * k, 166 - (x * x * k) / 4]; return <><rect x="70" y="10" width="314" height="156" fill="none" stroke={LINE} strokeWidth="2" />{range(12).map((i) => <rect key={i} x="71" y={10 + i * 13} width="312" height="13" fill={HOT} fillOpacity={0.2 - i * 0.016} />)}<Ray points={[[14, 166], [70, 166]]} /><Line d={through(trace(at, 0, s, 60))} color={done ? GOOD : HOT} w={2.6} />{done && s === 2 && <><Size from={[70, 184]} to={[330, 184]} gap={-13} color={GOOD}>2 m</Size><Size from={[340, 166]} to={[340, 36]} gap={-7}>1 m</Size></>}<Note x={130} y={34} size={13}>dense</Note><Note x={130} y={152} size={13}>{done ? "" : "thin"}</Note></>; }}
    </Stage>
  ),
  "changes-in-the-double-slit": (p) => (
    <Stage {...p} label="A double slit, 1 mm apart, with light of 600 nm and a screen 1 m away" height={190} answer="0.45 mm in water, no full dark: A and C">
      {(t, done) => <><Line d="M24 60V136M38 60V136M52 60V136" color={HOT} w={1.6} /><Slits x={90} y={98} h={76} at={[-16, 16]} />{(done ? [[190, "air", 0.6, 0], [262, "water", 0.45, 0], [334, "one weaker", 0.6, 0.3]] : [[262, "air", 0.6, 0]]).map(([x, words, step, dark]) => <g key={words}><Fringes x={x - 16} y={22} w={32} h={136} upright f={(v) => dark + (1 - dark) * cos((((v - 0.5) * 3.4) / step) * PI) ** 2} n={150} color={words === "air" ? HOT : GOOD} /><Note x={x} y={178} size={13} color={words === "air" ? undefined : GOOD}>{words}</Note></g>)}</>}
    </Stage>
  ),
  "where-the-rainbow-stands": (p) => (
    <Stage {...p} label="Rays of sunlight enter a round drop of water, are reflected once inside and come out" seconds={4} height={200} answer="4·40.2° − 2·59.4° = 42°">
      {(t, done) => { const [x, y, r] = [284, 74, 60]; const at = ([a, b]) => [x + a * r, y + b * r]; const b = done ? 0.861 * soft(clamp(t / 2.6)) : 0.5; const { points, out } = drop(max(0.03, b), 4 / 3); const [p1, p2, p3] = points.map(at); const end = [p3[0] + out[0] * 104, p3[1] + out[1] * 104]; const angle = (atan2(out[1], -out[0]) * 180) / PI; return <><circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2.2" fill={HOT} fillOpacity="0.07" />{range(5).map((i) => { const v = 0.15 + i * 0.178; const d = drop(v, 4 / 3); const q = d.points.map(at); return done && t > 2.8 && <g key={i} opacity="0.28"><Line d={through([[14, y - v * r], ...q, [q[2][0] + d.out[0] * 100, q[2][1] + d.out[1] * 100]])} color={HOT} w={1.2} /></g>; })}<Ray points={[[14, p1[1]], p1]} />{done && <><Line d={through([p1, p2, p3])} color={HOT} w={1.8} /><Ray points={[p3, end]} color={GOOD} /><Note x={90} y={186} color={GOOD} size={16}>{Math.round(angle)}°</Note></>}{!done && <Note x={x} y={y + 5}>n = 4/3</Note>}</>; }}
    </Stage>
  ),
  "back-to-where-it-came-from": (p) => (
    <Stage {...p} label="A point object 30 cm in front of a lens of 20 cm, a convex mirror 10 cm behind the lens" height={190} answer="Aimed 60 cm behind the lens: 50 cm = R, f = 25 cm">
      {(t, done) => { const k = 4.1; const [L, y] = [142, 92]; const [O, M, C] = [L - 30 * k, L + 10 * k, L + 60 * k]; return <>{axis(y)}<Source x={O} y={y} r={4} /><Lens x={L} y={y} h={58} w={8} /><path d={`M${M + 14} ${y - 60}Q${M - 14} ${y} ${M + 14} ${y + 60}`} stroke={INK} strokeWidth="3" />{[-1, 1].map((s) => { const p1 = [L, y + s * 40]; const at = (x) => y + s * 40 * (1 - (x - L) / (60 * k)); return <g key={s}><Ray points={[[O, y], p1, [M + 4, at(M + 4)]]} at={0.4} />{done && <Line d={`M${M + 4} ${at(M + 4)}L${C} ${y}`} color={GOOD} w={1.4} dash />}</g>; })}{done && <Dot x={C} y={y} color={GOOD} />}<Size from={[O, 164]} to={[L, 164]} gap={-13}>30 cm</Size><Size from={[L, 164]} to={[M, 164]} gap={-13}>10 cm</Size>{done && <Size from={[M, 164]} to={[C, 164]} gap={-13} color={GOOD}>50 cm</Size>}</>; }}
    </Stage>
  ),
  "one-side-in-water": (p) => (
    <Stage {...p} label="A lens closes a hole in the wall of a tank with water. Parallel light comes from the air." height={190} answer="(4/3)/v = 0.5/20 + (1/6)/20, so v = 40 cm">
      {(t, done) => { const [x, y] = [120, 92]; const F = x + 230; return <><rect x={x} y="14" width="264" height="156" fill={HOT} fillOpacity="0.1" /><Line d={`M${x} 14V${y - 46}M${x} ${y + 46}V170H384`} w={4} /><Lens x={x} y={y} h={46} w={10} />{axis(y)}{[-32, 0, 32].map((v) => <g key={v}><Ray points={[[14, y + v], [x, y + v]]} />{done && <Line d={`M${x} ${y + v}L${F + 30} ${y - v * (30 / 230)}`} color={HOT} w={1.8} />}</g>)}{done && <><Dot x={F} y={y} color={GOOD} /><Size from={[x + 4, 152]} to={[F, 152]} gap={12} color={GOOD}>40 cm</Size></>}<Note x={50} y={30}>air</Note><Note x={330} y={36}>water</Note></>; }}
    </Stage>
  ),
  "one-colour-is-left": (p) => (
    <Plot {...p} label="Which colours a soap film of 450 nm reflects" x={[400, 700]} y={[0, 1.15]} zero={[400, 0]} names={["nm", "reflected"]} xt={p.done ? [400, 480, 600, 700] : [400, 500, 600, 700]} answer="2nd = 1200 nm = 2.5·λ, so λ = 480 nm" then={{ curves: [[(l) => sin((PI * 1200) / l) ** 2]], drop: [[480, 1]], dots: [[480, 1, "", 0, 0, "start", GOOD]] }}>
      {(at, now, done) => !done && <><Line d="M180 60V150M196 60V150" color={HOT} /><Ray points={[[80, 90], [178, 90]]} /><Note x={210} y={110} at="start" size={13}>450 nm, n = 4/3</Note></>}
    </Plot>
  ),
  "how-far-can-glass-be-bent": (p) => (
    <Stage {...p} label="A glass fibre of 50 µm is bent into a circle. Parallel light fills it." height={206} answer="r/(r + 50) = 1/1.5, so r = 100 µm">
      {(t, done) => { const [x, y] = [150, 196]; const [r, R] = [112, 168]; return <><path d={`M${x} ${y - R}A${R} ${R} 0 0 1 ${x + R} ${y}H${x + r}A${r} ${r} 0 0 0 ${x} ${y - r}H20V${y - R}Z`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{done ? <><Ray points={[[20, y - r - 1], [x, y - r - 1], [x + sqrt(R * R - (r + 1) ** 2), y - r - 1]]} color={GOOD} at={0.4} /><Line d={`M${x} ${y}L${x + sqrt(R * R - r * r)} ${y - r}`} color={LINE} dash /><Line d={`M${x} ${y}V${y - r}`} color={LINE} dash /><Note x={x + 58} y={y - 24} at="start" size={13}>r + 50</Note><Note x={x - 8} y={y - 40} at="end" size={13} color={GOOD}>r</Note>{(() => { const b = asin(r / R); const p1 = [x + R * cos(b), y - R * sin(b)]; const d = bounce([1, 0], [-cos(b), sin(b)]); return <Ray points={[p1, [p1[0] + d[0] * 74, p1[1] + d[1] * 74]]} color={GOOD} at={0.6} />; })()}</> : <><Note x={x - 8} y={y - 40} at="end">r = ?</Note><Line d={`M${x} ${y}V${y - r}`} color={LINE} dash />{[0.15, 0.4, 0.65, 0.9].map((v) => <Ray key={v} points={[[20, y - mix(r, R, v)], [x - 20, y - mix(r, R, v)]]} w={1.5} />)}</>}<Size from={[42, y - r]} to={[42, y - R]} gap={-7}>50 µm</Size></>; }}
    </Stage>
  ),
  "three-slits-instead-of-two": (p) => (
    <Stage {...p} label="Three equal slits. In the middle of the screen all three waves add up." height={180} answer="1 − 1 + 1 = 1 instead of 3: 90/9 = 10">
      {(t, done) => <><Slits x={60} y={90} h={74} at={[-28, 0, 28]} />{[0, 1, 2].map((i) => <Line key={i} d={`M62 ${62 + i * 28}L150 90`} color={HOT} w={1.4} />)}<Note x={270} y={34} size={13}>in the middle</Note>{[0, 1, 2].map((i) => <Force key={i} at={[180 + i * 60, 56]} dir={0} len={56} color={INK} />)}<Note x={370} y={78} at="end" color={INK} size={13}>3² ↔ 90</Note><Note x={270} y={108} size={13}>path difference λ/2</Note>{done ? <><Force at={[180, 124]} dir={0} len={56} color={INK} /><Force at={[236, 134]} dir={180} len={56} color={INK} /><Force at={[180, 144]} dir={0} len={56} color={GOOD} w={3} /><Note x={370} y={148} at="end" color={GOOD} size={13}>1² ↔ 10</Note></> : <Note x={270} y={140}>?</Note>}</>}
    </Stage>
  ),
  "a-lens-of-two-kinds-of-glass": (p) => (
    <Stage {...p} label="A lens whose upper half has n = 1.5 and whose lower half has n = 1.75. A lamp stands on the axis, 40 cm in front." height={196} answer="Upper half 40 cm, lower half 20 cm behind the lens">
      {(t, done) => { const k = 4; const [O, L, y] = [24, 184, 92]; return <>{axis(y)}<path d={`M${L} ${y - 64}Q${L + 20} ${y - 30} ${L + 11} ${y}H${L - 11}Q${L - 20} ${y - 30} ${L} ${y - 64}Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><path d={`M${L} ${y + 64}Q${L + 20} ${y + 30} ${L + 11} ${y}H${L - 11}Q${L - 20} ${y + 30} ${L} ${y + 64}Z`} stroke={HOT} strokeWidth="2" fill={HOT} fillOpacity="0.18" /><Source x={O} y={y} r={4} />{[[-44, 40], [-24, 40], [44, 20], [24, 20]].map(([v, f]) => <g key={v}><Ray points={[[O, y], [L, y + v]]} w={1.5} color={v < 0 ? INK : HOT} />{done && <Line d={`M${L} ${y + v}L${L + f * k} ${y}L${L + f * k + 30} ${y - (v * 30) / (f * k)}`} color={v < 0 ? INK : HOT} w={1.5} />}</g>)}{done && <><Dot x={L + 160} y={y} color={GOOD} /><Dot x={L + 80} y={y} color={GOOD} /><Size from={[L + 80, 152]} to={[L + 160, 152]} gap={-13} color={GOOD}>20 cm</Size></>}<Note x={L + 20} y={30} at="start" color={INK} size={13}>1.5</Note><Note x={L + 20} y={164} at="start" color={HOT} size={13}>1.75</Note><Size from={[O, 184]} to={[L, 184]} gap={12}>40 cm</Size></>; }}
    </Stage>
  ),
  "light-around-a-planet": (p) => (
    <Stage {...p} label="A level light ray at the ground of a planet whose air gets thinner upwards" seconds={4} height={206} answer="ε/H = 1/R: 8/6000 = 1.33·10⁻³">
      {(t, done) => { const [x, y, r] = [200, 108, 74]; const a = done ? min(TAU, (t / 3.6) * TAU) : 0.5; return <>{range(4).map((i) => <circle key={i} cx={x} cy={y} r={r + 24 - i * 6} fill={HOT} fillOpacity="0.07" />)}<circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />{done ? <Line d={through(trace((b) => [x + (r + 5) * sin(b), y - (r + 5) * cos(b)], 0, a, 100))} color={GOOD} w={2.6} /> : <Ray points={[[x, y - r - 5], [x + 90, y - r - 5]]} />}<Source x={x} y={y - r - 5} r={3.5} /><Note x={x} y={y + 5}>6000 km</Note></>; }}
    </Stage>
  ),
  "when-the-fringes-fade": (p) => (
    <Stage {...p} label="A single slit lights a double slit 50 cm behind it. The single slit is opened wider." seconds={4.4} height={196} answer="w·1 mm/50 cm = 600 nm, so w = 0.3 mm">
      {(t, done) => { const s = done ? clamp(t / 4) : 0.1; const see = s < 0.02 ? 1 : abs(sin(PI * s) / (PI * s)); return <><Line d="M16 60V136M28 60V136" color={HOT} w={1.6} /><Slits x={60} y={98} h={78} at={[0]} gap={5 + 34 * s} /><Slits x={210} y={98} h={78} at={[-18, 18]} gap={6} /><Line d={`M60 ${98 - 2 - 15 * s}L210 80L330 98M60 ${98 + 2 + 15 * s}L210 116L330 98`} color={LINE} w={1.3} /><Fringes x={330} y={24} w={30} h={148} upright f={(v) => 0.5 + 0.5 * see * cos((v - 0.5) * 12 * PI)} n={150} /><Note x={60} y={194} color={done && s === 1 ? GOOD : INK} size={13}>{done ? `${(0.3 * s).toFixed(2)} mm` : "w"}</Note><Size from={[62, 20]} to={[208, 20]} gap={-13}>50 cm</Size></>; }}
    </Stage>
  ),
};

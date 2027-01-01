import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Plane, Point, Poly } from "../maths";
import { Angle } from "../things";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, mix, rad, range, soft, through, trace } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const re = ["Re", "Im"];
const BAR = <tspan style={{ textDecoration: "overline" }}>z</tspan>;
const one = (at) => <Note x={at([1, 0])[0] + 9} y={at([1, 0])[1] + 17} size={13}>1</Note>;
const polar = (r, degrees) => [r * Math.cos(rad(degrees)), r * Math.sin(rad(degrees))];
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
/** An arrow from the origin of a plane to a number. */
const hand = (at, z, color = HOT, words, dx = 8, dy = -6, side) => <g key={z.join()}><Arrow from={at([0, 0])} to={at(z)} color={color} />{words && <Note x={at(z)[0] + dx} y={at(z)[1] + dy} at={side ?? "start"} color={color}>{words}</Note>}</g>;
const ring = (at, c, r, k, props) => <Ring x={at(c)[0]} y={at(c)[1]} r={r * k} {...props} />;
const turnOf = (at, from, to, r, color = GOOD) => <Line d={through(trace((a) => at(polar(r, a)), from, to, 40))} color={color} />;

export default {
  "a-square-without-a-real-part": (p) => (
    <Stage {...p} label="The number 1 + i in the plane" seconds={3} height={186} answer="Angle 45° → 90°, length √2 → 2: (1 + i)² = 2i">
      {(t, done) => <Plane y={156} k={56} reach={[2, 2.4, 0.3, 2.2]} names={re} xt={[1]} yt={[1]}>{(at) => { const s = done ? go(t, 0.3, 2.4) : 0; return <>{hand(at, [1, 1], HOT, "1 + i")}{done && hand(at, polar(mix(Math.SQRT2, 2, s), mix(45, 90, s)), GOOD, s > 0.98 ? "2i" : "", -12, 4, "end")}<Angle at={at([0, 0])} from={0} to={45} r={34}>45°</Angle></>; }}</Plane>}
    </Stage>
  ),
  "without-solving": (p) => <Plot {...p} label="The parabola x² − 6x + 7" x={[-0.6, 6.6]} y={[-3, 8]} yt={[7]} xt={p.done ? [[3, "3"]] : []} curves={[[(x) => x * x - 6 * x + 7, { from: -0.1, to: 6.1 }]]} answer="6² − 2·7 = 22" then={{ dots: [[3 - Math.SQRT2, 0, "α", -4, -10, "end", GOOD], [3 + Math.SQRT2, 0, "β", 4, -10, "start", GOOD]] }}>{(at, x, done) => done && <><Note x={200} y={42} color={INK}>α + β = 6</Note><Note x={200} y={64} color={INK}>αβ = 7</Note></>}</Plot>,
  "only-the-lengths-count": (p) => (
    <Stage {...p} label="The numbers 3 + 4i and 5i in the plane" height={186} answer="5²/5 = 5: lengths multiply and divide">
      {(t, done) => <Plane x={150} y={160} k={27} reach={[2, 5, 0.3, 5.3]} names={re} xt={[3]} yt={[4]}>{(at) => <><Line d={`M${at([3, 0])}V${at([0, 4])[1]}H${at([0, 0])[0]}`} dash w={1.5} />{hand(at, [3, 4], HOT, "3 + 4i")}{hand(at, [0, 5], INK, "5i", -9, 6, "end")}{done && <><Note x={at([1.5, 2])[0] + 12} y={at([1.5, 2])[1] + 12} at="start" color={GOOD} size={16} clear>5</Note><Note x={at([0, 2])[0] - 12} y={at([0, 2])[1]} at="end" color={GOOD} size={16}>5</Note></>}</>}</Plane>}
    </Stage>
  ),
  "twice-the-other": (p) => (
    <Stage {...p} label="Two roots, one is twice the other, together 9" height={110} answer="3 + 6 = 9 and k = 3·6 = 18">
      {(t, done) => <><rect x="50" y="48" width="100" height="30" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="1.8" />{range(2).map((i) => <rect key={i} x={150 + i * 100} y="48" width="100" height="30" fill={INK} fillOpacity="0.16" stroke={LINE} strokeWidth="1.8" />)}{range(3).map((i) => <Note key={i} x={100 + i * 100} y={68} color={INK}>{done ? "3" : "α"}</Note>)}<Line d="M50 38V30H350V38" /><Note x={200} y={22}>9</Note></>}
    </Stage>
  ),
  "a-number-and-its-reflection": (p) => (
    <Stage {...p} label="A number z, its mirror image and their sum 9 + 2i" height={186} answer="3x = 9, −y = 2: z = 3 − 2i, 9 + 4 = 13">
      {(t, done) => <Plane x={80} y={96} k={29} reach={[1, 9.6, 2.7, 2.7]} names={re} xt={[9]} yt={[2]}>{(at) => <><Point p={at([9, 2])} dy={-12} dx={0} side="middle">z + 2{BAR} = 9 + 2i</Point>{done && <>{hand(at, [3, -2], GOOD, "z", 4, 18)}<Arrow from={at([3, -2])} to={at([9, 2])} color={HOT} /><Note x={at([6, 0])[0] + 14} y={at([6, 0])[1] + 18} at="start" color={HOT}>2{BAR}</Note>{hand(at, [3, 2], LINE, BAR, 4, -6)}</>}</>}</Plane>}
    </Stage>
  ),
  "turn-until-you-look-back": (p) => (
    <Stage {...p} label="The number √3 + i, 30 degrees above the axis" seconds={4} height={186} answer="6·30° = 180°: n = 6">
      {(t, done) => <Plane y={158} k={54} reach={[2.4, 2.4, 0.2, 2.3]} names={re}>{(at) => { const n = done ? 1 + Math.floor(go(t, 0.2, 3.4) * 5.001) : 1; return <>{range(n).map((i) => hand(at, polar(2, 30 * (i + 1)), i === 5 ? GOOD : i ? LINE : HOT))}<Note x={at(polar(2.1, 30))[0] + 4} y={at(polar(2.1, 30))[1]} at="start" color={HOT}>√3 + i</Note><Angle at={at([0, 0])} from={0} to={30} r={44}>30°</Angle>{done && <Note x={at([-2, 0.3])[0]} y={at([-2, 0.3])[1]} at="middle" color={n === 6 ? GOOD : INK}>{`n = ${n}`}</Note>}</>; }}</Plane>}
    </Stage>
  ),
  "how-many-answers": (p) => <Plot {...p} label="A plane for the curve of x² − 5|x| + 6" x={[-4.2, 4.2]} y={[-1.5, 8]} yt={[6]} xt={p.done ? [[-3, "−3"], [-2, "−2"], 2, 3] : []} curves={[[(x) => x * x - 5 * x + 6, { from: 0, to: 1.2 }]]} answer="|x| = 2 or |x| = 3: four solutions" then={{ curves: [[(x) => x * x - 5 * Math.abs(x) + 6, {}]], dots: [-3, -2, 2, 3].map((v) => [v, 0, "", 0, 0, "start", GOOD]) }} />,
  "roots-of-the-roots": (p) => (
    <Stage {...p} label="The two roots and what is known of them" height={p.done ? 130 : 90} answer="α³ + β³ + 2(αβ)√(αβ) = 144 + 16 = 160">
      {(t, done) => <><Rows x={[60, 130]} y={38} step={28} size={16} rows={[["α + β", "= 6"], ["αβ", "= 4"]]} />{done && <Rows x={[210, 290]} y={38} step={28} size={16} rows={[["α³ + β³", "= 6³ − 3·4·6"], ["", "= 144"], ["√(αβ)", "= 2"]]} on={(i) => i > 0} />}</>}
    </Stage>
  ),
  "nearest-and-farthest": (p) => (
    <Stage {...p} label="A disc with the centre 3 + 4i and the radius 2" height={196} answer="(5 − 2)·(5 + 2) = 21">
      {(t, done) => <Plane x={130} y={170} k={24} reach={[1, 7, 0.4, 6.2]} names={re} xt={[3]} yt={[4]}>{(at) => <><circle cx={at([3, 4])[0]} cy={at([3, 4])[1]} r={48} fill={HOT} fillOpacity="0.14" stroke={HOT} strokeWidth="2" /><Dot x={at([3, 4])[0]} y={at([3, 4])[1]} r={3.5} />{done ? <><Line d={through([at([0, 0]), at([4.2, 5.6])])} color={GOOD} /><Point p={at([1.8, 2.4])} color={GOOD} dx={-10} dy={0} side="end">3</Point><Point p={at([4.2, 5.6])} color={GOOD}>7</Point></> : <><Line d={through([at([3, 4]), at([5, 4])])} dash /><Note x={at([4, 4])[0]} y={at([4, 4])[1] - 7}>2</Note></>}</>}</Plane>}
    </Stage>
  ),
  "half-a-circle-not-a-whole-one": (p) => (
    <Stage {...p} label="The points 2 and −2" seconds={4} height={176} answer="Only the upper half: π·2 = 2π">
      {(t, done) => <Plane y={140} k={50} reach={[3, 3, 0.3, 2.3]} names={re} xt={[[-2, "−2"], 2]}>{(at) => { const a = done ? mix(6, 174, go(t, 0.2, 3)) : 62; const z = done ? polar(2, a - 54 * go(t, 3.1, 3.9)) : [0.6, 1.1]; return <>{done && turnOf(at, 0, a, 2, HOT)}<Line d={through([at([-2, 0]), at(z), at([2, 0])])} color={LINE} /><Point p={at(z)} color={done ? GOOD : INK} dx={0} dy={-12} side="middle">{done ? "90°" : "z"}</Point>{[[2, 0], [-2, 0]].map((c) => <Point key={c[0]} p={at(c)} open={done} color={HOT} />)}</>; }}</Plane>}
    </Stage>
  ),
  "always-above-the-axis": (p) => <Plot {...p} label="Parabolas that lie above the axis" seconds={p.done ? 4 : 0} x={[-3, 2.2]} y={[-5, 9]} answer="16 < 4k(k − 3): k > 4, so k = 5">{(at, v, done) => { const k = done ? mix(2, 5, clamp(((v + 3) / 5.2) * 1.15)) : 0; const f = (x) => k * x * x + 4 * x + k - 3; const r = done ? trace((x) => [x, f(x)], -3, 2.2, 90).filter(([, y]) => y < 9.2 && y > -5) : []; return done ? <><Line d={through(r.map(at))} color={k > 4 ? GOOD : HOT} w={2.6} /><Note x={338} y={40} at="end" color={k > 4 ? GOOD : HOT} size={16}>{`k = ${k.toFixed(1)}`}</Note></> : <Note x={290} y={50} color={INK}>kx² + 4x + k − 3</Note>; }}</Plot>,
  "both-roots-beyond-1": (p) => <Plot {...p} label="A parabola with the height 9 on the axis" x={[-0.4, 8.4]} y={[-8, 11]} xt={[1]} yt={[9]} curves={[[[[1, 0], [1, 10]], { dash: true, color: LINE }]]} answer="k ≥ 3 and 10 − 2k > 0: k = 3, 4" then={{ curves: [3, 4, 5].map((k) => [(x) => x * x - 2 * k * x + 9, { from: 0, to: k === 5 ? 2 : Math.min(8, k + Math.sqrt(k * k - 9 + 10)), color: k === 5 ? BAD : GOOD }]) }}>{(at, v, done) => done && <><Note x={at([3, 0])[0]} y={at([3, 0])[1] + 20} color={GOOD} size={13}>k = 3</Note><Note x={at([6.1, 2])[0]} y={at([6, 2.6])[1]} color={GOOD} size={13} at="end">k = 4</Note><Note x={at([1.6, -7])[0]} y={at([1.6, -6.6])[1]} color={BAD} size={13} at="end">k = 5</Note></>}</Plot>,
  "one-on-each-side": (p) => <Plot {...p} label="A parabola that is below the axis at 1 and at 3" x={[-2.4, 5.4]} y={[-6, 7]} xt={p.done ? [] : [1, 3]} answer="f(1) = −4 and f(3) = 4 − 2a < 0: a > 2" curves={p.done ? [] : [[[[1, 0], [1, 5]], { dash: true, color: LINE }], [[[3, 0], [3, 5]], { dash: true, color: LINE }]]} then={{ curves: [[(x) => x * x - 3 * x - 2, { from: -1.8, to: 4.8, color: GOOD, name: [4.5, "a = 3", 12, 8] }]], dots: [[1, -4, "f(1)", -8, 4, "end"], [3, -2, "f(3)", 10, 6]] }} />,
  "three-turns-make-a-whole": (p) => (
    <Stage {...p} label="1 and the two other cube roots of 1 on a circle" height={186} answer="(−2ω)⁵ + (−2ω²)⁵ = −32(ω² + ω) = 32">
      {(t, done) => <Plane y={92} k={66} reach={[1.7, 1.7, 1.25, 1.1]} names={re}>{(at) => <>{ring(at, [0, 0], 1, 66, { dash: true })}{[["1", 0, 8, -8, "start"], ["ω", 120, -8, -6, "end"], ["ω²", 240, -8, 14, "end"]].map(([w, a, dx, dy, side]) => <g key={w}>{hand(at, polar(1, a), HOT)}<Note x={at(polar(1, a))[0] + dx} y={at(polar(1, a))[1] + dy} at={side} color={INK} size={16}>{w}</Note></g>)}{done && <Note x={392} y={40} at="end" color={GOOD}>1 + ω + ω² = 0</Note>}</>}</Plane>}
    </Stage>
  ),
  "the-same-forwards-and-backwards": (p) => { const f = (x) => x ** 4 - 5 * x ** 3 + 8 * x * x - 5 * x + 1; const [a, b] = [(3 - Math.sqrt(5)) / 2, (3 + Math.sqrt(5)) / 2]; return <Plot {...p} label="A plane for the curve" x={[-0.25, 3]} y={[-1.6, 2.2]} xt={[1]} yt={[]} curves={p.done ? [[f, { from: -0.15, to: 2.86 }]] : []} answer="u = x + 1/x is 2 or 3: x = 1 (double), 0.38, 2.62" then={{ dots: [[a, 0, "0.38", 4, -10, "start", GOOD], [1, 0, "", 0, 0, "start", GOOD], [b, 0, "2.62", -6, -10, "end", GOOD]] }}>{(at, x, done) => !done && <Note x={210} y={62}>1, −5, 8, −5, 1</Note>}</Plot>; },
  "shapes-in-the-plane": (p) => (
    <Stage {...p} label="Four conditions for z" height={166} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => ["P", "Q", "R", "S"].map((w, i) => { const k = 15; const [x, y] = [52 + i * 99, 72]; return <g key={w}><Line d={`M${x - 40} ${y}H${x + 40}M${x} ${y - 44}V${y + 44}`} w={1.3} />{[[[0, 1], [0, -1]], [[0, 0]], [[1, 0], [-1, 0]], [[1, 0]]][i].map(([a, b]) => <Dot key={`${a}${b}`} x={x + a * k} y={y - b * k} r={3.2} />)}{done && [<Line key="p" d={`M${x - 40} ${y}H${x + 40}`} color={GOOD} w={3} />, <circle key="q" cx={x} cy={y} r={2 * k} stroke={GOOD} strokeWidth="2.4" />, <ellipse key="r" cx={x} cy={y} rx={2 * k} ry={Math.sqrt(3) * k} stroke={GOOD} strokeWidth="2.4" />, <Line key="s" d={`M${x + k} ${y}l26 -26`} color={GOOD} w={2.6} />][i]}<Note x={x} y={138} color={INK} size={13}>{["|z−i| = |z+i|", <tspan key="z">z·{BAR} = 4</tspan>, "sum = 4", "arg(z−1) = 45°"][i]}</Note>{done && <Note x={x} y={158} size={13} color={GOOD}>{["real axis", "circle", "ellipse", "ray"][i]}</Note>}</g>; })}
    </Stage>
  ),
  "a-quarter-turn": (p) => (
    <Stage {...p} label="z, iz and their sum" height={196} answer="Half of the square: 6·6/2 = 18">
      {(t, done) => <Plane x={190} y={176} k={18} reach={[5, 7, 0.3, 8.4]} names={re}>{(at) => { const z = polar(6, 28); const iz = times(z, [0, 1]); const sum = [z[0] + iz[0], z[1] + iz[1]]; return <>{done && <Poly of={[z, iz, sum].map(at)} color={GOOD} fill={GOOD} />}{hand(at, z, HOT, "z", 8, 8)}{done ? <>{hand(at, iz, HOT, "iz", -8, 0, "end")}<Point p={at(sum)} dx={0} dy={-10} side="middle">z + iz</Point><Line d={through([at([0.55, 0.3].map((v) => v)), at([0.24, 0.84]), at([-0.3, 0.55])])} w={1.5} /></> : <Note x={at([3, 1])[0]} y={at([3, 1])[1] - 14}>6</Note>}</>; }}</Plane>}
    </Stage>
  ),
  "whole-number-roots": (p) => (
    <Stage {...p} label="Rectangles with the area 36" height={176} answer="k = 37, 20, 15, 13, 12: five values">
      {(t, done) => { const k = 6.6; const list = done ? [[36, 1], [18, 2], [12, 3], [9, 4], [6, 6]] : [[12, 3]]; const spots = [[28, 20], [28, 48], [232, 48], [28, 88], [190, 88]]; return list.map(([a, b], i) => { const [x, y] = done ? spots[i] : [150, 60]; return <g key={a}><rect x={x} y={y} width={a * k} height={b * k} fill={GOOD} fillOpacity={done ? 0.25 : 0.1} stroke={done ? GOOD : LINE} strokeWidth="1.8" /><Note x={x + a * k + 8} y={y + (b * k) / 2 + 5} at="start" color={INK} size={13}>{done ? `${a} + ${b} = ${a + b}` : ""}</Note>{!done && <><Note x={200} y={77} color={INK}>36</Note><Note x={200} y={52}>α</Note><Note x={142} y={77} at="end">β</Note></>}</g>; }); }}
    </Stage>
  ),
  "the-highest-view": (p) => (
    <Stage {...p} label="A circle with the centre 10 on the real axis and the radius 5; a line from the origin to a point z of the circle makes the angle arg z with the axis" seconds={4} height={214} answer="sin φ = 5/10: φ = 30°">
      {(t, done) => { const k = 18; const at = ([x, y]) => [50 + x * k, 116 - y * k]; const a = done ? mix(20, 120, go(t, 0.2, 3.2)) : 62; const z = [10 + 5 * Math.cos(rad(a)), 5 * Math.sin(rad(a))]; const phi = (Math.atan2(z[1], z[0]) * 180) / Math.PI; return <><Arrow from={[30, 116]} to={[366, 116]} color={LINE} w={1.5} /><Arrow from={[50, 180]} to={[50, 12]} color={LINE} w={1.5} /><Note x={366} y={108} at="end" size={13}>Re</Note><Note x={58} y={20} at="start" size={13}>Im</Note><Ring x={230} y={116} r={90 * 1} color={HOT} /><Dot x={230} y={116} r={3.5} /><Note x={230} y={134}>10</Note><Line d={through([at([0, 0]), at(z)])} color={done ? GOOD : INK} /><Line d={through([at([10, 0]), at(z)])} dash /><Note x={(230 + at(z)[0]) / 2 + 9} y={(116 + at(z)[1]) / 2 + 4} at="start">5</Note><Point p={at(z)} color={done ? GOOD : INK}>z</Point><Angle at={[50, 116]} from={0} to={phi} r={52} gap={20} color={done ? GOOD : undefined}>{done ? `${Math.round(phi)}°` : "arg z"}</Angle></>; }}
    </Stage>
  ),
  "real-coefficients": (p) => (
    <Stage {...p} label="Places of two roots in the plane" height={176} answer="S is false: with b > 0 both are negative">
      {(t, done) => <Plane y={88} k={20} reach={[6, 7, 3.6, 3.6]} names={re} xt={[2]} yt={[3]}>{(at) => <><Point p={at([2, 3])} color={HOT}>2 + 3i</Point>{done && <><Point p={at([2, -3])} color={HOT} dy={12}>2 − 3i, c = 2² + 3² = 13</Point><Line d={through([at([2, 3]), at([2, -3])])} color={HOT} dash />{[-5, -2].map((v) => <Point key={v} p={at([v, 0])} color={BAD} />)}<Note x={at([-3.5, 0])[0]} y={at([-3.5, 0])[1] - 14} color={BAD} size={13}>real, but below 0</Note></>}</>}</Plane>}
    </Stage>
  ),
  "real-together-with-its-inverse": (p) => (
    <Stage {...p} label="The circle with the radius 1" height={186} answer="On the circle it is real, but 2 + ½ is real as well">
      {(t, done) => <Plane y={94} k={58} reach={[2.4, 2.7, 1.3, 1.2]} names={re}>{(at) => { const z = polar(1, 52); return <>{one(at)}{ring(at, [0, 0], 1, 58, { color: HOT })}<Point p={at(z)}>z</Point>{done && <><Point p={at([z[0], -z[1]])} dy={14}>1/z</Point><Line d={through([at(z), at([z[0], -z[1]])])} dash /><Point p={at([2, 0])} color={BAD} dx={0} dy={-12} side="middle">2</Point><Point p={at([0.5, 0])} color={BAD} dx={-4} dy={-10} side="end">½</Point></>}</>; }}</Plane>}
    </Stage>
  ),
  "six-factors-at-once": (p) => (
    <Stage {...p} label="Seven points on the circle with the radius 1, and the point 2" height={196} answer="(2⁷ − 1)/(2 − 1) = 127">
      {(t, done) => <Plane x={150} y={98} k={72} reach={[1.5, 2.3, 1.25, 1.2]} names={re} xt={[2]}>{(at) => <>{ring(at, [0, 0], 1, 72, { dash: true })}{done && range(7).map((i) => <Line key={i} d={through([at([2, 0]), at(polar(1, (i * 360) / 7))])} color={i ? GOOD : LINE} w={1.6} />)}{range(7).map((i) => <Dot key={i} x={at(polar(1, (i * 360) / 7))[0]} y={at(polar(1, (i * 360) / 7))[1]} color={i ? HOT : INK} />)}<Note x={at(polar(1.13, 51))[0]} y={at(polar(1.13, 51))[1]} at="start" color={HOT}>ω</Note><Note x={at([1, 0])[0] - 10} y={at([1, 0])[1] - 9} color={INK}>1</Note><Dot x={at([2, 0])[0]} y={at([2, 0])[1]} /></>}</Plane>}
    </Stage>
  ),
  "from-the-circle-to-a-line": (p) => (
    <Stage {...p} label="A point z on the circle with the radius 1" seconds={5} height={196} answer="A, D: w = i·cot(θ/2), it runs along the axis">
      {(t, done) => <Plane y={98} k={42} reach={[3.4, 3.4, 2.2, 2]} names={re}>{(at) => { const a = done ? mix(54, 306, clamp(t / 4.6)) : 70; const w = 1 / Math.tan(rad(a) / 2); return <>{one(at)}{ring(at, [0, 0], 1, 42, { color: HOT })}<Point p={at([1, 0])} open color={HOT} />{done && <Line d={through([at([0, -2.1]), at([0, 1.95])])} color={GOOD} w={3} opacity="0.5" />}<Point p={at(polar(1, a))} color={INK} dx={a > 180 ? -10 : 9} side={a > 180 ? "end" : "start"}>z</Point>{done && <Point p={at([0, w])} color={GOOD} dx={12} dy={5}>w</Point>}</>; }}</Plane>}
    </Stage>
  ),
  "the-fairest-meeting-point": (p) => (
    <Stage {...p} label="The points 0, 3 and 6i in the plane" height={196} answer="Best at 1 + 2i: 5 + 8 + 17 = 30">
      {(t, done) => <Plane x={150} y={170} k={24} reach={[1.5, 6, 0.4, 6.3]} names={re} xt={[3]} yt={[6]}>{(at) => <>{done && <>{[[0, 0], [3, 0], [0, 6]].map((c) => <Line key={c.join()} d={through([at(c), at([1, 2])])} color={GOOD} />)}<Point p={at([1, 2])} color={GOOD} dx={12}>1 + 2i</Point></>}{[[0, 0], [3, 0], [0, 6]].map((c) => <Dot key={c.join()} x={at(c)[0]} y={at(c)[1]} color={HOT} r={5.5} />)}{done && <><Note x={280} y={60} at="start">1² + 2² = 5</Note><Note x={280} y={84} at="start">2² + 2² = 8</Note><Note x={280} y={108} at="start">1² + 4² = 17</Note></>}</>}</Plane>}
    </Stage>
  ),
  "one-root-for-three-equations": (p) => (
    <Stage {...p} label="Three equations with one common root" height={p.done ? 150 : 110} answer="x² = 16: x = 4, and a + b = −(4 + 12) = −16">
      {(t, done) => <><Rows x={[90, 190]} y={34} step={30} size={16} rows={[["x² + ax", "+ 12 = 0"], ["x² + bx", "+ 20 = 0"], ["x² + (a+b)x", "+ 48 = 0"]]} />{done && <><Line d="M290 24v42" color={HOT} /><Note x={302} y={50} at="start" color={HOT}>1 + 2 − 3:</Note><Note x={200} y={136} color={GOOD} size={16}>x² + 12 + 20 − 48 = 0</Note></>}</>}
    </Stage>
  ),
  "a-power-meets-its-mirror-image": (p) => (
    <Stage {...p} label="The circle with the radius 1 and the point 0" height={196} answer="z = 0 and z⁶ = 1: 1 + 6 = 7">
      {(t, done) => <Plane y={98} k={68} reach={[1.7, 1.7, 1.25, 1.2]} names={re}>{(at) => <>{one(at)}{ring(at, [0, 0], 1, 68, { dash: true })}{done && <>{range(6).map((i) => <g key={i}><Line d={through([at([0, 0]), at(polar(1, i * 60))])} w={1.4} dash /><Dot x={at(polar(1, i * 60))[0]} y={at(polar(1, i * 60))[1]} r={6} color={GOOD} /></g>)}<Dot x={200} y={98} r={6} color={GOOD} /></>}</>}</Plane>}
    </Stage>
  ),
  "exactly-three": (p) => <Plot {...p} label="The curve u = x² − 2x" x={[-1.3, 3.3]} y={[-1.7, 4]} names={["x", "u"]} xt={[1]} yt={p.done ? [[-1, "−1"], 1] : []} curves={[[(x) => x * x - 2 * x, { from: -1.2, to: 3.2 }]]} answer="u = 1 gives two, u = a = −1 gives the third" then={{ curves: [[() => 1, { dash: true, color: LINE }], [() => -1, { dash: true, color: LINE }]], dots: [[1 - Math.SQRT2, 1], [1 + Math.SQRT2, 1], [1, -1]].map(([a, b]) => [a, b, "", 0, 0, "start", GOOD]) }} />,
  "twice-as-far-from-one-point": (p) => (
    <Stage {...p} label="The points 0 and 3" seconds={4} height={196} answer="B, D: |z + 1| = 2, the largest |z| is 3">
      {(t, done) => <Plane x={200} y={98} k={36} reach={[4.2, 4.2, 2.4, 2.3]} names={re} xt={done ? [[-1, "−1"], 3] : [3]}>{(at) => { const a = done ? mix(20, 380, clamp(t / 3.6)) : 75; const z = [-1 + 2 * Math.cos(rad(a)), 2 * Math.sin(rad(a))]; return <>{done && ring(at, [-1, 0], 2, 36, { color: HOT })}<Line d={through([at([0, 0]), at(z)])} color={INK} /><Line d={through([at([3, 0]), at(z)])} color={LINE} /><Point p={at([0, 0])} color={HOT} /><Point p={at([3, 0])} color={HOT} /><Point p={at(z)} color={done ? GOOD : INK} dx={-10} side="end">z</Point>{!done && <Note x={at([1.6, 1.4])[0]} y={at([1.6, 1.4])[1] - 2} at="start">twice as long</Note>}{done && <Dot x={at([-1, 0])[0]} y={at([-1, 0])[1]} r={3.5} color={GOOD} />}</>; }}</Plane>}
    </Stage>
  ),
  "roots-on-the-move": (p) => <Plot {...p} label="The parabola for one value of a" seconds={p.done ? 5 : 0} x={[-3.4, 9]} y={[-7, 7]} xt={[2, 6]} answer="(x − a)² = 6 − a: A, B and D">{(at, v, done) => { const a = done ? mix(0, 6, (v + 3.4) / 12.4) : 0; const f = (x) => (x - a) ** 2 + a - 6; const d = Math.sqrt(Math.max(0, 6 - a)); const w = Math.sqrt(13 - a); return <><Line d={through(trace((x) => [x, f(x)], Math.max(-3.4, a - w), Math.min(9, a + w), 70).map(at))} color={HOT} w={2.5} />{done && [a - d, a + d].map((x, i) => <Dot key={i} x={at([x, 0])[0]} y={at([x, 0])[1]} r={5} color={x > 0.02 ? GOOD : BAD} />)}<Note x={340} y={164} at="end" color={INK} size={16}>{done ? `a = ${a.toFixed(1)}` : "a = 0"}</Note></>; }}</Plot>,
  "walking-round-an-octagon": (p) => (
    <Stage {...p} label="A regular octagon in a circle with the radius 1 and a point P on the circle" seconds={5} height={196} answer="|z⁸ − 1| is at most 1 + 1 = 2">
      {(t, done) => { const a = done ? mix(0, 45, clamp(t / 3.4)) - 22.5 * go(t, 3.5, 4.7) : 32; const at = ([x, y]) => [140 + 80 * x, 98 - 80 * y]; const P = polar(1, a + 0.001); const product = range(8).reduce((s, i) => s * Math.hypot(P[0] - polar(1, i * 45)[0], P[1] - polar(1, i * 45)[1]), 1); return <><Ring x={140} y={98} r={80} dash /><Poly of={range(8).map((i) => at(polar(1, i * 45)))} color={HOT} />{range(8).map((i) => <Line key={i} d={through([at(P), at(polar(1, i * 45))])} color={SOFT} w={1.5} />)}<Point p={at(P)} color={done ? GOOD : INK}>P</Point>{done && <><Note x={320} y={74}>product</Note><Note x={320} y={104} color={GOOD} size={22}>{product.toFixed(2)}</Note></>}</>; }}
    </Stage>
  ),
  "whole-numbers-behind-a-parabola": (p) => <Plot {...p} label="A parabola with the height 1 on the axis, both zeros between 0 and 1" x={[-0.08, 1.14]} y={[-0.35, 1.25]} xt={[1]} yt={[1]} curves={p.done ? [] : [[(x) => 5 * x * x - 5 * x + 1, { from: 0, to: 1, color: LINE, dash: true }]]} answer="k² > 4n and k < n + 1: n = 5, k = 5" then={{ curves: [[(x) => 5 * x * x - 5 * x + 1, { from: 0, to: 1, color: GOOD }], [(x) => 4 * x * x - 4 * x + 1, { from: 0, to: 1, color: BAD }]], dots: [[0.2764, 0, "", 0, 0, "start", GOOD], [0.7236, 0, "", 0, 0, "start", GOOD]] }}>{(at, x, done) => done && <><Note x={at([0.5, 0])[0]} y={54} color={GOOD} size={13}>5x² − 5x + 1</Note><Note x={at([0.5, 0])[0]} y={78} color={BAD} size={13}>n = 4, k = 4 only touches</Note></>}</Plot>,
};

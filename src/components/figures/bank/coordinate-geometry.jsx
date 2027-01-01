import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Minis, Plane, Point, Poly } from "../maths";
import { Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, soft, through, trace } from "../math";

const { sqrt, cos, sin, hypot, abs } = Math;
const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const seg = (at, p, q, color = LINE, dash, w = 2) => <Line d={through([at(p), at(q)])} color={color} dash={dash} w={w} />;
const curve = (at, f, a, b, color = HOT, w = 2.4, dash) => <Line d={through(trace(f, a, b, 90).map(at))} color={color} w={w} dash={dash} />;
const oval = (at, a, b, color = HOT, w = 2.4, c = [0, 0]) => curve(at, (s) => [c[0] + a * cos(s), c[1] + b * sin(s)], 0, TAU, color, w);
/** y² = 4ax up to the heights `low` and `high`. */
const bowl = (at, a, low, high, color = HOT) => curve(at, (y) => [(y * y) / (4 * a), y], low, high, color);
/** The mark of a right angle at `p` between the directions `u` and `v`. */
const square = (at, p, u, v, s = 0.45, color = GOOD) => { const [a, b] = [u, v].map(([x, y]) => [(x / hypot(x, y)) * s, (y / hypot(x, y)) * s]); return <Line d={through([[p[0] + a[0], p[1] + a[1]], [p[0] + a[0] + b[0], p[1] + a[1] + b[1]], [p[0] + b[0], p[1] + b[1]]].map(at))} color={color} w={1.7} />; };
/** Words at the middle of a distance, moved by dx, dy. */
const mid = (at, p, q, words, dx = 0, dy = 0, color = GOOD, side = "middle") => { const [x, y] = at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); return <Note x={x + dx} y={y + dy} at={side} color={color}>{words}</Note>; };
/** The ends of an ellipse round the origin. */
const ends = (at, a, b) => <><Note x={at([a, 0])[0] + 6} y={at([a, 0])[1] - 7} at="start" size={13}>{a}</Note><Note x={at([0, b])[0] - 7} y={at([0, b])[1] - 7} at="end" size={13}>{b}</Note></>;
const spot = (at, p, words, dx, dy, side, color) => <Point p={at(p)} dx={dx} dy={dy} side={side} color={color}>{words}</Point>;
/** A line through `p` with the direction `u`, `a` and `b` long to both sides. */
const ray = (at, p, u, a, b, color = LINE, dash, w = 2) => { const l = hypot(...u); return seg(at, [p[0] - (u[0] / l) * a, p[1] - (u[1] / l) * a], [p[0] + (u[0] / l) * b, p[1] + (u[1] / l) * b], color, dash, w); };

export default {
  "at-a-right-angle": (p) => (
    <Stage {...p} label="The line 2x + 3y = 5" height={190} answer="Steps 3 and −2 turn into 2 and 3: slope 3/2">
      {(t, done) => <Plane x={150} y={150} k={28} reach={[2.4, 6, 0.9, 4.4]}>{(at) => <>{ray(at, [1, 1], [3, -2], 3.9, 3.4, HOT, false, 2.4)}{done && <><Line d={through([[-2, 3], [1, 3], [1, 1]].map(at))} dash />{mid(at, [-2, 3], [1, 3], "3", -14, -6, INK)}{mid(at, [1, 3], [1, 1], "−2", -6, -6, INK, "end")}{ray(at, [1, 1], [2, 3], 1.6, 4, GOOD)}<Line d={through([[1, 1], [3, 1]].map(at))} color={GOOD} dash /><Line d={through([[3, 1], [3, 4]].map(at))} color={GOOD} dash />{mid(at, [3, 1], [3, 4], "3", 9, 4, GOOD, "start")}{mid(at, [1, 1], [3, 1], "2", 6, -6)}</>}</>}</Plane>}
    </Stage>
  ),
  "how-far-from-the-line": (p) => (
    <Stage {...p} label="The point 3, 1 and the line 3x + 4y + 2 = 0" height={176} answer="|3·3 + 4·1 + 2| / 5 = 15/5 = 3">
      {(t, done) => <Plane x={180} y={82} k={27} reach={[4.4, 5.4, 2.9, 2.1]} xt={[3]} yt={[1]}>{(at) => <>{ray(at, [0, -0.5], [4, -3], 4.4, 3.6, HOT, false, 2.4)}{done && <>{seg(at, [3, 1], [1.2, -1.4], GOOD, false, 2.6)}{square(at, [1.2, -1.4], [3, 4], [4, -3], 0.35)}{mid(at, [3, 1], [1.2, -1.4], "3", -8, -2, GOOD, "end")}</>}{spot(at, [3, 1], "(3, 1)")}</>}</Plane>}
    </Stage>
  ),
  "find-the-centre": (p) => (
    <Stage {...p} label="A circle through the origin" height={196} answer="(x − 3)² + (y + 4)² = 25: r = 5">
      {(t, done) => <Plane x={160} y={44} k={16} reach={[4, 11, 9.2, 1.8]}>{(at) => <><Ring x={at([3, -4])[0]} y={at([3, -4])[1]} r={80} color={HOT} w={2.4} />{done && <><Line d={through([[0, 0], [3, 0], [3, -4]].map(at))} dash />{seg(at, [0, 0], [3, -4], GOOD, false, 2.6)}{mid(at, [0, 0], [3, 0], "3", 0, -6, INK)}{mid(at, [3, 0], [3, -4], "4", 8, 5, INK, "start")}{mid(at, [0, 0], [3, -4], "5", -8, 10, GOOD, "end")}{spot(at, [3, -4], "(3, −4)", 9, 5)}</>}</>}</Plane>}
    </Stage>
  ),
  "tangent-from-outside": (p) => (
    <Stage {...p} label="The circle with the radius 5 and a tangent from the point 7, 1" height={212} answer="√(50 − 25) = 5">
      {(t, done) => <Plane x={150} y={110} k={17.5} reach={[5.6, 9, 5.5, 5.3]}>{(at) => <><Ring x={150} y={110} r={87.5} color={HOT} w={2.4} />{ray(at, [7, 1], [-4, 3], 0, done ? 5 : 6.4, done ? GOOD : INK, false, 2.4)}{done && <>{seg(at, [0, 0], [3, 4])}{seg(at, [0, 0], [7, 1], LINE, true)}{square(at, [3, 4], [-3, -4], [4, -3], 0.6)}{mid(at, [0, 0], [3, 4], "5", -7, -4, INK, "end")}{mid(at, [0, 0], [7, 1], "√50", 4, 16, INK)}{mid(at, [3, 4], [7, 1], "5", 7, -4, GOOD, "start")}</>}{spot(at, [7, 1], "(7, 1)")}{!done && <Note x={at([-3.7, 3.9])[0]} y={at([-3.7, 3.9])[1]} at="end">r = 5</Note>}</>}</Plane>}
    </Stage>
  ),
  "distance-to-the-focus": (p) => (
    <Stage {...p} label="The parabola y² = 12x with its focus S and the point with x = 4" height={206} answer="As far as from x = −3: 4 + 3 = 7">
      {(t, done) => <Plane x={130} y={106} k={12} reach={[5, 17, 8.2, 7.6]} xt={done ? [[4, "4"], [-3, "−3"]] : [4]}>{(at) => { const P = [4, sqrt(48)]; return <>{bowl(at, 3, -8.2, 8.2)}{seg(at, [4, 0], P, LINE, true, 1.6)}{seg(at, [3, 0], P, done ? GOOD : INK, false, 2.4)}{done && <><Line d={`M${at([-3, 0])[0]} 18V200`} dash />{seg(at, [-3, P[1]], P, GOOD, false, 2.4)}{mid(at, [-3, P[1]], P, "7", -24, -6)}</>}{spot(at, P, "P", 8, 14)}{spot(at, [3, 0], "S", -5, -9, "end")}</>; }}</Plane>}
    </Stage>
  ),
  "how-flat-is-the-ellipse": (p) => (
    <Stage {...p} label="An ellipse with its two foci" height={170} answer="a = 5, b = 3, c = 4: e = c/a = 4/5">
      {(t, done) => <Plane x={200} y={88} k={23} reach={[6, 6, 3.3, 3.2]}>{(at) => <>{oval(at, 5, 3)}{done && <>{seg(at, [0, 3], [4, 0], GOOD)}{seg(at, [0, 0], [0, 3], INK, false, 2.6)}{seg(at, [0, 0], [4, 0], GOOD, false, 3)}{mid(at, [0, 0], [0, 3], "3", -8, 5, INK, "end")}{mid(at, [0, 3], [4, 0], "5", 6, -4, INK, "start")}{mid(at, [0, 0], [4, 0], "4", 0, 18)}</>}{[-4, 4].map((x) => <g key={x}>{spot(at, [x, 0], "")}</g>)}</>}</Plane>}
    </Stage>
  ),
  "same-piece-from-both-axes": (p) => (
    <Stage {...p} label="A line through 2, 3 that turns round this point" seconds={3} height={190} answer="2/a + 3/a = 1: a = 5, area 25/2 = 12.5">
      {(t, done) => { const a = done ? mix(3.5, 5, go(t, 0.2, 2.4)) : 3.5; const b = (3 * a) / (a - 2); const end = done && a > 4.99; return <Plane x={130} y={162} k={19} reach={[0.6, 9.5, 0.5, 7.3]} xt={end ? [2, 5] : [2]} yt={end ? [3, 5] : [3]}>{(at) => <>{end && <Poly of={[[0, 0], [5, 0], [0, 5]].map(at)} color="none" fill={GOOD} />}{seg(at, [a, 0], [0, b], end ? GOOD : HOT, false, 2.6)}{spot(at, [2, 3], "(2, 3)")}</>}</Plane>; }}
    </Stage>
  ),
  "where-all-lines-meet": (p) => (
    <Stage {...p} label="The line for k = 0" seconds={5} height={186} answer="2x + y = 4 and x − y = 5: (3, −2), sum 1">
      {(t, done) => <Plane x={140} y={66} k={19} reach={[4, 11, 5.7, 2.6]} >{(at) => { const line = (k, color, w) => <g key={k}>{ray(at, [3, -2], [1 - k, -(2 + k)], 4.2, k === 0 ? 4.2 : 4.2, color, false, w)}</g>; const ks = [0, 1, 2.5, -4, -2, -1, -0.5]; const n = done ? Math.min(6, Math.floor(t * 1.6)) : 0; return <>{ks.slice(0, n).map((k) => line(k, LINE, 1.6))}{line(ks[n], HOT, 2.6)}<Note x={310} y={34} at="start" color={INK}>{`k = ${String(ks[n]).replace("-", "−")}`}</Note>{done && <>{spot(at, [3, -2], "", 0, 0, "start", GOOD)}<Note x={310} y={92} at="start" color={GOOD}>(3, −2)</Note></>}</>; }}</Plane>}
    </Stage>
  ),
  "to-the-river-and-home": (p) => (
    <Stage {...p} label="The points A(1, 2) and B(5, 1) above the x axis; a dashed way leads from A to a point of the axis and from there to B" seconds={4} height={186} answer="B′(5, −1): straight on √(4² + 3²) = 5">
      {(t, done) => { const x = done ? mix(1.9, 11 / 3, go(t, 0.3, 2.6)) : 1.9; const turn = done ? go(t, 2.6, 3.4) : 0; return <Plane x={90} y={118} k={41} reach={[0.4, 6.3, 1.4, 2.3]} xt={[1, 5]} yt={[1, 2]}>{(at) => <>{turn > 0 && <>{seg(at, [5, 1], [5, -1], LINE, true, 1.5)}{seg(at, [x, 0], [5, -1], GOOD)}{spot(at, [5, -1], "B′", 9, 5)}</>}<Line d={through([[1, 2], [x, 0], [5, 1]].map(at))} color={done ? GOOD : HOT} dash={!done} w={2.4} />{spot(at, [1, 2], "A(1, 2)")}{spot(at, [5, 1], "B(5, 1)")}{done && <><Dot x={at([x, 0])[0]} y={at([x, 0])[1]} r={4.6} color={GOOD} /><Note x={at([2.7, 2])[0]} y={at([2.7, 2])[1]} at="start" color={GOOD}>{`way ${(hypot(x - 1, 2) + hypot(5 - x, 1)).toFixed(2)}`}</Note></>}</>}</Plane>; }}
    </Stage>
  ),
  "two-centres-of-one-triangle": (p) => (
    <Stage {...p} label="The triangle with the corners 0, 0 and 8, 0 and 0, 6" height={192} answer="Heights meet at (0, 0), circle round (4, 3): 5">
      {(t, done) => <Plane x={130} y={142} k={15.5} reach={[2.4, 13, 2.4, 8]} xt={[8]} yt={[6]}>{(at) => <><Poly of={[[0, 0], [8, 0], [0, 6]].map(at)} color={HOT} w={2.6} fill={done ? undefined : HOT} />{done && <><Ring x={at([4, 3])[0]} y={at([4, 3])[1]} r={77.5} color={LINE} />{seg(at, [0, 0], [4, 3], GOOD, false, 2.8)}{mid(at, [0, 0], [4, 3], "5", 2, 18)}{spot(at, [4, 3], "", 0, 0, "start", GOOD)}{spot(at, [0, 0], "", 0, 0, "start", GOOD)}</>}</>}</Plane>}
    </Stage>
  ),
  "a-chord-on-a-line": (p) => (
    <Stage {...p} label="The circle with the radius 5 and the line 3x + 4y = 15" height={208} answer="Distance 15/5 = 3, half chord √(25 − 9) = 4">
      {(t, done) => <Plane x={200} y={110} k={17} reach={[7, 8, 5.4, 5.3]}>{(at) => <><Ring x={200} y={110} r={85} color={LINE} w={2.2} />{ray(at, [1.8, 2.4], [4, -3], 6.2, 6.2, HOT, false, 2.2)}{done && <>{seg(at, [-1.4, 4.8], [5, 0], GOOD, false, 4)}{seg(at, [0, 0], [1.8, 2.4], INK)}{seg(at, [0, 0], [-1.4, 4.8], LINE, true)}{square(at, [1.8, 2.4], [-3, -4], [4, -3], 0.6)}{mid(at, [0, 0], [1.8, 2.4], "3", 9, 9, INK, "start")}{mid(at, [0, 0], [-1.4, 4.8], "5", -8, 4, INK, "end")}{mid(at, [1.8, 2.4], [5, 0], "4", 8, -4, GOOD, "start")}{mid(at, [1.8, 2.4], [-1.4, 4.8], "4", 8, -4, GOOD, "start")}</>}</>}</Plane>}
    </Stage>
  ),
  "one-line-for-two-circles": (p) => (
    <Stage {...p} label="Two circles with the radii 7 and 2 stand on one line, their centres are 13 apart" height={188} answer="√(13² − 5²) = 12">
      {(t, done) => { const [A, B] = [[130, 88], [274, 148]]; return <><Line d="M30 172H374" w={1.8} /><Ring x={130} y={88} r={84} color={HOT} w={2.4} /><Ring x={274} y={148} r={24} color={HOT} w={2.4} /><Line d={`M${A}V172M${B}V172`} /><Line d={`M${A}L${B}`} color={INK} /><Note x={222} y={110} color={INK} at="start">13</Note><Note x={121} y={done ? 120 : 138} at="end">{done ? "5" : "7"}</Note><Note x={283} y={165} at="start">2</Note>{done && <><Line d="M130 148H274" color={GOOD} w={2.6} /><Line d="M130 172H274" color={GOOD} w={2.6} /><Line d="M130 139h9v9" color={GOOD} w={1.6} /><Note x={164} y={142} color={GOOD}>12</Note></>}<Dot x={130} y={88} r={4} /><Dot x={274} y={148} r={4} /></>; }}
    </Stage>
  ),
  "touching-one-axis-cutting-the-other": (p) => (
    <Stage {...p} label="A circle touches the x axis at 5, 0 and cuts a piece of the length 24 from the y axis (not to scale)" height={200} answer="√(5² + 12²) = 13">
      {(t, done) => { const [k, r] = done ? [6, 13] : [10.5, 7.6]; const h = sqrt(r * r - 25); return <Plane x={160} y={172} k={k} reach={[62 / k, 120 / k, 10 / k, 157 / k]} xt={[5]}>{(at) => <><Ring x={at([5, r])[0]} y={at([5, r])[1]} r={r * k} color={HOT} w={2.4} /><Line d={through([at([0, r - h]), at([0, r + h])])} color={INK} w={4} /><Note x={done ? 148 : 170} y={at([0, r])[1] + (done ? -30 : 5)} at={done ? "end" : "start"} color={INK}>{done ? "12" : "24"}</Note>{done ? <>{seg(at, [0, r], [5, r], INK)}{seg(at, [5, r], [0, r + h], GOOD, false, 2.6)}{mid(at, [0, r], [5, r], "5", 0, 17, INK)}{mid(at, [5, r], [0, r + h], "13", 8, 0, GOOD, "start")}{spot(at, [5, r], "")}</> : <Note x={350} y={186} at="end" size={13}>not to scale</Note>}<Dot x={at([5, 0])[0]} y={at([5, 0])[1]} r={4.4} /></>}</Plane>; }}
    </Stage>
  ),
  "through-the-focus": (p) => (
    <Stage {...p} label="The parabola y² = 8x and a line with the slope 1 through its focus" height={196} answer="x₁ + x₂ = 12, so 12 + 4 = 16">
      {(t, done) => <Plane x={90} y={134} k={11} reach={[3, 24, 5, 10.4]} xt={done ? [[2, "2"]] : []}>{(at) => { const s = sqrt(32); const [A, B] = [[6 + s, 4 + s], [6 - s, 4 - s]]; return <>{bowl(at, 2, -5, 10.8)}{ray(at, [2, 0], [1, 1], 4, 15, done ? LINE : INK)}{done && <>{seg(at, A, B, GOOD, false, 3.4)}{mid(at, A, B, "16", 10, 8, GOOD, "start")}{[A, B].map((q) => <g key={q[0]}>{spot(at, q, "", 0, 0, "start", GOOD)}</g>)}</>}{spot(at, [2, 0], done ? "" : "S", 10, 14)}</>; }}</Plane>}
    </Stage>
  ),
  "the-largest-rectangle": (p) => (
    <Stage {...p} label="An ellipse and a rectangle with its corners on it" seconds={4} height={170} answer="Area 2ab·sin 2θ: at most 2·5·3 = 30">
      {(t, done) => { const a = rad(done ? (t < 2.6 ? mix(20, 72, go(t, 0, 2.6)) : mix(72, 45, go(t, 2.6, 3.8))) : 24); const [x, y] = [5 * cos(a), 3 * sin(a)]; const end = done && t > 3.8; return <Plane x={200} y={88} k={23} reach={[6, 6, 3.3, 3.2]} >{(at) => <>{oval(at, 5, 3)}{ends(at, 5, 3)}<Poly of={[[x, y], [-x, y], [-x, -y], [x, -y]].map(at)} color={end ? GOOD : INK} w={2.4} fill={end ? GOOD : INK} opacity={0.14} />{done && <Note x={332} y={24} at="start" color={end ? GOOD : INK}>{`area ${(4 * x * y).toFixed(1)}`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "just-touching": (p) => (
    <Stage {...p} label="The ellipse with the half axes 4 and 3 and the line y = x" seconds={3} height={196} answer="c² = 16 + 9: c = 5">
      {(t, done) => { const c = done ? 5 * go(t, 0.2, 2.4) : 0; return <Plane x={200} y={124} k={20} reach={[7.4, 7, 3.4, 5.3]} yt={done && c > 4.9 ? [5] : []}>{(at) => <>{oval(at, 4, 3)}{ends(at, 4, 3)}{seg(at, [Math.max(-7.2, -3.2 - c), Math.max(-7.2, -3.2 - c) + c], [5.2 - c, 5.2], c > 4.99 ? GOOD : INK, false, 2.4)}{c > 4.99 && spot(at, [-3.2, 1.8], "", 0, 0, "start", GOOD)}{!done && <Note x={at([4.4, 4.4])[0] + 10} y={at([4.4, 4.4])[1] + 6} at="start" color={INK}>c = 0</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "always-the-same-product": (p) => (
    <Stage {...p} label="A hyperbola with its asymptotes and a point P with its distances from them" seconds={4} height={206} answer="|16x² − 9y²|/25 = 144/25">
      {(t, done) => { const s = done ? mix(-0.9, 1.25, go(t, 0.2, 3.6)) : 0.55; const P = [3 * Math.cosh(s), 4 * Math.sinh(s)]; const feet = [1, -1].map((m) => { const d = (4 * P[0] - 3 * m * P[1]) / 25; return [P[0] - 4 * d, P[1] + 3 * m * d]; }); const far = feet.map((f) => hypot(f[0] - P[0], f[1] - P[1])); return <Plane x={170} y={106} k={13} reach={[9, 12, 7.3, 7.2]}>{(at) => <>{[1, -1].map((m) => <g key={m}>{seg(at, [-5.3, -5.3 * m * 4 / 3], [5.3, 5.3 * m * 4 / 3], LINE, true, 1.7)}{curve(at, (u) => [3 * m * Math.cosh(u), 4 * Math.sinh(u)], -1.34, 1.34)}</g>)}{feet.map((f, i) => <g key={i}>{seg(at, P, f, done ? GOOD : INK)}<Dot x={at(f)[0]} y={at(f)[1]} r={3} color={done ? GOOD : INK} /></g>)}{spot(at, P, "P", 9, 5)}{done && <Note x={384} y={194} at="end" color={GOOD}>{`${far[0].toFixed(2)} · ${far[1].toFixed(2)} = 5.76`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "halfway-to-the-circle": (p) => (
    <Stage {...p} label="The circle with the radius 4, the point A(8, 0), a point Q of the circle and the middle M" seconds={5} height={200} answer="M = A/2 + Q/2: centre (4, 0), radius 2">
      {(t, done) => { const a = rad(65 + (done ? 360 * clamp(t / 4.4) : 0)); const Q = [4 * cos(a), 4 * sin(a)]; const M = [4 + Q[0] / 2, Q[1] / 2]; return <Plane x={120} y={104} k={20} reach={[4.8, 11, 4.5, 4.3]} xt={[8]}>{(at) => <><Ring x={120} y={104} r={80} color={LINE} w={2.2} />{seg(at, [8, 0], Q, INK, true, 1.7)}{done && curve(at, (s) => [4 + 2 * cos(s), 2 * sin(s)], rad(65), a + 1e-3, GOOD, 2.8)}{done && spot(at, [4, 0], "", 0, 0, "start", GOOD)}{spot(at, [8, 0], "A", 4, -9)}{spot(at, Q, "Q", 9, -6)}{spot(at, M, "M", 9, -6, "start", done ? GOOD : HOT)}</>}</Plane>; }}
    </Stage>
  ),
  "two-lines-in-one-equation": (p) => (
    <Stage {...p} label="The equation x² − 4xy + y² = 0" height={190} answer="Slopes 2 ± √3: 75° and 15°, 60° between them">
      {(t, done) => <Plane x={200} y={100} k={22} reach={[6, 6, 3.7, 3.4]}>{(at) => done ? <>{[15, 75].map((a) => <g key={a}>{ray(at, [0, 0], [cos(rad(a)), sin(rad(a))], a > 50 ? 3.6 : 5.6, a > 50 ? 3.5 : 5.6, HOT, false, 2.6)}</g>)}{curve(at, (s) => [1.8 * cos(s), 1.8 * sin(s)], rad(15), rad(75), GOOD)}<Note x={at([1.75, 1.75])[0]} y={at([1.6, 1.6])[1]} at="start" color={GOOD}>60°</Note></> : <Note x={222} y={66} at="start" color={INK} size={16}>x² − 4xy + y² = 0</Note>}</Plane>}
    </Stage>
  ),
  "circles-that-respect-each-other": (p) => (
    <Stage {...p} label="The circle with the radius 3 and circles round 5, 0" seconds={3} height={186} answer="5² = 3² + r², r² = 25 − c: c = 9">
      {(t, done) => { const r = done ? mix(2.7, 4, go(t, 0.2, 2.2)) : 2.7; const end = done && r > 3.99; return <Plane x={130} y={94} k={20} reach={[4, 11, 4.3, 3.9]} xt={[5]}>{(at) => <><Ring x={130} y={94} r={60} color={HOT} w={2.4} /><Ring x={230} y={94} r={r * 20} color={end ? GOOD : LINE} w={2.4} dash={!end} />{end && <>{seg(at, [0, 0], [1.8, 2.4], INK)}{seg(at, [5, 0], [1.8, 2.4], GOOD)}{square(at, [1.8, 2.4], [-3, -4], [4, -3], 0.45)}{mid(at, [0, 0], [1.8, 2.4], "3", -7, -3, INK, "end")}{mid(at, [5, 0], [1.8, 2.4], "4", 7, -5, GOOD, "start")}</>}{spot(at, [5, 0], "")}</>}</Plane>; }}
    </Stage>
  ),
  "the-small-one-in-the-gap": (p) => (
    <Stage {...p} label="Two circles with the radius 4 touch each other and stand on a line" seconds={2.5} height={186} answer="2·√(4r) + 2·√(4r) = 8: r = 1">
      {(t, done) => { const s = done ? go(t, 0.2, 2) : 0; return <><Line d="M20 170H380" w={1.8} />{[120, 280].map((x) => <g key={x}><Ring x={x} y={90} r={80} color={HOT} w={2.4} /><Line d={`M${x} 90V170`} /><Note x={x + (x < 200 ? -8 : 8)} y={134} at={x < 200 ? "end" : "start"} color={INK}>4</Note><Dot x={x} y={90} r={4} /></g>)}{done ? <><circle cx="200" cy={170 - 20 * s} r={Math.max(0.1, 20 * s)} stroke={GOOD} strokeWidth="2.6" fill={GOOD} fillOpacity="0.2" />{s > 0.98 && <Note x={200} y={155} color={GOOD}>1</Note>}</> : <Note x={200} y={160} color={INK}>?</Note>}</>; }}
    </Stage>
  ),
  "from-one-focus-to-the-other": (p) => (
    <Stage {...p} label="An ellipse with its foci and a ray that starts at one of them" seconds={5} height={196} answer="Twice 2a: 2·10 = 20">
      {(t, done) => <Plane x={200} y={102} k={21} reach={[6.4, 6.4, 4.3, 4.2]}>{(at) => { const A = [5 * cos(rad(70)), 4 * sin(rad(70))]; const F = [3, 0]; const u = [F[0] - A[0], F[1] - A[1]]; const [a, b, c] = [u[0] ** 2 / 25 + u[1] ** 2 / 16, 2 * (F[0] * u[0]) / 25, 9 / 25 - 1]; const s = (-b + sqrt(b * b - 4 * a * c)) / (2 * a); const B = [F[0] + s * u[0], F[1] + s * u[1]]; const way = [[-3, 0], A, B, [-3, 0]]; const long = way.slice(1).map((q, i) => hypot(q[0] - way[i][0], q[1] - way[i][1])); let rest = done ? 20 * clamp(t / 4.5) : long[0] * 0.55; const gone = rest; const path = [way[0]]; long.forEach((l, i) => { if (rest <= 0) return; const q = clamp(rest / l); path.push([mix(way[i][0], way[i + 1][0], q), mix(way[i][1], way[i + 1][1], q)]); rest -= l; }); return <>{oval(at, 5, 4, LINE)}{done ? <Line d={through(path.map(at))} color={GOOD} w={2.6} /> : <Arrow from={at(path[0])} to={at(path[1])} color={HOT} />}{spot(at, [-3, 0], "F₁", -4, 19, "middle")}{spot(at, [3, 0], "F₂", 4, 19, "middle")}{done && <><Dot x={at(path.at(-1))[0]} y={at(path.at(-1))[1]} r={5} color={GOOD} /><Note x={384} y={26} at="end" color={GOOD}>{gone.toFixed(1)}</Note></>}</>; }}</Plane>}
    </Stage>
  ),
  "same-triangle-everywhere": (p) => (
    <Stage {...p} label="The curve xy = 8 with a tangent" seconds={4} height={190} answer="Pieces 2t and 16/t: area 16 everywhere">
      {(t, done) => { const a = done ? mix(5.6, 1.75, go(t, 0.2, 3.6)) : 5.6; return <Plane x={110} y={170} k={14} reach={[0.8, 17, 0.8, 10]}>{(at) => <>{done && <Poly of={[[0, 0], [2 * a, 0], [0, 16 / a]].map(at)} color="none" fill={GOOD} />}{curve(at, (x) => [x, 8 / x], 0.8, 16.5)}{seg(at, [2 * a, 0], [0, 16 / a], done ? GOOD : INK, false, 2.4)}{spot(at, [a, 8 / a], "", 0, 0, "start", done ? GOOD : INK)}{done && <Note x={384} y={36} at="end" color={GOOD}>{`${(2 * a).toFixed(1)} · ${(16 / a).toFixed(1)} / 2 = 16`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "name-the-curve": (p) => (
    <Stage {...p} label="An ellipse, two straight lines, a single point and a parabola" height={160} answer="P-3, Q-1, R-2, S-4">
      {(t, done) => <Minis show done={done} list={[["1", [[(x) => 0.9 * sqrt(Math.max(0, 1 - (x / 1.8) ** 2)), -1.8, 1.8], [(x) => -0.9 * sqrt(Math.max(0, 1 - (x / 1.8) ** 2)), -1.8, 1.8]], "Q"], ["2", [[(x) => x / 2, -2, 2], [(x) => -x / 2, -2, 2]], "R"], ["3", [], "P", [[0.8, -1.1]]], ["4", [[(x) => 1.3 * sqrt(x), 0, 2], [(x) => -1.3 * sqrt(x), 0, 2]], "S"]]} />}
    </Stage>
  ),
  "points-with-whole-numbers": (p) => (
    <Stage {...p} label="The triangle with the corners 0, 0 and 0, 21 and 21, 0" seconds={4} height={192} answer="19 + 18 + … + 1 = 190">
      {(t, done) => { const rows = done ? Math.ceil(19 * clamp(t / 3.6)) : 0; const n = range(rows).reduce((sum, i) => sum + 19 - i, 0); return <Plane x={120} y={168} k={7} reach={[1, 30, 1, 22]} xt={[21]} yt={[21]}>{(at) => <><Poly of={[[0, 0], [21, 0], [0, 21]].map(at)} color={HOT} w={2.4} />{range(rows).map((j) => range(19 - j).map((i) => <circle key={`${i} ${j}`} cx={at([i + 1, 0])[0]} cy={at([0, j + 1])[1]} r="1.9" fill={GOOD} />))}{done && <Note x={270} y={70} at="start" color={GOOD} size={20}>{n}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "same-form-other-size": (p) => (
    <Stage {...p} label="An ellipse with the half axis a and the focus at the distance c" height={170} answer="e = c/a < 1 and b/a = √(1 − e²). Both true">
      {(t, done) => <>{[[120, 1], ...(done ? [[306, 0.6]] : [])].map(([x, k]) => <g key={x}><Line d={`M${x - 100 * k} 84H${x + 100 * k}M${x} ${84 - 68 * k}V${84 + 68 * k}`} w={1.3} /><ellipse cx={x} cy="84" rx={90 * k} ry={54 * k} stroke={HOT} strokeWidth="2.4" /><Line d={`M${x} 84H${x + 72 * k}`} color={GOOD} w={3.4} /><Line d={`M${x} 84V${84 - 54 * k}`} color={INK} w={2.4} /><Dot x={x + 72 * k} y={84} r={4} /><Dot x={x - 72 * k} y={84} r={4} /><Note x={x + 36 * k} y={101} color={GOOD}>c</Note><Note x={x - 7} y={88 - 27 * k} at="end" color={INK}>b</Note></g>)}<Line d="M120 148H210M120 143v10M210 143v10" w={1.6} /><Note x={165} y={166}>a</Note>{done && <Note x={306} y={150}>same e, smaller</Note>}</>}
    </Stage>
  ),
  "the-ends-of-a-focal-chord": (p) => (
    <Stage {...p} label="The parabola y² = 4x, a chord PQ through the focus S and the line x = −1" seconds={4} height={206} answer="All four: right angle, on x = −1, sum 1, touching">
      {(t, done) => { const s = done ? mix(1.15, 1.6, go(t, 0.2, 3)) : 1.35; const [P, Q, R] = [[s * s, 2 * s], [1 / s / s, -2 / s], [-1, s - 1 / s]]; const C = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; return <Plane x={150} y={122} k={27} reach={[3.4, 7.4, 2.8, 3.9]}>{(at) => <><Line d={`M${at([-1, 0])[0]} 14V198`} dash /><Note x={at([-1, 0])[0] - 8} y={190} at="end" size={13}>x = −1</Note>{bowl(at, 1, -2.9, 3.9)}{done && <><Ring x={at(C)[0]} y={at(C)[1]} r={(C[0] + 1) * 27} color={LINE} w={1.8} />{ray(at, R, [P[0] - R[0], P[1] - R[1]], 0, hypot(P[0] - R[0], P[1] - R[1]) + 0.5, GOOD)}{ray(at, R, [Q[0] - R[0], Q[1] - R[1]], 0, hypot(Q[0] - R[0], Q[1] - R[1]) + 0.4, GOOD)}{square(at, R, [P[0] - R[0], P[1] - R[1]], [Q[0] - R[0], Q[1] - R[1]], 0.35)}</>}{seg(at, P, Q, INK, false, 2.4)}{spot(at, P, "P", 4, 19)}{spot(at, Q, "Q", -7, 15, "end")}{spot(at, [1, 0], "S", 9, 15)}</>}</Plane>; }}
    </Stage>
  ),
  "a-chord-at-a-right-angle-to-the-curve": (p) => (
    <Stage {...p} label="The parabola y² = 4x and a chord that stands at a right angle to it at its upper end" seconds={4} height={200} answer="4·(1 + t²)^1.5 / t², t² = 2: 6√3 = 10.4">
      {(t, done) => { const s = done ? mix(2.3, Math.SQRT2, go(t, 0.2, 3.2)) : 2.3; const q = -s - 2 / s; const [P, Q] = [[s * s, 2 * s], [q * q, 2 * q]]; const end = done && t > 3.2; return <Plane x={100} y={84} k={13.5} reach={[2, 20, 7.8, 4.8]}>{(at) => <>{bowl(at, 1, -7.4, 5)}{ray(at, P, [s, 1], 2.4, 2.4, LINE, true)}{square(at, P, [-s, -1], [1, -s], 0.55, INK)}{seg(at, P, Q, end ? GOOD : INK, false, 2.6)}{done && <Note x={at([10.5, -1.5])[0]} y={at([0, -1.5])[1]} at="start" color={end ? GOOD : INK}>{`length ${hypot(P[0] - Q[0], P[1] - Q[1]).toFixed(1)}`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "a-right-angle-at-the-vertex": (p) => (
    <Stage {...p} label="The parabola y² = 12x and a chord that is seen from the vertex under a right angle" seconds={4} height={200} answer="t₁·t₂ = −4: all chords pass through (12, 0)">
      {(t, done) => { const chord = (s) => [[3 * s * s, 6 * s], [48 / s / s, -24 / s]]; const list = [1.6, 1.78, 2, 2.25, 2.5]; const n = done ? Math.min(4, Math.floor(t * 1.3)) : 0; return <Plane x={110} y={104} k={5.5} reach={[4, 44, 16.5, 16]}>{(at) => <>{bowl(at, 3, -16.5, 16.5)}{done && list.slice(0, n).map((s) => <g key={s}>{seg(at, ...chord(s), LINE, false, 1.5)}</g>)}{chord(list[n]).map((q, i) => <g key={i}>{seg(at, [0, 0], q, INK, true, 1.7)}<Dot x={at(q)[0]} y={at(q)[1]} r={4} /></g>)}{square(at, [0, 0], ...chord(list[n]), 2, INK)}{seg(at, ...chord(list[n]), done ? GOOD : HOT, false, 2.6)}{done && spot(at, [12, 0], "12", 13, 17, "start", GOOD)}</>}</Plane>; }}
    </Stage>
  ),
  "an-ellipse-in-the-corner": (p) => (
    <Stage {...p} label="An ellipse with the half axes 4 cm and 3 cm touches two walls that are at right angles" seconds={5} height={196} answer="√(4² + 3²) = 5 in every position">
      {(t, done) => { const a = rad(done ? mix(30, 90, go(t, 0.2, 2.2)) - mix(0, 90, go(t, 2.4, 4.6)) : 30); const place = (s) => [hypot(4 * cos(s), 3 * sin(s)), hypot(4 * sin(s), 3 * cos(s))]; const C = place(a); const at = ([x, y]) => [130 + x * 20, 180 - y * 20]; const out = (u, v) => [C[0] + u * cos(a) - v * sin(a), C[1] + u * sin(a) + v * cos(a)]; return <><Line d="M130 12V180H340" color={INK} w={3} />{range(9).map((i) => <Line key={i} d={`M130 ${20 + i * 18}l-9 9M${146 + i * 22} 180l-9 9`} w={1.3} />)}{done && curve(at, place, 0, Math.PI / 2, GOOD, 3.4)}<Line d={through(trace((s) => at(out(4 * cos(s), 3 * sin(s))), 0, TAU, 80))} color={HOT} w={2.4} />{seg(at, C, out(4, 0), LINE)}{seg(at, C, out(0, 3), LINE)}<Note x={at(out(2.1, -0.75))[0]} y={at(out(2.1, -0.75))[1] + 5} size={13}>4</Note><Note x={at(out(0.6, 1.7))[0]} y={at(out(0.6, 1.7))[1] + 5} size={13}>3</Note>{done && <>{seg(at, [0, 0], C, GOOD)}<Note x={322} y={60} at="start" color={GOOD}>{hypot(...C).toFixed(0)} cm</Note></>}<Dot x={at(C)[0]} y={at(C)[1]} r={4.6} color={done ? GOOD : INK} /></>; }}
    </Stage>
  ),
  "three-normals": (p) => (
    <Stage {...p} label="The parabola y² = 8x and a point h, 0 on its axis" seconds={4} height={200} answer="h = 4 + 2t² > 4: the first integer is 5">
      {(t, done) => { const h = done ? mix(2, 8, go(t, 0.2, 3.4)) : 2.6; const s = h > 4 ? sqrt((h - 4) / 2) : 0; return <Plane x={110} y={104} k={12} reach={[2.4, 21, 7.6, 7.5]} xt={done ? [4] : []}>{(at) => <>{bowl(at, 2, -7.5, 7.5)}{done && seg(at, [0, 0], [h, 0], GOOD, false, 3)}{s > 0.02 && [1, -1].map((m) => <g key={m}>{seg(at, [h, 0], [2 * s * s, 4 * s * m], GOOD, false, 2.6)}<Dot x={at([2 * s * s, 0])[0]} y={at([0, 4 * s * m])[1]} r={4} color={GOOD} /></g>)}{spot(at, [h, 0], done ? "" : "(h, 0)", 4, -10)}{done && <Note x={384} y={60} at="end" color={GOOD}>{`h = ${h.toFixed(1)}: ${s > 0.02 ? 3 : 1} normal${s > 0.02 ? "s" : ""}`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "a-triangle-in-an-ellipse": (p) => (
    <Stage {...p} label="An ellipse with the half axes 4 and 3 and a triangle with its corners on it" seconds={3} height={176} answer="Stretched circle: 3√3/4 · 4 · 3 = 9√3 = 15.6">
      {(t, done) => { const s = done ? go(t, 0.2, 2.4) : 0; const three = [[20, 90], [140, 210], [235, 330]].map(([a, b]) => rad(mix(a, b, s))).map((a) => [4 * cos(a), 3 * sin(a)]); const [A, B, C] = three; const area = abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2; return <Plane x={190} y={92} k={24} reach={[5, 5.4, 3.3, 3.2]} >{(at) => <>{oval(at, 4, 3)}{ends(at, 4, 3)}<Poly of={three.map(at)} color={done ? GOOD : INK} w={2.4} fill={done ? GOOD : INK} />{done && <Note x={384} y={28} at="end" color={GOOD}>{`area ${area.toFixed(1)}`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "smallest-triangle-at-the-axes": (p) => (
    <Stage {...p} label="An ellipse with the half axes 4 and 3 and a tangent that ends on the axes" seconds={4} height={188} answer="Area 12/sin 2θ: at least 12">
      {(t, done) => { const a = rad(done ? (t < 2.4 ? mix(66, 38, go(t, 0.2, 2.4)) : mix(38, 45, go(t, 2.4, 3.6))) : 66); const [x, y] = [4 / cos(a), 3 / sin(a)]; const end = done && t > 3.6; return <Plane x={130} y={116} k={18.5} reach={[5.2, 12, 3.3, 5.1]} >{(at) => <>{oval(at, 4, 3)}{ends(at, 4, 3)}<Poly of={[[0, 0], [x, 0], [0, y]].map(at)} color={end ? GOOD : INK} w={2.4} fill={end ? GOOD : INK} opacity={0.14} />{spot(at, [4 * cos(a), 3 * sin(a)], "", 0, 0, "start", end ? GOOD : INK)}{done && <Note x={384} y={40} at="end" color={end ? GOOD : INK}>{`area ${((x * y) / 2).toFixed(1)}`}</Note>}</>}</Plane>; }}
    </Stage>
  ),
  "two-tangents-from-one-point": (p) => (
    <Stage {...p} label="A circle with the centre O; from the point P outside, two straight lines touch the circle at S and T" height={206} answer="B, C. OSPT is a square with the side 5">
      {(t, done) => { const at = ([x, y]) => [150 + x * 17.5, 104 - y * 17.5]; const [O, S, P, T] = [[0, 0], [3, 4], [7, 1], [4, -3]]; return <>{done && <Poly of={[O, S, P, T].map(at)} color="none" fill={GOOD} />}<Ring x={150} y={104} r={87.5} color={HOT} w={2.4} />{ray(at, P, [-4, 3], 1, 7, done ? GOOD : INK, false, 2.4)}{ray(at, P, [-3, -4], 1, 6.6, done ? GOOD : INK, false, 2.4)}{done && <>{seg(at, O, S, GOOD)}{seg(at, O, T, GOOD)}{[[S, O, P], [T, O, P], [P, S, T], [O, S, T]].map(([a, b, c], i) => <g key={i}>{square(at, a, [b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]], 0.6)}</g>)}{mid(at, O, S, "5", -7, -3, GOOD, "end")}{mid(at, O, T, "5", -6, 13, GOOD, "end")}</>}{spot(at, O, "O", -9, 5, "end")}{spot(at, S, done ? "S(3, 4)" : "S", 4, -12)}{spot(at, P, "P(7, 1)", 12, 5)}{spot(at, T, done ? "T(4, −3)" : "T", 12, 14)}</>; }}
    </Stage>
  ),
  "two-curves-the-same-foci": (p) => (
    <Stage {...p} label="An ellipse and a hyperbola that cross in four points" height={206} answer="A, C, D. c² = 25 − 9 = 4 + 12 = 16">
      {(t, done) => <Plane x={200} y={106} k={23} reach={[6.4, 6.4, 3.9, 3.9]} xt={done ? [[-4, "−4"], [4, "4"]] : []}>{(at) => { const P = [2.5, 3 * sqrt(0.75)]; return <>{oval(at, 5, 3)}{[1, -1].map((m) => <g key={m}>{curve(at, (u) => [2 * m * Math.cosh(u), sqrt(12) * Math.sinh(u)], -0.98, 0.98, INK, 2.2)}</g>)}{done && <>{seg(at, [-4, 0], P, GOOD)}{seg(at, [4, 0], P, GOOD)}{mid(at, [-4, 0], P, "7", -4, -6)}{mid(at, [4, 0], P, "3", 8, 2, GOOD, "start")}{ray(at, P, [-2.5 / 25, -P[1] / 9], 1, 0.9, LINE, true)}{ray(at, P, [P[1] / 9, -2.5 / 25], 1.4, 1.4, LINE, true)}{[-4, 4].map((x) => <g key={x}>{spot(at, [x, 0], "")}</g>)}{spot(at, P, "", 0, 0, "start", GOOD)}</>}</>; }}</Plane>}
    </Stage>
  ),
  "balls-in-a-parabola": (p) => (
    <Stage {...p} label="A parabola with circles stacked inside; each touches the one below and the parabola" height={200} answer="Radii ½, 1½, 2½, …: the 10th is 9½">
      {(t, done) => { const at = ([x, y]) => [180 + x * 18.5, 184 - y * 18.5]; return <>{curve(at, (x) => [x, x * x], -3.1, 3.1)}{[[0.5, 0.5, "½"], [1.5, 2.5, "1½"], [2.5, 6.5, "2½"]].map(([r, y, words], i) => <g key={i}><Ring x={180} y={at([0, y])[1]} r={r * 18.5} color={done ? GOOD : INK} w={2.2} />{done ? <><Line d={`M180 ${at([0, y])[1]}h${r * 18.5}`} color={GOOD} /><Dot x={180} y={at([0, y])[1]} r={2.6} color={GOOD} /><Note x={300} y={at([0, y])[1] + 5} at="start" color={GOOD}>{`r = ${words}`}</Note></> : <Note x={180} y={at([0, y])[1] + 5} color={INK} size={i ? 15 : 12}>{i + 1}</Note>}</g>)}<Note x={at([3, 9])[0] + 12} y={22} at="start">y = x²</Note></>; }}
    </Stage>
  ),
  "two-chords-one-constant": (p) => (
    <Stage {...p} label="An ellipse and two chords at right angles through one focus" seconds={5} height={196} answer="(4 − cos²θ + 4 − sin²θ)/12 = 7/12 = 0.583">
      {(t, done) => { const a = rad(28 + (done ? 180 * clamp(t / 4.6) : 0)); const both = [a, a + Math.PI / 2].map((s) => { const [l, m] = [3 / (2 + cos(s)), 3 / (2 - cos(s))]; return [[1 + l * cos(s), l * sin(s)], [1 - m * cos(s), -m * sin(s)], l + m]; }); return <><g>{(() => { const at = ([x, y]) => [150 + x * 50, 100 - y * 50]; return <>{oval(at, 2, sqrt(3))}{both.map(([A, B], i) => <g key={i}>{seg(at, A, B, i ? GOOD : INK, false, 2.6)}</g>)}{square(at, [1, 0], ...[a, a + Math.PI / 2].map((s) => [cos(s), sin(s)]), 0.16, LINE)}{spot(at, [1, 0], "")}{spot(at, [-1, 0], "", 0, 0, "start", LINE)}</>; })()}</g>{done && <><Note x={282} y={74} at="start" color={INK}>{`1 / ${both[0][2].toFixed(2)}`}</Note><Note x={282} y={98} at="start" color={GOOD}>{`1 / ${both[1][2].toFixed(2)}`}</Note><Line d="M280 108H360" color={SOFT} /><Note x={282} y={128} at="start" color={GOOD}>{(1 / both[0][2] + 1 / both[1][2]).toFixed(3)}</Note></>}</>; }}
    </Stage>
  ),
};

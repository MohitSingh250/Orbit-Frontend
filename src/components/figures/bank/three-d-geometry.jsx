import { Arrow, Dot, Line, Note } from "../kit";
import { Axes3, Box3, Point, Poly, Sheet3 } from "../maths";
import { Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, mix, range, soft, through, trace, view } from "../math";

const { acos, sin, hypot } = Math;
const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const plus = (a, b, k = 1) => a.map((v, i) => v + k * b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const seg = (at, p, q, color = LINE, dash, w = 2.2) => <Line d={through([at(p), at(q)])} color={color} dash={dash} w={w} />;
const arrow = (at, p, q, color = HOT) => <Arrow from={at(p)} to={at(q)} color={color} />;
const spot = (at, p, words, dx = 9, dy = -7, side = "start", color = INK) => <Point p={at(p)} dx={dx} dy={dy} side={side} color={color}>{words}</Point>;
const mid = (at, p, q, words, dx = 0, dy = 0, color = GOOD, side = "middle") => { const [x, y] = at(plus(p, q).map((v) => v / 2)); return <Note x={x + dx} y={y + dy} at={side} color={color}>{words}</Note>; };
/** The ends of the shortest connection of the lines a + s·u and b + t·v. */
const bridge = (a, u, b, v) => { const d = plus(a, b, -1); const [A, B, C, D, E] = [dot(u, u), dot(u, v), dot(v, v), dot(u, d), dot(v, d)]; const n = A * C - B * B; return [plus(a, u, (B * E - C * D) / n), plus(b, v, (A * E - B * D) / n)]; };
/** An arc round the origin between two directions of the length 1. */
const arc = (at, u, v, r, color = LINE, w = 2) => { const a = acos(clamp(dot(u, v), -1, 1)); return <Line d={through(trace((s) => at(plus(u.map((c) => (c * sin((1 - s) * a)) / sin(a)), v, sin(s * a) / sin(a)).map((c) => c * r)), 0, 1, 24))} color={color} w={w} />; };
const unit = (v) => v.map((c) => c / hypot(...v));
const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];

export default {
  "how-far-from-the-origin": (p) => (
    <Stage {...p} label="The point 3, 4, 12 as the corner of a box at the origin" height={196} answer="√(3² + 4²) = 5, √(5² + 12²) = 13">
      {(t, done) => { const at = view({ x: 190, y: 156, k: 11, turn: 30 }); const P = [3, 4, 12]; return <><Axes3 at={at} reach={[6, 9, 13.5]} /><Box3 at={at} size={P} />{done && <>{seg(at, [0, 0, 0], [3, 4, 0], INK)}{seg(at, [0, 0, 0], P, GOOD, false, 3)}{mid(at, [0, 0, 0], P, "13", -24, 0, GOOD, "end")}</>}{spot(at, P, "(3, 4, 12)", 9, 4)}{mid(at, [3, 4, 0], P, "12", 8, 5, LINE, "start")}{mid(at, [3, 0, 0], [3, 4, 0], "4", -3, 17, LINE)}{mid(at, [3, 4, 0], [0, 4, 0], "3", 6, 14, LINE)}</>; }}
    </Stage>
  ),
  "how-far-from-an-axis": (p) => (
    <Stage {...p} label="The point 7, 6, 8 as the corner of a box at the origin" height={186} answer="√(6² + 8²) = 10, the 7 does not count">
      {(t, done) => { const at = view({ x: 200, y: 116, k: 11, turn: 35 }); const P = [7, 6, 8]; return <><Axes3 at={at} reach={[11, 9, 9.3]} /><Box3 at={at} size={P} />{done && <>{seg(at, [7, 0, 0], P, GOOD, false, 3)}{mid(at, [7, 0, 0], P, "10", -8, 0, GOOD, "end")}{seg(at, [0, 0, 0], [7, 0, 0], HOT, false, 3)}</>}{spot(at, P, "(7, 6, 8)", 9, 4)}</>; }}
    </Stage>
  ),
  "a-third-of-the-way": (p) => (
    <Stage {...p} label="The points A 1, 2, 3 and B 4, 8, 9" height={186} answer="A + (3, 6, 6)/3 = (2, 4, 5): sum 11">
      {(t, done) => { const at = view({ x: 130, y: 142, k: 13, turn: 6, tilt: 14 }); const [A, B] = [[1, 2, 3], [4, 8, 9]]; return <><Axes3 at={at} reach={[5, 10, 10]} />{seg(at, A, B, HOT, false, 2.6)}{spot(at, A, "A", -8, 0, "end")}{spot(at, B, "B")}{done && <>{[1, 2].map((i) => <g key={i}>{spot(at, plus(A, [1, 2, 2], i), i === 1 ? "P(2, 4, 5)" : "", 9, 13, "start", i === 1 ? GOOD : LINE)}</g>)}{seg(at, A, [2, 4, 5], GOOD, false, 3.4)}</>}</>; }}
    </Stage>
  ),
  "read-the-direction-first": (p) => (
    <Stage {...p} label="Two lines that are at right angles" height={186} answer="(2, −k, 4)·(3, 2, −1) = 2 − 2k = 0: k = 1">
      {(t, done) => { const at = view({ x: 210, y: 108, k: 20, turn: 116, tilt: 24 }); const [u, v] = [[2, -1, 4], [3, 2, -1]]; return <>{seg(at, u.map((c) => -0.5 * c), u.map((c) => 1.2 * c), LINE, true)}{seg(at, v.map((c) => -1.1 * c), v.map((c) => 1.6 * c), LINE, true)}{done && <>{arrow(at, [0, 0, 0], u, HOT)}{arrow(at, [0, 0, 0], v, INK)}</>}<Line d={through([plus([0, 0, 0], unit(u), 0.7), plus(unit(u).map((c) => c * 0.7), unit(v), 0.7), unit(v).map((c) => c * 0.7)].map(at))} color={GOOD} /><Note x={at(u)[0] + 14} y={at(u)[1] + 10} at="start" color={done ? HOT : INK}>{done ? "(2, −k, 4)" : "line 1"}</Note><Note x={at(v)[0] - 4} y={at(v)[1] - 16} color={INK}>{done ? "(3, 2, −1)" : "line 2"}</Note></>; }}
    </Stage>
  ),
  "through-the-floor": (p) => (
    <Stage {...p} label="The xy plane as a floor and a line from the point 1, 2, 3 downwards" seconds={3} height={176} answer="After 3 steps (7, 5, 0): 12">
      {(t, done) => { const at = view({ x: 250, y: 72, k: 15, turn: 65, tilt: 24 }); const s = done ? 3 * go(t, 0.2, 2.4) : 0; const P = plus([1, 2, 3], [2, 1, -1], s); return <><Sheet3 at={at} of={[[0, 0, 0], [9, 0, 0], [9, 8, 0], [0, 8, 0]]} color={LINE} /><Axes3 at={at} reach={[10.5, 9.5, 3.7]} />{seg(at, [1, 2, 3], [1, 2, 0], LINE, true, 1.5)}{done ? seg(at, [1, 2, 3], P, GOOD, false, 2.8) : arrow(at, [1, 2, 3], [3.6, 3.3, 1.7])}{spot(at, [1, 2, 3], "(1, 2, 3)", 9, -5)}{s > 2.99 && spot(at, P, "(7, 5, 0)", 4, 18, "start", GOOD)}</>; }}
    </Stage>
  ),
  "three-on-a-line": (p) => (
    <Stage {...p} label="Three points on one line" height={186} answer="Steps (2, 3, 1) and (4, 6, 2): a = 11, b = 6">
      {(t, done) => { const at = view({ x: 90, y: 140, k: 17, turn: 5, tilt: 12 }); const [A, B, C] = [[1, 2, 3], [3, 5, 4], [7, 11, 6]]; return <><Axes3 at={at} reach={[6.6, 15, 7]} />{seg(at, plus(A, [2, 3, 1], -0.5), plus(C, [2, 3, 1], 0.5), HOT)}{[A, B, C].map((q, i) => <g key={i}>{spot(at, q, ["(1, 2, 3)", "(3, 5, 4)", done ? "(7, 11, 6)" : "(7, a, b)"][i], [4, 2, 2][i], [20, 20, 20][i], i ? "start" : "end", i === 2 && done ? GOOD : INK)}</g>)}{done && <>{mid(at, A, B, "1 step", -6, -10)}{mid(at, B, C, "2 steps", -6, -12)}</>}</>; }}
    </Stage>
  ),
  "parallel-meeting-or-skew": (p) => (
    <Stage {...p} label="Two lines in space" seconds={5} height={196} answer="Not parallel and 1.34 apart: skew">
      {(t, done) => { const at = view({ x: 190, y: 112, k: 20, turn: 85 + (done ? 70 * clamp(t / 4.6) : 0), tilt: 20 }); const [a, u, b, v] = [[1, 0, 0], [1, 2, 3], [0, 1, 1], [2, 4, 5]]; const [f, g] = bridge(a, u, b, v); return <><Axes3 at={at} reach={[3, 3, 3.4]} />{seg(at, plus(a, u, -0.9), plus(a, u, 1.35), HOT, false, 2.8)}{seg(at, plus(b, v, -0.65), plus(b, v, 0.55), INK, false, 2.8)}{done && seg(at, f, g, GOOD, false, 3)}<Note x={at(plus(a, u, 1.35))[0] - 9} y={at(plus(a, u, 1.35))[1] + 4} at="end" color={HOT}>1</Note><Note x={at(plus(b, v, 0.55))[0] + 9} y={at(plus(b, v, 0.55))[1] + 4} at="start" color={INK}>2</Note></>; }}
    </Stage>
  ),
  "is-there-such-a-direction": (p) => (
    <Stage {...p} label="The three axes and a line with its angles to them" height={190} answer="cos² adds up to 1, but 3 · ½ = 1.5. Both false">
      {(t, done) => { const at = view({ x: 150, y: 128, k: 92, turn: 12, tilt: 20 }); const u = unit([1, 1, 1]); return <><Axes3 at={at} reach={[1.25, 1.15, 1.15]} />{arrow(at, [0, 0, 0], u.map((c) => c * 1.15), done ? GOOD : HOT)}{[X, Y, Z].map((e, i) => <g key={i}>{arc(at, e, u, 0.5, done ? GOOD : LINE)}</g>)}{done && <><Note x={300} y={40} at="start" color={GOOD}>54.7° each</Note><Note x={300} y={62} at="start" color={INK}>cos² = ⅓</Note></>}</>; }}
    </Stage>
  ),
  "shortest-bridge": (p) => (
    <Stage {...p} label="Two lines in space that do not meet" seconds={5} height={196} answer="15 / (3√2) = 5/√2 = 3.54">
      {(t, done) => { const [a, u, b, v] = [[1, 2, 3], [1, -1, 1], [2, -1, -1], [2, 1, 2]]; const [f, g] = bridge(a, u, b, v); const c = plus(f, g).map((n) => n / 2); const eye = view({ x: 200, y: 104, k: 17, turn: 65 + (done ? 90 * clamp(t / 4.6) : 0), tilt: 20 }); const at = (q) => eye(plus(q, c, -1)); return <>{seg(at, plus(f, u, -3), plus(f, u, 3), HOT, false, 2.8)}{seg(at, plus(g, v, -1.9), plus(g, v, 1.9), INK, false, 2.8)}{done && <>{seg(at, f, g, GOOD, false, 3)}{spot(at, f, "", 0, 0, "start", GOOD)}{spot(at, g, "", 0, 0, "start", GOOD)}<Note x={384} y={104} at="end" color={GOOD}>3.54</Note></>}</>; }}
    </Stage>
  ),
  "they-must-meet": (p) => (
    <Stage {...p} label="Two lines in space; the second one can be shifted along y" seconds={3} height={196} answer="s = −3/2, t = −5: k = 4.5">
      {(t, done) => { const at0 = view({ x: 220, y: 84, k: 12, turn: 10, tilt: 20 }); const at = at0; const k = done ? mix(0, 4.5, go(t, 0.3, 2.4)) : 0; const [a, u, b, v] = [[1, -1, 1], [2, 3, 4], [3, k, 0], [1, 2, 1]]; const met = done && k > 4.49; return <><Axes3 at={at} reach={[5, 9, 6]} />{seg(at, plus(a, u, -2.1), plus(a, u, 1), HOT, false, 2.6)}{seg(at, plus(b, v, -6), plus(b, v, 1.4), met ? GOOD : INK, false, 2.6)}{met && spot(at, [-2, -5.5, -5], "", 0, 0, "start", GOOD)}<Note x={384} y={30} at="end" color={met ? GOOD : INK}>{done ? `k = ${k.toFixed(1)}` : "k = 0"}</Note></>; }}
    </Stage>
  ),
  "the-nearest-point": (p) => (
    <Stage {...p} label="The point 3, −1, 11 and a line" height={196} answer="s = 1: (2, 5, 7). √(1 + 36 + 16) = √53">
      {(t, done) => { const at = view({ x: 180, y: 148, k: 11, turn: 25 }); const P = [3, -1, 11]; const u = [2, 3, 4]; const F = [2, 5, 7]; return <><Axes3 at={at} reach={[5, 9, 9]} />{seg(at, plus([0, 2, 3], u, -0.5), plus([0, 2, 3], u, 1.9), HOT, false, 2.6)}{done && <>{seg(at, P, F, GOOD, false, 2.8)}{spot(at, F, "(2, 5, 7)", 10, 10, "start", GOOD)}{mid(at, P, F, "√53", 16, -6, GOOD, "start")}</>}{spot(at, P, "(3, −1, 11)", -9, 2, "end")}</>; }}
    </Stage>
  ),
  "a-mirror-line": (p) => (
    <Stage {...p} label="The point 1, 6, 3 and a line" seconds={3} height={190} answer="2·(1, 3, 5) − (1, 6, 3) = (1, 0, 7): sum 8">
      {(t, done) => { const at = view({ x: 180, y: 144, k: 15, turn: 20 }); const [P, F, Q] = [[1, 6, 3], [1, 3, 5], [1, 0, 7]]; const s = done ? go(t, 0.2, 2.4) : 0; const M = plus(P.map((c) => c * (1 - s)), Q, s); return <><Axes3 at={at} reach={[4, 8, 8]} />{seg(at, [-0.6, -0.2, 0.2], [1.9, 4.8, 7.7], HOT, false, 2.6)}{done && <>{seg(at, P, M, GOOD, false, 2.4)}{s > 0.5 && spot(at, F, "(1, 3, 5)", 13, 5)}{spot(at, M, s > 0.99 ? "(1, 0, 7)" : "", -10, 4, "end", GOOD)}</>}{spot(at, P, "(1, 6, 3)", 9, 4)}</>; }}
    </Stage>
  ),
  "diagonals-inside-a-cube": (p) => (
    <Stage {...p} label="A cube with two of its space diagonals" height={190} answer="cos = (1 + 1 − 1)/3 = ⅓: 70.5°">
      {(t, done) => { const at = view({ x: done ? 110 : 200, y: 98, k: 56, turn: 14, tilt: 20 }); const c = (i, j, k) => [i, j, k]; return <><Box3 at={at} from={[-1, -1, -1]} size={[2, 2, 2]} />{seg(at, c(1, -1, -1), c(-1, 1, 1), HOT, false, 2.8)}{seg(at, c(1, 1, 1), c(-1, -1, -1), done ? GOOD : INK, false, 2.8)}{done && <><Poly of={[[240, 50], [368, 50], [368, 140], [240, 140]]} /><Line d="M240 50L368 140" color={HOT} w={2.6} /><Line d="M368 50L240 140" color={GOOD} w={2.6} /><path d="M284 109A24 24 0 0 1 284 81" stroke={INK} strokeWidth="2" /><Note x={276} y={100} at="end" color={INK}>70.5°</Note><Note x={304} y={42}>√2</Note><Note x={376} y={100} at="start">1</Note></>}</>; }}
    </Stage>
  ),
  "triangle-in-space": (p) => (
    <Stage {...p} label="The triangle with the corners 1, 0, 0 and 0, 2, 0 and 0, 0, 2" height={190} answer="|(4, 2, 2)|/2 = √24/2 = √6">
      {(t, done) => { const at = view({ x: 190, y: 116, k: 43, turn: 62 }); const three = [[1, 0, 0], [0, 2, 0], [0, 0, 2]]; const M = [1 / 3, 2 / 3, 2 / 3]; return <><Axes3 at={at} reach={[2.1, 2.6, 2.3]} /><Sheet3 at={at} of={three} color={HOT} opacity={0.25} />{done && <>{arrow(at, three[0], three[1], INK)}{arrow(at, three[0], three[2], INK)}{arrow(at, M, plus(M, unit([2, 1, 1]), 1.5), GOOD)}</>}{three.map((q, i) => <g key={i}>{spot(at, q, ["1", "2", "2"][i], [-8, 10, -9][i], [-6, 4, 2][i], i === 1 ? "start" : "end")}</g>)}</>; }}
    </Stage>
  ),
  "walking-along-a-given-direction": (p) => (
    <Stage {...p} label="The plane x + y + z = 12, the point 1, 2, 3 and a direction" seconds={3} height={196} answer="6 + 5s = 12: s = 6/5, times 3 is 18/5">
      {(t, done) => { const at = view({ x: 130, y: 150, k: 21, turn: 12, tilt: 18 }); const s = done ? 1.2 * go(t, 0.2, 2.4) : 0; const A = [1, 2, 3]; const P = plus(A, [2, 2, 1], s); return <><Axes3 at={at} reach={[4, 9, 6.3]} /><Sheet3 at={at} of={[[2.6, -2.6], [2.6, 2.6], [-2.6, 2.6], [-2.6, -2.6]].map(([e, f]) => plus(plus([3.4, 4.4, 4.2], unit([1, -1, 0]), e), unit([1, 1, -2]), f))} color={LINE} opacity={0.14} />{done ? seg(at, A, P, GOOD, false, 3.4) : arrow(at, A, plus(A, [2, 2, 1], 0.9))}{spot(at, A, "(1, 2, 3)", -9, 2, "end")}{s > 1.19 && spot(at, P, "3.6", 9, 4, "start", GOOD)}</>; }}
    </Stage>
  ),
  "a-plane-through-three-points": (p) => (
    <Stage {...p} label="The plane through 3, 0, 0 and 0, 6, 0 and 0, 0, 6" height={190} answer="2x + y + z = 6: 6/√(4 + 1 + 1) = √6">
      {(t, done) => { const at = view({ x: 200, y: 124, k: 15.5, turn: 64 }); return <><Axes3 at={at} reach={[5.4, 8, 7]} /><Sheet3 at={at} of={[[3, 0, 0], [0, 6, 0], [0, 0, 6]]} opacity={0.2} />{[[[3, 0, 0], "3", -8, -5, "end"], [[0, 6, 0], "6", 10, 4, "start"], [[0, 0, 6], "6", -9, 4, "end"]].map(([q, ...rest], i) => <g key={i}>{spot(at, q, ...rest)}</g>)}{done && <>{seg(at, [0, 0, 0], [2, 1, 1], GOOD, false, 3)}{spot(at, [2, 1, 1], "(2, 1, 1)", -36, 2, "end", GOOD)}</>}</>; }}
    </Stage>
  ),
  "a-ray-hits-a-plane": (p) => (
    <Stage {...p} label="A plane with the direction 1, 2, 1 at right angles to it, and a line with the direction 1, 0, 1" seconds={3} height={196} answer="sin φ = 2/(√2·√6) = 0.577: φ = 35.3°">
      {(t, done) => { const look = done ? go(t, 0.2, 2.6) : 0; const at = view({ x: 200, y: 104, k: 32, turn: mix(112, 166, look), tilt: mix(14, 40, look) }); const [d, n, w] = [unit([1, 0, 1]), unit([1, 2, 1]), unit([1, 0, -1])]; const u = unit([1, -1, 1]); const O = [0, 0, 0]; return <><Poly of={[[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => at(plus(u.map((c) => c * a * 2.1), w, b * 1.5)))} color={LINE} fill={LINE} opacity={0.16} />{arrow(at, O, n.map((c) => c * 2.2), INK)}{seg(at, d.map((c) => -1.6 * c), d.map((c) => 2.6 * c), HOT, false, 2.8)}{done && <>{seg(at, O, u.map((c) => 2 * c), GOOD, true)}{arc(at, u, d, 1.3, GOOD, 2.4)}{look > 0.95 && <Note x={at(unit(plus(u, d)).map((c) => c * 1.95))[0]} y={at(unit(plus(u, d)).map((c) => c * 1.95))[1] + 5} color={GOOD}>35.3°</Note>}</>}<Note x={at(n.map((c) => c * 2.2))[0] - 9} y={at(n.map((c) => c * 2.2))[1] + 4} at="end" color={INK}>(1, 2, 1)</Note><Note x={at(d.map((c) => c * 2.6))[0]} y={at(d.map((c) => c * 2.6))[1] - 8} color={HOT}>(1, 0, 1)</Note></>; }}
    </Stage>
  ),
  "what-follows": (p) => (
    <Stage {...p} label="Cubes, whose edges are examples of straight lines in space" height={160} answer="R and S. P and Q fail at the edges of a cube">
      {(t, done) => [["P", [[[0, 0, 1], [1, 0, 1]], [[1, 1, 0], [1, 1, 1]]], BAD], ["Q", [[[1, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1]], [[1, 1, 0], [1, 1, 1]]], BAD], ["R", [[[0, 0, 1], [0, 1, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 0, 1], [1, 0, 1]]], GOOD]].map(([name, edges, color], i) => { const at = view({ x: 78 + i * 124, y: 78, k: 58, turn: 28, tilt: 22 }); return <g key={name}><Box3 at={at} size={[1, 1, 1]} color={done ? SOFT : LINE} />{done && edges.map(([a, b], k) => <g key={k}>{seg(at, a, b, k === 2 ? (i === 2 ? GOOD : INK) : i === 2 ? INK : color, false, 4)}</g>)}<Note x={at([0.5, 0.5, 0])[0]} y={148} color={done ? color : INK}>{name}</Note></g>; })}
    </Stage>
  ),
  "lines-and-their-data": (p) => (
    <Stage {...p} label="The line g through the origin with the direction 1, 1, 1, and a point of the second line" height={170} answer="P-2, Q-3, R-4, S-1">
      {(t, done) => [["P", [1, 2, 3], [1, 1, 1], "parallel"], ["Q", [2, 2, 2], [1, 0, 0], "meets g"], ["R", [1, 0, 0], [0, 1, -1], "skew"], ["S", [3, 3, 3], [1, 1, 1], "the same"]].map(([name, q, u, words], i) => { const at = view({ x: 46 + i * 98, y: 104, k: 15, turn: 20, tilt: 18 }); const l = [1.4, 1.9, 1.25, 1.3][i]; return <g key={name}><Axes3 at={at} reach={[2.6, 2.9, 3.6]} names={["", "", ""]} />{seg(at, [-0.9, -0.9, -0.9], [4.1, 4.1, 4.1], HOT, false, 2.4)}{done && seg(at, plus(q, u, -l), plus(q, u, l), GOOD, i === 3, i === 3 ? 4 : 2.6)}<Dot x={at(q)[0]} y={at(q)[1]} r={4} color={INK} /><Note x={at([0, 1, 0])[0] + 6} y={142} color={INK}>{name}</Note>{done && <Note x={at([0, 1, 0])[0] + 6} y={161} color={GOOD} size={13}>{words}</Note>}</g>; })}
    </Stage>
  ),
  "an-ant-on-a-box": (p) => (
    <Stage {...p} label="A closed box with the edges 5 cm, 4 cm and 3 cm; an ant sits at the lower left corner in front; the goal is the opposite corner, on top at the back on the right" seconds={4} height={190} answer="Front and top in one plane: √(5² + 7²) = √74">
      {(t, done) => { const at = view({ x: done ? 70 : 132, y: 104, k: done ? 22 : 30, turn: 14, tilt: 24 }); const [A, K, B] = [[4, 0, 0], [4, 15 / 7, 3], [0, 5, 3]]; const s = done ? clamp(t / 3.4) : 0; const here = s < 3 / 7 ? plus(A.map((c) => c * (1 - (s * 7) / 3)), K, (s * 7) / 3) : plus(K.map((c) => c * (1 - (s * 7 - 3) / 4)), B, (s * 7 - 3) / 4); const flat = ([x, y]) => [262 + x * 20, 168 - y * 20]; return <><Box3 at={at} size={[4, 5, 3]} />{done && <><Line d={through((s < 3 / 7 ? [A, here] : [A, K, here]).map(at))} color={GOOD} w={2.8} /><Poly of={[[0, 0], [5, 0], [5, 7], [0, 7]].map(flat)} /><Line d={through([[0, 3], [5, 3]].map(flat))} dash w={1.5} /><Line d={through([[0, 0], [5 * s, 7 * s]].map(flat))} color={GOOD} w={2.8} /><Note x={254} y={142} at="end">3</Note><Note x={254} y={72} at="end">4</Note><Note x={312} y={184}>5</Note></>}{spot(at, done ? here : A, done ? "" : "ant", -9, 4, "end")}{spot(at, B, done ? "" : "goal", 9, -4, "start", GOOD)}{!done && <>{mid(at, [4, 0, 0], [4, 5, 0], "5 cm", 0, 20, LINE)}{mid(at, [4, 5, 0], [0, 5, 0], "4 cm", 10, 14, LINE, "start")}{mid(at, [4, 0, 0], [4, 0, 3], "3 cm", -8, 0, LINE, "end")}</>}</>; }}
    </Stage>
  ),
  "edge-and-diagonal": (p) => (
    <Stage {...p} label="A cube with the side 6 cm, one space diagonal and an edge that does not meet it" height={186} answer="Half a face diagonal: 6/√2 = 4.24 cm">
      {(t, done) => { const at = view({ x: 150, y: 124, k: 17, turn: 14, tilt: 20 }); return <><Box3 at={at} size={[6, 6, 6]} />{seg(at, [0, 0, 0], [6, 6, 6], HOT, false, 3)}{seg(at, [6, 0, 0], [6, 0, 6], INK, false, 3.6)}{done && <>{seg(at, [6, 0, 3], [3, 3, 3], GOOD, false, 3)}{spot(at, [6, 0, 3], "", 0, 0, "start", GOOD)}{spot(at, [3, 3, 3], "", 0, 0, "start", GOOD)}{mid(at, [6, 0, 3], [3, 3, 3], "4.24", 2, -8)}</>}{mid(at, [6, 0, 0], [6, 6, 0], "6 cm", 0, 19, LINE)}</>; }}
    </Stage>
  ),
  "two-lines-one-direction": (p) => (
    <Stage {...p} label="The line of the points P and the point A 2, 1, −1" seconds={5} height={200} answer="A, C, D. Nearest at t = −1: √(4 + 4 + 4)">
      {(t, done) => { const at = view({ x: 180, y: 148, k: 17, turn: 25, tilt: 20 }); const s = done ? (t < 2.8 ? mix(1.2, -2.3, go(t, 0.2, 2.8)) : mix(-2.3, -1, go(t, 2.8, 4.4))) : 1; const A = [2, 1, -1]; const P = [1 + s, 2 - s, 3 + 2 * s]; const end = done && t > 4.4; return <><Axes3 at={at} reach={[3.6, 6, 6.5]} />{seg(at, [-1.6, 4.6, -2.2], [2.4, 0.6, 5.8], HOT, false, 2.4)}{seg(at, A, P, end ? GOOD : INK, !end)}{spot(at, A, "A", -8, 5, "end")}{spot(at, P, "P", 9, -3, "start", end ? GOOD : INK)}<Note x={384} y={36} at="end" color={end ? GOOD : INK}>{`t = ${s.toFixed(1).replace("-", "−")}`}</Note>{done && <Note x={384} y={58} at="end" color={end ? GOOD : INK}>{hypot(...plus(P, A, -1)).toFixed(2)}</Note>}</>; }}
    </Stage>
  ),
  "equal-distance-from-four-corners": (p) => (
    <Stage {...p} label="The points 0, 0, 0 and 4, 0, 0 and 0, 4, 0 and 0, 0, 2" height={190} answer="Centre (2, 2, 1): √(4 + 4 + 1) = 3">
      {(t, done) => { const at = view({ x: 200, y: 94, k: 22, turn: 38, tilt: 22 }); const C = [2, 2, 1]; const four = [[0, 0, 0], [4, 0, 0], [0, 4, 0], [0, 0, 2]]; return <><Axes3 at={at} reach={[5.9, 5.9, 3.7]} />{done && <><circle cx={at(C)[0]} cy={at(C)[1]} r="66" stroke={GOOD} strokeWidth="2" fill={GOOD} fillOpacity="0.1" />{four.map((q, i) => <g key={i}>{seg(at, C, q, GOOD, false, 1.8)}</g>)}{spot(at, C, "", 0, 0, "start", GOOD)}</>}{four.map((q, i) => <g key={i}>{spot(at, q, ["0", "4", "4", "2"][i], [8, -4, 4, -9][i], [-6, -10, -10, 4][i], i === 1 || i === 3 ? "end" : "start")}</g>)}</>; }}
    </Stage>
  ),
  "a-mirror-in-space": (p) => (
    <Stage {...p} label="The points A 1, 1, 2 and B 4, 5, 3 above the xy plane" seconds={3} height={196} answer="A′(1, 1, −2): √(9 + 16 + 25) = 7.07">
      {(t, done) => { const at = view({ x: 130, y: 84, k: 23, turn: 14, tilt: 24 }); const [A, B] = [[1, 1, 2], [4, 5, 3]]; const s = done ? go(t, 0.2, 1.8) : 0; const Q = [mix(3.2, 2.2, s), mix(1, 2.6, s), 0]; const show = done && t > 1.9; return <><Sheet3 at={at} of={[[0, 0, 0], [6, 0, 0], [6, 6.5, 0], [0, 6.5, 0]]} color={LINE} opacity={0.14} /><Axes3 at={at} reach={[7, 7.6, 3]} />{show && <>{seg(at, A, [1, 1, -2], LINE, true)}{seg(at, [1, 1, -2], Q, GOOD, true)}{spot(at, [1, 1, -2], "A′", -9, 5, "end", GOOD)}</>}<Line d={through([A, Q, B].map(at))} color={done ? GOOD : HOT} w={2.6} dash={!done} />{spot(at, A, "A", 9, -5)}{spot(at, B, "B")}{spot(at, Q, "", 0, 0, "start", done ? GOOD : HOT)}</>; }}
    </Stage>
  ),
  "the-line-that-cuts-both": (p) => (
    <Stage {...p} label="Two lines in space and the origin" seconds={3} height={190} answer="(t, 3, 2) = 2·(1, s, 1): s = 1.5">
      {(t, done) => { const at = view({ x: 120, y: 126, k: 36, turn: 18, tilt: 20 }); const s = done ? mix(0.4, 1.5, go(t, 0.3, 2.4)) : 0.4; const end = done && s > 1.49; return <><Axes3 at={at} reach={[2.2, 4.4, 2.8]} />{seg(at, [1, -0.6, 1], [1, 3.6, 1], HOT, false, 2.6)}{seg(at, [-0.8, 3, 2], [3, 3, 2], INK, false, 2.6)}{done && <>{seg(at, [0, 0, 0], [2.4, 2.4 * s, 2.4], end ? GOOD : LINE, false, 2.4)}{spot(at, [1, s, 1], end ? "s = 1.5" : "", 2, 24, "start", end ? GOOD : INK)}{end && spot(at, [2, 3, 2], "", 0, 0, "start", GOOD)}</>}{spot(at, [0, 0, 0], "")}</>; }}
    </Stage>
  ),
  "two-roads-at-different-heights": (p) => (
    <Stage {...p} label="Two level lines, one at the height 0 and one at the height 2" seconds={5} height={190} answer="B, C, D. Upright connection at (½, −½)">
      {(t, done) => { const eye = view({ x: 190, y: 138, k: 42, turn: 15 + (done ? 90 * clamp(t / 4.6) : 0), tilt: 24 }); const at = (q) => eye(plus(q, [0.5, -0.5, 0], -1)); return <>{[[0, LINE], [2, LINE]].map(([h, color]) => <Sheet3 key={h} at={at} of={[[-1.1, -2.1, h], [2.1, -2.1, h], [2.1, 1.1, h], [-1.1, 1.1, h]]} color={color} opacity={0.08} />)}{seg(at, [-0.6, -1.6, 0], [1.6, 0.6, 0], HOT, false, 3)}{done && <>{seg(at, [0.5, -0.5, 0], [0.5, -0.5, 2], GOOD, false, 3)}{mid(at, [0.5, -0.5, 0], [0.5, -0.5, 2], "2", 9, 5, GOOD, "start")}</>}{seg(at, [-0.6, 0.6, 2], [1.6, -1.6, 2], INK, false, 3)}</>; }}
    </Stage>
  ),
  "three-angles-of-one-line": (p) => (
    <Stage {...p} label="The three axes and a line with the angles α, β and γ" height={190} answer="Only C: cos² adds up to 1, so sin² to 2">
      {(t, done) => { const at = view({ x: 190, y: 116, k: 86, turn: done ? 74 : 12, tilt: 20 }); const u = done ? [Math.SQRT1_2, 0.5, 0.5] : unit([1, 1.4, 1.5]); const v = [Math.SQRT1_2, 0.5, -0.5]; return <><Axes3 at={at} reach={[1.3, 1.2, 1.12]} />{arrow(at, [0, 0, 0], u.map((c) => c * 1.15), done ? GOOD : HOT)}{done ? <>{arrow(at, [0, 0, 0], v.map((c) => c * 1.15), BAD)}{arc(at, Z, u, 0.55, GOOD)}{arc(at, Z, v, 0.35, BAD)}<Note x={270} y={36} at="start" color={INK}>α = 45°, β = 60°:</Note><Note x={270} y={58} at="start" color={GOOD}>γ = 60°</Note><Note x={270} y={80} at="start" color={BAD}>or γ = 120°</Note></> : [[X, "α", 0.5], [Y, "β", 0.62], [Z, "γ", 0.5]].map(([e, words, r]) => { const m = unit(plus(e, u)).map((c) => c * (r + 0.14)); return <g key={words}>{arc(at, e, u, r)}<Note x={at(m)[0]} y={at(m)[1] + 5} color={INK}>{words}</Note></g>; })}</>; }}
    </Stage>
  ),
  "planes-that-are-fair-to-four-points": (p) => (
    <Stage {...p} label="Four points in space that do not lie in one plane" seconds={7} height={196} answer="4 with 1 + 3 points, 3 with 2 + 2: 7">
      {(t, done) => { const at = view({ x: 190, y: 104, k: 62, turn: 25 + (done ? 50 * clamp(t / 7) : 0), tilt: 20 }); const V = [[0, 0, 1.25], [1.15, 0, -0.6], [-0.6, 1.05, -0.6], [-0.6, -1.05, -0.6]]; const half = (i, j) => plus(V[i], V[j]).map((c) => c / 2); const sheets = [...range(4).map((i) => range(4).filter((j) => j !== i).map((j) => half(i, j))), ...[1, 2, 3].map((j) => { const [a, b] = [1, 2, 3].filter((k) => k !== j); return [half(0, a), half(j, a), half(j, b), half(0, b)]; })]; const n = done ? Math.min(6, Math.floor(t)) : -1; return <>{range(4).flatMap((i) => range(4).filter((j) => j > i).map((j) => <g key={`${i}${j}`}>{seg(at, V[i], V[j], LINE, true, 1.5)}</g>))}{n >= 0 && (() => { const s = sheets[n]; const m = s.reduce((a, b) => plus(a, b), [0, 0, 0]).map((c) => c / s.length); return <Sheet3 at={at} of={s.map((q) => plus(m, plus(q, m, -1), 1.5))} color={n < 4 ? HOT : GOOD} opacity={0.32} />; })()}{V.map((q, i) => <g key={i}>{spot(at, q, "")}</g>)}{done && <Note x={330} y={50} color={GOOD} size={22}>{n + 1}</Note>}</>; }}
    </Stage>
  ),
  "a-cube-cut-in-the-middle": (p) => (
    <Stage {...p} label="A cube with the side 2" seconds={4} height={190} answer="Hexagon with the side √2: 3√3 = 5.20">
      {(t, done) => { const at = view({ x: 190, y: 118, k: 50, turn: 32, tilt: 22 }); const c = done ? 3 * go(t, 0, 3) : 0; const cut = (() => { if (c < 0.02) return []; const cube = range(8).map((n) => [n & 1, (n >> 1) & 1, (n >> 2) & 1].map((v) => v * 2)); const list = []; cube.forEach((a) => range(3).forEach((i) => { if (a[i]) return; const s = c - dot(a, [1, 1, 1]); if (s < 0 || s > 2) return; const q = [...a]; q[i] = s; list.push(q); })); const m = list.reduce((a, b) => plus(a, b), [0, 0, 0]).map((v) => v / list.length); const [e, f] = [unit([1, -1, 0]), unit([1, 1, -2])]; return list.sort((a, b) => Math.atan2(dot(plus(a, m, -1), f), dot(plus(a, m, -1), e)) - Math.atan2(dot(plus(b, m, -1), f), dot(plus(b, m, -1), e))); })(); return <><Box3 at={at} size={[2, 2, 2]} />{cut.length > 2 && <Sheet3 at={at} of={cut} color={GOOD} opacity={0.34} />}{mid(at, [2, 0, 0], [2, 2, 0], "2", -2, 19, LINE)}{done && <Note x={384} y={40} at="end" color={GOOD}>{`x + y + z = ${c.toFixed(1)}`}</Note>}</>; }}
    </Stage>
  ),
};

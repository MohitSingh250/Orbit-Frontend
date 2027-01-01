import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Axes3, Plane, Point, Poly, Sheet3 } from "../maths";
import { Angle } from "../things";
import { Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, rad, soft, through, trace, view } from "../math";

const { cos, sin, hypot, acos, asin, atan2, PI } = Math;
const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const plus = (a, b, k = 1) => a.map((v, i) => v + k * b[i]);
const by = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const unit = (v) => by(v, 1 / hypot(...v));
const O = [0, 0, 0];
/** Looks straight at the plane of two vectors, so that lengths and angles are true. */
const face = (a, b, o) => { let n = cross(a, b); if (n[2] < 0) n = by(n, -1); return view({ ...o, turn: (atan2(n[1], n[0]) * 180) / PI, tilt: (asin(n[2] / hypot(...n)) * 180) / PI }); };
/** The same, with `u` at the angle `up` and `v` to the left of it. */
const lay = (u, v, { x, y, k, up = 0 }) => { const [e, m] = [unit(u), unit(plus(v, u, -dot(u, v) / dot(u, u)))]; const [c, s] = [cos(rad(up)), sin(rad(up))]; return (q) => { const [a, b] = [dot(q, e), dot(q, m)]; return [x + k * (a * c - b * s), y - k * (a * s + b * c)]; }; };
const seg = (at, p, q, color = LINE, dash, w = 2.2) => <Line d={through([at(p), at(q)])} color={color} dash={dash} w={w} />;
/** An arrow from `p` to `q` with words at its tip. */
const hand = (at, p, q, words, color = HOT, dx = 8, dy = -4, side = "start") => <><Arrow from={at(p)} to={at(q)} color={color} />{words && <Note x={at(q)[0] + dx} y={at(q)[1] + dy} at={side} color={color}>{words}</Note>}</>;
const mid = (at, p, q, words, dx = 0, dy = 0, color = GOOD, side = "middle") => { const [x, y] = at(by(plus(p, q), 0.5)); return <Note x={x + dx} y={y + dy} at={side} color={color}>{words}</Note>; };
/** The mark of a right angle at `p` between two directions in space. */
const square = (at, p, u, v, s = 0.4, color = GOOD) => { const [a, b] = [by(unit(u), s), by(unit(v), s)]; return <Line d={through([plus(p, a), plus(plus(p, a), b), plus(p, b)].map(at))} color={color} w={1.8} />; };
const arc = (at, u, v, r, color = LINE, w = 2) => { const [e, f] = [unit(u), unit(v)]; const a = acos(clamp(dot(e, f), -1, 1)); return <Line d={through(trace((s) => at(by(plus(by(e, sin((1 - s) * a) / sin(a)), f, sin(s * a) / sin(a)), r)), 0, 1, 24))} color={color} w={w} />; };
/** A box with slanting sides from the three edges. */
const lean = (at, a, b, c, color = LINE, fill, w = 1.8) => { const q = (i, j, k) => plus(plus(by(a, i), b, j), c, k); return <g>{fill && [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]]].map((f, i) => <Poly key={i} of={f.map((n) => at(q(...n)))} color="none" fill={fill} opacity={0.09} />)}{[0, 1].flatMap((i) => [0, 1].flatMap((j) => [[[0, i, j], [1, i, j]], [[i, 0, j], [i, 1, j]], [[i, j, 0], [i, j, 1]]])).map(([m, n], i) => <Line key={i} d={through([at(q(...m)), at(q(...n))])} color={color} w={w} />)}</g>; };
const flat = (x, y, k) => ([a, b]) => [x + a * k, y - b * k];
const turned = (r, degrees) => [r * cos(rad(degrees)), r * sin(rad(degrees))];

export default {
  "zero-means-a-right-angle": (p) => (
    <Stage {...p} label="The vectors a and b, a for k = 0" seconds={3} height={186} answer="6 − k − 2 = 0: k = 4">
      {(t, done) => { const k = done ? 4 * go(t, 0.3, 2.4) : 0; const [a, b] = [[2, k, 1], [3, -1, -2]]; const at = face([2, 4, 1], b, { x: 150, y: 96, k: 24 }); const end = k > 3.99; return <>{hand(at, O, b, "b", INK)}{hand(at, O, a, "a", end ? GOOD : HOT)}{end && square(at, O, a, b, 0.7)}<Note x={384} y={38} at="end" color={end ? GOOD : INK}>{`k = ${k.toFixed(1)}`}</Note>{done && <Note x={384} y={60} at="end" color={end ? GOOD : INK}>{`a·b = ${(4 - k).toFixed(1)}`}</Note>}</>; }}
    </Stage>
  ),
  "longer-or-shorter": (p) => (
    <Stage {...p} label="The vectors a and b from one point" height={186} answer="(2, 2, 1): √(4 + 4 + 1) = 3">
      {(t, done) => { const [a, b] = [[4, 1, 3], [2, -1, 2]]; const at = lay(a, b, { x: 110, y: 132, k: 42, up: 4 }); return <>{hand(at, O, a, "a", HOT)}{hand(at, O, b, "b", INK, 0, -10)}{done && <>{hand(at, b, a, "", GOOD)}{mid(at, a, b, "a − b", 6, -10, GOOD, "start")}</>}</>; }}
    </Stage>
  ),
  "two-sides-one-area": (p) => (
    <Stage {...p} label="The sides 3, 0 and 1, 4 of a parallelogram" height={186} answer="Base 3, height 4: 12">
      {(t, done) => <Plane x={130} y={156} k={30} reach={[1.5, 6.5, 0.5, 4.4]} xt={[1, 3]} yt={[4]}>{(at) => <><Poly of={[[0, 0], [3, 0], [4, 4], [1, 4]].map(at)} color={LINE} fill={done ? GOOD : HOT} />{hand(at, [0, 0], [3, 0], "", HOT)}{hand(at, [0, 0], [1, 4], "", HOT)}{done && <><Line d={through([at([1, 0]), at([1, 4])])} color={GOOD} dash /><Note x={at([1, 2])[0] + 8} y={at([1, 2])[1] + 5} at="start" color={GOOD}>4</Note></>}</>}</Plane>}
    </Stage>
  ),
  "from-lengths-to-an-angle": (p) => (
    <Stage {...p} label="Three lengths: a is 3, b is 5 and a + b is 7" height={176} answer="49 = 9 + 25 + 30·cos φ: cos φ = ½">
      {(t, done) => done ? (() => { const at = flat(100, 148, 31); const [a, b] = [turned(3, 60), [5, 0]]; return <><Line d={through([a, [a[0] + 5, a[1]], b].map(at))} dash />{hand(at, [0, 0], b, "b", INK, 9, 5)}{hand(at, [0, 0], a, "a", HOT, -8, -5, "end")}{hand(at, [0, 0], [6.5, a[1]], "a + b", GOOD, 9, 0)}<Angle at={[100, 148]} from={0} to={60} r={34} color={GOOD}>60°</Angle></>; })() : [["a", 3, HOT], ["b", 5, INK], ["a + b", 7, GOOD]].map(([words, l, color], i) => <g key={words}><Arrow from={[100, 40 + i * 44]} to={[100 + l * 31, 40 + i * 44]} color={color} /><Note x={88} y={45 + i * 44} at="end" color={color}>{words}</Note><Note x={100 + l * 15} y={32 + i * 44}>{l}</Note></g>)}
    </Stage>
  ),
  "shadow-of-a-vector": (p) => (
    <Stage {...p} label="The vector 3, 4, 5 and the direction 1, 2, 2" height={186} answer="(3 + 8 + 10)/3 = 7">
      {(t, done) => { const [a, d] = [[3, 4, 5], [1, 2, 2]]; const at = lay(d, a, { x: 70, y: 140, k: 38, up: 6 }); return <>{seg(at, by(d, -0.3), by(d, 2.9), LINE, true)}{done && <>{seg(at, a, by(d, 7 / 3), LINE, true)}{square(at, by(d, 7 / 3), by(d, -1), plus(a, d, -7 / 3), 0.35)}{seg(at, O, by(d, 7 / 3), GOOD, false, 4)}{mid(at, O, by(d, 7 / 3), "7", 4, 20)}</>}{hand(at, O, a, "(3, 4, 5)", HOT, 2, -9, "middle")}{hand(at, O, d, done ? "" : "(1, 2, 2)", INK, 0, 21, "middle")}</>; }}
    </Stage>
  ),
  "three-in-one-plane": (p) => (
    <Stage {...p} label="The plane of 1, 2, 3 and 1, −1, 1, and the vector 2, 1, k for k = 0" seconds={3} height={190} answer="Determinant 12 − 3k = 0: k = 4">
      {(t, done) => { const at = view({ x: 200, y: 124, k: 21, turn: 30, tilt: 18 }); const k = done ? 4 * go(t, 0.3, 2.4) : 0; const end = k > 3.99; const [a, c] = [[1, 2, 3], [1, -1, 1]]; return <><Sheet3 at={at} of={[plus(by(a, 1.3), c, 2.9), plus(by(a, 1.3), c, -2.3), plus(by(a, -0.4), c, -2.3), plus(by(a, -0.4), c, 2.9)]} color={LINE} />{hand(at, O, a, "(1, 2, 3)", HOT)}{hand(at, O, c, "(1, −1, 1)", HOT, -8, 4, "end")}{hand(at, O, [2, 1, k], done ? `k = ${Number(k.toFixed(1))}` : "k = 0", end ? GOOD : INK, end ? -8 : 2, end ? -4 : 20, end ? "end" : "middle")}</>; }}
    </Stage>
  ),
  "which-are-always-right": (p) => (
    <Stage {...p} label="Two vectors a and b in space" height={180} answer="a × b is at right angles to a: product 0">
      {(t, done) => { const at = view({ x: 180, y: 116, k: 40, turn: 25, tilt: 24 }); const [a, b] = [[2, 0.2, 0], [0.5, 2.2, 0]]; return <><Sheet3 at={at} of={[O, a, plus(a, b), b]} color={LINE} />{done && <>{hand(at, O, [0, 0, 2.2], "a × b", GOOD)}{square(at, O, a, [0, 0, 1], 0.3)}{square(at, O, b, [0, 0, 1], 0.3)}</>}{hand(at, O, a, "a", HOT, -9, 10, "end")}{hand(at, O, b, "b", INK, 9, 5)}</>; }}
    </Stage>
  ),
  "they-cancel": (p) => (
    <Stage {...p} label="Three vectors with the lengths 3, 4 and 5" height={186} answer="0 = 9 + 16 + 25 + 2·S: S = −25">
      {(t, done) => done ? (() => { const at = flat(140, 156, 34); return <>{hand(at, [0, 0], [4, 0], "", INK)}{hand(at, [4, 0], [4, 3], "", HOT)}{hand(at, [4, 3], [0, 0], "", GOOD)}<Note x={at([2, 0])[0]} y={176} color={INK}>b, 4</Note><Note x={at([4, 1.5])[0] + 10} y={at([4, 1.5])[1] + 5} at="start" color={HOT}>a, 3</Note><Note x={at([2, 1.5])[0] - 10} y={at([2, 1.5])[1] - 6} at="end" color={GOOD}>c, 5</Note><Note x={384} y={36} at="end" color={INK}>sum 0</Note></>; })() : [["a", 3, HOT], ["b", 4, INK], ["c", 5, GOOD]].map(([words, l, color], i) => <g key={words}><Arrow from={[110, 44 + i * 44]} to={[110 + l * 34, 44 + i * 44]} color={color} /><Note x={98} y={49 + i * 44} at="end" color={color}>{words}</Note><Note x={110 + l * 17} y={36 + i * 44}>{l}</Note></g>)}
    </Stage>
  ),
  "known-by-both-products": (p) => (
    <Stage {...p} label="The vector a = 1, 1, 1 and the vector a × x = 1, −2, 1" height={190} answer="Along a 6/√3, across √6/√3: 12 + 2 = 14">
      {(t, done) => { const [a, n, x] = [[1, 1, 1], [1, -2, 1], [1, 2, 3]]; const at = done ? lay(a, x, { x: 90, y: 142, k: 54, up: 8 }) : view({ x: 170, y: 132, k: 36, turn: 12, tilt: 20 }); return <>{!done && <Axes3 at={at} reach={[2, 2.6, 3]} />}{done ? <>{seg(at, O, [2, 2, 2], LINE, true)}{seg(at, [2, 2, 2], x, GOOD)}{square(at, [2, 2, 2], [-1, -1, -1], [-1, 0, 1], 0.25)}{mid(at, O, [2, 2, 2], "6/√3", 66, 14, INK)}{mid(at, [2, 2, 2], x, "√2", 9, 5, INK, "start")}{hand(at, O, x, "x", GOOD, 2, -9)}</> : <>{hand(at, O, n, "a × x", INK, -8, 0, "end")}{square(at, O, a, n, 0.25, LINE)}</>}{hand(at, O, a, "a", HOT, done ? 0 : 9, done ? 20 : 5)}</>; }}
    </Stage>
  ),
  "a-leaning-box": (p) => (
    <Stage {...p} label="A box with slanting sides and its three edges at one corner" height={196} answer="1·(12 − 0) − 2·(0 − 2) = 16">
      {(t, done) => { const at = view({ x: 150, y: 142, k: 24, turn: 18, tilt: 16 }); const [a, b, c] = [[1, 2, 0], [0, 3, 1], [2, 0, 4]]; return <>{lean(at, a, b, c, LINE, done ? GOOD : undefined)}{hand(at, O, a, "(1, 2, 0)", HOT, 4, 18)}{hand(at, O, b, "(0, 3, 1)", INK, 46, 8)}{hand(at, O, c, "(2, 0, 4)", GOOD, -9, 2, "end")}{done && <Note x={336} y={100} color={GOOD} size={22}>16</Note>}</>; }}
    </Stage>
  ),
  "a-sixth-of-the-box": (p) => (
    <Stage {...p} label="The tetrahedron with the corners 0, 0, 0 and 2, 0, 0 and 1, 3, 0 and 1, 1, 4" height={196} answer="Box 2·3·4 = 24, a sixth of it: 4">
      {(t, done) => { const at = view({ x: 130, y: 128, k: 30, turn: 22, tilt: 20 }); const [a, b, c] = [[2, 0, 0], [1, 3, 0], [1, 1, 4]]; return <>{done && lean(at, a, b, c, LINE, undefined, 1.3)}{[[O, a, b], [O, a, c], [O, b, c], [a, b, c]].map((f, i) => <Sheet3 key={i} at={at} of={f} color={done ? GOOD : HOT} opacity={0.13} />)}{[O, a, b, c].map((q, i) => <g key={i}><Dot x={at(q)[0]} y={at(q)[1]} r={4} /></g>)}{done && <><Note x={384} y={92} at="end">24</Note><Note x={384} y={118} at="end" color={GOOD} size={19}>4</Note></>}</>; }}
    </Stage>
  ),
  "product-inside-a-product": (p) => (
    <Stage {...p} label="Three vectors of the length 1: a and b at right angles, a and c with the cosine ½" height={186} answer="b·(a·c) − c·(a·b) = b/2">
      {(t, done) => { const at = view({ x: 170, y: 116, k: 92, turn: 24, tilt: 24 }); const [a, b, c] = [[1, 0, 0], [0, 1, 0], [0.5, 0.45, 0.74]]; return <>{square(at, O, a, b, 0.16, LINE)}{arc(at, a, c, 0.45)}<Note x={at([0.52, 0.13, 0.28])[0]} y={at([0.52, 0.13, 0.28])[1] + 5} at="end" size={13}>60°</Note>{hand(at, O, a, "a", HOT, -9, 8, "end")}{hand(at, O, b, "b", INK, 9, 5)}{hand(at, O, c, "c", LINE)}{done && <><Line d={through([at(O), at([0, 0.5, 0])])} color={GOOD} w={5} />{mid(at, O, [0, 0.5, 0], "b/2", 2, 22)}</>}</>; }}
    </Stage>
  ),
  "a-median-in-vectors": (p) => (
    <Stage {...p} label="A triangle with the sides AB = 3, 0, 4 and AC = 5, −2, 4" height={186} answer="Half the sum (4, −1, 4): √(16 + 1 + 16) = √33">
      {(t, done) => { const [b, c] = [[3, 0, 4], [5, -2, 4]]; const at = lay(c, b, { x: 70, y: 128, k: 38, up: 4 }); const M = by(plus(b, c), 0.5); return <>{seg(at, b, c)}{hand(at, O, b, "B", HOT, 4, -8)}{hand(at, O, c, "C", HOT, 9, 5)}{done && <>{hand(at, O, M, "", GOOD)}{mid(at, O, M, "√33", -8, -8)}</>}<Note x={60} y={133} at="end" color={INK}>A</Note></>; }}
    </Stage>
  ),
  "where-the-lines-cross": (p) => (
    <Stage {...p} label="A triangle ABC; D on BC with BD : DC = 2 : 1, E is the middle of AC" seconds={2.5} height={196} answer="P = (A·2 + B + 2C)/5: AP : PD = 3 : 2">
      {(t, done) => { const [A, B, C] = [[170, 24], [50, 168], [320, 168]]; const on = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)]; const [D, E] = [on(B, C, 2 / 3), on(A, C, 0.5)]; const s = done ? mix(0.3, 1, go(t, 0.2, 1.8)) : 0.3; const P = on(A, D, 0.6); return <><Poly of={[A, B, C]} color={INK} /><Line d={through([A, on(A, D, s)])} color={HOT} w={2.4} /><Line d={through([B, on(B, E, s)])} color={HOT} w={2.4} />{s > 0.99 && <><Line d={through([A, P])} color={GOOD} w={3.4} /><Point p={P} color={GOOD} dx={13} dy={-6}>P</Point><Note x={on(A, P, 0.5)[0] + 10} y={on(A, P, 0.5)[1] + 4} at="start" color={GOOD}>3</Note><Note x={on(P, D, 0.5)[0] + 10} y={on(P, D, 0.5)[1] + 8} at="start" color={HOT}>2</Note></>}<Point p={A} dx={0} dy={-10} side="middle">A</Point><Point p={B} dx={-9} dy={5} side="end">B</Point><Point p={C} dx={9} dy={5}>C</Point><Point p={D} dx={0} dy={20} side="middle">D</Point><Point p={E} dx={9} dy={-4}>E</Point><Note x={140} y={186} size={13}>2</Note><Note x={275} y={186} size={13}>1</Note></>; }}
    </Stage>
  ),
  "same-angle-with-three": (p) => (
    <Stage {...p} label="The three axes and a vector that forms the same angle with each of them" height={186} answer="3·cos² = 1: cos = 1/√3">
      {(t, done) => { const at = view({ x: 160, y: 126, k: 92, turn: 14, tilt: 22 }); const c = 1 / Math.sqrt(3); const u = [c, c, c]; return <><Axes3 at={at} reach={[1.1, 1.3, 1.15]} names={["", "", ""]} />{[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e, i) => <g key={i}>{arc(at, e, u, 0.42, LINE)}</g>)}{done && <>{lean(at, [c, 0, 0], [0, c, 0], [0, 0, c], LINE, GOOD, 1.4)}<Line d={through([at(O), at([0, c, 0])])} color={GOOD} w={4} />{mid(at, O, [0, c, 0], "1/√3", 12, 34)}</>}{hand(at, O, u, "1", HOT, 9, 0)}</>; }}
    </Stage>
  ),
  "reading-conditions": (p) => (
    <Stage {...p} label="A parallelogram of the vectors a and b with its two diagonals" height={p.done ? 156 : 170} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => done ? [["P", [44, 0], [0, 52], "right angle"], ["Q", [44, 0], [-34, 0], "parallel"], ["R", [50, 0], [25, 43.3], "same length"], ["S", [44, 0], [26, 0], "same direction"]].map(([name, a, b, words], i) => { const x = [34, 142, 210, 314][i]; const at = ([m, n]) => [x + m, 92 - n]; const full = [a[0] + b[0], a[1] + b[1]]; return <g key={name}>{i % 2 === 0 && <><Line d={through([a, full, b].map(at))} dash w={1.5} /><Line d={through([[0, 0], full].map(at))} color={GOOD} /><Line d={through([a, b].map(at))} color={GOOD} /></>}<Arrow from={at([0, 0])} to={at(a)} color={HOT} />{i === 3 ? <Arrow from={at([0, -12])} to={at([26, -12])} color={INK} /> : <Arrow from={at([0, 0])} to={at(b)} color={INK} />}<Note x={[56, 146, 246, 336][i]} y={126} color={INK}>{name}</Note><Note x={[56, 146, 246, 336][i]} y={145} color={GOOD} size={12.5}>{words}</Note></g>; }) : (() => { const at = flat(110, 132, 34); const [a, b] = [[4, 0], [1.4, 2.6]]; return <><Line d={through([a, [5.4, 2.6], b].map(at))} dash />{hand(at, [0, 0], a, "a", HOT, 8, 5)}{hand(at, [0, 0], b, "b", INK, -8, -4, "end")}{hand(at, [0, 0], [5.4, 2.6], "a + b", GOOD)}{hand(at, b, a, "", LINE)}<Note x={at([3.5, 1.2])[0]} y={at([3.5, 1.2])[1] + 14} at="start">a − b</Note></>; })()}
    </Stage>
  ),
  "equations-with-vectors": (p) => (
    <Stage {...p} label="The vectors a and b from one point" height={180} answer="P, R, S. Q fails: a × b changes with the order">
      {(t, done) => { const at = flat(80, 142, 46); const b = turned(3, 42); return <>{hand(at, [0, 0], [4.6, 0], "a", HOT, 8, 5)}{done && <><Line d={through([[0, 0], [b[0], 0]].map(at))} color={GOOD} w={4} /><Line d={through([[b[0], 0], b].map(at))} color={GOOD} w={2.6} dash /><Note x={at([b[0] / 2, 0])[0]} y={163} color={GOOD}>cos: a·b</Note><Note x={at(b)[0] + 9} y={at([0, 1.1])[1]} at="start" color={GOOD}>sin: |a × b|</Note></>}{hand(at, [0, 0], b, "b", INK)}<Angle at={at([0, 0])} from={0} to={42} r={40}>φ</Angle></>; }}
    </Stage>
  ),
  "one-product-or-both": (p) => (
    <Stage {...p} label="The vectors a and b from one point" height={180} answer="Same shadow on a, but b ≠ c: I false, II true">
      {(t, done) => { const at = flat(90, 132, 44); return <>{hand(at, [0, 0], [4.4, 0], "a", HOT, 8, 5)}{done && <><Line d={through([[2.4, -0.6], [2.4, 2.4]].map(at))} dash /><Line d={through([[0, 0], [2.4, 0]].map(at))} color={GOOD} w={4.4} />{hand(at, [0, 0], [2.4, 0.8], "c", GOOD, 9, 2)}</>}{hand(at, [0, 0], [2.4, 2.1], "b", INK, 9, 0)}</>; }}
    </Stage>
  ),
  "sum-and-difference-together": (p) => (
    <Stage {...p} label="Two vectors of the length 1 with their sum and their difference" seconds={4} height={190} answer="6·cos(φ/2) + 8·sin(φ/2): at most 10">
      {(t, done) => { const f = done ? (t < 2.6 ? mix(30, 160, go(t, 0, 2.6)) : mix(160, 106.26, go(t, 2.6, 3.8))) : 50; const at = flat(130, 104, 78); const [a, b] = [turned(1, f / 2), turned(1, -f / 2)]; const end = done && t > 3.8; return <><Ring x={130} y={104} r={78} color={LINE} w={1.6} />{hand(at, [0, 0], [2 * a[0], 0], a[0] > 0.3 ? "a + b" : "", GOOD, 8, 5)}{hand(at, b, a, "", HOT)}{hand(at, [0, 0], a, "a", INK, 9, 2)}{hand(at, [0, 0], b, "b", INK, 9, 8)}{done && <><Note x={384} y={36} at="end" color={end ? GOOD : INK} size={17}>{(6 * a[0] + 8 * a[1]).toFixed(2)}</Note><Note x={384} y={170} at="end">{`φ = ${f.toFixed(0)}°`}</Note></>}</>; }}
    </Stage>
  ),
  "perpendicular-in-pairs": (p) => (
    <Stage {...p} label="Two vectors a and b in space" height={186} answer="Only A. |a| = |c| and |b| = 1">
      {(t, done) => { const at = view({ x: 170, y: 122, k: 52, turn: 24, tilt: 22 }); const a = [1.7, 0, 0]; return <>{done ? <>{square(at, O, a, [0, 1, 0], 0.22)}{square(at, O, a, [0, 0, 1], 0.22)}{square(at, O, [0, 1, 0], [0, 0, 1], 0.22)}{hand(at, O, a, "a", HOT, -9, 8, "end")}{hand(at, O, [0, 1, 0], "b, length 1", INK, 9, 5)}{hand(at, O, [0, 0, 1.7], "c, as long as a", GOOD, 11, 8)}</> : <>{hand(at, O, [1.7, 0.4, 0.3], "a", HOT, -9, 8, "end")}{hand(at, O, [0.3, 2, 0.5], "b", INK, 9, 5)}</>}</>; }}
    </Stage>
  ),
  "a-box-built-from-sums": (p) => (
    <Stage {...p} label="A box with slanting sides and the edges a, b and c" height={196} answer="Determinant 1 + 2·2·2 = 9: 9 · 5 = 45">
      {(t, done) => { const at = view({ x: done ? 110 : 170, y: done ? 148 : 128, k: done ? 29 : 50, turn: 16, tilt: 18 }); const [a, b, c] = [[1.2, 0.2, 0], [0, 1.5, 0.15], [0.2, 0.3, 1.3]]; return <>{done && lean(at, plus(a, b, 2), plus(b, c, 2), plus(c, a, 2), LINE, GOOD)}{lean(at, a, b, c, HOT, HOT, 2.2)}{!done && <>{hand(at, O, a, "a", HOT, -8, 10, "end")}{hand(at, O, b, "b", HOT, 10, 12)}{hand(at, O, c, "c", HOT, -6, -8, "end")}</>}<Note x={done ? 330 : 300} y={done ? 76 : 80} at="start" color={done ? HOT : INK} size={18}>5</Note>{done && <Note x={330} y={106} at="start" color={GOOD} size={20}>45</Note>}</>; }}
    </Stage>
  ),
  "turned-towards-a-direction": (p) => (
    <Stage {...p} label="The vector a = 2, 1, 2 and a vector x with the length 5 in the level plane" seconds={4} height={186} answer="5 · √(2² + 1²) = 5√5 = 11.18">
      {(t, done) => { const at = view({ x: 190, y: 104, k: 24, turn: -28, tilt: 28 }); const f = done ? mix(205, 26.565, go(t, 0.3, 3.2)) : 205; const x = [5 * cos(rad(f)), 5 * sin(rad(f)), 0]; const end = done && t > 3.2; return <><Line d={through(trace((s) => at([5 * cos(s), 5 * sin(s), 0]), 0, 2 * PI, 80))} w={1.6} />{seg(at, [2, 1, 2], [2, 1, 0], LINE, true)}{done && seg(at, O, [2, 1, 0], GOOD, false, 4)}{hand(at, O, x, "x", end ? GOOD : INK, 6, -8)}{hand(at, O, [2, 1, 2], "a", HOT, 4, -8)}{done && <Note x={384} y={30} at="end" color={end ? GOOD : INK}>{`a·x = ${(2 * x[0] + x[1]).toFixed(2)}`}</Note>}</>; }}
    </Stage>
  ),
  "three-arrows-that-close-up": (p) => (
    <Stage {...p} label="Three vectors of the length 1" height={186} answer="All four: a triangle with equal sides">
      {(t, done) => { if (!done) return [["a", HOT], ["b", INK], ["c", GOOD]].map(([words, color], i) => <g key={words}><Arrow from={[130, 44 + i * 46]} to={[230, 44 + i * 46]} color={color} /><Note x={118} y={49 + i * 46} at="end" color={color}>{words}</Note><Note x={178} y={36 + i * 46}>1</Note></g>); const one = flat(110, 102, 68); const two = flat(238, 148, 110); const list = [[90, "a", HOT], [210, "b", INK], [330, "c", GOOD]]; const tri = [[0, 0], turned(1, 60), [1, 0]]; return <>{list.map(([d, words, color], i) => <g key={words}>{hand(one, [0, 0], turned(1, d), words, color, [9, -8, 8][i], [6, 8, 8][i], i === 1 ? "end" : "start")}<Line d={through(trace((s) => one(turned(0.25 + 0.05 * i, s)), d, d + 120, 20))} w={1.6} /><Arrow from={two(tri[i])} to={two(tri[(i + 1) % 3])} color={color} /></g>)}<Note x={150} y={80} at="start" size={13}>120°</Note></>; }}
    </Stage>
  ),
  "a-box-that-can-be-flattened": (p) => (
    <Stage {...p} label="The box with the edges 1, 1, 0 and 0, 1, 1 and 1, 0, k for k = 1" seconds={4} height={190} answer="Only C. Volume |1 + k|: 2 for k = 1">
      {(t, done) => { const k = done ? mix(1, -1, go(t, 0.5, 3.4)) : 1; const at = view({ x: 170, y: 92, k: 42, turn: 15, tilt: 14 }); const [a, b, c] = [[1, 1, 0], [0, 1, 1], [1, 0, k]]; return <>{lean(at, a, b, c, LINE, done ? GOOD : undefined)}{hand(at, O, a, "a", HOT, 2, 20)}{hand(at, O, b, "b", INK, -2, -10)}{hand(at, O, c, "c", GOOD, -9, 4, "end")}<Note x={384} y={36} at="end" color={INK}>{`k = ${k.toFixed(1).replace("-", "−")}`}</Note>{done && <Note x={384} y={60} at="end" color={GOOD}>{`volume ${Math.abs(1 + k).toFixed(1)}`}</Note>}</>; }}
    </Stage>
  ),
  "four-arrows-from-the-middle": (p) => (
    <Stage {...p} label="Four vectors of the length 1 from one point" seconds={5} height={190} answer="4 + 12·cos φ = 0: cos φ = −⅓, 109.5°">
      {(t, done) => { const at = view({ x: 190, y: 98, k: 46, turn: 20 + (done ? 360 * clamp(t / 5) : 0), tilt: 18 }); const four = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]; return <>{done && <>{lean((q) => at(plus(q, [-1, -1, -1])), [2, 0, 0], [0, 2, 0], [0, 0, 2], LINE, undefined, 1.1)}{arc(at, four[0], four[3], 0.7, GOOD, 2.4)}<Note x={384} y={36} at="end" color={GOOD}>109.5°</Note></>}{four.map((q, i) => <g key={i}>{hand(at, O, q, "", i % 3 ? HOT : INK)}</g>)}<Dot x={190} y={98} r={4} /></>; }}
    </Stage>
  ),
  "a-vector-between-three": (p) => (
    <Stage {...p} label="The vectors a = 1, 0, 1 and b = 0, 1, 1" height={186} answer="x = (0, 0, 1), x × a = (0, 1, 0): x·b = 1">
      {(t, done) => { const at = view({ x: 170, y: 128, k: 80, turn: 24, tilt: 22 }); return <><Axes3 at={at} reach={[1.3, 1.4, 1.35]} />{done && <>{seg(at, [0, 1, 0], [0, 1, 1], LINE, true)}{seg(at, [0, 0, 1], [0, 1, 1], LINE, true)}</>}{hand(at, O, [1, 0, 1], "a", HOT, -8, -2, "end")}{hand(at, O, [0, 1, 1], "b", INK)}{done && <>{hand(at, O, [0, 0, 1], "x", GOOD, -8, 0, "end")}{hand(at, O, [0, 1, 0], "x × a", GOOD, 4, 20, "middle")}</>}</>; }}
    </Stage>
  ),
};

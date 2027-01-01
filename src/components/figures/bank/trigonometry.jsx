import { Arrow, Dot, Line, Note, Ring } from "../kit";
import { Bars, Minis, Plane, Point, Poly } from "../maths";
import { Angle, Balloon, Person, Tower } from "../things";
import { Plot, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, rad, range, soft, through, trace, view } from "../math";

const { PI, sin, cos, tan, sqrt, atan, asin, acos, hypot } = Math;
const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const turned = (r, degrees) => [r * cos(rad(degrees)), r * sin(rad(degrees))];
const seg = (at, p, q, color = LINE, dash, w = 2.2) => <Line d={through([at(p), at(q)])} color={color} dash={dash} w={w} />;
const sweep = (at, r, from, to, color = HOT, w = 2) => <Line d={through(trace((a) => at(turned(r, a)), from, to, 40))} color={color} w={w} />;
const say = (at, p, words, dx = 0, dy = 0, side = "middle", color = INK, size = 14) => <Note x={at(p)[0] + dx} y={at(p)[1] + dy} at={side} color={color} size={size}>{words}</Note>;
const between = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
/** The circle with the radius 1 and two axes. */
const unit = (children, { x = 200, y = 94, k = 70, up = 1.14, half, ...props } = {}) => <Plane x={x} y={y} k={k} reach={[1.5, 1.5, 1.14, up]} names={["", ""]} {...props}>{(at) => <>{half ? sweep(at, 1, 0, 180, LINE) : <Ring x={x} y={y} r={k} color={LINE} w={2} />}{children(at)}</>}</Plane>;
/** Sticks of the given lengths, one under the other. */
const sticks = (list, k, color = HOT) => list.map((l, i) => <g key={i}><Line d={`M90 ${36 + i * 38}h${l * k}`} color={color} w={6} /><Note x={78} y={41 + i * 38} at="end" color={INK}>{l}</Note></g>);
/** The corner over a side `c` from 0, 0 when the other sides are `a` (from the right end) and `b` (from the left end). */
const tip = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [x, sqrt(b * b - x * x)]; };
const waves = [[0, "0"], [PI, "π"], [2 * PI, "2π"]];
/** Sizes that are multiplied one after the other, as bars that get shorter. */
const product = (list, names) => { let v = 1; const all = [1, ...list.map((c) => (v *= c))]; return <Bars x={92} y={142} w={38} gap={22} k={104} list={all.map((c, i) => [c, names[i], i === all.length - 1 ? GOOD : HOT, c === 1 ? "1" : i === all.length - 1 ? "1/8" : c.toFixed(2)])} />; };

export default {
  "which-quadrant": (p) => (
    <Stage {...p} label="The circle with the radius 1 and its four quarters" height={192} answer="sin below the axis, tan = sin/cos positive: third">
      {(t, done) => unit((at) => <>{done && <><path d={`M200 94L${at(turned(1, 180))}A70 70 0 0 0 ${at(turned(1, 270))}Z`} fill={GOOD} fillOpacity="0.22" />{seg(at, turned(1, 225), [cos(rad(225)), 0], BAD, true)}<Arrow from={at([0, 0])} to={at(turned(1, 225))} color={GOOD} /></>}{["I", "II", "III", "IV"].map((w, i) => <g key={w}>{say(at, turned(done && i === 2 ? 1.25 : 0.55, 45 + i * 90), w, 0, 5, "middle", done && i === 2 ? GOOD : INK)}</g>)}</>)}
    </Stage>
  ),
  "without-the-angle": (p) => (
    <Stage {...p} label="A right triangle with the longest side 1 and the sides sin x and cos x" height={p.done ? 190 : 166} answer="1.44 = 1 + 2·sin x·cos x: sin 2x = 0.44">
      {(t, ready) => { if (!ready) { const at = ([x, y]) => [110 + x * 200, 136 - y * 200]; const P = turned(1, 32); return <><Poly of={[[0, 0], [P[0], 0], P].map(at)} color={HOT} w={2.6} /><Angle at={at([0, 0])} from={0} to={32} r={44}>x</Angle>{say(at, [P[0] / 2, 0], "cos x", 0, 20)}{say(at, [P[0], P[1] / 2], "sin x", 10, 5, "start")}{say(at, [P[0] / 2, P[1] / 2], "1", -6, -8)}</>; } const [s, c] = [0.55, 0.95]; const at = ([x, y]) => [130 + x * 98, 166 - y * 98]; const w = s + c; return <><Poly of={[[0, 0], [c, 0], [c, c], [0, c]].map(at)} color={LINE} fill={HOT} /><Poly of={[[c, c], [w, c], [w, w], [c, w]].map(at)} color={LINE} fill={HOT} />{[[[0, c], [c, c], [c, w], [0, w]], [[c, 0], [w, 0], [w, c], [c, c]]].map((f, i) => <Poly key={i} of={f.map(at)} color={LINE} fill={GOOD} opacity={0.3} />)}{say(at, [c / 2, c / 2], "cos²", 0, 5)}{say(at, [c + s / 2, c + s / 2], "sin²", 0, 5)}{say(at, [c / 2, c + s / 2], "sin · cos", 0, 5, "middle", GOOD, 13)}{say(at, [c + s / 2, c / 2], "s·c", 0, 5, "middle", GOOD, 13)}{say(at, [w, c], "side 1.2", 14, 5, "start")}</>; }}
    </Stage>
  ),
  "as-large-as-possible": (p) => <Plot {...p} label="The curves 5 sin x and 12 cos x" x={[0, 7]} y={[-14.5, 15.5]} low xt={waves.slice(1)} yt={p.done ? [5, 13] : [5, 12]} curves={p.done ? [[(x) => 5 * sin(x), { to: TAU, color: SOFT }], [(x) => 12 * cos(x), { to: TAU, color: SOFT }], [(x) => 5 * sin(x) + 12 * cos(x), { to: TAU, color: GOOD, w: 2.8 }]] : [[(x) => 5 * sin(x), { to: TAU, color: INK }], [(x) => 12 * cos(x), { to: TAU }]]} answer="√(5² + 12²) = 13" then={{ dots: [[atan(5 / 12), 13, "", 0, 0, "start", GOOD]] }} />,
  "a-tangent-and-its-inverse": (p) => (
    <Stage {...p} label="A line touches the circle with the radius 1; its two pieces up to the axes are tan x and cot x" height={p.done ? 130 : 186} answer="tan x + cot x = 1/(sin x·cos x) = 5: 2/5">
      {(t, ready) => { const a = ready ? 78.21 : 36; const k = ready ? 64 : 92; const at = ready ? ([x, y]) => [40 + x * k, 104 - y * k] : ([x, y]) => [110 + x * k, 164 - y * k]; const P = turned(1, a); const [X, Y] = [[1 / cos(rad(a)), 0], [0, 1 / sin(rad(a))]]; return <>{sweep(at, 1, 0, 90, LINE)}{seg(at, [0, 0], [ready ? 5.4 : 2.2, 0])}{seg(at, [0, 0], [0, ready ? 1.3 : 1.78])}{seg(at, [0, 0], P, INK)}{seg(at, P, X, HOT, false, 2.8)}{seg(at, P, Y, GOOD, false, 2.8)}<Angle at={at([0, 0])} from={0} to={a} r={ready ? 22 : 30}>x</Angle>{say(at, between(P, X), "tan x", 8, -6, "start", HOT)}{say(at, between(P, Y), "cot x", ready ? 6 : 6, ready ? -14 : -6, "start", GOOD)}{say(at, between([0, 0], P), "1", ready ? -8 : -2, ready ? 0 : -8, "end")}{ready && say(at, [2.6, 0], "together 5", 0, 20)}</>; }}
    </Stage>
  ),
  "how-many-times-one-half": (p) => <Plot {...p} label="The first wave of sin 3x and the line y = ½" x={[0, 6.9]} y={[-1.3, 1.5]} low xt={waves.slice(1)} yt={[[0.5, "½"], 1]} curves={[[(x) => sin(3 * x), { to: p.done ? TAU : TAU / 6 }], [() => 0.5, { to: 6.6, color: LINE, dash: true }]]} answer="3 waves, 2 crossings in each: 6" then={{ dots: range(3).flatMap((i) => [1, 5].map((k) => [(k * PI) / 18 + (i * TAU) / 3, 0.5, "", 0, 0, "start", GOOD])) }} />,
  "the-way-back-is-not-always-the-same": (p) => (
    <Stage {...p} label="The angle 150° in the circle with the radius 1" height={142} answer="sin 150° = ½, and arcsin ½ = 30°">
      {(t, done) => unit((at) => <><Angle at={at([0, 0])} from={0} to={150} r={22} gap={12}>150°</Angle><Arrow from={at([0, 0])} to={at(turned(1, 150))} color={HOT} />{done && <>{seg(at, turned(1, 150), turned(1, 30), LINE, true)}<Arrow from={at([0, 0])} to={at(turned(1, 30))} color={GOOD} />{say(at, turned(1, 30), "30°", 10, 2, "start", GOOD)}{say(at, [0, 0.5], "½", 7, -5, "start")}</>}</>, { y: 108, k: 86, half: true, reach: [1.5, 1.5, 0.25, 1.1] })}
    </Stage>
  ),
  "two-looks-at-a-tower": (p) => (
    <Stage {...p} label="A tower seen at 30° from one point and at 60° from a point 40 m nearer" height={176} answer="Two equal sides of 40 m: 40 · sin 60° = 34.6 m">
      {(t, done) => { const k = 3.7; const [A, B, F] = [[70, 146], [70 + 40 * k, 146], [70 + 60 * k, 146]]; const top = [F[0], 146 - 20 * sqrt(3) * k]; return <><Line d="M30 146H372" w={1.8} /><Tower x={F[0]} y={146} h={146 - top[1]} w={26} /><Line d={through([A, top])} color={HOT} /><Line d={through([B, top])} color={done ? GOOD : HOT} w={done ? 3 : 2} /><Angle at={A} from={0} to={30} r={44}>30°</Angle><Angle at={B} from={0} to={60} r={28}>60°</Angle><Note x={(A[0] + B[0]) / 2} y={165} color={INK}>40 m</Note>{done && <><Note x={(B[0] + top[0]) / 2 - 10} y={(B[1] + top[1]) / 2 - 4} at="end" color={GOOD}>40 m</Note><Line d={through([F, top])} color={GOOD} w={2.6} /><Note x={F[0] + 36} y={90} at="start" color={GOOD}>34.6 m</Note></>}<Dot x={A[0]} y={A[1]} r={4} /><Dot x={B[0]} y={B[1]} r={4} /></>; }}
    </Stage>
  ),
  "same-for-every-angle": (p) => (
    <Stage {...p} label="The angle 2x in the circle with the radius 1, with cos 2x and sin 2x" seconds={4} height={150} answer="2 sin² x/(2 sin x·cos x) = tan x">
      {(t, done) => { const a = done ? mix(30, 76, go(t, 0.2, 2)) - mix(0, 22, go(t, 2.2, 3.6)) : 54; const P = turned(1, a); return unit((at) => <><Angle at={at([0, 0])} from={0} to={a} r={26}>2x</Angle>{seg(at, [0, 0], P, INK)}{seg(at, [P[0], 0], P, HOT, false, 2.8)}{seg(at, [0, 0], [P[0], 0], INK, false, 3)}{say(at, [P[0] / 2, 0], "cos 2x", 0, 19)}{say(at, [(P[0] + 1) / 2, P[1] / 2], "sin 2x", 14, 4, "start", HOT, 13)}{done && <>{seg(at, [P[0], 0], [1, 0], GOOD, false, 4)}{seg(at, P, [1, 0], GOOD)}<Note x={at(P)[0] + 4} y={at(P)[1] - 8} at="start" color={GOOD}>x</Note>{say(at, [(P[0] + 1) / 2, 0], "1 − cos 2x", 12, 19, "start", GOOD, 13)}<path d={`M${at([P[0], P[1] - 0.24])}A26 26 0 0 0 ${at([P[0] + 0.24 * sin(rad(a / 2)), P[1] - 0.24 * cos(rad(a / 2))])}`} stroke={GOOD} strokeWidth="2" /></>}</>, { x: 170, y: 118, k: 96, half: true, reach: [1.2, 1.5, 0.15, 1.08] }); }}
    </Stage>
  ),
  "there-and-back-again": (p) => <Plot {...p} label="The line y = x" run={p.done ? (x) => asin(sin(x)) : undefined} runs={[-4.6, 4.6]} x={[-5, 5.4]} y={[-2.6, 2.8]} zero={[0, 0]} low xt={[[-PI, "−π"], [PI, "π"]]} yt={[[PI / 2, "π/2"]]} curves={[[(x) => x, { from: -2.5, to: 2.6, color: LINE, dash: true }], ...(p.done ? [[(x) => asin(sin(x)), { from: -4.7, to: 4.7 }]] : [])]} answer="Only equal from −π/2 to π/2. I false, II true" />,
  "a-chain-of-cosines": (p) => (
    <Stage {...p} label="The angles 20°, 40° and 80° in a quarter of a circle and their cosines" height={176} answer="sin 160°/(8·sin 20°) = 1/8">
      {(t, done) => done ? product([20, 40, 80].map((a) => cos(rad(a))), ["", "cos 20°", "· cos 40°", "· cos 80°"]) : (() => { const at = ([x, y]) => [120 + x * 138, 152 - y * 138]; return <>{sweep(at, 1, 0, 90, LINE)}{seg(at, [0, 0], [1.1, 0])}{seg(at, [0, 0], [0, 1.02])}{[[20, HOT], [40, INK], [80, GOOD]].map(([a, color]) => <g key={a}>{seg(at, [0, 0], turned(1, a), color)}{seg(at, turned(1, a), [cos(rad(a)), 0], color, true, 1.5)}{say(at, turned(1.05, a), `${a}°`, 4, 2, "start", color)}</g>)}</>; })()}
    </Stage>
  ),
  "squares-of-sines": (p) => <Plot {...p} label="The curve sin² x from 0° to 90°" x={[0, 96]} y={[0, 1.3]} xt={p.done ? [[1, "1°"], [45, "45°"], [89, "89°"]] : [[45, "45°"], [90, "90°"]]} yt={p.done ? [[0.5, "½"], 1] : [1]} curves={[[(x) => sin(rad(x)) ** 2, { to: 90 }]]} answer="44 pairs of 1 and ½ in the middle: 44.5" then={{ curves: [[(x) => cos(rad(x)) ** 2, { to: 90, color: INK }], [() => 1, { to: 90, color: GOOD, dash: true }]], dots: [[45, 0.5, "", 0, 0, "start", GOOD], [20, sin(rad(20)) ** 2, "", 0, 0, "start", HOT], [70, sin(rad(70)) ** 2, "", 0, 0, "start", HOT]] }} />,
  "only-allowed-solutions": (p) => (
    <Stage {...p} label="The circle with the radius 1" height={192} answer="sin x = ½ twice; at −1 the cosine is 0. So 2">
      {(t, done) => unit((at) => done ? <>{seg(at, [-1.3, 0.5], [1.3, 0.5], LINE, true)}{[30, 150].map((a) => <g key={a}>{seg(at, [0, 0], turned(1, a), GOOD)}<Point p={at(turned(1, a))} color={GOOD} dx={a < 90 ? 10 : -10} dy={-7} side={a < 90 ? "start" : "end"}>{`${a}°`}</Point></g>)}<Point p={at([0, -1])} color={BAD} open dx={10} dy={16}>270°</Point></> : <>{say(at, [1, 0], "cos x", 30, 18)}{say(at, [0, 1], "sin x", 10, -4, "start")}</>)}
    </Stage>
  ),
  "between-two-bounds": (p) => <Plot {...p} label="The values s = sin x can take" x={[-1.5, 1.6]} y={[-4, 6.4]} zero={[0, 0]} names={["s = sin x", "y"]} low xt={[[-1, "−1"], 1]} yt={p.done ? [[-3, "−3"], 5] : []} curves={[[[[-1, 0], [1, 0]], { color: HOT, w: 4 }]]} answer="3 − 2s² + 4s, lowest at s = −1: −3" then={{ curves: [[(s) => 3 - 2 * s * s + 4 * s, { from: -1, to: 1, color: GOOD, w: 2.8 }]], dots: [[-1, -3, "", 0, 0, "start", GOOD]] }} />,
  "three-inverse-tangents": (p) => (
    <Stage {...p} label="Three right triangles with the heights 1, 2 and 3 over the base 1" height={p.done ? 160 : 170} answer="(1 + i)(1 + 2i)(1 + 3i) = −10: half a turn">
      {(t, ready) => { if (!ready) return [1, 2, 3].map((h, i) => { const x = 70 + i * 110; return <g key={h}><Poly of={[[x, 146], [x + 42, 146], [x + 42, 146 - 42 * h]]} color={[HOT, INK, GOOD][i]} w={2.4} /><Note x={x + 21} y={164}>1</Note><Note x={x + 50} y={150 - 21 * h} at="start">{h}</Note></g>; }); const at = ([x, y]) => [200 + x * 110, 136 - y * 110]; const turns = [0, 45, 45 + (atan(2) * 180) / PI, 180]; return <>{seg(at, [-1.5, 0], [1.5, 0])}{range(3).map((i) => <g key={i}><path d={`M200 136L${at(turned(0.72, turns[i]))}A79 79 0 0 0 ${at(turned(0.72, turns[i + 1]))}Z`} fill={[HOT, INK, GOOD][i]} fillOpacity="0.18" stroke={[HOT, INK, GOOD][i]} strokeWidth="2" />{say(at, turned(0.94, (turns[i] + turns[i + 1]) / 2), ["45°", "63.4°", "71.6°"][i], 0, 4, "middle", [HOT, INK, GOOD][i])}</g>)}</>; }}
    </Stage>
  ),
  "an-equation-of-inverses": (p) => (
    <Stage {...p} label="Two right triangles with the heights 2x and 3x over the base 1" height={170} answer="⅓ and ½: 5x = 1 − 6x², x = 1/6">
      {(t, done) => { if (!done) return [["2x", 0.45, HOT], ["3x", 0.675, INK]].map(([w, h, color], i) => { const x = 50 + i * 170; return <g key={w}><Poly of={[[x, 134], [x + 110, 134], [x + 110, 134 - 110 * h]]} color={color} w={2.4} /><Note x={x + 55} y={153}>1</Note><Note x={x + 118} y={140 - 55 * h} at="start">{w}</Note></g>; }); const at = ([x, y]) => [130 + x * 42, 154 - y * 42]; const A = [3, 1]; return <>{range(4).map((i) => <g key={i}>{seg(at, [i, 0], [i, 3], SOFT, false, 1)}{seg(at, [0, i], [3, i], SOFT, false, 1)}</g>)}<Poly of={[[0, 0], [3, 0], A].map(at)} color={HOT} fill={HOT} /><Poly of={[[0, 0], A, [2, 4 / 3 + 0.667]].map(at)} color={INK} fill={INK} opacity={0.14} />{seg(at, [0, 0], [3, 3], GOOD, false, 2.6)}<Angle at={at([0, 0])} from={0} to={45} r={46} color={GOOD}>{""}</Angle>{say(at, [3, 3], "45°", 10, 4, "start", GOOD)}{say(at, [3, 0.5], "1", 9, 5, "start", HOT)}{say(at, [1.5, 0], "3", 0, 15, "middle", HOT, 13)}</>; }}
    </Stage>
  ),
  "from-sides-to-an-angle": (p) => (
    <Stage {...p} label="Three sides with the lengths 7, 5 and 3" height={p.done ? 150 : 140} answer="(25 + 9 − 49)/(2·5·3) = −½: 120°">
      {(t, ready) => { if (!ready) return sticks([7, 5, 3], 36); const C = tip(3, 5, 7); const at = ([x, y]) => [76 + x * 36, 130 - y * 36]; return <><Poly of={[[0, 0], [7, 0], C].map(at)} color={HOT} w={2.8} /><Angle at={at(C)} from={-142} to={-22} r={22} gap={16} color={GOOD}>120°</Angle>{say(at, [3.5, 0], "7", 0, 18)}{say(at, between([0, 0], C), "5", -8, -6, "end")}{say(at, between([7, 0], C), "3", 8, -6, "start")}</>; }}
    </Stage>
  ),
  "circle-around-circle-inside": (p) => (
    <Stage {...p} label="A triangle with the sides 13, 14 and 15" height={p.done ? 196 : 160} answer="R = 65/8, r = 4: product 65/2">
      {(t, ready) => { const k = ready ? 10.6 : 11; const at = ([x, y]) => [122 + x * k, (ready ? 144 : 142) - y * k]; const C = [5, 12]; return <>{ready && <><Ring x={at([7, 33 / 8])[0]} y={at([7, 33 / 8])[1]} r={8.125 * k} color={INK} />{seg(at, [7, 33 / 8], [14, 0], INK)}<Ring x={at([6, 4])[0]} y={at([6, 4])[1]} r={4 * k} color={GOOD} />{seg(at, [6, 4], [6, 0], GOOD)}{say(at, [8.7, 3.1], "R", 2, -6, "start")}{say(at, [6, 2], "r", -6, 5, "end", GOOD)}</>}<Poly of={[[0, 0], [14, 0], C].map(at)} color={HOT} w={2.6} />{!ready && <>{say(at, [7, 0], "14", 0, 18)}{say(at, [2.5, 6], "13", -8, 0, "end")}{say(at, [9.5, 6], "15", 8, 0, "start")}</>}</>; }}
    </Stage>
  ),
  "angles-in-a-progression": (p) => (
    <Stage {...p} label="A triangle with one side 7 and one side 8" height={176} answer="49 = 64 + c² − 8c: c = 3 or 5, sum 8">
      {(t, done) => { const at = ([x, y]) => [80 + x * 30, 154 - y * 30]; if (!done) return <><Poly of={[[0.4, 0], [7.2, 0], [2.9, 4.2]].map(at)} color={HOT} w={2.6} />{say(at, [5.05, 2.1], "7", 9, -5, "start")}{say(at, [3.8, 0], "8", 0, 18)}{say(at, [0.4, 0], "α", 26, -7)}{say(at, [7.2, 0], "α − d", -46, -7)}{say(at, [2.9, 4.2], "α + d", 2, 34)}</>; return <>{seg(at, [0, 0], turned(5.6, 60), LINE, true)}{seg(at, [0, 0], [8, 0], HOT, false, 2.8)}{[3, 5].map((c) => <g key={c}>{seg(at, [8, 0], turned(c, 60), GOOD)}<Point p={at(turned(c, 60))} color={GOOD} dx={-10} dy={0} side="end">{c}</Point></g>)}<Angle at={at([0, 0])} from={0} to={60} r={30}>60°</Angle>{say(at, [4, 0], "8", 0, 18)}{say(at, between([8, 0], turned(5, 60)), "7", 8, -6, "start", GOOD)}</>; }}
    </Stage>
  ),
  "a-triangle-in-disguise": (p) => (
    <Stage {...p} label="A triangle with the angles A, B and C" height={p.done ? 176 : 160} answer="k + 2k + 3k = 6k³: k = 1, tan C = 3">
      {(t, ready) => { const at = ([x, y]) => [ready ? 210 + x * 62 : 90 + x * 50, (ready ? 148 : 136) - y * (ready ? 62 : 46)]; if (!ready) return <><Poly of={[[0, 0], [4.4, 0], [1.7, 2.3]].map(at)} color={HOT} w={2.6} />{say(at, [0, 0], "A", -10, 6, "end")}{say(at, [4.4, 0], "B", 10, 6, "start")}{say(at, [1.7, 2.3], "C", 0, -10)}</>; return <>{range(4).map((i) => <g key={i}>{seg(at, [i - 2, 0], [i - 2, 2], SOFT, false, 1)}{i < 3 && seg(at, [-2, i], [1, i], SOFT, false, 1)}</g>)}<Poly of={[[-2, 0], [1, 0], [0, 2]].map(at)} color={HOT} w={2.6} />{seg(at, [0, 0], [0, 2], GOOD, true)}{say(at, [-2, 0], "tan A = 1", -6, 18)}{say(at, [1, 0], "tan B = 2", 10, 18)}{say(at, [0, 2], "tan C = 3", 12, 2, "start", GOOD)}</>; }}
    </Stage>
  ),
  "which-values-are-possible": (p) => (
    <Stage {...p} label="Four pairs of axes for the functions P, Q, R and S" height={p.done ? 160 : 140} answer="P-4, Q-2, R-1, S-3">
      {(t, done) => <Minis done={done} reach={[3.14, 3.6]} list={[["P", [[(x) => sin(x) * cos(x), -3.1, 3.1]], "−½ to ½"], ["Q", [[(x) => sin(x) ** 2 + cos(x) ** 4, -3.1, 3.1]], "¾ to 1"], ["R", [[(x) => sin(x) + cos(x), -3.1, 3.1]], "−√2 to √2"], ["S", [[(x) => tan(x) + 1 / tan(x), 0.3, 1.27], [(x) => tan(x) + 1 / tan(x), -1.27, -0.3], [(x) => tan(x) + 1 / tan(x), 1.87, 2.84], [(x) => tan(x) + 1 / tan(x), -2.84, -1.87]], "2 or more"]]} />}
    </Stage>
  ),
  "always-sometimes-never": (p) => (
    <Stage {...p} label="Four pairs of axes for the statements P, Q, R and S" height={p.done ? 160 : 140} answer="P and R. Q fails for x < 0, S gives π − 4">
      {(t, done) => <Minis done={done} reach={[1, 3.6]} list={[["P", [[() => PI / 2, -0.95, 0.95, GOOD]], "always π/2"], ["Q", [[() => PI / 2, 0.03, 0.95], [() => -PI / 2, -0.95, -0.03, BAD]], "−π/2 on the left"], ["R", [[(x) => acos(-x), -0.95, 0.95, GOOD], [(x) => acos(x), -0.95, 0.95, LINE]], "sum π"], ["S", [[(x) => asin(sin(x * 5)), -0.95, 0.95, BAD]], "−0.86, not 4"]]} />}
    </Stage>
  ),
  "seen-under-the-largest-angle": (p) => (
    <Stage {...p} label="A picture 5 m high on a wall, 4 m above the eyes of a visitor" seconds={5} height={196} answer="√(4 · 9) = 6 m">
      {(t, done) => { const k = 15.5; const d = done ? (t < 3 ? mix(2.2, 13, go(t, 0, 3)) : mix(13, 6, go(t, 3, 4.6))) : 11; const eye = [60 + d * k, 158]; const end = done && t > 4.6; const [low, high] = [[60, 158 - 4 * k], [60, 158 - 9 * k]]; const a = ((atan(9 / d) - atan(4 / d)) * 180) / PI; return <><Line d="M60 8V184H372" color={LINE} w={2.4} /><rect x="54" y={high[1]} width="9" height={5 * k} fill={HOT} /><Poly of={[eye, low, high]} color={end ? GOOD : INK} fill={end ? GOOD : INK} opacity={0.14} w={1.8} /><Line d={`M66 158H${eye[0]}`} dash w={1.5} /><Person x={eye[0] + 2} y={184} h={30} /><Note x={46} y={low[1] - 2.5 * k + 5} at="end">5 m</Note><Note x={46} y={128} at="end">4 m</Note>{done && <><Note x={384} y={28} at="end" color={end ? GOOD : INK}>{`${a.toFixed(1)}°`}</Note><Note x={384} y={50} at="end" color={end ? GOOD : INK}>{`${d.toFixed(1)} m`}</Note></>}</>; }}
    </Stage>
  ),
  "three-sines-one-result": (p) => (
    <Stage {...p} label="The angles 10°, 50° and 70° in a quarter of a circle and their sines" height={176} answer="sin 3x/4 for x = 10°: ½ : 4 = 1/8">
      {(t, done) => done ? product([70, 50, 10].map((a) => sin(rad(a))), ["", "sin 70°", "· sin 50°", "· sin 10°"]) : (() => { const at = ([x, y]) => [120 + x * 138, 152 - y * 138]; return <>{sweep(at, 1, 0, 90, LINE)}{seg(at, [0, 0], [1.1, 0])}{seg(at, [0, 0], [0, 1.02])}{[[10, HOT], [50, INK], [70, GOOD]].map(([a, color]) => <g key={a}>{seg(at, [0, 0], turned(1, a), color)}{seg(at, turned(1, a), [cos(rad(a)), 0], color, false, 3)}{say(at, turned(1.05, a), `${a}°`, 4, 2, "start", color)}</g>)}</>; })()}
    </Stage>
  ),
  "high-powers": (p) => <Plot {...p} label="The line y = 1 from 0 to 2π" x={[0, 6.9]} y={[-1.3, 1.6]} low xt={[[PI, "π"], [2 * PI, "2π"]]} yt={[1]} curves={[[() => 1, { to: TAU, color: LINE, dash: true }], ...(p.done ? [[(x) => sin(x) ** 2 + cos(x) ** 2, { to: TAU, color: LINE }]] : [])]} answer="Never over sin² + cos² = 1: three places. A, B, D" then={{ curves: [[(x) => sin(x) ** 10 + cos(x) ** 7, { to: TAU }]], dots: [0, PI / 2, (3 * PI) / 2].map((x) => [x, 1, "", 0, 0, "start", GOOD]) }} />,
  "a-sum-with-a-hidden-end": (p) => <Plot {...p} label="The curve tan x from 1° to 45°" x={[0, 50]} y={[0, 1.25]} xt={[[1, "1°"], [45, "45°"]]} yt={p.done ? [1] : []} curves={[[(x) => tan(rad(x)), { from: 1, to: 45 }]]} answer="(1 − tan 1°)/tan 1° − 44 = 57.29 − 45 = 12.29">{(at, x, done) => done && <><Line d={`M${range(23).map((i) => { const a = 1 + 2 * i; const [u, v] = at([a, tan(rad(a))]); return i ? `H${u}V${v}` : `${u} ${v}`; }).join("")}`} color={GOOD} w={1.8} /><Note x={at([3, 1])[0]} y={at([0, 0.96])[1]} at="start" color={GOOD}>steps add up to 1 − tan 1°</Note></>}</Plot>,
  "a-sum-of-cosines": (p) => (
    <Stage {...p} label="Three angles of 2π/7, 4π/7 and 6π/7 in the circle with the radius 1" height={192} answer="1 + 2S = 0, because all seven cancel: −½">
      {(t, done) => unit((at) => <>{done && range(4).map((i) => <g key={i}><Arrow from={at([0, 0])} to={at(turned(1, ((i + 4) % 7) * 360 / 7))} color={i === 3 ? INK : LINE} /></g>)}{[1, 2, 3].map((i) => { const P = turned(1, (i * 360) / 7); return <g key={i}><Arrow from={at([0, 0])} to={at(P)} color={HOT} />{seg(at, P, [P[0], done ? -P[1] : 0], LINE, true, 1.4)}</g>; })}{done && say(at, [1, 0], "1", 10, 16, "start")}</>)}
    </Stage>
  ),
  "how-often-do-they-meet": (p) => <Plot {...p} label="The line y = x/10 and the bounds 1 and −1" x={[-11.5, 12.5]} y={[-1.5, 1.6]} zero={[0, 0]} low xt={[[-10, "−10"], [10, "10"]]} curves={[[() => 1, { from: -11, to: 11, color: LINE, dash: true }], [() => -1, { from: -11, to: 11, color: LINE, dash: true }], [(x) => x / 10, { from: -11, to: 11, color: INK }]]} answer="0 and three on each side: 7" then={{ curves: [[(x) => sin(x), { from: -11, to: 11 }]], dots: [0, 2.8523, 7.0682, 8.4232].flatMap((x) => (x ? [x, -x] : [0])).map((x) => [x, x / 10, "", 0, 0, "start", GOOD]) }} />,
  "four-five-six": (p) => (
    <Stage {...p} label="Three sides with the lengths 6, 5 and 4" height={p.done ? 190 : 140} answer="82.8° = 2 · 41.4°, all under 90°. A, C, D">
      {(t, ready) => { if (!ready) return sticks([6, 5, 4], 40); const C = tip(4, 5, 6); const k = 25; const at = ([x, y]) => [122 + x * k, 112 - y * k]; const area = (15 * sqrt(7)) / 4; const [R, r] = [120 / (4 * area), (2 * area) / 15]; const O = [3, sqrt(R * R - 9)]; const I = [(4 * 0 + 5 * 6 + 6 * C[0]) / 15, r]; return <><Ring x={at(O)[0]} y={at(O)[1]} r={R * k} color={LINE} /><Ring x={at(I)[0]} y={at(I)[1]} r={r * k} color={LINE} /><Poly of={[[0, 0], [6, 0], C].map(at)} color={HOT} w={2.8} /><Angle at={at([0, 0])} from={0} to={41.4} r={24} color={GOOD}>{""}</Angle><Angle at={at(C)} from={-138.6} to={-55.8} r={18} color={GOOD}>{""}</Angle><Note x={at([0, 0])[0] - 14} y={at([0, 0])[1] + 14} at="end" color={GOOD}>41.4°</Note><Note x={at(C)[0] + 16} y={at(C)[1] - 10} at="start" color={GOOD}>82.8°</Note><Note x={at([6, 0])[0] + 12} y={at([6, 0])[1] + 14} at="start">55.8°</Note></>; }}
    </Stage>
  ),
  "two-waves-become-one": (p) => <Plot {...p} label="The curves 3 sin x and 4 cos x" x={[0, 7]} y={[-5.8, 6.4]} low xt={waves.slice(1)} yt={p.done ? [3, 4, 5] : [3, 4]} curves={p.done ? [[(x) => 3 * sin(x), { to: TAU, color: SOFT }], [(x) => 4 * cos(x), { to: TAU, color: SOFT }], [() => 4, { to: TAU, color: LINE, dash: true }], [(x) => 3 * sin(x) + 4 * cos(x), { to: TAU, color: GOOD, w: 2.8 }]] : [[(x) => 3 * sin(x), { to: TAU, color: INK }], [(x) => 4 * cos(x), { to: TAU }]]} answer="5·sin(x + 53.1°), highest at tan x = ¾. A, D" then={{ dots: [[0, 4, "", 0, 0, "start", HOT], [2 * atan(0.75), 4, "", 0, 0, "start", HOT], [atan(0.75), 5, "", 0, 0, "start", GOOD]] }} />,
  "the-star-in-the-pentagon": (p) => (
    <Stage {...p} label="A regular pentagon with its five diagonals, which form a star" height={196} answer="d : 1 = 1 : (d − 1), so d = (1 + √5)/2">
      {(t, done) => { const at = (i, r = 1) => [200 + 92 * r * sin((i * TAU) / 5), 104 - 92 * r * cos((i * TAU) / 5)]; return <><Poly of={range(5).map((i) => at(i))} color={HOT} w={2.6} /><Line d={through(range(5).map((i) => at((i * 2) % 5)), true)} color={done ? LINE : INK} w={1.8} />{done && <><Poly of={[at(0), at(2), at(3)]} color={GOOD} fill={GOOD} w={2.6} /><Note x={200} y={196} color={INK}>1</Note><Note x={(at(0)[0] + at(2)[0]) / 2 + 9} y={(at(0)[1] + at(2)[1]) / 2 - 6} at="start" color={GOOD}>d</Note></>}</>; }}
    </Stage>
  ),
  "three-looks-at-a-balloon": (p) => (
    <Stage {...p} label="A straight road with the points A, B and C, 100 m apart; a balloon floats above a point O beside the road; the angles of sight are 30, 45 and 60 degrees" height={206} answer="3h² + h²/3 = 2h² + 2·100²: h = 50√6 = 122 m">
      {(t, done) => { const at = view({ x: 90, y: 178, k: 0.86, turn: -14, tilt: 20 }); const h = sqrt(15000); const O = [-sqrt(5000), 200, 0]; const H = [O[0], 200, h]; const three = [[0, 0, 0], [0, 100, 0], [0, 200, 0]]; return <><Line d={through([at([0, -30, 0]), at([0, 250, 0])])} w={5} opacity="0.5" />{three.map((q, i) => <g key={i}><Line d={through([at(q), at(H)])} color={[HOT, INK, GOOD][i]} w={1.8} /><Line d={through([at(q), at(O)])} dash w={1.5} /><Dot x={at(q)[0]} y={at(q)[1]} r={4} /><Note x={at(q)[0]} y={at(q)[1] + 20} color={INK}>{"ABC"[i]}</Note><Note x={at(q)[0] + [32, 22, 12][i]} y={at(q)[1] + [-9, -12, -12][i]} at={i === 2 ? "start" : "middle"} color={[HOT, INK, GOOD][i]} size={13} clear>{["30°", "45°", "60°"][i]}</Note></g>)}<Line d={through([at(O), at(H)])} color={done ? GOOD : LINE} w={done ? 3 : 2} /><Balloon x={at(H)[0]} y={at(H)[1]} r={13} /><Dot x={at(O)[0]} y={at(O)[1]} r={3.6} /><Note x={at(O)[0] - 8} y={at(O)[1] - 5} at="end">O</Note><Note x={at([O[0], 200, h / 2])[0] + 24} y={at([O[0], 200, h / 2])[1]} at="start" color={done ? GOOD : INK}>{done ? "122 m" : "h"}</Note><Note x={at([0, 50, 0])[0]} y={at([0, 50, 0])[1] + 20} size={13}>100 m</Note><Note x={at([0, 150, 0])[0]} y={at([0, 150, 0])[1] + 20} size={13}>100 m</Note></>; }}
    </Stage>
  ),
  "the-product-of-all-sines": (p) => (
    <Stage {...p} label="Nine points that divide a circle with the radius 1 into equal parts" height={196} answer="Product of the 8 chords 9 = 2⁸ · sines: k = 256">
      {(t, done) => { const at = (i) => [180 + 84 * sin((i * TAU) / 9), 100 - 84 * cos((i * TAU) / 9)]; return <><Ring x={180} y={100} r={84} color={LINE} />{done && range(8).map((i) => <Line key={i} d={through([at(0), at(i + 1)])} color={GOOD} w={2} />)}{range(9).map((i) => <Dot key={i} x={at(i)[0]} y={at(i)[1]} r={4.4} color={i ? HOT : INK} />)}{done && <Note x={286} y={60} at="start" color={GOOD}>2 sin(kπ/9)</Note>}</>; }}
    </Stage>
  ),
  "three-half-angles": (p) => (
    <Stage {...p} label="A triangle with its inner and its outer circle" seconds={3} height={196} answer="Product = r/(4R), at most 1/8: equal sides">
      {(t, done) => { const s = done ? go(t, 0.2, 2.4) : 0; const three = [mix(70, 90, s), mix(200, 210, s), mix(318, 330, s)].map((a) => turned(1, a)); const at = ([x, y]) => [180 + x * 86, 100 - y * 86]; const [a, b, c] = [[1, 2], [0, 2], [0, 1]].map(([i, j]) => hypot(three[i][0] - three[j][0], three[i][1] - three[j][1])); const P = a + b + c; const I = [0, 1].map((n) => (a * three[0][n] + b * three[1][n] + c * three[2][n]) / P); const r = (a * b * c) / 2 / P; return <><Ring x={180} y={100} r={86} color={LINE} />{three.map((q, i) => <Line key={i} d={through([at(q), at(I)])} dash w={1.5} />)}<Poly of={three.map(at)} color={HOT} w={2.6} /><Ring x={at(I)[0]} y={at(I)[1]} r={r * 86} color={done ? GOOD : INK} />{done && <Note x={290} y={50} at="start" color={GOOD}>{`r/(4R) = ${(r / 4).toFixed(3)}`}</Note>}</>; }}
    </Stage>
  ),
};

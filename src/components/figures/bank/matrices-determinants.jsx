import { Arrow, Dot, Line, Note } from "../kit";
import { Cells, Mat, Net, Plane, Poly } from "../maths";
import { Angle } from "../things";
import { Chain } from "../organic";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, mix, rad, range, soft, through, view } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const Q = [[0, 0], [1, 0], [1, 1], [0, 1]];
const by = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
/** What a matrix does to the square of 1. */
const moved = (at, m, color, props) => <Poly of={Q.map((v) => at(by(m, v)))} color={color} fill={color} {...props} />;
const words = (list, x = 262, y = 60, step = 26) => list.map(([w, color], i) => <Note key={w} x={x} y={y + i * step} at="start" color={color}>{w}</Note>);
const turned = (a) => [[Math.cos(rad(a)), -Math.sin(rad(a))], [Math.sin(rad(a)), Math.cos(rad(a))]];
/** A matrix and, after the solution, what comes out of it. */
const sum = (y, parts) => parts.map(([x, what, props], i) => (Array.isArray(what) ? <Mat key={i} x={x} y={y} rows={what} {...props} /> : <Note key={i} x={x} y={y + 6} color={props?.color ?? INK} size={props?.size ?? 17}>{what}</Note>));

export default {
  "undo-the-stretching": (p) => (
    <Stage {...p} label="The matrix makes a square twice as wide and four times as high" seconds={4} height={196} answer="Back: half as wide, a quarter as high">
      {(t, done) => <Plane x={130} y={176} k={36} reach={[0.5, 4, 0.3, 4.3]} xt={[1, 2]} yt={[1, 4]}>{(at) => { const s = done ? go(t, 0.5, 3.2) : 0; return <>{moved(at, [[2, 0], [0, 4]], LINE, { dash: true, fill: undefined })}{moved(at, [[1, 0], [0, 1]], HOT)}{done && moved(at, [[mix(2, 1, s), 0], [0, mix(4, 1, s)]], GOOD)}{!done && <Arrow from={at([1.1, 1.3])} to={at([1.8, 3.2])} color={HOT} />}</>; }}</Plane>}
    </Stage>
  ),
  "determinants-multiply": (p) => (
    <Stage {...p} label="Determinants of A, A and the inverse of B" height={110} answer="6·6/4 = 9">
      {(t, done) => [["A", "6"], ["A", "6"], ["B⁻¹", done ? "¼" : "1/|B|"]].map(([w, v], i) => <g key={i}><rect x={74 + i * 92} y="20" width="68" height="44" rx="6" stroke={done ? GOOD : LINE} strokeWidth="2" /><Note x={108 + i * 92} y={48} color={INK} size={18}>{w}</Note><Note x={108 + i * 92} y={88} color={i === 2 && done ? GOOD : HOT} size={16}>{v}</Note>{i > 0 && <Note x={62 + i * 92} y={48}>·</Note>}</g>)}
    </Stage>
  ),
  "only-the-diagonal": (p) => (
    <Stage {...p} label="The matrix times itself" height={120} answer="(1·1 + 2·3) + (3·2 + 4·4) = 7 + 22 = 29">
      {(t, done) => sum(62, [[86, [[1, 2], [3, 4]], { on: () => done && HOT }], [134, "·"], [182, [[1, 2], [3, 4]], { on: () => done && HOT }], [232, "="], [288, done ? [[7, "·"], ["·", 22]] : [["?", "·"], ["·", "?"]], { on: (i, j) => done && i === j && GOOD }]])}
    </Stage>
  ),
  "on-one-line": (p) => <Plot {...p} label="The points 1, 2 and 3, 5, and the line x = 5" x={[0, 6.4]} y={[0, 9.6]} xt={[1, 3, 5]} yt={p.done ? [2, 5, 8] : [2, 5]} dots={[[1, 2], [3, 5]].map(([a, b]) => [a, b, "", 0, 0])} curves={[[[[5, 0], [5, 9.3]], { dash: true, color: LINE }]]} answer="3 up for 2 to the right: k = 5 + 3 = 8" then={{ curves: [[(x) => 1.5 * x + 0.5, { to: 5.9, color: GOOD }]], dots: [[5, 8, "k", -10, -4, "end", GOOD]] }} />,
  "a-matrix-with-its-own-equation": (p) => (
    <Stage {...p} label="The matrix with the elements 2, 1, 1, 3" height={120} answer="A² = 5A − 5I: p + q = 10">
      {(t, done) => <><Mat x={110} y={62} rows={[[2, 1], [1, 3]]} w={38} h={32} size={18} on={(i, j) => done && i === j && GOOD} />{done ? words([["p = 2 + 3 = 5", GOOD], ["q = 2·3 − 1·1 = 5", HOT]], 190, 56, 30) : <Note x={200} y={68} at="start" color={INK} size={16}>A² = pA − qI</Note>}</>}
    </Stage>
  ),
  "mirrored-with-a-minus": (p) => (
    <Stage {...p} label="An empty matrix with three rows and three columns" height={140} answer="3 free places with 3 numbers each: 3³ = 27">
      {(t, done) => <><Mat x={130} y={70} rows={done ? [["0", "a", "b"], ["−a", "0", "c"], ["−b", "−c", "0"]] : range(3).map(() => ["·", "·", "·"])} w={42} h={34} size={18} on={(i, j) => done && (i === j ? LINE : j > i ? GOOD : HOT)} />{done ? words([["0 in the diagonal"], ["free", GOOD], ["fixed by them", HOT]], 236, 50, 28) : <Note x={236} y={76} at="start">−1, 0 or 1</Note>}</>}
    </Stage>
  ),
  "a-formula-you-know-too-well": (p) => (
    <Stage {...p} label="A square with the sides A + B, cut into four pieces" height={170} answer="AB + BA is 2AB only if AB = BA">
      {(t, done) => [["A²", 120, 16, 84, 84, LINE], ["AB", 204, 16, 54, 84, HOT], ["BA", 120, 100, 84, 54, HOT], ["B²", 204, 100, 54, 54, LINE]].map(([w, x, y, a, b, c]) => <g key={w}><rect x={x} y={y} width={a} height={b} stroke={LINE} strokeWidth="1.8" fill={c} fillOpacity={done && c === HOT ? 0.35 : 0.1} /><Note x={x + a / 2} y={y + b / 2 + 6} color={INK} size={17}>{w}</Note></g>)}
    </Stage>
  ),
  "too-little-information": (p) => <Plot {...p} label="The line x + 2y = 3" x={[-1, 5]} y={[-1, 2.6]} xt={[3]} yt={[]} curves={[[(x) => (3 - x) / 2, { name: [1.1, "x + 2y = 3", 8, -8] }]]} answer="k = 4: same direction, never meeting" then={{ curves: [[(x) => (5 - 2 * x) / 4, { color: GOOD, name: [2.9, "2x + 4y = 5", -16, 26, "end"] }]] }} />,
  "adjoint-of-the-adjoint": (p) => (
    <Stage {...p} label="From A to its adjoint and once more" height={110} answer="Every step squares: 2, 4, 16">
      {(t, done) => <Chain y={46} done={done} first={done ? 3 : 1} list={[["A", "|A| = 2"], ["adj A", done ? "2² = 4" : "?"], ["adj (adj A)", done ? "4² = 16" : "?", true]]} w={330} x={35} />}
    </Stage>
  ),
  "a-matrix-that-only-grows": (p) => (
    <Stage {...p} label="Arrows and the direction 1, 2" seconds={4} height={196} answer="A² = 5A, so A⁶ = 5⁵·A = 3125·A">
      {(t, done) => <Plane x={150} y={176} k={32} reach={[1, 4, 0.3, 4.6]} xt={[1]} yt={[2]}>{(at) => { const s = done ? go(t, 0.5, 2.6) : 0; return <><Line d={through([at([-0.15, -0.3]), at([2.3, 4.6])])} dash />{done ? <>{[[1, 0], [0, 1], [1, 1]].map((v) => { const w = by([[1, 2], [2, 4]], v).map((c) => c * 0.72); return <Arrow key={v.join()} from={at([0, 0])} to={at([mix(v[0], w[0], s), mix(v[1], w[1], s)])} color={HOT} />; })}{words([["all go to this line", HOT], ["there A makes ×5", GOOD]], 250, 80, 28)}</> : <>{[[1, 0], [0, 1]].map((v) => <Arrow key={v.join()} from={at([0, 0])} to={at(v)} color={HOT} />)}<Arrow from={at([0, 0])} to={at([1, 2])} color={INK} /></>}</>; }}</Plane>}
    </Stage>
  ),
  "turning-in-small-steps": (p) => (
    <Stage {...p} label="An arrow that turns by 20 degrees" seconds={6} height={196} answer="360°/20° = 18">
      {(t, done) => { const n = done ? Math.min(18, 1 + Math.floor(t / 0.3)) : 1; const at = ([x, y]) => [150 + 82 * x, 98 - 82 * y]; const tip = (i) => at([Math.cos(rad(20 * i)), Math.sin(rad(20 * i))]); return <>{range(n + 1).map((i) => <Line key={i} d={through([at([0, 0]), tip(i)])} color={i === n ? "none" : SOFT} />)}<Arrow from={at([0, 0])} to={tip(0)} color={LINE} /><Arrow from={at([0, 0])} to={tip(n)} color={n === 18 ? GOOD : HOT} /><Angle at={at([0, 0])} from={0} to={20} r={52} gap={16}>20°</Angle><Note x={320} y={104} color={n === 18 ? GOOD : INK} size={22}>{done ? `n = ${n}` : "A"}</Note></>; }}
    </Stage>
  ),
  "endless-solutions": (p) => (
    <Stage {...p} label="Three equations; row operations" height={p.done ? 150 : 120} answer="λ = 7, μ = 30: three planes through one line">
      {(t, done) => (done ? <><Mat x={130} y={64} rows={[[1, 1, 1, 6], [0, 1, 2, 8], [0, 0, "λ−7", "μ−30"]]} w={48} h={32} on={(i) => i === 2 && GOOD} /><Line d="M178 18V110" dash w={1.5} /><Note x={254} y={102} at="start" color={GOOD}>must be 0 and 0</Note></> : <Mat x={200} y={62} rows={[[1, 1, 1, 6], [1, 2, 3, 14], [1, 4, "λ", "μ"]]} w={48} h={32} on={(i, j) => i === 2 && j > 1 && HOT} />)}
    </Stage>
  ),
  "a-square-that-changes-nothing": (p) => (
    <Stage {...p} label="The five steps of the power" height={120} answer="5 + 10 + 10 + 5 + 1 = 31 = 2⁵ − 1">
      {(t, done) => <>{["I", "5A", "10A²", "10A³", "5A⁴", "A⁵"].map((w, i) => <g key={w}><rect x={24 + i * 60} y="26" width="52" height="40" rx="5" stroke={LINE} strokeWidth="1.8" fill={i ? HOT : "none"} fillOpacity={done ? 0.25 : 0} /><Note x={50 + i * 60} y={51} color={INK} size={15}>{done || i < 1 ? w : "?"}</Note>{done && i > 0 && <Note x={50 + i * 60} y={92} color={GOOD}>{["", "5", "10", "10", "5", "1"][i]}·A</Note>}</g>)}{!done && <Note x={200} y={96}>(I + A)⁵</Note>}</>}
    </Stage>
  ),
  "the-same-number-everywhere-but-on-the-diagonal": (p) => (
    <Stage {...p} label="A determinant with 10 on the diagonal and 1 elsewhere" height={130} answer="12·9·9 = 972">
      {(t, done) => <><Mat bars x={done ? 90 : 200} y={64} rows={[[10, 1, 1], [1, 10, 1], [1, 1, 10]]} on={(i, j) => i === j && HOT} />{done && <><Note x={170} y={70} color={INK}>= 12·</Note><Mat bars x={264} y={64} rows={[[1, 1, 1], [0, 9, 0], [0, 0, 9]]} on={(i, j) => i === j && GOOD} /></>}</>}
    </Stage>
  ),
  "zero-determinants-from-1-2-3": (p) => (
    <Stage {...p} label="The products of two numbers from 1, 2, 3" height={176} answer="Equal products: 1 + 4 + 4 + 1 + 4 + 1 = 15">
      {(t, done) => <><Cells x={60} y={40} rows={3} cols={3} s={[42, 38]} words={(i, j) => (done ? (i + 1) * (j + 1) : "")} fill={(i, j) => done && (i === j ? GOOD : HOT)} size={16} />{range(3).map((i) => <g key={i}><Note x={81 + i * 42} y={30}>{i + 1}</Note><Note x={46} y={65 + i * 38}>{i + 1}</Note></g>)}{done ? words([["1, 4, 9: once each", GOOD], ["2, 3, 6: twice each", HOT], ["pairs ad and bc: 1² and 2²"]], 210, 74, 28) : <Note x={220} y={102} at="start" color={INK} size={17}>ad = bc</Note>}</>}
    </Stage>
  ),
  "special-matrices": (p) => (
    <Stage {...p} label="What four matrices do to a flag" height={166} answer="P-3, Q-4, R-1, S-2">
      {(t, done) => [["P", [[0, 1], [0, 0]], "A² = 0"], ["Q", [[0, -1], [1, 0]], "A² = −I"], ["R", [[1, 0], [0, -1]], "A² = I"], ["S", [[2, -2], [1, -1]], "A² = A"]].map(([w, m, is], i) => <g key={w}><Mat x={52 + i * 99} y={44} rows={m} w={28} size={14} /><Note x={52 + i * 99} y={92} color={INK}>{w}</Note>{done && <><Note x={52 + i * 99} y={118} size={13}>{["pushed flat", "quarter turn", "mirror", "projection"][i]}</Note><Note x={52 + i * 99} y={144} color={GOOD}>{is}</Note></>}</g>)}
    </Stage>
  ),
  "when-the-third-power-is-zero": (p) => (
    <Stage {...p} label="I − A times what gives I" height={p.done ? 140 : 90} answer="All but I cancels, because A³ = 0">
      {(t, done) => (done ? <><Note x={200} y={30} color={INK} size={16}>(I − A)(I + A + A²)</Note>{[["I", "+ A", "+ A²", ""], ["", "− A", "− A²", "− A³"]].map((row, i) => row.map((w, j) => <Note key={`${i}${j}`} x={110 + j * 62} y={66 + i * 26} color={j === 0 ? GOOD : LINE}>{w}</Note>))}<Line d="M90 104H320" w={1.5} /><Note x={110} y={126} color={GOOD} size={16}>I</Note></> : <><Note x={200} y={42} color={INK} size={18}>(I − A) · ? = I</Note><Note x={200} y={72}>A³ = 0</Note></>)}
    </Stage>
  ),
  "true-for-every-size": (p) => (
    <Stage {...p} label="Four statements about determinants" height={136} answer="P and R. S fails from three rows on">
      {(t, done) => <Rows x={[50, 90, 290]} y={32} step={28} size={15} on={(i) => done && (i === 0 || i === 2)} rows={[["P", "|AB| = |BA|", done ? "true" : ""], ["Q", "|A + B| = |A| + |B|", done ? "I + I: 4 ≠ 2" : ""], ["R", "Aᵀ = −A, n odd: |A| = 0", done ? "true" : ""], ["S", "|A| = 0: two rows alike", done ? "false" : ""]]} />}
    </Stage>
  ),
  "two-that-are-not-zero": (p) => (
    <Stage {...p} label="A matrix with nine places" height={150} answer="36 pairs of places, 4 pairs of signs: 144">
      {(t, done) => <><Cells x={80} y={18} rows={3} cols={3} s={[38, 38]} words={(i, j) => (done ? (i === 0 && j === 1 ? "1" : i === 2 && j === 0 ? "−1" : "0") : "")} fill={(i, j) => done && ((i === 0 && j === 1) || (i === 2 && j === 0)) && GOOD} size={16} />{done ? words([["C(9, 2) = 36 places", HOT], ["2·2 = 4 signs", GOOD]], 222, 66, 30) : <><Note x={222} y={66} at="start">sum of all squares</Note><Note x={222} y={92} at="start" color={INK} size={17}>= 2</Note></>}</>}
    </Stage>
  ),
  "back-from-the-adjoint": (p) => (
    <Stage {...p} label="The adjoint with one unknown element" height={136} answer="|adj A| = |A|² = 25: 7 + α = 25">
      {(t, done) => <><Mat x={120} y={66} rows={[[2, done ? 18 : "α", 1], [0, 3, 1], [1, 1, 2]]} w={42} h={34} size={18} on={(i, j) => i === 0 && j === 1 && (done ? GOOD : HOT)} />{done ? words([["2·(6 − 1) − α·(0 − 1)"], ["+ 1·(0 − 3) = 7 + α", INK]], 222, 58, 28) : <Note x={232} y={72} at="start" color={INK}>|A| = 5</Note>}</>}
    </Stage>
  ),
  "zero-product-equal-products": (p) => (
    <Stage {...p} label="Two matrices that are not zero" height={110} answer="Neither is 0, but the product is">
      {(t, done) => (done ? sum(54, [[84, [[0, 1], [0, 0]]], [130, "·"], [176, [[1, 0], [0, 0]]], [226, "="], [276, [[0, 0], [0, 0]], { on: () => GOOD }]]) : <Note x={200} y={60} color={INK} size={20}>A · B = 0 ?</Note>)}
    </Stage>
  ),
  "a-turn-in-space": (p) => (
    <Stage {...p} label="A cube on an axis" seconds={6} live height={196} answer="A, C: the axis stays, so A − I has no inverse">
      {(t, done) => { const at = view({ x: 200, y: 112, k: 42, turn: 30 + t * 60, tilt: 24 }); const c = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((d) => [a, b, d]))); return <><Line d="M200 192V12" color={done ? GOOD : LINE} dash={!done} w={done ? 3 : 2} />{c.flatMap((u, i) => c.slice(i + 1).filter((v) => u.filter((q, k) => q !== v[k]).length === 1).map((v) => <Line key={`${u}${v}`} d={through([at(u), at(v)])} color={HOT} />))}{done && <Note x={212} y={24} at="start" color={GOOD}>Av = v</Note>}</>; }}
    </Stage>
  ),
  "two-favourite-directions": (p) => (
    <Stage {...p} label="The arrows 1, 1 and 1, −1 and what becomes of them" height={196} answer="A⁴(1, 1) = 81·(1, 1): 81 + 81 = 162">
      {(t, done) => <Plane x={150} y={130} k={30} reach={[2, 4, 1.7, 3.7]} xt={[1, 3]} yt={[3]}>{(at) => <><Arrow from={at([0, 0])} to={at([3, 3])} color={GOOD} /><Arrow from={at([0, 0])} to={at([1, 1])} color={HOT} w={3} /><Arrow from={at([0, 0])} to={at([-1, 1])} color={GOOD} /><Arrow from={at([0, 0])} to={at([1, -1])} color={HOT} w={3} /><Note x={at([3, 3])[0] + 8} y={at([3, 3])[1]} at="start" color={GOOD}>×3</Note><Note x={at([-1, 1])[0] - 8} y={at([-1, 1])[1]} at="end" color={GOOD}>×(−1)</Note>{done && <Note x={at([3, 1.6])[0]} y={at([3, 1.6])[1]} at="start" color={INK}>3⁴ = 81</Note>}</>}</Plane>}
    </Stage>
  ),
  "round-and-round": (p) => (
    <Stage {...p} label="A determinant with a, b, c in every row" height={p.done ? 140 : 120} answer="4·(4² − 3·1) = 4·13 = 52">
      {(t, done) => <><Mat bars x={100} y={62} rows={[["a", "b", "c"], ["b", "c", "a"], ["c", "a", "b"]]} w={38} h={32} size={18} on={(i, j) => done && [HOT, INK, LINE][(i + j) % 3]} />{done ? words([["|D| = s·(s² − 3q)", INK], ["s = a + b + c = 4", HOT], ["q = ab + bc + ca = 1", HOT]], 196, 42, 30) : words([["a + b + c = 4"], ["ab + bc + ca = 1"]], 200, 56, 28)}</>}
    </Stage>
  ),
  "only-plus-and-minus-one": (p) => (
    <Stage {...p} label="A matrix for the signs" height={140} answer="Always a multiple of 4, and 6 is never reached: 4">
      {(t, done) => <><Mat bars x={130} y={66} rows={done ? [[1, 1, 1], [1, -1, 1], [1, 1, -1]] : range(3).map(() => ["±1", "±1", "±1"])} w={42} h={34} size={17} on={(i, j) => done && (i === j && i ? BAD : INK)} />{done && <Note x={220} y={72} at="start" color={GOOD} size={18}>|D| = 4</Note>}</>}
    </Stage>
  ),
  "they-swallow-each-other": (p) => (
    <Stage {...p} label="The sum A + B times itself" height={166} answer="(A + B)² = 2(A + B), so k = 2⁵ = 32">
      {(t, done) => <><Cells x={120} y={36} rows={2} cols={2} s={[70, 50]} size={17} words={(i, j) => (done ? ["A² = A", "AB = A", "BA = B", "B² = B"][i * 2 + j] : ["A²", "AB = A", "BA = B", "B²"][i * 2 + j])} fill={(i) => done && (i ? GOOD : HOT)} color={() => INK} />{["A", "B"].map((w, i) => <g key={w}><Note x={155 + i * 70} y={26}>{w}</Note><Note x={104} y={66 + i * 50}>{w}</Note></g>)}{done && <><Note x={276} y={66} at="start" color={HOT}>= 2A</Note><Note x={276} y={116} at="start" color={GOOD}>= 2B</Note></>}</>}
    </Stage>
  ),
  "how-many-roots": (p) => (
    <Stage {...p} label="The matrix has the values 1 and 4 in two directions" height={196} answer="±1 in one direction, ±2 in the other: 4 roots">
      {(t, done) => <Plane x={110} y={150} k={32} reach={[1.6, 4.6, 1, 4]} xt={[1]}>{(at) => <><Line d={through([at([-1, -1]), at([3.8, 3.8])])} dash w={1.5} /><Arrow from={at([0, 0])} to={at([1, 0])} color={HOT} w={3} /><Arrow from={at([0, 0])} to={at([1, 1])} color={HOT} w={3} /><Note x={at([1.6, 0])[0]} y={at([1.6, 0])[1] - 8} at="start" color={INK}>×1</Note><Note x={at([1.3, 1])[0]} y={at([1.3, 1])[1] + 2} at="start" color={INK}>×4</Note>{done && words([["×1 = (±1)²", GOOD], ["×4 = (±2)²", GOOD], ["2·2 = 4", INK]], 276, 50, 28)}</>}</Plane>}
    </Stage>
  ),
  "a-matrix-with-a-short-memory": (p) => (
    <Stage {...p} label="The powers of A on a circle" seconds={5} height={196} answer="A³ = −I, A⁶ = I: 2026 = 6·337 + 4, so A⁴ = −A">
      {(t, done) => { const n = done ? Math.min(4, 1 + Math.floor(t / 1.1)) : 1; return <>{range(6).map((i) => { const a = 90 - i * 60; const [x, y] = [200 + 72 * Math.cos(rad(a)), 98 - 72 * Math.sin(rad(a))]; const on = done && i <= n; return <g key={i}><circle cx={x} cy={y} r="20" fill="var(--stage)" stroke={done && i === 4 && n === 4 ? GOOD : on ? HOT : LINE} strokeWidth="2.2" /><Note x={x} y={y + 5} color={INK}>{done || i < 2 ? ["I", "A", "A²", "−I", "−A", "−A²"][i] : "?"}</Note></g>; })}<Note x={200} y={103}>{done ? "6 steps" : "·A"}</Note></>; }}
    </Stage>
  ),
  "when-the-system-gives-up": (p) => <Plot {...p} label="A plane for the determinant" x={[-3, 2.4]} y={[-3, 7]} xt={p.done ? [[-2, "−2"], 1] : []} yt={p.done ? [2] : []} names={["k", "det"]} curves={p.done ? [[(k) => (k - 1) ** 2 * (k + 2), { from: -2.06, to: 2.25 }]] : []} answer="k = −2: endless solutions, k = 1: none. Only C" then={{ dots: [[-2, 0, "0 = 0", -4, -12, "end", GOOD], [1, 0, "1 = −2", 2, -14, "middle", BAD]] }}>{(at, x, done) => !done && <><Note x={290} y={56} color={INK}>x + ky + z = 1</Note><Note x={290} y={78} color={INK}>kx + y + z = 1</Note><Note x={290} y={100} color={INK}>x + y + kz = −2</Note></>}</Plot>,
  "the-square-is-minus-one": (p) => (
    <Stage {...p} label="A square flag in a plane" seconds={4} height={196} answer="C, D: for example a quarter turn. A⁴ = I, A³ = −A">
      {(t, done) => <Plane y={98} k={40} reach={[2.4, 2.4, 2.2, 2.1]}>{(at) => { const a = done ? 90 * Math.min(2, Math.floor(t / 1.6) + go(t % 1.6, 0.2, 1.3)) : 0; const f = [[0.3, 0.3], [0.3, 1.8], [1.3, 1.45], [0.3, 1.1]]; return <><Line d={through(f.map(at))} color={SOFT} /><Line d={through(f.map((v) => at(by(turned(a), v))))} color={a >= 180 ? GOOD : HOT} w={2.6} />{done && <Note x={at([1.4, 1.3])[0] + 6} y={at([1.4, 1.3])[1]} at="start" color={a >= 180 ? GOOD : HOT}>{a >= 180 ? "A² = −I" : "A"}</Note>}</>; }}</Plane>}
    </Stage>
  ),
  "walks-through-a-small-town": (p) => (
    <Stage {...p} label="Four places A, B, C, D at the corners of a square; streets along the four sides and one from A to C" seconds={5} height={176} answer="A² has 3, 1, 2, 1 in row A: 9 + 1 + 4 + 1 = 15">
      {(t, done) => { const P = [[70, 40], [180, 40], [180, 140], [70, 140]]; const walk = [0, 1, 2, 3, 0]; const s = done ? clamp(t / 4.4) * 3.999 : 0; const i = Math.floor(s); const [a, b] = [P[walk[i]], P[walk[i + 1]]]; return <><Net at={P} names={["A", "B", "C", "D"]} links={[[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]} on={(k) => (k === 0 ? HOT : undefined)} />{done && <Dot x={mix(a[0], b[0], s - i)} y={mix(a[1], b[1], s - i)} r={6} color={GOOD} />}{done ? words([["two streets from A:"], ["back to A: 3", HOT], ["to B: 1, to C: 2, to D: 1", HOT], ["and the same way back"]], 220, 48, 28) : <Note x={236} y={96} at="start">4 streets, A to A</Note>}</>; }}
    </Stage>
  ),
  "a-band-of-numbers": (p) => (
    <Stage {...p} label="The upper left part of the matrix" height={176} answer="D(n) = 3D(n−1) − 2D(n−2): 2¹¹ − 1 = 2047">
      {(t, done) => <><Mat bars x={110} y={88} rows={range(5).map((i) => range(5).map((j) => (i === j ? 3 : j === i + 1 ? 1 : j === i - 1 ? 2 : 0)))} on={(i, j) => (Math.abs(i - j) > 1 ? LINE : i === j ? HOT : INK)} />{done ? words([["D(1) = 3"], ["D(2) = 9 − 2 = 7"], ["D(3) = 21 − 6 = 15"], ["always 2ⁿ⁺¹ − 1", GOOD]], 226, 52, 27) : <Note x={226} y={92} at="start">… up to 10 rows</Note>}</>}
    </Stage>
  ),
  "distance-table": (p) => (
    <Stage {...p} label="The table of the distances of six numbers" height={186} answer="Row minus row leaves ±1: 5·2⁴ = 80">
      {(t, done) => <><Cells x={100} y={18} rows={6} cols={6} s={[32, 26]} words={(i, j) => Math.abs(i - j)} fill={(i, j) => done && (i === j ? GOOD : HOT)} opacity={0.25} />{done && <Note x={306} y={100} at="start" color={GOOD}>5 · 2⁴</Note>}</>}
    </Stage>
  ),
};

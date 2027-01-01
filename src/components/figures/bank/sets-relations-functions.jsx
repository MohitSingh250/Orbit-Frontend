import { Arrow, Dot, Line, Note } from "../kit";
import { Cells, Maps, Net, Numbers, Point, Stretch, Venn } from "../maths";
import { Graph, Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, clamp, frame, mix, range, soft, through, trace } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** An arc over a line of numbers. */
const arc = (a, b, y, color, w = 2) => <Line key={`${a} ${b}`} d={`M${a} ${y}Q${(a + b) / 2} ${y - Math.abs(b - a) * 0.75} ${b} ${y}`} color={color} w={w} />;
const FOUR = [[70, 50], [150, 50], [150, 130], [70, 130]];
const steps = (f, from, to, jump = 1) => range(Math.round((to - from) / jump)).map((i) => [f(from + (i + 0.5) * jump), from + i * jump, from + (i + 1) * jump]);

export default {
  "a-set-inside-a-set": (p) => (
    <Stage {...p} label="The set A holds the number 1 and the set of 2 and 3" height={166} answer="{1} ⊂ A, because 1 is an element of A">
      {(t, done) => <><rect x="70" y="22" width="260" height="126" rx="63" stroke={LINE} strokeWidth="2" /><Note x={60} y={40} color={INK} size={17}>A</Note><Note x={140} y={92} color={INK} size={20}>1</Note><rect x="200" y="52" width="100" height="66" rx="33" stroke={HOT} strokeWidth="2" /><Note x={230} y={92} color={INK} size={20}>2</Note><Note x={270} y={92} color={INK} size={20}>3</Note>{done && <circle cx="140" cy="85" r="24" stroke={GOOD} strokeWidth="2.4" strokeDasharray="5 5" />}</>}
    </Stage>
  ),
  "two-sports": (p) => (
    <Stage {...p} label="60 students, 35 play cricket, 30 play football, 8 play neither" height={186} answer="35 + 30 − (60 − 8) = 13">
      {(t, done) => <><Venn frame={[40, 12, 360, 176]} name="60" list={[[160, 96, 62, "cricket 35", 104, 34], [236, 96, 62, "football 30", 290, 34]]} /><Note x={60} y={164} color={INK}>8</Note>{done && <><Note x={134} y={102} color={INK} size={17}>22</Note><Note x={198} y={102} color={GOOD} size={20}>13</Note><Note x={264} y={102} color={INK} size={17}>17</Note></>}</>}
    </Stage>
  ),
  "where-does-it-make-sense": (p) => (
    <Stage {...p} label="A line of numbers from 0 to 9" height={126} answer="2 < x ≤ 7: the numbers 3, 4, 5, 6, 7">
      {(t, done) => <Numbers y={84} from={0} to={9} marks={range(10)} name="x">{(at) => done && <><Stretch from={at(2)} to={at(9)} y={38} color={HOT} open="l" /><Stretch from={at(0)} to={at(7)} y={58} color={LINE} /><Note x={at(9)} y={28} at="end" size={13}>x − 2 &gt; 0</Note><Note x={at(0)} y={48} at="start" size={13}>7 − x ≥ 0</Note>{range(5).map((i) => <Dot key={i} x={at(i + 3)} y={84} r={6} color={GOOD} />)}</>}</Numbers>}
    </Stage>
  ),
  "same-both-ways": (p) => (
    <Stage {...p} label="A table for the pairs of four elements" seconds={3} height={176} answer="6 free choices: 2⁶ = 64">
      {(t, done) => { const s = done ? Math.floor(go(t, 0.3, 2.6) * 6) : 0; const free = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; const nr = (i, j) => free.findIndex(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j)); return <><Cells x={60} y={34} rows={4} cols={4} s={[32, 32]} fill={(i, j) => done && (i === j ? INK : nr(i, j) < s ? HOT : undefined)} words={(i, j) => (done ? (i === j ? "✓" : nr(i, j) < s ? nr(i, j) + 1 : "") : "")} />{range(4).map((i) => <g key={i}><Note x={76 + i * 32} y={26}>{i + 1}</Note><Note x={46} y={55 + i * 32}>{i + 1}</Note></g>)}{done ? <><Note x={220} y={72} at="start" color={INK}>4 pairs are a must</Note><Note x={220} y={106} at="start" color={HOT}>6 pairs of mirrors</Note></> : <Note x={220} y={90} at="start">16 pairs (a, b)</Note>}</>; }}
    </Stage>
  ),
  "close-to-each-other": (p) => (
    <Stage {...p} label="Whole numbers on a line" height={136} answer="0 R 2 and 2 R 4, but not 0 R 4">
      {(t, done) => <Numbers y={100} from={-2} to={6} marks={range(9).map((i) => i - 2)}>{(at) => <>{done ? <>{arc(at(0), at(2), 94, GOOD)}{arc(at(2), at(4), 94, GOOD)}<Line d={`M${at(0)} 94C${at(1)} 14 ${at(3)} 14 ${at(4)} 94`} color={BAD} dash /><Note x={at(2)} y={24} color={BAD}>4 is too far</Note></> : <><Line d={`M${at(2) - 2} 86V72H${at(4)}V86`} /><Note x={at(3)} y={62}>at most 2</Note></>}</>}</Numbers>}
    </Stage>
  ),
  "going-backwards": (p) => <Plot {...p} label="The curve of x³ + x" x={[-2.2, 2.6]} y={[-5, 13]} names={["x", "y"]} yt={[10, [-2, "−2"]]} xt={p.done ? [2] : []} curves={[[(x) => x ** 3 + x, { from: -1.6, to: 2.15 }], [() => 10, { from: 0, to: 2.4, dash: true, color: LINE }], [() => -2, { from: -2, to: 0, dash: true, color: LINE }]]} answer="2³ + 2 = 10, (−1)³ − 1 = −2: 2 − 1 = 1" then={{ dots: [[2, 10, "", 0, 0, "start", GOOD], [-1, -2, "−1", 0, 20, "middle", GOOD]], drop: [[2, 10], [-1, -2]] }} />,
  "a-function-and-its-mirror": (p) => (
    <Stage {...p} label="The numbers 2 and one half change places" height={p.done ? 166 : 120} answer="3·f(2) = 3 − 6: f(2) = −1">
      {(t, done) => <><circle cx="130" cy="58" r="26" stroke={HOT} strokeWidth="2.2" /><circle cx="270" cy="58" r="26" stroke={HOT} strokeWidth="2.2" /><Note x={130} y={65} color={INK} size={19}>2</Note><Note x={270} y={65} color={INK} size={19}>½</Note><Arrow from={[162, 48]} to={[238, 48]} color={LINE} /><Arrow from={[238, 70]} to={[162, 70]} color={LINE} /><Note x={200} y={36}>1/x</Note>{done && <><Note x={130} y={112} color={INK}>f(2) + 2f(½) = 6</Note><Note x={270} y={112} color={INK}>f(½) + 2f(2) = 3/2</Note><Note x={200} y={144} color={HOT}>2·(right) − (left): 3f(2) = −3</Note></>}</>}
    </Stage>
  ),
  "even-or-odd": (p) => { const [f, g] = [(x) => Math.tanh(x / 2), (x) => Math.asinh(x)]; return <Plot {...p} label="The two curves for positive x" x={[-4, 4]} y={[-2.2, 2.2]} curves={[[f, { from: 0, name: [3, "f", 6, 20] }], [g, { from: 0, color: LINE, name: [2.6, "g", -4, -10] }]]} answer="Both turn into themselves: odd. Odd·odd is even" then={{ curves: [[f, { to: 0, color: HOT }], [g, { to: 0, color: LINE }], [(x) => f(x) * g(x), { color: GOOD, dash: true, name: [-3.4, "f·g", 14, 2] }]] }} />; },
  "one-one-onto-and-one-after-the-other": (p) => (
    <Plot {...p} label="The curve of x³" seconds={p.done ? 4 : 0} x={[-1.6, 1.6]} y={[-4, 4]} curves={[[(x) => x ** 3, { name: [1.2, "x³", 14, 8] }]]} answer="Every height is met exactly once">
      {(at, x, done) => { if (!done) return null; const h = mix(-3.4, 3.4, (x + 1.6) / 3.2); return <><Line d={through([at([-1.6, h]), at([1.6, h])])} color={GOOD} dash /><Point p={at([Math.cbrt(h), h])} color={GOOD} /></>; }}
    </Plot>
  ),
  "which-values-are-taken": (p) => { const f = (x) => (x * x + 12 * x + 9) / (x * x + 9); return <Plot {...p} label="A plane for the curve of f" x={[-14, 14]} y={[-2, 4]} yt={p.done ? [[-1, "−1"], 3] : []} curves={p.done ? [[f, {}]] : []} answer="From −1 to 3: the numbers −1, 0, 1, 2, 3" then={{ dots: [[3, 3, "x = 3", 8, -8], [-3, -1, "x = −3", -8, 18, "end"]], curves: [[() => 3, { dash: true, color: LINE }], [() => -1, { dash: true, color: LINE }]] }}>{(at, x, done) => !done && <Note x={200} y={60} at="start" color={INK}>y = 1 + 12x/(x² + 9)</Note>}</Plot>; },
  "everyone-gets-something": (p) => (
    <Stage {...p} label="Five numbers go to three numbers, and 1 goes to 1" height={176} answer="3⁴ − 2⁴ − 2⁴ + 1 = 50">
      {(t, done) => <Maps y={32} step={28} from={[1, 2, 3, 4, 5]} to={[1, 2, 3]} pairs={done ? [[0, 0, GOOD], [1, 2], [2, 0], [3, 1], [4, 1]] : [[0, 0]]} />}
    </Stage>
  ),
  "never-going-down": (p) => (
    <Stage {...p} label="A table with four columns and six rows" seconds={3} height={196} answer="Steps and walls mixed: C(9, 4) = 126">
      {(t, done) => { const h = [1, 3, 3, 5]; const s = done ? go(t, 0.3, 2.4) * 4 : 0; return <><Cells x={90} y={16} rows={6} cols={4} s={[36, 24]} fill={(i, j) => done && s > j && 6 - i <= h[j] ? HOT : undefined} />{range(4).map((j) => <Note key={j} x={108 + j * 36} y={180}>{j + 1}</Note>)}{range(6).map((i) => <Note key={i} x={80} y={157 - i * 24} at="end">{i + 1}</Note>)}<Note x={256} y={180} at="start">x</Note>{done ? <><Note x={260} y={60} at="start" color={INK}>1 ≤ 3 ≤ 3 ≤ 5</Note><Note x={260} y={90} at="start">f never goes down</Note></> : <Note x={260} y={70} at="start">f(x) is 1 to 6</Note>}</>; }}
    </Stage>
  ),
  "friends-stay-together": (p) => (
    <Stage {...p} label="Four elements, 1 and 2 belong together" height={p.done ? 150 : 110} answer="1 and 2 are one person: 3 persons, 5 ways">
      {(t, done) => (done ? [["12", "3", "4"], ["123", "4"], ["124", "3"], ["12", "34"], ["1234"]].map((groups, i) => groups.map((g, k) => <g key={`${i}${g}`}><rect x={42 + i * 79 - g.length * 8 - 5} y={18 + k * 42} width={g.length * 16 + 10} height="30" rx="15" stroke={g.includes("12") ? GOOD : LINE} strokeWidth="2" /><Note x={42 + i * 79} y={38 + k * 42} color={INK} size={15}>{g.split("").join(" ")}</Note></g>)) : <Net at={[[110, 56], [180, 56], [250, 56], [310, 56]]} links={[[0, 1, HOT]]} />)}
    </Stage>
  ),
  "the-same-step-24-times": (p) => { const list = range(25).map((n) => [n, 1 / Math.sqrt(n + 1)]); return <Plot {...p} label="The value after every step" seconds={p.done ? 4 : 0} x={[0, 25]} y={[0, 1.1]} names={["steps", "value"]} xt={[1, 24]} yt={p.done ? [0.2, 1] : [1]} low={false} dots={[[0, 1, "", 0, 0]]} answer="1/√2, 1/√3, … after 24 steps 1/√25 = 0.2">{(at, x, done) => done && <>{list.filter(([n]) => n > 0 && n <= x * 1.02).map((q) => <Dot key={q[0]} x={at(q)[0]} y={at(q)[1]} r={4} color={q[0] === 24 ? GOOD : HOT} />)}<Note x={at([2, 0.72])[0] + 8} y={at([2, 0.72])[1]} at="start" color={HOT}>1/√(n + 1)</Note></>}</Plot>; },
  "whole-part-and-rest": (p) => <Plot {...p} label="The steps of the square of the whole part of x" x={[-1.9, 3.4]} y={[-0.4, 7]} xt={[[-1, "−1"], 1, 2, 3]} yt={[1, 4]} curves={steps((x) => Math.floor(x) ** 2, -1, 3).map(([y, a, b]) => [() => y, { from: a, to: b }])} dots={[]} answer="x = −1/3, 0, 1 and 8/3: 4 solutions" then={{ curves: steps((x) => Math.floor(x), -1, 3).map(([n, a, b]) => [(x) => x + 2 * (x - n), { from: a, to: b, color: LINE }]), dots: [[-1 / 3, 1], [0, 0], [1, 1], [8 / 3, 4]].map(([a, b]) => [a, b, "", 0, 0, "start", GOOD]) }}>{(at, x, done) => <><Note x={at([2.1, 5.2])[0]} y={at([2.1, 5.2])[1]} at="end" color={HOT}>[x]²</Note>{done && <Note x={at([2.1, 6.2])[0]} y={at([2.1, 6.2])[1]} at="end">x + 2{"{x}"}</Note>}</>}</Plot>,
  "at-least-how-many-like-all-three": (p) => (
    <Stage {...p} label="Of 100 people 70 like tea, 80 coffee and 85 milk" seconds={3} height={170} answer="30 + 20 + 15 = 65 miss one, 35 like all three">
      {(t, done) => { const s = done ? go(t, 0.3, 2.4) : 0; const k = 2.7; return <>{[["tea", 70, 0], ["coffee", 80, 30], ["milk", 85, 50]].map(([w, n, at], i) => { const gap = mix(n, at, s) * k; return <g key={w}><Note x={70} y={46 + i * 40} at="end" color={INK}>{w}</Note><rect x="82" y={28 + i * 40} width={100 * k} height="26" fill={HOT} fillOpacity="0.3" stroke={LINE} /><rect x={82 + gap} y={28 + i * 40} width={(100 - n) * k} height="26" fill="var(--stage)" stroke={LINE} /><Note x={82 + gap + ((100 - n) * k) / 2} y={46 + i * 40} size={13}>{100 - n}</Note>{s < 0.02 && <Note x={82 + (n * k) / 2} y={46 + i * 40} color={INK} size={13}>{n}</Note>}</g>; })}{s > 0.98 && <><rect x={82 + 65 * k} y="22" width={35 * k} height="118" stroke={GOOD} strokeWidth="2.4" /><Note x={82 + 82.5 * k} y={158} color={GOOD} size={16}>35</Note></>}</>; }}
    </Stage>
  ),
  "one-one-onto-both-neither": (p) => (
    <Stage {...p} label="Four functions" height={170} answer="P-3, Q-1, R-2, S-4">
      {(t, done) => [["P: x³ + x", (x) => x ** 3 + x, [-1.3, 1.3], "both"], ["Q: eˣ", (x) => Math.exp(x), [-2, 1.2], "one-one"], ["R: x³ − x", (x) => 2.4 * (x ** 3 - x), [-1.45, 1.45], "onto"], ["S: x²", (x) => x * x, [-1.8, 1.8], "neither"]].map(([w, f, [a, b], is], i) => { const at = frame([-2, 2], [-3.5, 3.5], [10 + i * 98, 16, 88 + i * 98, 116]); return <g key={w}><Line d={through([at([-2, 0]), at([2, 0])])} w={1.4} /><Line d={through([at([0, -3.5]), at([0, 3.5])])} w={1.4} />{done && <Line d={through(trace((x) => [x, f(x)], a, b).map(at))} color={HOT} w={2.4} />}<Note x={49 + i * 98} y={138} color={INK}>{w}</Note>{done && <Note x={49 + i * 98} y={160} size={13} color={GOOD}>{is}</Note>}</g>; })}
    </Stage>
  ),
  "two-rhythms": (p) => { const f = (x) => Math.cos((Math.PI * x) / 3) + Math.sin((Math.PI * x) / 4); const end = p.done ? [6, 8] : [6, 8]; return <Stage {...p} label="Two waves, one repeats after 6 and the other after 8" height={p.done ? 190 : 130} answer="The first number in both rows: 24">
    {(t, done) => { const at = frame([0, 27], [-1, 1], [40, 0, 380, 32]); const row = (g, y, color, to) => <Line d={through(trace((x) => [x, g(x)], 0, to, 160).map(at).map(([a, b]) => [a, b + y]))} color={color} />; return <>{[[(x) => Math.cos((Math.PI * x) / 3), 20, HOT, 0], [(x) => Math.sin((Math.PI * x) / 4), 74, INK, 1]].map(([g, y, c, k]) => <g key={y}>{row(g, y, c, done ? 27 : end[k])}{range(done ? 24 / end[k] : 1).map((i) => <Line key={i} d={`M${at([(i + 1) * end[k], 0])[0]} ${y - 4}v40`} color={done && (i + 1) * end[k] === 24 ? GOOD : LINE} dash />)}{range(done ? 24 / end[k] : 1).map((i) => <Note key={i} x={at([(i + 1) * end[k], 0])[0]} y={y + 48} size={13} color={done && (i + 1) * end[k] === 24 ? GOOD : undefined}>{(i + 1) * end[k]}</Note>)}</g>)}{done && <>{row((x) => f(x) * 0.8, 136, GOOD, 27)}<Note x={22} y={156}>f</Note></>}</>; }}
  </Stage>; },
  "a-rule-that-adds-up": (p) => (
    <Stage {...p} label="f of 1 is 1" seconds={4} height={176} answer="1 + 2 + … + 10 = 55">
      {(t, done) => { const s = done ? Math.max(1, Math.ceil(go(t, 0.2, 3.4) * 10)) : 1; return <>{range(s).map((i) => range(i + 1).map((j) => <Dot key={`${i} ${j}`} x={130 + (j - i / 2) * 17} y={18 + i * 15.5} r={6} color={i === s - 1 ? HOT : INK} />))}<Note x={250} y={70} at="start" color={INK} size={17}>{done ? `f(${s}) = ${(s * (s + 1)) / 2}` : "f(1) = 1"}</Note><Note x={250} y={100} at="start">{done ? "f(x + 1) = f(x) + 1 + x" : "f(10) = ?"}</Note></>; }}
    </Stage>
  ),
  "fractions-in-disguise": (p) => <Plot {...p} label="The pair 4, 6 in a plane of pairs up to 30" x={[0, 32]} y={[0, 32]} box={[120, 22, 290, 172]} names={["c", "d"]} xt={[4, 30]} yt={[6, 30]} dots={[[4, 6, "", 0, 0]]} answer="(2, 3), (4, 6), … (20, 30): 10 pairs" then={{ curves: [[(x) => 1.5 * x, { to: 20, color: LINE, dash: true }]], dots: range(10).filter((i) => i !== 1).map((i) => [2 * (i + 1), 3 * (i + 1), "", 0, 0, "start", GOOD]) }} />,
  "squeezed-between-two-lines": (p) => { const f = (x) => (x * Math.abs(x)) / (1 + x * x); return <Plot {...p} label="A plane with the lines y = 1 and y = −1" x={[-4, 4]} y={[-1.5, 1.5]} yt={[[-1, "−1"], 1]} curves={[[() => 1, { dash: true, color: LINE }], [() => -1, { dash: true, color: LINE }]]} answer="Only D: f(−x) = −f(x), all values from −1 to 1" then={{ curves: [[f, {}]], dots: [[1, 0.5, "f(1) = ½", 10, 14, "start", GOOD]] }} />; },
  "its-own-inverse": (p) => { const f = (x) => (2 * x + 3) / (x - 2); return <Plot {...p} label="A plane with the lines x = 2 and y = 2" x={[-6, 10]} y={[-6, 10]} box={[115, 16, 295, 180]} xt={[[2, "2"]]} yt={[]} curves={[[[[2, -6], [2, 10]], { dash: true, color: LINE }], [() => 2, { dash: true, color: LINE }]]} answer="The mirror y = x maps the curve onto itself" then={{ curves: [[f, { from: -6, to: 1.13 }], [f, { from: 2.88, to: 10 }], [(x) => x, { color: GOOD, dash: true, name: [8.6, "y = x", 10, 6] }]], dots: [[2 + Math.sqrt(7), 2 + Math.sqrt(7), "", 0, 0, "start", GOOD], [2 - Math.sqrt(7), 2 - Math.sqrt(7), "", 0, 0, "start", GOOD]] }} />; },
  "almost-an-equivalence-relation": (p) => (
    <Stage {...p} label="Four elements, each in relation to itself" height={166} answer="2⁶ = 64, minus 15 that are transitive: 49">
      {(t, done) => <><Net at={FOUR.map(([x, y]) => [x + 20, y + 6])} loops={LINE} links={done ? [[0, 1, GOOD], [1, 2, GOOD], [0, 2, BAD, true]] : []} />{done ? <><Note x={220} y={66} at="start" color={GOOD}>1–2 and 2–3</Note><Note x={220} y={92} at="start" color={BAD}>but not 1–3</Note></> : <Note x={220} y={92} at="start">6 possible lines</Note>}</>}
    </Stage>
  ),
  "a-long-sum-in-one-line": (p) => { const f = (x) => 9 ** x / (9 ** x + 3); return <Plot {...p} label="The curve of f between 0 and 1" seconds={p.done ? 4 : 0} x={[0, 1.08]} y={[0, 1]} xt={[[0.5, "½"], 1]} yt={[[0.5, "½"], 1]} curves={[[f, { to: 1 }]]} answer="f(x) + f(1 − x) = 1: 1013 pairs">{(at, x, done) => { if (!done) return null; const q = clamp(x / 1.08) * 0.46 + 0.02; return <>{[q, 1 - q].map((v, i) => <g key={i}><Line d={through([at([v, 0]), at([v, f(v)])])} color={GOOD} w={4} /><Point p={at([v, f(v)])} color={GOOD} /></g>)}<Note x={at([0.56, 0.2])[0]} y={at([0.56, 0.2])[1]} at="start" color={GOOD}>{`${f(q).toFixed(2)} + ${f(1 - q).toFixed(2)} = 1`}</Note></>; }}</Plot>; },
  "numbers-that-are-skipped": (p) => (
    <Stage {...p} label="The numbers 1 to 24" height={166} answer="4 of 6 are hit: 64 up to 96, then 97, 98, 99">
      {(t, done) => <><Cells x={56} y={24} rows={4} cols={6} s={[48, 28]} fill={(i, j) => done && (j === 3 || j === 4 ? undefined : GOOD)} words={(i, j) => i * 6 + j + 1} color={(i, j) => (done && (j === 3 || j === 4) ? BAD : INK)} />{done && <Note x={200} y={152}>6 more for every 1 more in x</Note>}</>}
    </Stage>
  ),
  "nearly-the-same-square": (p) => (
    <Stage {...p} label="The whole numbers in rows of five" height={156} answer="Squares leave 0, 1 or 4: three classes">
      {(t, done) => <><Cells x={80} y={18} rows={4} cols={5} s={[48, 26]} fill={(i, j) => done && [INK, GOOD, HOT, HOT, GOOD][j]} words={(i, j) => i * 5 + j} />{done && range(5).map((j) => <Note key={j} x={104 + j * 48} y={144} size={13} color={[undefined, GOOD, HOT, HOT, GOOD][j]}>{[0, 1, 4, 4, 1][j]}</Note>)}{done && <Note x={336} y={144} at="start" size={13}>rest of a²</Note>}</>}
    </Stage>
  ),
  "a-logarithm-with-an-inner-root": (p) => <Plot {...p} label="The curve of f for positive x" x={[-4, 4]} y={[-2.4, 2.4]} xt={[[0.75, "¾"]]} curves={[[Math.asinh, { from: 0 }]]} answer="f(−x) = −f(x), and f(¾) = ln 2" then={{ curves: [[Math.asinh, { to: 0 }], [Math.sinh, { from: -1.55, to: 1.55, color: GOOD, name: [-1.4, "(eˣ − e⁻ˣ)/2", 10, 12] }], [(x) => x, { from: -2.3, to: 2.3, color: LINE, dash: true }]], dots: [[0.75, Math.log(2), "", 0, 0]] }} />,
  "three-times-in-two-steps": (p) => (
    <Stage {...p} label="f sends 81 to 162 and 162 to 243" height={166} answer="81 steps up, 81 steps there: f(n) = n + 81">
      {(t, done) => { const at = (v) => 60 + ((v - 81) / 81) * 280; return <><Line d="M60 46H340M60 120H340" />{(done ? [[81, 162], [162, 243]] : []).map(([a, b]) => <g key={a}><Note x={at(a)} y={32} color={INK}>{a}</Note><Arrow from={[at(a), 52]} to={[at(a), 114]} color={LINE} /><Note x={at(a)} y={144} color={INK}>{b}</Note></g>)}{done ? <><Note x={at(100)} y={32} color={GOOD} size={16}>100</Note><Arrow from={[at(100), 52]} to={[at(100), 114]} color={GOOD} /><Note x={at(100)} y={144} color={GOOD} size={16}>181</Note>{[120, 140].map((v) => <Arrow key={v} from={[at(v), 52]} to={[at(v), 114]} color={SOFT} />)}<Note x={236} y={88} color={HOT} clear>… 27 → 54 → 81 → 162</Note></> : <><Note x={60} y={32} color={INK}>n</Note><Note x={200} y={32} color={INK}>f(n)</Note><Note x={340} y={32} color={INK}>3n</Note><Dot x={60} y={46} /><Dot x={200} y={46} /><Dot x={340} y={46} /></>}</>; }}
    </Stage>
  ),
  "applying-it-twice-changes-nothing": (p) => (
    <Stage {...p} label="Five numbers go to five numbers" height={176} answer="5·1 + 10·2³ + 10·3² + 5·4 + 1 = 196">
      {(t, done) => <><Maps x={90} w={110} y={32} step={28} from={[1, 2, 3, 4, 5]} to={[1, 2, 3, 4, 5]} pairs={done ? [[0, 1], [1, 1, GOOD], [2, 1], [3, 3, GOOD], [4, 3]] : []} />{done ? <><Note x={250} y={66} at="start" color={GOOD}>2 and 4 stay</Note><Note x={250} y={94} at="start" color={HOT}>all others go to them</Note><Note x={250} y={122} at="start">here 2³ ways</Note></> : <Note x={270} y={94} at="start">f(f(x)) = f(x)</Note>}</>}
    </Stage>
  ),
};

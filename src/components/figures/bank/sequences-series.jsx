import { Arrow, Dot, Line, Note } from "../kit";
import { Bars, Cells, Numbers, Plane, Point, Poly, Slots, Venn } from "../maths";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, range, through, view } from "../math";

const say = (list, x = 240, y = 60, step = 26) => list.map(([w, color], i) => <Note key={w} x={x} y={y + i * step} at="start" color={color}>{w}</Note>);
const arc = (a, b, y, up, color) => <Line key={`${a} ${b}`} d={`M${a} ${y}Q${(a + b) / 2} ${y - up} ${b} ${y}`} color={color} />;
/** Pieces side by side on a strip that is `w` wide for the sum `all`: [value, words, colour]. */
const strip = (list, { x = 30, y = 40, w = 340, h = 34, all }) => { let at = 0; return <g>{list.map(([v, words, color = HOT], i) => { const from = at; at += v; return <g key={i}><rect x={x + (from / all) * w} y={y} width={(v / all) * w} height={h} fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />{words && <Note x={x + ((from + v / 2) / all) * w} y={y + h / 2 + 5} color={INK} size={(v / all) * w < 30 ? 11 : 14}>{words}</Note>}</g>; })}</g>; };
const whole = (words, { x = 30, y = 30, w = 340 } = {}) => <><Line d={`M${x} ${y}v-8H${x + w}v8`} /><Note x={x + w / 2} y={y - 14} color={INK}>{words}</Note></>;
const rows = (list, done, x, y = 34, step = 27, keep = 2) => <Rows x={x} y={y} step={step} size={15} rows={list.map((row) => (done ? row : row.slice(0, keep)))} />;

export default {
  "does-it-belong": (p) => (
    <Stage {...p} label="The numbers in rows of four, with 3, 7, 11 and 15 marked" height={p.done ? 186 : 146} answer="2027 = 4·506 + 3">
      {(t, done) => <><Cells x={100} y={14} rows={4} cols={4} s={[50, 28]} words={(i, j) => i * 4 + j + 1} fill={(i, j) => j === 2 && HOT} />{done && <><Note x={200} y={144}>…</Note><Cells x={100} y={152} rows={1} cols={4} s={[50, 28]} words={(i, j) => 2025 + j} fill={(i, j) => j === 2 && GOOD} /></>}</>}
    </Stage>
  ),
  "two-terms-are-enough": (p) => (
    <Stage {...p} label="Ten bars, the third is 7 and the seventh is 15" height={180} answer="d = 8/4 = 2, 3 + 5 + … + 21 = 10·12 = 120">
      {(t, done) => <Bars x={40} y={154} w={24} gap={9} k={5.8} list={range(10).map((i) => { const known = i === 2 || i === 6; return [done || known ? 3 + 2 * i : 0, i + 1, known ? HOT : GOOD, done || known ? 3 + 2 * i : undefined]; })} />}
    </Stage>
  ),
  "endless-but-finite": (p) => (
    <Stage {...p} label="A strip of the length 15, the first piece is 6 long" height={110} answer="6/(1 − r) = 15: r = 1 − 6/15 = 0.6">
      {(t, done) => <>{whole("15")}{done ? strip(range(9).map((i) => [6 * 0.6 ** i, i < 3 ? (6 * 0.6 ** i).toFixed(i ? 2 : 0) : "", i ? GOOD : HOT]), { all: 15 }) : strip([[6, "6"], [9, "all the others", LINE]], { all: 15 })}{done && <Note x={200} y={96}>every piece is 0.6 of the one before</Note>}</>}
    </Stage>
  ),
  "twice-everything-that-follows": (p) => (
    <Stage {...p} label="The first piece is 27 long, twice as long as all others together" height={110} answer="r = 1/3: 27, 9, 3">
      {(t, done) => <>{strip(done ? [[27, "27"], [9, "9", GOOD], [3, "3", GOOD], [1, "", GOOD], [0.5, "", GOOD]] : [[27, "27"], [13.5, "all others", LINE]], { all: 40.5, y: 30 })}<Line d="M30 74v8H257v-8M257 74v8H370v-8" /><Note x={143} y={100}>2 parts</Note><Note x={313} y={100}>1 part</Note></>}
    </Stage>
  ),
  "two-kinds-of-mean": (p) => (
    <Stage {...p} label="A half circle with the radius 10 and a height of 8" height={176} answer="√(10² − 8²) = 6: the numbers are 16 and 4">
      {(t, done) => { const k = 12; const [x, y] = [200, 146]; return <><path d={`M${x - 10 * k} ${y}A${10 * k} ${10 * k} 0 0 1 ${x + 10 * k} ${y}Z`} stroke={LINE} strokeWidth="2" /><Line d={`M${x + 6 * k} ${y}v${-8 * k}`} color={HOT} w={2.6} /><Note x={x + 6 * k + 9} y={y - 40} at="start" color={HOT}>8</Note><Line d={`M${x} ${y}L${x + 6 * k} ${y - 8 * k}`} color={INK} /><Note x={x + 24} y={y - 52} at="end" color={INK}>10</Note><Dot x={x} y={y} r={4} /><Note x={x - 2 * k} y={y + 22} color={done ? GOOD : undefined}>{done ? "16" : "a"}</Note><Note x={x + 8 * k} y={y + 22} color={done ? GOOD : undefined}>{done ? "4" : "b"}</Note>{done && <Note x={x + 3 * k} y={y - 8} color={GOOD}>6</Note>}</>; }}
    </Stage>
  ),
  "first-give-it-a-name": (p) => { const f = (x) => (x * x + 16) / Math.sqrt(x * x + 7); return <Plot {...p} label="A plane for the curve" x={[-5, 5]} y={[5, 8]} zero={[0, 5]} xt={[]} yt={p.done ? [6, 7] : [6, 7]} curves={p.done ? [[f, {}]] : []} answer="t + 9/t with t = √(x² + 7) is least for t = 3: 6" then={{ curves: [[() => 6, { dash: true, color: LINE }]], dots: [[-Math.SQRT2, 6, "", 0, 0, "start", GOOD], [Math.SQRT2, 6, "", 0, 0, "start", GOOD]] }}>{(at, x, done) => !done && <Note x={at([0.6, 7.4])[0]} y={at([0.6, 7.4])[1]} at="start" color={INK}>t = √(x² + 7)</Note>}</Plot>; },
  "threes-and-fives": (p) => (
    <Stage {...p} label="The multiples of 3 and the multiples of 5 below 100" height={170} answer="1683 + 950 − 315 = 2318">
      {(t, done) => <><Venn list={[[160, 92, 66, "multiples of 3", 92, 22], [244, 92, 66, "multiples of 5", 310, 22]]} />{done ? <><Note x={124} y={98} color={INK} size={16}>1368</Note><Note x={282} y={98} color={INK} size={16}>635</Note><Note x={202} y={98} color={HOT} size={16}>315</Note></> : [["3", 120, 80], ["6", 134, 120], ["5", 284, 80], ["10", 270, 120], ["15", 202, 97]].map(([w, x, y]) => <Note key={w} x={x} y={y}>{w}</Note>)}</>}
    </Stage>
  ),
  "logarithms-make-it-straight": (p) => (
    <Stage {...p} label="Three bars in a geometric progression: 1, 3 and 9" height={166} answer="log b − log a = log c − log b = log r">
      {(t, done) => <><Bars x={50} y={136} w={34} gap={14} k={12.4} list={[[1, "a"], [3, "b"], [9, "c"]]} />{done && <><Bars x={226} y={136} w={34} gap={14} k={36} list={[[1, "log a", GOOD], [2, "log b", GOOD], [3, "log c", GOOD]]} /><Line d="M243 100L339 28" color={INK} dash /></>}</>}
    </Stage>
  ),
  "only-the-ends-survive": (p) => (
    <Stage {...p} label="The sum, term by term" height={p.done ? 156 : 100} answer="½(1 + ½) = ¾">
      {(t, done) => (done ? <>{[["1", "1/3"], ["1/2", "1/4"], ["1/3", "1/5"], ["1/4", "1/6"], ["…", "…"]].map(([a, b], i) => <g key={i}><Note x={62 + i * 68} y={46} color={i < 2 ? GOOD : LINE} size={16}>{a}</Note><Note x={62 + i * 68} y={104} color={LINE} size={16}>{b === "…" ? b : `−${b}`}</Note>{i < 3 && <Line d={`M${66 + i * 68} 90L${190 + i * 68} 54`} color={BAD} w={1.4} />}</g>)}<Note x={20} y={76} color={INK}>½·</Note><Note x={200} y={140}>every −1/k meets a +1/k</Note></> : <><Note x={200} y={40} color={INK} size={17}>1/(1·3) + 1/(2·4) + 1/(3·5) + …</Note><Note x={200} y={74}>1/(k(k + 2)) = ½·(1/k − 1/(k + 2))</Note></>)}
    </Stage>
  ),
  "odd-numbers-over-powers-of-three": (p) => (
    <Stage {...p} label="The pieces one third, one third, 5/27, 7/81" height={110} answer="S − S/3 = 2/3, so S = 1">
      {(t, done) => (done ? <>{whole("1")}{strip([[1 / 3, "1/3"], [1 / 3, "3/9", GOOD], [5 / 27, "5/27"], [7 / 81, "7/81", GOOD], [9 / 243, ""], [1 - 1 / 3 - 1 / 3 - 5 / 27 - 7 / 81 - 9 / 243, "", GOOD]], { all: 1 })}</> : <Slots y={50} w={62} size={15} list={[["1/3", ""], ["3/9", ""], ["5/27", ""], ["7/81", ""], ["…", ""]]} gap={10} />)}
    </Stage>
  ),
  "the-sum-tells-the-term": (p) => <Plot {...p} label="The sums S of the first n terms as points" x={[0, 11]} y={[0, 380]} names={["n", "S"]} xt={[5, 9, 10]} yt={p.done ? [288, 350] : [350]} dots={range(10).map((i) => [i + 1, 3 * (i + 1) ** 2 + 5 * (i + 1), "", 0, 0, "start", HOT])} answer="S₁₀ − S₉ = 350 − 288 = 62" then={{ curves: [[[[9, 288], [10, 288], [10, 350]], { color: GOOD, name: [[10, 319], "62", 8, 5] }]] }} />,
  "members-of-both-clubs": (p) => (
    <Stage {...p} label="The two progressions as dots over a line of numbers" height={136} answer="11, 31, 51, … up to 391: 20 numbers">
      {(t, done) => <Numbers x={24} w={345} y={100} from={0} to={55} marks={[0, 10, 20, 30, 40, 50]}>{(at) => <>{range(14).map((i) => <Dot key={`a${i}`} x={at(3 + 4 * i)} y={70} r={4.4} color={HOT} />)}{range(11).map((i) => <Dot key={`b${i}`} x={at(1 + 5 * i)} y={44} r={4.4} color={INK} />)}{done && [11, 31, 51].map((v) => <g key={v}><rect x={at(v) - 9} y="32" width="18" height="50" rx="9" stroke={GOOD} strokeWidth="2.2" /><Note x={at(v)} y={24} color={GOOD}>{v}</Note></g>)}</>}</Numbers>}
    </Stage>
  ),
  "products-of-neighbours": (p) => (
    <Stage {...p} label="Rectangles 1 by 2, 2 by 3, 3 by 4, 4 by 5" height={p.done ? 166 : 120} answer="20·21·22/3 = 3080">
      {(t, done) => <>{range(4).map((i) => { const x = [40, 92, 172, 276][i]; const s = 17; return <g key={i}><Cells x={x} y={96 - (i + 1) * s} rows={i + 1} cols={i + 2} s={[s, s]} fill={() => (done ? GOOD : HOT)} /><Note x={x + ((i + 2) * s) / 2} y={114} size={13}>{`${i + 1}·${i + 2}`}</Note></g>; })}{done && <Note x={200} y={148} color={INK}>k(k+1) = ⅓[k(k+1)(k+2) − (k−1)k(k+1)]</Note>}</>}
    </Stage>
  ),
  "square-in-a-square": (p) => { const sq = (n) => { let c = [[120, 12], [276, 12], [276, 168], [120, 168]]; for (let i = 0; i < n; i++) c = c.map(([x, y], k) => [(x + c[(k + 1) % 4][0]) / 2, (y + c[(k + 1) % 4][1]) / 2]); return c; }; return (
    <Stage {...p} label="A square with the side 8; the middle points of its sides form a second square, and so on" seconds={4} height={182} answer="64 + 32 + 16 + … = 64·2 = 128">
      {(t, done) => <>{range(8).map((i) => <Poly key={i} of={sq(i)} color={done && t * 2.2 > i ? GOOD : i ? LINE : HOT} fill={done && t * 2.2 > i ? GOOD : undefined} opacity={0.13} w={i > 4 ? 1.4 : 2} />)}<Note x={108} y={95} at="end">8</Note>{done && range(4).map((i) => t * 2.2 > i && <Note key={i} x={300} y={50 + i * 26} at="start" color={INK}>{["64", "+ 32", "+ 16", "+ 8 + …"][i]}</Note>)}</>}
    </Stage>
  ); },
  "stop-in-time": (p) => (
    <Stage {...p} label="Bars with the heights 25, 22, 19" height={p.done ? 180 : 166} answer="25 + 22 + … + 4 + 1 = 9·13 = 117">
      {(t, done) => <><Bars x={34} y={140} w={22} gap={8} k={4.4} list={range(9).map((i) => [done || i < 3 ? 25 - 3 * i : 0, i + 1, done ? GOOD : HOT, done || i < 3 ? 25 - 3 * i : undefined])} base={done ? 346 : undefined} />{done && [-2, -5].map((v, i) => <g key={v}><rect x={304 + i * 30} y="140" width="22" height={-v * 4.4} fill={BAD} fillOpacity="0.3" stroke={BAD} strokeWidth="1.6" /><Note x={315 + i * 30} y={132} size={13} color={BAD}>{String(v).replace("-", "−")}</Note></g>)}</>}
    </Stage>
  ),
  "the-middle-decides": (p) => (
    <Stage {...p} label="Five terms, the third is 3" height={p.done ? 140 : 110} answer="9·9·3 = 3⁵ = 243">
      {(t, done) => <><Slots y={74} list={[["a₁", ""], ["a₂", ""], ["3", "", done ? GOOD : HOT], ["a₄", ""], ["a₅", ""]]} />{done && <>{arc(84, 316, 48, 60, GOOD)}{arc(142, 258, 48, 30, GOOD)}<Note x={113} y={120}>a₁·a₅ = 3²</Note><Note x={287} y={120}>a₂·a₄ = 3²</Note></>}</>}
    </Stage>
  ),
  "pairs-with-the-same-sum": (p) => { const x = (n) => 30 + (n - 1) * 14.8; return (
    <Stage {...p} label="24 terms in a row, six of them are marked" height={146} answer="Each pair 75: 12·75 = 900">
      {(t, done) => <>{range(24).map((i) => <Dot key={i} x={x(i + 1)} y={106} r={[1, 5, 10, 15, 20, 24].includes(i + 1) ? 6 : 3.6} color={[1, 5, 10, 15, 20, 24].includes(i + 1) ? HOT : LINE} />)}{[1, 5, 10, 15, 20, 24].map((n) => <Note key={n} x={x(n)} y={132} size={13}>{n}</Note>)}{done && <>{arc(x(1), x(24), 98, 170, GOOD)}{arc(x(5), x(20), 98, 104, GOOD)}{arc(x(10), x(15), 98, 46, GOOD)}<Note x={200} y={34} color={GOOD}>75 each</Note></>}</>}
    </Stage>
  ); },
  "roots-rounded-down": (p) => (
    <Stage {...p} label="The steps of the rounded root from 1 to 99" height={186} answer="3·1 + 5·2 + 7·3 + … + 19·9 = 615">
      {(t, done) => { const at = (n, k) => [44 + n * 3.1, 158 - k * 14.5]; return <><Line d="M44 20V158H366" w={1.5} /><Note x={366} y={150} at="end" size={13}>n</Note>{(done ? range(9).map((i) => i + 1) : [1, 2]).map((k) => <g key={k}><rect x={at(k * k - 0.5, 0)[0]} y={at(0, k)[1]} width={(2 * k + 1) * 3.1} height={k * 14.5} fill={done ? GOOD : HOT} fillOpacity={k % 2 ? 0.34 : 0.2} /><Line d={`M${at(k * k - 0.5, k)}H${at((k + 1) ** 2 - 0.5, 0)[0]}`} color={done ? GOOD : HOT} w={2.4} /><Note x={at(k * k + k, 0)[0]} y={at(0, k)[1] - 6} color={INK} size={12}>{k}</Note></g>)}{[1, 4, 9, 25, 49, 81].filter((n) => done || n < 10).map((n) => <Note key={n} x={at(n, 0)[0]} y={176} size={12}>{n}</Note>)}</>; }}
    </Stage>
  ),
  "share-it-well": (p) => <Plot {...p} label="A plane for x²y³ with x from 0 to 5" x={[0, 5.4]} y={[0, 125]} names={["x", "x²y³"]} xt={p.done ? [2, 5] : [5]} yt={p.done ? [108] : []} curves={p.done ? [[(x) => x * x * (5 - x) ** 3, { to: 5 }]] : []} answer="x/2 = y/3: x = 2, y = 3, 4·27 = 108" then={{ dots: [[2, 108, "", 0, 0, "start", GOOD]], drop: [[2, 108]] }}>{(at, x, done) => !done && <Note x={at([2.5, 70])[0]} y={at([2.5, 70])[1]} color={INK}>y = 5 − x</Note>}</Plot>,
  "a-progression-inside-a-progression": (p) => (
    <Stage {...p} label="Six terms in equal steps, the second, third and sixth are marked" height={130} answer="Differences d and 3d: the ratio is 3">
      {(t, done) => <><Line d="M40 74H360" />{range(6).map((i) => <g key={i}><Dot x={60 + i * 56} y={74} r={[1, 2, 5].includes(i) ? 6.5 : 4} color={[1, 2, 5].includes(i) ? HOT : LINE} /><Note x={60 + i * 56} y={102} color={[1, 2, 5].includes(i) ? INK : undefined}>{["1st", "2nd", "3rd", "4th", "5th", "6th"][i]}</Note></g>)}{done && <>{arc(116, 172, 66, 30, GOOD)}{arc(172, 340, 66, 64, GOOD)}<Note x={144} y={40} color={GOOD}>d</Note><Note x={256} y={26} color={GOOD}>3d</Note></>}</>}
    </Stage>
  ),
  "four-well-known-sums": (p) => (
    <Stage {...p} label="Four sums for n = 10" height={140} answer="P-3, Q-1, R-4, S-2">
      {(t, done) => rows([["P", "1 + 2 + … + n", "n(n + 1)/2 = 55"], ["Q", "1² + 2² + … + n²", "10·11·21/6 = 385"], ["R", "1³ + 2³ + … + n³", "55² = 3025"], ["S", "1 + 3 + … + (2n − 1)", "n² = 100"]], done, [30, 58, 230], 34, 29)}
    </Stage>
  ),
  "both-kinds-at-once": (p) => (
    <Stage {...p} label="The sums of 3, −1.5, 0.75 on a line" seconds={4} height={130} answer="3/(1 + ½) = 2. Both are true">
      {(t, done) => <Numbers y={90} from={0} to={3.3} marks={[0, 1, 2, 3]}>{(at) => { const sums = [0]; range(8).forEach((i) => sums.push(sums.at(-1) + 3 * (-0.5) ** i)); const n = done ? Math.min(8, 1 + Math.floor(t * 2.4)) : 2; return <>{range(n).map((i) => <Line key={i} d={`M${at(sums[i])} 84Q${(at(sums[i]) + at(sums[i + 1])) / 2} ${84 - Math.abs(at(sums[i + 1]) - at(sums[i])) * 0.5} ${at(sums[i + 1])} 84`} color={i % 2 ? INK : HOT} />)}<Dot x={at(sums[n])} y={90} r={6} color={n === 8 ? GOOD : HOT} /></>; }}</Numbers>}
    </Stage>
  ),
  "doubled-plus-one": (p) => (
    <Stage {...p} label="The first terms 1, 3 and 7" height={176} answer="A, B. The sum is 2046 − 10 = 2036">
      {(t, done) => <><Bars x={50} y={148} w={34} gap={14} k={3.7} list={[1, 3, 7, 15, 31].map((v, i) => [done || i < 2 ? v : 0, `a${"₁₂₃₄₅"[i]}`, HOT, done || i < 2 ? v : undefined])} />{done && say([["1 = 2 − 1"], ["3 = 4 − 1"], ["7 = 8 − 1"], ["steps 2, 4, 8, …", GOOD]], 296, 54)}</>}
    </Stage>
  ),
  "differences-of-squares": (p) => (
    <Stage {...p} label="3 over 1·4 is 1 minus one quarter" height={p.done ? 110 : 90} answer="1 − 1/100 = 99/100">
      {(t, done) => (done ? <>{strip(range(9).map((i) => [1 / (i + 1) ** 2 - 1 / (i + 2) ** 2, i < 3 ? ["1 − 1/4", "1/4 − 1/9", ""][i] : "", i % 2 ? GOOD : HOT]), { all: 1, y: 24 })}<Note x={30} y={82}>1</Note><Note x={285} y={82}>1/4</Note><Note x={332} y={82}>1/9</Note><Note x={372} y={82}>0</Note></> : <><Note x={200} y={36} color={INK} size={18}>3/(1²·2²) = 1/1² − 1/2²</Note><Note x={200} y={68}>and the next ones?</Note></>)}
    </Stage>
  ),
  "angles-that-cancel": (p) => (
    <Stage {...p} label="Rays from the origin to the points 1, 1 and 1, 2" seconds={4} height={196} answer="From 45° to 90°: 45° in all">
      {(t, done) => <Plane x={100} y={176} k={27} reach={[1, 5, 0.3, 5.9]} xt={[1]} yt={[1, 2, 3]}>{(at) => { const n = done ? Math.min(40, 2 + Math.floor(t * 4) ** 1.4) : 2; return <>{range(Math.floor(n)).map((i) => { const k = i + 1; const L = 5.7 / Math.hypot(1, k); return <Line key={k} d={through([at([0, 0]), at([L, L * k])])} color={k === 1 ? INK : HOT} w={k > 8 ? 1 : 1.8} />; })}<Line d={`M${at([1, 0])}V${at([0, 5.6])[1]}`} dash w={1.4} />{range(Math.min(5, Math.floor(n))).map((i) => <Dot key={i} x={at([1, 0])[0]} y={at([0, i + 1])[1]} r={4} />)}{done ? <path d={`M${at([0, 0])}L${at([2.6, 2.6])}A${3.677 * 27} ${3.677 * 27} 0 0 0 ${at([0, 3.677])}Z`} fill={GOOD} fillOpacity="0.16" stroke={GOOD} strokeWidth="1.6" /> : null}{say(done ? [["arctan(k + 1) − arctan k", INK], ["= one gap of the fan"]] : [["the gap: arctan ⅓", INK]], 234, 90)}</>; }}</Plane>}
    </Stage>
  ),
  "nearest-point-of-a-plane": (p) => { const at = view({ x: 130, y: 132, k: 7.2, turn: 28, tilt: 24 }); return (
    <Stage {...p} label="The plane x + 2y + 3z = 28 over the three axes" height={186} answer="28²/(1² + 2² + 3²) = 784/14 = 56">
      {(t, done) => <>{[[22, 0, 0], [0, 17, 0], [0, 0, 15]].map((v, i) => <g key={i}><Arrow from={at([0, 0, 0])} to={at(v)} color={LINE} w={1.5} /><Note x={at(v)[0] + [-10, 12, 10][i]} y={at(v)[1] + [6, 4, 2][i]} size={13}>{"xyz"[i]}</Note></g>)}<Poly of={[[20, 0, 2.667], [0, 14, 0], [0, 0, 9.333]].map(at)} color={HOT} fill={HOT} />{done && <><Line d={through([at([0, 0, 0]), at([2, 4, 6])])} color={GOOD} w={2.8} /><Point p={at([2, 4, 6])} color={GOOD}>(2, 4, 6)</Point></>}<Note x={270} y={64} at="start">{done ? "4 + 16 + 36 = 56" : "distance²?"}</Note></>}
    </Stage>
  ); },
  "nines-in-a-row": (p) => (
    <Stage {...p} label="The numbers 9, 99, 999 under each other" height={p.done ? 150 : 120} answer="Nine ones: the digit sum is 9">
      {(t, done) => <>{(done ? ["10 + 100 + 1000 + … = 11 111 111 110", "− 10"] : ["9", "99", "999", "…"]).map((w, i) => <Note key={w} x={done ? 330 : 240} y={36 + i * (done ? 28 : 24)} at="end" color={INK} size={17}>{w}</Note>)}{done && <><Line d="M60 78H340" /><Note x={330} y={104} at="end" color={GOOD} size={17}>11 111 111 100</Note><Note x={200} y={136}>each number is a power of 10, minus 1</Note></>}</>}
    </Stage>
  ),
  "each-number-as-often-as-it-says": (p) => (
    <Stage {...p} label="The numbers 1, 2, 2, 3, 3, 3 in rows" height={p.done ? 196 : 120} answer="91 terms up to 13, then 9·14: 819 + 126 = 945">
      {(t, done) => <>{range(done ? 14 : 4).map((i) => range(done && i === 13 ? 9 : i + 1).map((k) => (done ? <rect key={`${i} ${k}`} x={60 + k * 15} y={8 + i * 13} width="12" height="10" rx="2" fill={i === 13 ? HOT : GOOD} fillOpacity={0.25 + i * 0.045} /> : <Note key={`${i} ${k}`} x={190 + (k - i / 2) * 28} y={28 + i * 25} color={INK} size={17}>{i + 1}</Note>)))}{done && say([["1² + 2² + … + 13²"], ["= 819", GOOD], ["100 − 91 = 9 more", HOT]], 270, 60)}</>}
    </Stage>
  ),
  "three-numbers-with-a-fixed-sum": (p) => (
    <Stage {...p} label="A strip of the length 6 in three pieces" height={p.done ? 170 : 96} answer="A, D. Equal pieces 2, 2, 2 are the limit">
      {(t, done) => <>{whole("6")}{strip([[1, "a"], [2, "b", INK], [3, "c", LINE]], { all: 6, y: 38 })}{done && <><>{strip([[2, "2"], [2, "2", INK], [2, "2", LINE]], { all: 6, y: 88 })}</><Note x={200} y={148}>1·2·3 = 6, but 2·2·2 = 8</Note></>}</>}
    </Stage>
  ),
  "slow-but-without-end": (p) => (
    <Stage {...p} label="Bars with the heights 1, ½, ⅓ and so on" height={170} answer="A, D. H₂ₙ − Hₙ tends to ln 2 = 0.69">
      {(t, done) => { const color = (n) => (!done ? HOT : n === 1 ? INK : n === 2 ? LINE : n < 5 ? GOOD : n < 9 ? HOT : GOOD); return <><Line d="M22 142H384" />{range(16).map((i) => <rect key={i} x={26 + i * 22} y={142 - 118 / (i + 1)} width="18" height={118 / (i + 1)} fill={color(i + 1)} fillOpacity="0.35" stroke={color(i + 1)} strokeWidth="1.5" />)}{done ? <>{[[3, 4, "> ½", GOOD], [5, 8, "> ½", HOT], [9, 16, "> ½", GOOD]].map(([a, b, w, c]) => <Note key={a} x={26 + ((a + b) / 2 - 1) * 22 + 9} y={92} color={c}>{w}</Note>)}{[1, 2, 4, 8, 16].map((n) => <Note key={n} x={35 + (n - 1) * 22} y={160} size={13}>{n}</Note>)}</> : ["1", "½", "⅓", "¼"].map((w, i) => <Note key={w} x={35 + i * 22} y={160} size={13}>{w}</Note>)}</>; }}
    </Stage>
  ),
  "growing-numbers-shrinking-powers": (p) => { const sums = [0]; range(9).forEach((i) => sums.push(sums.at(-1) + ((i + 1) * (i + 2)) / 3 ** (i + 1))); return (
    <Stage {...p} label="The sums of the first terms as bars" height={176} answer="2/(3·(1 − ⅓)³) = 9/4 = 2.25">
      {(t, done) => <><Bars x={40} y={148} w={26} gap={10} k={52} list={range(8).map((i) => [done || i < 2 ? sums[i + 1] : 0, i + 1, HOT, (done && i < 3) || i < 2 ? sums[i + 1].toFixed(2) : undefined])} base={298} />{done && <><Line d="M32 31H344" color={GOOD} dash /><Note x={348} y={36} at="start" color={GOOD}>2.25</Note></>}</>}
    </Stage>
  ); },
  "very-close-to-one": (p) => (
    <Stage {...p} label="A strip of the length 1 with the pieces ½ and ⅓" height={p.done ? 166 : 110} answer="Gap 1/3 263 442 after five terms">
      {(t, done) => <>{whole("1")}{strip(done ? [[1 / 2, "1/2"], [1 / 3, "1/3", GOOD], [1 / 7, "1/7"], [1 / 43, "", GOOD]] : [[1 / 2, "1/2"], [1 / 3, "1/3", GOOD]], { all: 1 })}<rect x="30" y="40" width="340" height="34" stroke={LINE} strokeWidth="1.6" />{done && <Rows x={[46, 110]} y={98} step={22} size={14} rows={[["gap", "1/2, 1/6, 1/42, 1/1806, 1/3 263 442"], ["rule", "the gap is 1/(next number − 1)"]]} />}</>}
    </Stage>
  ),
  "slower-and-slower": (p) => { const a = [1]; range(99).forEach(() => a.push(a.at(-1) + 1 / a.at(-1))); return <Plot {...p} label="The first terms as points" x={[0, 108]} y={[0, 16]} names={["n", "a"]} xt={[50, 100]} yt={p.done ? [14, 1] : [1, 2]} dots={p.done ? [] : a.slice(0, 2).map((v, i) => [i + 1, v, "", 0, 0, "start", HOT])} answer="a² grows by a little more than 2: √199 = 14.1" then={{ curves: [[a.map((v, i) => [i + 1, v]), {}], [(n) => Math.sqrt(2 * n - 1), { from: 1, to: 100, color: LINE, dash: true }]], dots: [[100, a[99], "14.21", -8, -8, "end", GOOD]] }} />; },
};

import { Arrow, Dot, Line, Note } from "../kit";
import { Bars, Cells, Folk, Numbers, Plane, Round } from "../maths";
import { Chain } from "../organic";
import { Plot, Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, choose, rad, range } from "../math";

const say = (list, x = 240, y = 60, step = 26) => list.map(([w, color], i) => <Note key={w} x={x} y={y + i * step} at="start" color={color}>{w}</Note>);
const rows = (list, done, x, y = 34, step = 27, on) => <Rows x={x} y={y} step={step} size={15} on={on} rows={list.map((row) => (done ? row : row.slice(0, 2)))} />;
/** Coefficients as bars. Negative ones hang down. */
const coefs = (list, { x = 40, y = 150, w = 26, gap = 6, k, on = () => HOT, over, under = (i) => i }) => <g><Line d={`M${x - 8} ${y}H${x + list.length * (w + gap) + 2}`} />{list.map((v, i) => { const h = Math.abs(v) * k; return <g key={i}><rect x={x + i * (w + gap)} y={v < 0 ? y : y - h} width={w} height={h} fill={on(i)} fillOpacity="0.32" stroke={on(i)} strokeWidth="1.6" />{over?.(i) !== undefined && <Note x={x + i * (w + gap) + w / 2} y={v < 0 ? y + h + 15 : y - h - 6} size={12} color={INK}>{String(over(i)).replace("-", "−")}</Note>}{under && v >= 0 && <Note x={x + i * (w + gap) + w / 2} y={y + 17} size={12}>{under(i)}</Note>}</g>; })}</g>;
/** Pascal's triangle from row `from` to row `to`. `on` gives the colour of (n, k). */
const pascal = ({ x = 200, y = 26, from = 0, to, w = 40, h = 24, on, size = 14, show = () => true }) => range(to - from + 1).flatMap((i) => range(from + i + 1).map((k) => { const n = from + i; return show(n, k) && <Note key={`${n} ${k}`} x={x + (k - n / 2) * w} y={y + i * h} size={size} color={on?.(n, k) || LINE}>{choose(n, k)}</Note>; }));

export default {
  "right-in-the-middle": (p) => (
    <Stage {...p} label="The terms of the expansion in a row" height={100} answer="21 terms: 10 before it, 10 after it">
      {(t, done) => <>{range(21).map((i) => <rect key={i} x={20 + i * 17.4} y="28" width="13" height="32" rx="3" stroke={done && i === 10 ? GOOD : LINE} strokeWidth="1.8" fill={done ? (i === 10 ? GOOD : HOT) : "none"} fillOpacity={i === 10 ? 0.6 : 0.2} />)}{done ? <><Note x={104} y={84} color={HOT}>10</Note><Note x={200} y={84} color={GOOD}>11th</Note><Note x={296} y={84} color={HOT}>10</Note></> : <><Note x={26} y={84}>a²⁰</Note><Note x={374} y={84}>b²⁰</Note></>}</>}
    </Stage>
  ),
  "the-sign-of-the-fourth-term": (p) => (
    <Stage {...p} label="Places for the coefficients" height={186} answer="C(6, 3)·(−2)³ = 20·(−8) = −160">
      {(t, done) => <>{done ? coefs([1, -12, 60, -160, 240, -192, 64], { x: 70, y: 102, w: 32, k: 0.33, on: (i) => (i === 3 ? GOOD : LINE), over: (i) => [1, -12, 60, -160, 240, -192, 64][i], under: null }) : range(7).map((i) => <g key={i}><rect x={70 + i * 38} y="86" width="32" height="32" rx="4" stroke={i === 3 ? HOT : LINE} strokeWidth="2" /><Note x={86 + i * 38} y={140}>{["x⁶", "x⁵", "x⁴", "x³", "x²", "x", "1"][i]}</Note></g>)}</>}
    </Stage>
  ),
  "only-the-even-powers": (p) => (
    <Stage {...p} label="The coefficients of x⁰ to x⁵ as bars" height={p.done ? 176 : 76} answer="(3⁵ + (−1)⁵)/2 = 242/2 = 121">
      {(t, done) => (done ? <>{coefs([1, 10, 40, 80, 80, 32], { x: 50, y: 144, w: 36, k: 1.3, on: (i) => (i % 2 ? LINE : GOOD), over: (i) => [1, 10, 40, 80, 80, 32][i], under: (i) => `x${["⁰", "¹", "²", "³", "⁴", "⁵"][i]}` })}{say([["x = 1: 3⁵"], ["x = −1: −1"]], 314, 60)}</> : coefs(range(6).map(() => 1), { x: 80, y: 40, w: 36, k: 1, on: (i) => (i % 2 ? LINE : HOT), under: (i) => `x${["⁰", "¹", "²", "³", "⁴", "⁵"][i]}` }))}
    </Stage>
  ),
  "does-a-constant-term-exist": (p) => (
    <Stage {...p} label="The numbers 1 to 50" height={156} answer="3n = 5r: n must be a multiple of 5">
      {(t, done) => <Cells x={50} y={14} rows={5} cols={10} s={[30, 26]} words={(i, j) => i * 10 + j + 1} fill={(i, j) => done && (j + 1) % 5 === 0 && GOOD} color={(i, j) => (done && (j + 1) % 5 ? LINE : INK)} />}
    </Stage>
  ),
  "two-brackets": (p) => (
    <Stage {...p} label="The coefficients of the two brackets" height={p.done ? 130 : 110} answer="15·1 − 20·2 + 15·1 = −10">
      {(t, done) => <>{[1, 6, 15, 20, 15, 6, 1].map((v, i) => <Note key={i} x={92 + i * 42} y={36} color={done && i > 1 && i < 5 ? HOT : INK} size={17}>{v}</Note>)}{(done ? [1, -2, 1] : [1, -2, 1]).map((v, i) => <Note key={i} x={92 + (i + (done ? 2 : 0)) * 42} y={74} color={done ? GOOD : INK} size={17}>{String(v).replace("-", "−")}</Note>)}{done && [2, 3, 4].map((i) => <g key={i}><Line d={`M${92 + i * 42} 44v12`} color={GOOD} /><Note x={92 + i * 42} y={108} color={GOOD}>{[15, "−40", 15][i - 2]}</Note></g>)}<Note x={20} y={36} at="start" size={12}>(1 + x)⁶</Note><Note x={20} y={74} at="start" size={12}>(1 − x)²</Note></>}
    </Stage>
  ),
  "the-last-two-digits": (p) => (
    <Stage {...p} label="The last two digits of the powers of 11 in a ring" seconds={5} height={186} answer="Every step adds 10: after 27 steps 71">
      {(t, done) => { const n = done ? Math.min(27, 1 + Math.floor(t * 6)) : 1; return <><Round x={130} y={92} r={70} n={10} size={15} words={range(10).map((i) => (done || i < 3 ? `${i}1`.replace(/^0/, "0") : ""))} on={(i) => i === n % 10 && (n === 27 ? GOOD : HOT)} /><Note x={130} y={98} color={INK} size={18}>11<tspan dy="-7" fontSize="12">{n}</tspan></Note>{done ? say([["11¹ = 11"], ["11² = 121"], ["11³ = 1331"]], 260, 70) : say([["11, 121, 1331, …"]], 250, 98)}</>; }}
    </Stage>
  ),
  "a-little-more-than-one": (p) => <Plot {...p} label="The line 1 + 0.01 n" x={[0, 112]} y={[0.8, 3]} zero={[0, 0.8]} names={["n", "value"]} xt={[50, 100]} low yt={[1, 2]} curves={[[(n) => 1 + 0.01 * n, { to: 106, color: LINE, name: [80, "1 + 0.01n", 4, 22] }]]} answer="1 + 1 + more than 0: about 2.70" then={{ curves: [[(n) => 1.01 ** n, { to: 106 }]], dots: [[100, 1.01 ** 100, "2.70", -10, -4, "end", GOOD], [100, 2, "", 0, 0]] }} />,
  "the-greatest-coefficient": (p) => (
    <Stage {...p} label="Places for the numbers 10 over r and 11 over r" height={p.done ? 176 : 90} answer="Even n: one middle. Odd n: two equal ones">
      {(t, done) => <>{[[10, 24, 0.44], [11, 212, 0.24]].map(([n, x, k]) => { const list = range(n + 1).map((r) => (done ? choose(n, r) : 0.01)); const top = Math.max(...list); return <g key={n}>{coefs(list, { x, y: done ? 140 : 40, w: 10, gap: 4, k, on: (i) => (done && list[i] === top ? GOOD : LINE), under: null })}<Note x={x + ((n + 1) * 14) / 2} y={done ? 164 : 64} color={INK}>{`n = ${n}`}</Note>{done && <Note x={x + ((n + 1) * 14) / 2} y={20} color={GOOD}>{top}</Note>}</g>; })}</>}
    </Stage>
  ),
  "four-terms-two-brackets": (p) => (
    <Stage {...p} label="The bracket splits into two" height={p.done ? 156 : 90} answer="15 + 90 + 15 = 120">
      {(t, done) => <><Note x={200} y={36} color={INK} size={17}>1 + x + x² + x³ = (1 + x)(1 + x²)</Note>{done ? <Rows x={[50, 150, 270]} y={74} step={26} size={15} rows={[["x⁴ from", "x⁴ · 1", "15·1 = 15"], ["", "x² · x²", "15·6 = 90"], ["", "1 · x⁴", "1·15 = 15"]]} /> : <Note x={200} y={70}>each of them to the power 6</Note>}</>}
    </Stage>
  ),
  "two-whole-numbers-behind-a-root": (p) => (
    <Stage {...p} label="The powers of 2 + √3, one after the other" height={p.done ? 130 : 110} answer="362 + 209 = 571">
      {(t, done) => <><Chain y={46} done={done} first={done ? 5 : 1} list={[["2 | 1", "power 1"], [done ? "7 | 4" : "", "2"], [done ? "26 | 15" : "", "3"], [done ? "97 | 56" : "", "4"], [done ? "362 | 209" : "", "5", true]]} size={11.5} />{done && <Note x={200} y={120}>a → 2a + 3b, b → a + 2b</Note>}</>}
    </Stage>
  ),
  "the-largest-one": (p) => { const list = range(10).map((r) => choose(9, r) * 2 ** r); return (
    <Stage {...p} label="Places for the coefficients of x⁰ to x⁹" height={p.done ? 176 : 76} answer="C(9, 6)·2⁶ = 84·64 = 5376">
      {(t, done) => <>{coefs(list.map((v) => (done ? v : 1)), { x: 32, y: done ? 150 : 40, w: 28, gap: 6, k: 0.0235, on: (i) => (done && i === 6 ? GOOD : LINE), over: (i) => (done && i > 2 ? list[i] : undefined) })}<Note x={44} y={30} at="start">{done ? "ratio 2(9 − r)/(r + 1)" : ""}</Note></>}
    </Stage>
  ); },
  "weights-that-grow": (p) => (
    <Stage {...p} label="Ten people" height={130} answer="10 captains, 2⁹ teams for each: 5120">
      {(t, done) => <>{range(10).map((i) => <Folk key={i} x={38 + i * 36} y={46} s={1.2} color={done && i === 3 ? GOOD : done && [0, 4, 7, 8].includes(i) ? HOT : LINE} />)}{done ? <><Note x={146} y={90} color={GOOD}>captain</Note><Note x={200} y={116}>the other 9: in or out</Note></> : <Note x={200} y={94}>a team and one captain in it</Note>}</>}
    </Stage>
  ),
  "six-men-eight-women": (p) => (
    <Stage {...p} label="Six men and eight women" height={130} answer="r men in, 6 − r women in: C(14, 6) = 3003">
      {(t, done) => <>{range(14).map((i) => <Folk key={i} x={32 + i * 26} y={46} s={1} color={done && [1, 4, 7, 9, 10, 13].includes(i) ? GOOD : i > 5 ? HOT : INK} />)}<Note x={97} y={84}>6 men</Note><Note x={280} y={84}>8 women</Note>{done && <Note x={200} y={114} color={GOOD}>any 6 of the 14</Note>}</>}
    </Stage>
  ),
  "what-is-left-over": (p) => { const rest = [1, 2, 4, 8, 16, 15, 13, 9]; return (
    <Stage {...p} label="The remainders of the powers of 2 in a ring" seconds={4} height={186} answer="2027 = 8·253 + 3: remainder 2³ = 8">
      {(t, done) => { const n = done ? Math.min(11, Math.floor(t * 3)) : 0; return <><Round x={130} y={92} r={70} n={8} size={16} words={rest.map((v, i) => (done || i < 4 ? v : "?"))} on={(i) => i === n % 8 && (n === 11 ? GOOD : HOT)} /><Note x={130} y={98}>·2</Note>{say(done ? [["2⁴ = 16 = −1"], ["2⁸ = 1", HOT], ["every 8 steps the same"]] : [["remainders"], ["when divided by 17"]], 244, 74)}</>; }}
    </Stage>
  ); },
  "a-stack-of-powers": (p) => (
    <Stage {...p} label="A piece of Pascal's triangle" height={176} answer="1 + 6 + 21 + 56 + 126 + 252 = 462">
      {(t, done) => <>{pascal({ x: 226, y: 24, from: 5, to: 11, w: 44, h: 23, show: (n, k) => k > 2 && k < 8 && (done || n < 7), on: (n, k) => done && (n === 11 && k === 6 ? GOOD : k === 5 && n < 11 ? HOT : undefined) })}{range(6).map((i) => <Note key={i} x={24} y={24 + i * 23} at="start" size={12}>{`(1 + x)${["⁵", "⁶", "⁷", "⁸", "⁹", "¹⁰"][i]}`}</Note>)}</>}
    </Stage>
  ),
  "one-two-three": (p) => (
    <Stage {...p} label="Three neighbouring bars with the heights 1, 2 and 3" height={166} answer="n = 3r − 1 and 2n = 5r + 3: r = 5, n = 14">
      {(t, done) => <><Bars x={110} y={132} w={46} gap={14} k={34} list={[[1, done ? "C(14, 4)" : "", LINE, done ? 1001 : 1], [2, done ? "C(14, 5)" : "", HOT, done ? 2002 : 2], [3, done ? "C(14, 6)" : "", GOOD, done ? 3003 : 3]]} size={12} /></>}
    </Stage>
  ),
  "four-letters": (p) => (
    <Stage {...p} label="Ten factors and four letters" height={120} answer="3 walls in 13 places: C(13, 3) = 286">
      {(t, done) => { let x = 46; const parts = [4, 1, 3, 2]; return done ? parts.map((v, i) => { const from = x; const dots = range(v).map((k) => <Dot key={k} x={x + k * 25} y={42} r={8} color={HOT} />); x += v * 25; const wall = i < 3 && <Line d={`M${x} 22v40`} color={INK} w={3} />; x += 25; return <g key={i}>{dots}{wall}<Note x={from + ((v - 1) * 25) / 2} y={92} color={INK} size={16}>{["a⁴", "b", "c³", "d²"][i]}</Note></g>; }) : <>{range(10).map((i) => <circle key={i} cx={86 + i * 25} cy="42" r="8" stroke={LINE} strokeWidth="2" />)}<Note x={200} y={92} color={INK} size={16}>a, b, c or d</Note></>; }}
    </Stage>
  ),
  "which-trick-for-which-sum": (p) => (
    <Stage {...p} label="Four sums" height={140} answer="P-3, Q-1, R-2, S-4">
      {(t, done) => rows([["P", "C₀ + C₁ + … + C₈", "x = 1: 2⁸ = 256"], ["Q", "C₀ − C₁ + … + C₈", "x = −1: 0"], ["R", "C₁ + C₃ + C₅ + C₇", "half: 128"], ["S", "C₀ + 2C₁ + 4C₂ + …", "x = 2: 3⁸ = 6561"]], done, [30, 60, 240], 34, 29)}
    </Stage>
  ),
  "close-to-a-whole-number": (p) => (
    <Stage {...p} label="A line from 415 to 416" height={130} answer="N = 415.846 and (√3 − 1)⁶ = 0.154: all four">
      {(t, done) => <Numbers y={74} from={done ? 414.9 : 0} to={done ? 416.1 : 1} marks={done ? [415, 416] : []}>{(at) => (done ? <><Dot x={at(415.846)} y={74} r={6} color={GOOD} /><Note x={at(415.846)} y={54} color={GOOD} at="end">N = (√3 + 1)⁶</Note><Line d={`M${at(415.846)} 84V112H${at(416)}V98`} color={HOT} /><Note x={at(415.83)} y={116} color={HOT} at="end">(√3 − 1)⁶</Note></> : <Note x={200} y={46} color={INK} size={16}>(√3 + 1)⁶ = ?</Note>)}</Numbers>}
    </Stage>
  ),
  "dividing-by-the-next-number": (p) => <Plot {...p} label="A plane for the curve (1 + x)⁷" seconds={p.done ? 4 : 0} run={p.done ? (x) => (1 + x) ** 7 : undefined} runs={[0, 1]} sweep={p.done} x={[0, 1.15]} y={[0, 135]} xt={[1]} yt={p.done ? [128] : [1]} curves={p.done ? [[(x) => (1 + x) ** 7, { to: 1 }]] : []} answer="Area from 0 to 1: (2⁸ − 1)/8 = 31.875">{(at, x, done) => <Note x={at([0.1, 90])[0]} y={at([0.1, 90])[1]} at="start" color={INK}>{done ? "(1 + x)⁷" : "∫ xʳ dx = 1/(r + 1)"}</Note>}</Plot>,
  "signs-that-change-in-pairs": (p) => (
    <Stage {...p} label="The number 1 + i at 45 degrees" seconds={5} height={196} answer="20·45° = 2·360° + 180°: −(√2)²⁰ = −1024">
      {(t, done) => <Plane y={104} k={60} reach={[2, 2, 1.3, 1.4]} names={["Re", "Im"]}>{(at) => { const n = done ? Math.min(20, 1 + Math.floor(t * 4.4)) : 1; const r = 1.35; return <><circle cx={at([0, 0])[0]} cy={at([0, 0])[1]} r={r * 60} stroke={LINE} strokeDasharray="4 5" />{range(8).map((i) => <Dot key={i} x={at([r * Math.cos(rad(45 * i)), 0])[0]} y={at([0, r * Math.sin(rad(45 * i))])[1]} r={3} color={LINE} />)}<Arrow from={at([0, 0])} to={at([r * Math.cos(rad(45 * n)), r * Math.sin(rad(45 * n))])} color={n === 20 ? GOOD : HOT} /><Note x={388} y={40} at="end" color={n === 20 ? GOOD : INK} size={16}>{done ? `(1 + i)^${n}` : "1 + i"}</Note><Note x={388} y={64} at="end">{done ? `${45 * n}°` : "45°"}</Note></>; }}</Plane>}
    </Stage>
  ),
  "every-third-one": (p) => (
    <Stage {...p} label="The places r = 0 to 9, every third one is marked" height={110} answer="1 + 84 + 84 + 1 = 170">
      {(t, done) => range(10).map((r) => <g key={r}><rect x={22 + r * 36} y="26" width="31" height="36" rx="5" stroke={r % 3 ? LINE : done ? GOOD : HOT} strokeWidth="2" fill={r % 3 ? "none" : done ? GOOD : HOT} fillOpacity="0.2" /><Note x={37.5 + r * 36} y={49} color={r % 3 ? LINE : INK} size={14}>{done ? choose(9, r) : ""}</Note><Note x={37.5 + r * 36} y={82} size={13}>{r}</Note></g>)}
    </Stage>
  ),
  "two-brackets-that-belong-together": (p) => (
    <Stage {...p} label="Eleven brackets 1 + x and ten brackets 1 − x + x²" height={p.done ? 130 : 110} answer="x¹⁶ = x·(x³)⁵: C(10, 5) = 252">
      {(t, done) => <>{range(11).map((i) => <rect key={i} x={30 + i * 31.5} y="18" width="25" height="24" rx="4" stroke={done && i === 10 ? HOT : LINE} strokeWidth="1.8" fill={done && i < 10 ? GOOD : "none"} fillOpacity="0.2" />)}{range(10).map((i) => <g key={i}><rect x={30 + i * 31.5} y="50" width="25" height="24" rx="4" stroke={LINE} strokeWidth="1.8" fill={done ? GOOD : "none"} fillOpacity="0.2" /></g>)}{done ? <><Note x={185} y={106} color={GOOD}>ten pairs: each is 1 + x³</Note><Note x={357} y={66} color={HOT} size={13}>1 + x</Note></> : <><Note x={200} y={98}>11 times 1 + x, 10 times 1 − x + x²</Note></>}</>}
    </Stage>
  ),
  "three-last-digits": (p) => (
    <Stage {...p} label="3 to the power 50 is 9 to the power 25" height={p.done ? 150 : 90} answer="250 − 1 = 249">
      {(t, done) => <><Note x={200} y={36} color={INK} size={18}>3⁵⁰ = 9²⁵ = (10 − 1)²⁵</Note>{done ? <Rows x={[70, 210]} y={72} step={26} size={15} on={(i) => i < 2} rows={[["last term", "−1"], ["25·10", "+250"], ["all others", "end with 000"]]} /> : <Note x={200} y={70}>which terms reach the last three digits?</Note>}</>}
    </Stage>
  ),
  "sums-without-the-single-terms": (p) => { const list = range(11).map((r) => choose(10, r) * 2 ** r); return (
    <Stage {...p} label="Places for the coefficients a₀ to a₁₀" height={p.done ? 176 : 76} answer="A, C, D. In B the sum is 20·3⁹">
      {(t, done) => <>{coefs(list.map((v) => (done ? v : 1)), { x: 24, y: done ? 150 : 40, w: 26, gap: 6, k: 0.0078, on: (i) => (done && i === 7 ? GOOD : LINE), over: (i) => (done && i > 3 ? list[i] : undefined) })}{done && <Note x={30} y={34} at="start" color={GOOD}>a₇ is the largest</Note>}</>}
    </Stage>
  ); },
  "one-hundred-threes": (p) => (
    <Stage {...p} label="Four statements about 3 to the power 100" height={140} answer="All four are true">
      {(t, done) => rows([["A", "last two digits", "3²⁰ ends with 01"], ["B", "number of digits", "47.71: 48 digits"], ["C", "remainder with 7", "3⁶ → 1, 3⁴ → 4"], ["D", "remainder with 16", "3⁴ = 81 → 1"]], done, [40, 70, 226], 34, 29)}
    </Stage>
  ),
  "how-many-are-odd": (p) => (
    <Stage {...p} label="Pascal's triangle" height={p.done ? 186 : 156} answer="100 = 64 + 32 + 4: 2·2·2 = 8">
      {(t, done) => (done ? range(16).flatMap((n) => range(n + 1).map((k) => <rect key={`${n} ${k}`} x={196 + (k - n / 2) * 11.5} y={6 + n * 11} width="9.5" height="9" rx="1.5" fill={(k & (n - k)) === 0 ? GOOD : LINE} fillOpacity={(k & (n - k)) === 0 ? 0.9 : 0.2} />)) : pascal({ to: 5, y: 24, h: 24, on: () => INK }))}
    </Stage>
  ),
  "all-pairs": (p) => (
    <Stage {...p} label="A table of all products with i and j from 0 to 10" height={186} answer="(2²⁰ − C(20, 10))/2 = 431 910">
      {(t, done) => <><Cells x={50} y={12} rows={11} cols={11} s={[15, 15]} fill={(i, j) => (j > i ? (done ? GOOD : HOT) : done && i === j ? INK : undefined)} opacity={0.4} />{done ? say([["all: 2¹⁰·2¹⁰ = 2²⁰"], ["diagonal: C(20, 10)", INK], ["two equal halves", GOOD]], 236, 66, 28) : say([["i < j", HOT]], 244, 92)}</>}
    </Stage>
  ),
};

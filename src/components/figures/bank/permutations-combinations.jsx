import { Dot, Line, Note } from "../kit";
import { Card, Cells, Die, Folk, Poly, Round, Slots } from "../maths";
import { Rows, Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, range, through, view } from "../math";

const say = (list, x = 240, y = 60, step = 26) => list.map(([w, color], i) => <Note key={w} x={x} y={y + i * step} at="start" color={color}>{w}</Note>);
const cards = (text, y, on, { w = 34, gap = 10, x = 200 } = {}) => text.split("").map((c, i) => <Card key={i} x={x + (i - (text.length - 1) / 2) * (w + gap)} y={y} w={w} h={44} color={on?.(c, i) || INK} edge={on?.(c, i) || LINE} size={19}>{c}</Card>);
/** Balls and walls: how many balls are in every part. */
const walls = (parts, y, { x = 200, step = 24, color = HOT } = {}) => { const n = parts.reduce((s, v) => s + v, 0) + parts.length - 1; let at = x - ((n - 1) * step) / 2; return parts.map((v, i) => <g key={i}>{range(v).map((k) => { const px = at; at += step; return <Dot key={k} x={px} y={y} r={8} color={color} />; })}{i < parts.length - 1 && (() => { const px = at; at += step; return <Line d={`M${px} ${y - 18}V${y + 18}`} color={INK} w={3} />; })()}</g>); };
const CUBE = [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]];
const SIX = ["#d9a441", "#c0453c", "#4f8fd0", "#4c9f6a", "#a77bd0", "#c9c9c9"];

export default {
  "what-to-wear": (p) => (
    <Stage {...p} label="3 shirts, 4 pairs of trousers and 2 pairs of shoes" height={146} answer="3·4·2 = 24">
      {(t, done) => { const pick = done ? [1, 2, 0] : [-1, -1, -1]; const row = (n, x, d, k) => range(n).map((i) => <path key={i} d={d} transform={`translate(${x + i * 34} 62)`} stroke={pick[k] === i ? GOOD : LINE} strokeWidth="2" fill={pick[k] === i ? GOOD : "none"} fillOpacity="0.25" />); return <>{row(3, 34, "M-6 -18L-15 -11L-11 -4L-8 -6V16H8V-6L11 -4L15 -11L6 -18Q0 -13 -6 -18Z", 0)}{row(4, 158, "M-9 -18H9L11 18H3L0 -6L-3 18H-11Z", 1)}{row(2, 318, "M-13 10V-4H-5L2 3Q13 4 13 10Z", 2)}<Note x={68} y={112} color={INK} size={17}>3</Note><Note x={209} y={112} color={INK} size={17}>4</Note><Note x={335} y={112} color={INK} size={17}>2</Note>{done && [130, 284].map((x) => <Note key={x} x={x} y={112} color={GOOD} size={17}>·</Note>)}</>; }}
    </Stage>
  ),
  "four-different-digits": (p) => (
    <Stage {...p} label="Four empty places" height={110} answer="6·5·4·3 = 360">
      {(t, done) => <Slots y={44} list={range(4).map((i) => [done ? 6 - i : "", done ? "choices" : "", done && GOOD])} />}
    </Stage>
  ),
  "one-is-fixed": (p) => (
    <Stage {...p} label="Eight students, one is marked" height={120} answer="2 more out of 7: 7·6/2 = 21">
      {(t, done) => range(8).map((i) => <g key={i}><Folk x={60 + i * 40} y={52} s={1.25} color={i === 0 ? HOT : done && (i === 3 || i === 6) ? GOOD : LINE}>{i === 0 ? "must" : ""}</Folk></g>)}
    </Stage>
  ),
  "letters-of-banana": (p) => (
    <Stage {...p} label="The letters B, A, N, A, N, A on cards" height={p.done ? 130 : 90} answer="6!/(3!·2!) = 720/12 = 60">
      {(t, done) => <>{cards("BANANA", 44, (c) => done && { A: HOT, N: GOOD }[c])}{done && <><Note x={140} y={104} color={HOT}>A three times: 3!</Note><Note x={275} y={104} color={GOOD}>N twice: 2!</Note></>}</>}
    </Stage>
  ),
  "from-diagonals-to-corners": (p) => (
    <Stage {...p} label="A polygon with six corners has nine diagonals" height={186} answer="10·7/2 = 35: ten corners">
      {(t, done) => { const n = done ? 10 : 6; const at = (i) => [140 + 76 * Math.sin((i / n) * TAU), 92 - 76 * Math.cos((i / n) * TAU)]; return <>{range(n).flatMap((i) => range(n).filter((j) => j > i + 1 && !(i === 0 && j === n - 1)).map((j) => <Line key={`${i} ${j}`} d={through([at(i), at(j)])} color={done && i === 0 ? GOOD : SOFT} w={done && i === 0 ? 2 : 1.3} />))}<Poly of={range(n).map(at)} color={HOT} />{range(n).map((i) => <Dot key={i} x={at(i)[0]} y={at(i)[1]} r={4} />)}{done ? say([["10 corners"], ["7 from each one", GOOD], ["each counted twice"]], 244, 70) : say([["6 corners:"], ["9 diagonals"]], 244, 84)}</>; }}
    </Stage>
  ),
  "even-and-no-zero-in-front": (p) => (
    <Stage {...p} label="Three places for the digits 0 to 5" height={p.done ? 176 : 110} answer="20 + 32 = 52">
      {(t, done) => (done ? <><Slots x={130} y={40} list={[["5", ""], ["4", ""], ["0", "", GOOD]]} /><Note x={250} y={46} at="start" color={GOOD}>5·4 = 20</Note><Slots x={130} y={116} list={[["4", "no 0"], ["4", ""], ["2, 4", "", HOT]]} size={16} /><Note x={250} y={122} at="start" color={HOT}>4·4·2 = 32</Note></> : <Slots y={44} list={[["", "not 0"], ["", ""], ["", "even"]]} />)}
    </Stage>
  ),
  "points-on-a-line": (p) => { const P = [[60, 150], [120, 132], [180, 114], [240, 96], [300, 78], [70, 60], [120, 30], [185, 52], [235, 160], [290, 150], [345, 130], [262, 24]]; return (
    <Stage {...p} label="12 points, 5 of them lie on one line" height={180} answer="220 − 10 = 210">
      {(t, done) => <><Line d="M40 156L320 72" dash />{done && <><Poly of={[P[1], P[7], P[9]]} color={GOOD} fill={GOOD} /><Line d={through([P[0], P[2], P[4]])} color={BAD} w={3} /></>}{P.map(([x, y], i) => <Dot key={i} x={x} y={y} r={5.5} color={i < 5 ? HOT : INK} />)}</>}
    </Stage>
  ); },
  "where-does-make-stand": (p) => (
    <Stage {...p} label="The letters M, A, K, E on cards" height={p.done ? 176 : 90} answer="18 words before M, then MAEK, MAKE: place 20">
      {(t, done) => (done ? <Rows x={[90, 200, 300]} y={36} step={28} size={16} on={(i) => i === 4} rows={[["A…", "3! = 6", "1–6"], ["E…", "3! = 6", "7–12"], ["K…", "3! = 6", "13–18"], ["MAEK", "", "19"], ["MAKE", "", "20"]]} /> : cards("MAKE", 44))}
    </Stage>
  ),
  "no-two-girls-together": (p) => (
    <Stage {...p} label="Five boys stand in a row" height={120} answer="5!·(6·5·4) = 120·120 = 14400">
      {(t, done) => <>{range(5).map((i) => <Folk key={i} x={80 + i * 60} y={56} s={1.3} />)}{range(6).map((i) => { const girl = done && [0, 2, 5].includes(i); return girl ? <Folk key={i} x={50 + i * 60} y={56} s={1.3} color={HOT} /> : done && <rect key={i} x={41 + i * 60} y="38" width="18" height="34" rx="5" stroke={GOOD} strokeWidth="1.6" strokeDasharray="3 4" />; })}<Note x={200} y={102}>{done ? "6 gaps for 3 girls" : "and three girls"}</Note></>}
    </Stage>
  ),
  "three-dice-sum-twelve": (p) => (
    <Stage {...p} label="Three dice of different sizes" height={p.done ? 166 : 100} answer="6 + 6 + 3 + 3 + 6 + 1 = 25">
      {(t, done) => (done ? [[6, 5, 1, 6], [6, 4, 2, 6], [6, 3, 3, 3], [5, 5, 2, 3], [5, 4, 3, 6], [4, 4, 4, 1]].map(([a, b, c, n], i) => { const [x, y] = [34 + (i % 2) * 196, 30 + Math.floor(i / 2) * 52]; return <g key={i}>{[a, b, c].map((v, k) => <Die key={k} x={x + k * 42} y={y} s={34} n={v} />)}<Note x={x + 116} y={y + 6} at="start" color={GOOD} size={16}>{`×${n}`}</Note></g>; }) : <><Die x={130} y={50} s={38} n={5} /><Die x={200} y={50} s={46} n={6} color={HOT} /><Die x={274} y={50} s={54} n={1} /></>)}
    </Stage>
  ),
  "two-who-do-not-get-along": (p) => (
    <Stage {...p} label="A round table with six places" height={176} answer="5! − 2·4! = 120 − 48 = 72">
      {(t, done) => <><Round x={130} y={88} r={64} n={6} size={13} table on={(i) => (i === 0 || i === (done ? 2 : 3)) && HOT} />{done ? say([["all: 5! = 120"], ["side by side: 2·4! = 48", BAD], ["apart: 72", GOOD]], 232, 64) : say([["two do not want to be"], ["neighbours", HOT]], 232, 82)}</>}
    </Stage>
  ),
  "two-round-tables": (p) => (
    <Stage {...p} label="Two round tables with four places each" height={p.done ? 190 : 166} answer="35·3!·3! = 1260">
      {(t, done) => <>{[110, 290].map((x, k) => <Round key={x} x={x} y={80} r={56} n={4} size={13} table on={() => done && (k ? HOT : GOOD)} />)}{done && <><Note x={200} y={174} color={INK}>70/2 = 35 ways to divide, 3! round each table</Note></>}</>}
    </Stage>
  ),
  "round-the-building-site": (p) => { const n = range(5).map(() => []); range(5).forEach((j) => range(6).forEach((i) => { n[j][i] = i === 2 && j === 2 ? 0 : i + j === 0 ? 1 : (n[j][i - 1] ?? 0) + (n[j - 1]?.[i] ?? 0); })); const at = (i, j) => [70 + i * 50, 166 - j * 36]; return (
    <Stage {...p} label="A grid from 0, 0 to 5, 4. The point 2, 2 is closed" seconds={4} height={190} answer="126 − 6·10 = 66">
      {(t, done) => <><Line d={range(6).map((i) => `M${at(i, 0)}L${at(i, 4)}`).join("") + range(5).map((j) => `M${at(0, j)}L${at(5, j)}`).join("")} color={SOFT} w={1.8} />{done && range(30).map((k) => { const [i, j] = [k % 6, Math.floor(k / 6)]; return i + j <= t * 2.8 && !(i === 2 && j === 2) && <g key={k}><circle cx={at(i, j)[0]} cy={at(i, j)[1]} r="12" fill="var(--stage)" /><Note x={at(i, j)[0]} y={at(i, j)[1] + 5} color={i === 5 && j === 4 ? GOOD : INK} size={i === 5 && j === 4 ? 17 : 14}>{n[j][i]}</Note></g>; })}{!done && <><Dot x={at(0, 0)[0]} y={at(0, 0)[1]} r={6} color={HOT} /><Dot x={at(5, 4)[0]} y={at(5, 4)[1]} r={6} color={HOT} /></>}<rect x={at(2, 2)[0] - 10} y={at(2, 2)[1] - 10} width="20" height="20" rx="3" fill="var(--stage)" stroke={BAD} strokeWidth="2.2" /><Line d={`M${at(2, 2)[0] - 5} ${at(2, 2)[1] - 5}l10 10M${at(2, 2)[0] + 5} ${at(2, 2)[1] - 5}l-10 10`} color={BAD} /></>}
    </Stage>
  ); },
  "adding-them-all": (p) => (
    <Stage {...p} label="The 24 numbers under each other" height={176} answer="60·1111 = 66 660">
      {(t, done) => <>{["1234", "1243", "1324", "…", "4321"].map((w, i) => (w === "…" ? <Note key={w} x={118} y={24 + i * 23}>…</Note> : w.split("").map((c, k) => <Note key={`${w}${k}`} x={70 + k * 32} y={28 + i * 23} color={INK} size={17}>{c}</Note>)))}<Line d="M50 130H190" />{done && range(4).map((k) => <Note key={k} x={70 + k * 32} y={154} color={GOOD} size={16}>60</Note>)}{done ? say([["in every column:"], ["6·(1 + 2 + 3 + 4) = 60", GOOD]], 222, 72) : say([["24 numbers"]], 240, 84)}</>}
    </Stage>
  ),
  "squares-inside-a-factorial": (p) => (
    <Stage {...p} label="10 factorial in prime factors" height={p.done ? 176 : 100} answer="5·3·2·1 = 30">
      {(t, done) => (done ? [["2⁸", 9], ["3⁴", 5], ["5²", 3], ["7", 2]].map(([w, n], i) => <g key={w}><Note x={60} y={36 + i * 38} color={INK} size={18}>{w}</Note>{range(n).map((k) => <g key={k}><circle cx={104 + k * 26} cy={30 + i * 38} r="11" stroke={k % 2 ? SOFT : GOOD} strokeWidth="2" /><Note x={104 + k * 26} y={35 + i * 38} color={k % 2 ? LINE : GOOD} size={13}>{k}</Note></g>)}<Note x={356} y={36 + i * 38} color={GOOD} size={17}>{Math.ceil(n / 2)}</Note></g>) : <><Note x={200} y={46} color={INK} size={20}>10! = 2 · 3 · 4 · … · 10</Note><Note x={200} y={76}>which powers are even?</Note></>)}
    </Stage>
  ),
  "three-parcels-without-names": (p) => (
    <Stage {...p} label="Six books and three equal parcels" height={156} answer="15·6·1 = 90, divided by 3! = 15">
      {(t, done) => <>{range(3).map((i) => <g key={i}><rect x={62 + i * 100} y="76" width="76" height="62" rx="4" stroke={LINE} strokeWidth="2" /><Line d={`M${62 + i * 100} 92h76M${100 + i * 100} 76v62`} w={1.3} /></g>)}{range(6).map((i) => { const [x, y] = done ? [82 + Math.floor(i / 2) * 100 + (i % 2) * 20, 104] : [90 + i * 42, 16]; return <g key={i}><rect x={x} y={y} width="16" height="30" rx="2" fill={HOT} fillOpacity="0.35" stroke={HOT} strokeWidth="1.8" /><Note x={x + 8} y={y + 20} color={INK} size={13}>{i + 1}</Note></g>; })}{done && <Note x={200} y={42}>the parcels have no order</Note>}</>}
    </Stage>
  ),
  "which-formula-fits": (p) => (
    <Stage {...p} label="Four questions" height={140} answer="P-4, Q-2, R-3, S-1">
      {(t, done) => <Rows x={[24, 54, 262]} y={34} step={30} size={15} rows={[["P", "4 letters, 3 boxes", done ? "3·3·3·3 = 81" : ""], ["Q", "4 alike balls, 3 boxes", done ? "C(6, 2) = 15" : ""], ["R", "3 flags of 4, in a row", done ? "4·3·2 = 24" : ""], ["S", "3 flags of 4, no order", done ? "C(4, 3) = 4" : ""]]} />}
    </Stage>
  ),
  "at-least-two-women": (p) => (
    <Stage {...p} label="Five men and four women" height={p.done ? 176 : 120} answer="60 + 20 + 1 = 81">
      {(t, done) => <>{range(9).map((i) => <Folk key={i} x={56 + i * 36} y={40} s={1.15} color={i > 4 ? HOT : LINE} />)}<Note x={128} y={80}>5 men</Note><Note x={290} y={80}>4 women</Note>{done && <Rows x={[90, 210]} y={112} step={24} rows={[["2 women, 2 men", "6·10 = 60"], ["3 women, 1 man", "4·5 = 20"], ["4 women", "1"]]} />}</>}
    </Stage>
  ),
  "rectangles-that-are-not-squares": (p) => (
    <Stage {...p} label="A board with four times six squares" height={166} answer="10·21 = 210, minus 24 + 15 + 8 + 3 = 50">
      {(t, done) => <><Cells x={60} y={20} rows={4} cols={6} s={[30, 30]} fill={(i, j) => done && i > 0 && i < 3 && j > 1 && j < 5 && GOOD} />{done && <><rect x="120" y="50" width="90" height="60" stroke={GOOD} strokeWidth="3" />{say([["2 of 5 lines: 10", GOOD], ["2 of 7 lines: 21", GOOD]], 262, 72)}</>}</>}
    </Stage>
  ),
  "four-of-ten-chairs": (p) => (
    <Stage {...p} label="Ten chairs in a row" height={120} answer="4 of the 7 gaps between 6 free chairs: 35">
      {(t, done) => range(10).map((i) => { const on = done && [1, 4, 6, 9].includes(i); return <g key={i}><path d={`M${30 + i * 36} 34V88M${30 + i * 36} 62H${52 + i * 36}V88`} stroke={on ? GOOD : LINE} strokeWidth="3" />{on && <Folk x={43 + i * 36} y={46} s={1} color={GOOD} />}</g>; })}
    </Stage>
  ),
  "first-round": (p) => (
    <Stage {...p} label="Eight chess players" height={156} answer="7·5·3·1 = 105">
      {(t, done) => range(8).map((i) => { const [x, y] = done ? [60 + Math.floor(i / 2) * 94, i % 2 ? 108 : 42] : [60 + (i % 4) * 94, i > 3 ? 108 : 42]; return <g key={i}><Folk x={x} y={y} s={1.2} color={done ? (i % 2 ? HOT : INK) : LINE} />{done && !(i % 2) && <><Line d={`M${x} ${y + 20}v24`} color={GOOD} /><Note x={x + 14} y={y + 38} at="start" color={GOOD} size={16}>{7 - i}</Note></>}</g>; })}
    </Stage>
  ),
  "digits-that-make-nine": (p) => (
    <Stage {...p} label="Nine balls and two walls for three digits" height={126} answer="2 of 11 places for the walls: 55">
      {(t, done) => (done ? <>{walls([2, 4, 3], 46, { step: 28 })}<Note x={200} y={100} color={INK} size={20}>2 | 4 | 3 → 243</Note></> : <><Slots y={46} list={[["", ""], ["", ""], ["", ""]]} /><Note x={200} y={100}>together 9</Note></>)}
    </Stage>
  ),
  "books-and-pens": (p) => (
    <Stage {...p} label="Five different books and five equal pens" height={166} answer="Books: 3⁵ = 243. Pens: C(7, 2) = 21">
      {(t, done) => <>{range(5).map((i) => <g key={i}><rect x={52 + i * 36} y="22" width="20" height="36" rx="2" fill={[HOT, INK, LINE, GOOD, BAD][i]} fillOpacity="0.35" stroke={[HOT, INK, LINE, GOOD, BAD][i]} strokeWidth="1.8" />{done && <Note x={62 + i * 36} y={78} color={GOOD}>×3</Note>}</g>)}{done ? walls([2, 1, 2], 126, { x: 134, step: 32 }) : range(5).map((i) => <path key={i} d={`M${62 + i * 36} 108v28l-3 8l-3 -8v-28z`} transform="translate(3 0)" stroke={HOT} strokeWidth="2" />)}<Note x={262} y={46} at="start">{done ? "3 choices each" : "different books"}</Note><Note x={262} y={132} at="start">{done ? "2 walls of 7 places" : "equal pens"}</Note></>}
    </Stage>
  ),
  "count-them-all": (p) => { const at = (r, k) => [200 + (k - r / 2) * 42, 14 + r * 37]; const up = (s) => range(5 - s).flatMap((r) => range(r + 1).map((k) => [at(r, k), at(r + s, k), at(r + s, k + s)])); return (
    <Stage {...p} label="A large triangle with equal sides, divided by lines into four rows of small equal triangles" seconds={5} height={176} answer="16 + 7 + 3 + 1 = 27">
      {(t, done) => { const s = done ? Math.min(4, 1 + Math.floor(t / 1.1)) : 0; const list = s ? up(s) : []; const show = s === 2 ? [...list, [at(2, 1), at(4, 1), at(4, 3)]] : list; return <>{range(4).flatMap((r) => range(r + 1).map((k) => <Poly key={`${r}${k}`} of={[at(r, k), at(r + 1, k), at(r + 1, k + 1)]} color={LINE} />))}{done && show.slice(0, s === 1 ? 10 : s === 2 ? 1 : 1).map((tri, i) => <Poly key={i} of={tri} color={GOOD} fill={GOOD} w={2.6} />)}{done && <><Note x={306} y={70} at="start">{`side ${s}`}</Note><Note x={306} y={98} at="start" color={GOOD} size={19}>{[16, 7, 3, 1][s - 1]}</Note></>}</>; }}
    </Stage>
  ); },
  "the-letters-of-orbit": (p) => (
    <Stage {...p} label="The letters O, R, B, I, T on cards" height={p.done ? 186 : 90} answer="A and C">
      {(t, done) => <>{cards("ORBIT", 40, (c) => "OI".includes(c) && HOT)}{done && <Rows x={[60, 90, 220]} y={92} step={24} size={14} on={(i) => i === 0 || i === 2} rows={[["A", "O before I", "120/2 = 60"], ["B", "side by side", "2·4! = 48, not 24"], ["C", "ends R, B or T", "3·2·3! = 36"], ["D", "R, B, T in order", "10 − 4 = 6, not 10"]]} />}</>}
    </Stage>
  ),
  "numbers-of-zeros-that-never-occur": (p) => { const z = (n) => [5, 25].reduce((s, d) => s + Math.floor(n / d), 0); const at = (n, k) => [56 + n * 2.9, 166 - k * 6]; return (
    <Stage {...p} label="The number of zeros at the end of n factorial" height={186} answer="Jumps by 2 at 25, 50, 75, 100: 5, 11, 17, 23">
      {(t, done) => <><Line d={`M56 14V166H362`} w={1.5} /><Note x={64} y={22} at="start" size={13}>zeros</Note>{[25, 50, 75, 100].map((n) => <g key={n}><Line d={`M${at(n, 0)[0]} 162v8`} w={1.5} /><Note x={at(n, 0)[0]} y={182} size={13}>{n}</Note></g>)}{done ? <>{range(20).map((i) => { const n = i * 5; return <Line key={n} d={`M${at(n, z(n))}H${at(n + 5, 0)[0]}`} color={HOT} w={2.6} />; })}<Dot x={at(100, 24)[0]} y={at(100, 24)[1]} r={4} color={HOT} />{[[25, 5], [50, 11], [75, 17], [100, 23]].map(([n, k]) => <g key={n}><Line d={`M${at(n, k)[0] - 8} ${at(n, k)[1]}h16`} color={BAD} dash /><Note x={at(n, k)[0] + 11} y={at(n, k)[1] + 5} at="start" color={BAD} size={13}>{k}</Note></g>)}</> : <Note x={210} y={80} color={INK} size={17}>10! = 3 628 800</Note>}</>}
    </Stage>
  ); },
  "a-cube-in-six-colours": (p) => (
    <Stage {...p} label="A cube with coloured faces" seconds={6} live height={176} answer="720 paintings, 24 positions: 720/24 = 30">
      {(t, done) => { const at = view({ x: done ? 130 : 200, y: 92, k: 42, turn: 25 + t * 60, tilt: 26 }); const faces = CUBE.map((f, i) => ({ f, i, near: f.reduce((s, [a, b, c]) => { const turn = ((25 + t * 60) * Math.PI) / 180; return s + (a * Math.cos(turn) + b * Math.sin(turn)) * Math.cos(0.454) + c * Math.sin(0.454); }, 0) })).sort((a, b) => a.near - b.near).slice(3); return <>{faces.map(({ f, i }) => <Poly key={i} of={f.map(at)} color="var(--stage)" fill={SIX[i]} opacity={0.85} w={2.5} />)}{done && say([["6! = 720 paintings"], ["6·4 = 24 positions", HOT], ["30 cubes", GOOD]], 236, 70)}</>; }}
    </Stage>
  ),
  "one-step-or-two": (p) => (
    <Stage {...p} label="Ten stairs" seconds={4} height={p.done ? 186 : 176} answer="1 + 9 + 21 + 10 = 41">
      {(t, done) => { const path = [0, 1, 3, 4, 6, 7, 8, 10]; const s = done ? clamp(t / 3.6) * 6.999 : 0; const i = Math.floor(s); const n = mix(path[i], path[i + 1], s - i); const at = (k) => [40 + k * 20, 164 - k * 13.5]; const hop = Math.sin((s - i) * Math.PI) * 12; return <><path d={`M20 164H50${range(10).map(() => "v-13.5h20").join("")}V164`} stroke={LINE} strokeWidth="2" />{done && path.slice(0, i + 1).map((k) => <Dot key={k} x={at(k)[0] + 4} y={at(k)[1] - 5} r={3.4} color={GOOD} />)}<Dot x={at(n)[0] + 4} y={at(n)[1] - 9 - hop} r={7} color={HOT} />{done ? <Rows x={[280, 296]} y={52} step={25} rows={[["", "0 double: 1"], ["", "1 double: 9"], ["", "2 double: 21"], ["", "3 double: 10"]]} /> : <Note x={290} y={90} at="start">10 stairs</Note>}</>; }}
    </Stage>
  ),
  "five-digits-divisible-by-three": (p) => (
    <Stage {...p} label="The digits 0 to 6 on cards" height={p.done ? 156 : 100} answer="2·120 + 5·96 = 720">
      {(t, done) => <>{cards("0123456", 42, (c) => done && "03".includes(c) && BAD)}{done ? <><Note x={200} y={98}>all seven have the sum 21, so two go that make 3, 6 or 9</Note><Note x={120} y={128} color={GOOD}>without 0: 2 pairs</Note><Note x={282} y={128} color={HOT}>with 0: 5 pairs</Note></> : <Note x={200} y={90}>five of them, sum divisible by 3</Note>}</>}
    </Stage>
  ),
  "knights-who-quarrel": (p) => (
    <Stage {...p} label="Twelve knights at a round table" height={186} answer="(12/7)·C(7, 5) = 36">
      {(t, done) => <><Round x={130} y={92} r={74} n={12} size={11} table on={(i) => done && [0, 2, 5, 7, 9].includes(i) && GOOD} />{done ? say([["5 knights and 7 free", INK], ["5 gaps of 7: 21"], ["21·12/7 = 36", GOOD]], 242, 70) : say([["choose 5,"], ["no neighbours"]], 246, 84)}</>}
    </Stage>
  ),
  "ten-sweets-four-children": (p) => (
    <Stage {...p} label="Ten sweets and four children" height={p.done ? 166 : 130} answer="A: C(13, 3) = 286. B: 84. C: 4¹⁰. D: 68">
      {(t, done) => <>{done ? walls([3, 2, 4, 1], 36, { step: 27 }) : range(10).map((i) => <Dot key={i} x={92 + i * 24} y={30} r={8} color={HOT} />)}{range(4).map((i) => <Folk key={i} x={110 + i * 60} y={88} s={1.3} />)}{done && <Note x={200} y={142}>3 walls in 13 places</Note>}</>}
    </Stage>
  ),
  "parts-of-a-set": (p) => (
    <Stage {...p} label="The numbers 1 to 8" height={p.done ? 166 : 90} answer="B, C, D. In A there are only 2⁴ = 16">
      {(t, done) => <>{range(8).map((i) => <g key={i}><rect x={42 + i * 40} y="22" width="34" height="34" rx="6" stroke={done && i === 4 ? GOOD : LINE} strokeWidth="2" fill={done && i < 4 ? HOT : "none"} fillOpacity="0.2" /><Note x={59 + i * 40} y={45} color={done && i > 4 ? LINE : INK} size={17}>{i + 1}</Note></g>)}{done && <Rows x={[60, 90]} y={88} step={23} on={(i) => i > 0} rows={[["A", "1 to 4 in or out, 5 in: 2⁴"], ["B", "half of 256: 128"], ["C", "1, 2, 3, 5, 8, … 55"], ["D", "3 places for every number: 3⁸"]]} />}</>}
    </Stage>
  ),
  "no-change-in-the-till": (p) => { const way = [1, 1, -1, 1, -1, -1, 1, -1]; const sums = [0]; way.forEach((v) => sums.push(sums.at(-1) + v)); const at = (i, k) => [56 + i * 36, 130 - k * 26]; return (
    <Stage {...p} label="The number of 50-rupee notes in the till after each person" seconds={4} height={176} answer="70 orders − 56 that fall below 0 = 14">
      {(t, done) => { const s = done ? clamp(t / 3.5) * 8 : 0; const i = Math.min(7, Math.floor(s)); return <><Line d="M44 130H394" /><Note x={397} y={122} at="end" size={13}>persons</Note><Note x={52} y={20} at="start" size={13}>50-rupee notes in the till</Note>{done ? <><Line d={through([...sums.slice(0, i + 1).map((k, j) => at(j, k)), at(s, mix(sums[i], sums[i + 1], s - i))])} color={GOOD} w={2.8} />{way.map((v, j) => <Note key={j} x={74 + j * 36} y={162} size={13} color={v > 0 ? GOOD : HOT}>{v > 0 ? "50" : "100"}</Note>)}</> : <><Line d={through([at(0, 0), at(1, 1)])} color={HOT} /><Line d={through([at(1, 1), at(2, 0)])} color={HOT} /><Note x={74} y={154} size={13}>50</Note><Note x={110} y={154} size={13}>100</Note></>}</>; }}
    </Stage>
  ); },
  "a-bracelet-of-six-beads": (p) => (
    <Stage {...p} label="A bracelet with six beads" height={p.done ? 186 : 150} answer="1 + 1 + 3 + 3 + 3 + 1 + 1 = 13">
      {(t, done) => (done ? [[[]], [[0]], [[0, 1], [0, 2], [0, 3]], [[0, 1, 2], [0, 1, 3], [0, 2, 4]], [[0, 1, 2, 3], [0, 1, 2, 4], [0, 1, 3, 4]], [[0, 1, 2, 3, 4]], [[0, 1, 2, 3, 4, 5]]].map((col, i) => col.map((black, k) => <Round key={`${i}${k}`} x={34 + i * 55.5} y={32 + k * 58} r={17} n={6} size={5} on={(b) => black.includes(b) && HOT} color={LINE} />)) : <Round x={200} y={74} r={48} n={6} size={12} on={(b) => [0, 1, 3].includes(b) && HOT} links={range(6).map((i) => [i, (i + 1) % 6])} />)}
    </Stage>
  ),
};

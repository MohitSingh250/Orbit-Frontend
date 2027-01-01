import { Arrow, Dot, Line, Note } from "../kit";
import { Bars, Box3, Card, Cells, Coin, Die, Folk, Numbers, Poly, Slots, Stretch, Urn } from "../maths";
import { Stage } from "../stage";
import { BAD, GOOD, HOT, INK, LINE, choose, clamp, mix, range, soft, view } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
const row = (x, step, draw) => range(6).map((i) => draw(i, x + i * step));
/** Points over a line of numbers; equal numbers stand on each other. */
const heap = (at, y, list, color = HOT, r = 5) => list.map((v, i) => { const low = list.slice(0, i).filter((w) => w === v).length; return <Dot key={i} x={at(v)} y={y - 9 - low * r * 2.2} r={r} color={color} />; });
/** The mark of a mean under a line. */
const pin = (x, y, words, color = GOOD, dy = 24) => <g><path d={`M${x} ${y + 2}l6 10h-12Z`} fill={color} />{words && <Note x={x} y={y + dy + 4} color={color} size={13}>{words}</Note>}</g>;
/** The 36 throws of two dice with a colour for (first, second). */
const pairs = (x, y, s, fill, words) => <><Cells x={x} y={y} rows={6} cols={6} s={[s, s]} fill={(i, j) => fill(i + 1, j + 1)} words={words} size={11} opacity={0.5} />{range(6).map((i) => <g key={i}><Note x={x - 10} y={y + (i + 0.5) * s + 4} size={12}>{i + 1}</Note><Note x={x + (i + 0.5) * s} y={y - 6} size={12}>{i + 1}</Note></g>)}</>;

export default {
  "one-number-runs-away": (p) => (
    <Stage {...p} label="The numbers 3, 5, 7, 8 and 12 on a line" seconds={3} height={150} answer="Middle stays 7, mean grows from 7 to 24.6">
      {(t, done) => { const last = done ? mix(12, 100, go(t, 0.3, 2.6)) : 12; return <Numbers y={80} from={0} to={106} marks={[0, 50, 100]}>{(at) => <>{heap(at, 80, [3, 5, 7, 8], HOT, 4)}<Dot x={at(last)} y={71} r={4} color={INK} />{done && <><Line d={`M${at(7)} 66V34`} color={HOT} /><Note x={at(7)} y={26} color={HOT} size={13}>middle 7</Note>{pin(at((23 + last) / 5), 80, `mean ${((23 + last) / 5).toFixed(1)}`, GOOD, 36)}</>}</>}</Numbers>; }}
    </Stage>
  ),
  "even-or-odd": (p) => (
    <Stage {...p} label="Five cards with the numbers 1 to 5" height={p.done ? 158 : 110} answer="1+3, 1+5, 3+5 and 2+4: 4 of 10">
      {(t, ready) => <>{range(5).map((i) => <Card key={i} x={104 + i * 48} y={ready ? 32 : 56} w={34} h={46} edge={i % 2 ? INK : HOT}>{i + 1}</Card>)}{ready && range(5).flatMap((i) => range(5).filter((j) => j > i).map((j) => [i + 1, j + 1])).map(([a, b], n) => { const even = (a + b) % 2 === 0; return <Note key={n} x={52 + (n % 5) * 74} y={88 + Math.floor(n / 5) * 28} color={even ? GOOD : LINE} size={15}>{`${a} + ${b}`}</Note>; })}</>}
    </Stage>
  ),
  "at-least-one-head": (p) => (
    <Stage {...p} label="Four coins" height={p.done ? 178 : 110} answer="Only 1 of 16 has no head: 15/16 = 0.9375">
      {(t, ready) => ready ? range(16).map((n) => { const words = range(4).map((i) => ((n >> (3 - i)) & 1 ? "T" : "H")); return <g key={n}>{words.map((w, i) => <Note key={i} x={42 + (n % 4) * 94 + i * 14} y={34 + Math.floor(n / 4) * 36} color={n === 15 ? BAD : w === "H" ? GOOD : LINE} size={15}>{w}</Note>)}{n === 15 && <rect x={31 + 3 * 94} y={34 + 3 * 36 - 19} width="66" height="27" rx="6" stroke={BAD} strokeWidth="1.8" />}</g>; }) : range(4).map((i) => <Coin key={i} x={110 + i * 60} y={56} r={22}>?</Coin>)}
    </Stage>
  ),
  "one-wrong-number": (p) => (
    <Stage {...p} label="Ten numbers with the mean 25; a card with 63 was read as 36" height={150} answer="27 too little, shared by 10: 25 + 2.7 = 27.7">
      {(t, ready) => <><Card x={70} y={52} w={46} h={54} size={20} color={ready ? LINE : INK}>36</Card><Note x={70} y={100}>read</Note><Card x={150} y={52} w={46} h={54} size={20} edge={HOT} color={HOT}>63</Card><Note x={150} y={100}>true</Note>{ready ? <><Note x={110} y={126} color={GOOD}>+27</Note><Arrow from={[200, 56]} to={[248, 56]} color={GOOD} /><Note x={224} y={44} color={GOOD}>: 10</Note><Note x={262} y={50} at="start">mean 25</Note><Note x={262} y={76} at="start" color={GOOD} size={19}>27.7</Note></> : <><Note x={232} y={50} at="start" color={INK}>10 numbers</Note><Note x={232} y={76} at="start" color={INK}>mean 25</Note></>}</>}
    </Stage>
  ),
  "from-sums-to-spread": (p) => (
    <Stage {...p} label="Ten numbers with the sum 50 and the sum of the squares 340" height={p.done ? 170 : 110} answer="34 − 5² = 9: deviation 3">
      {(t, ready) => ready ? <Numbers y={116} from={0} to={10} marks={[2, 5, 8]}>{(at) => <>{heap(at, 116, [2, 2, 2, 2, 2, 8, 8, 8, 8, 8])}<Line d={`M${at(5)} 110V40`} color={GOOD} dash />{[[5, 2], [5, 8]].map(([a, b]) => <g key={b}><Arrow from={[at(a), 30]} to={[at(b), 30]} color={GOOD} /><Note x={at((a + b) / 2)} y={22} color={GOOD}>3</Note></g>)}<Note x={at(2)} y={162} size={13}>for example</Note></>}</Numbers> : <Slots y={52} w={84} h={50} list={[["10", "how many"], ["50", "sum"], ["340", "sum of squares"]]} gap={38} size={20} />}
    </Stage>
  ),
  "what-is-already-known": (p) => (
    <Stage {...p} label="Two dice and the table of their 36 throws" height={178} answer="9 of the 18 throws with an even sum">
      {(t, ready) => <>{pairs(170, 24, 24, (a, b) => ready && (a + b) % 2 === 0 && (a % 2 ? LINE : GOOD))}<Die x={56} y={70} n="?" color={HOT} /><Die x={104} y={110} n="?" /></>}
    </Stage>
  ),
  "two-shooters": (p) => (
    <Stage {...p} label="A target and two shooters with the probabilities 0.6 and 0.5" height={172} answer="Both miss 0.4 · 0.5 = 0.2, so 0.8">
      {(t, ready) => <>{[44, 30, 16].map((r, i) => <circle key={r} cx={ready ? 76 : 240} cy="84" r={r} stroke={i === 2 ? HOT : LINE} strokeWidth="2.4" fill={i === 2 ? HOT : "none"} fillOpacity="0.3" />)}{ready ? <><Cells x={200} y={22} rows={10} cols={10} s={[12.5, 12.5]} fill={(i, j) => (j > 5 && i > 4 ? BAD : GOOD)} opacity={0.4} /><Note x={238} y={164} size={13}>first 0.6</Note><Note x={192} y={56} at="end" size={13}>second 0.5</Note><Note x={300} y={120} color={BAD} size={15} clear>0.2</Note></> : <><Folk x={70} y={50} s={1.4} color={HOT} /><Folk x={70} y={120} s={1.4} color={INK} /><Note x={94} y={54} at="start" color={HOT}>0.6</Note><Note x={94} y={124} at="start" color={INK}>0.5</Note><Arrow from={[130, 52]} to={[190, 70]} color={LINE} /><Arrow from={[130, 118]} to={[190, 98]} color={LINE} /></>}</>}
    </Stage>
  ),
  "same-mean-different-spread": (p) => (
    <Stage {...p} label="The marks 40, 50, 60 of class A and 10, 50, 90 of class B" height={176} answer="Both means 50. Deviations 8.2 and 32.7">
      {(t, ready) => [["A", [40, 50, 60], 8.165], ["B", [10, 50, 90], 32.66]].map(([name, list, s], i) => <g key={name}><Note x={20} y={50 + i * 78} color={INK}>{name}</Note><Numbers x={44} w={310} y={54 + i * 78} from={0} to={100} marks={list}>{(at) => <>{ready && <Stretch from={at(50 - s)} to={at(50 + s)} y={28 + i * 78} color={GOOD} />}{heap(at, 54 + i * 78, list, i ? INK : HOT)}</>}</Numbers></g>)}
    </Stage>
  ),
  "shift-and-stretch-the-data": (p) => (
    <Stage {...p} label="A list of numbers as points on a line" height={p.done ? 190 : 100} answer="Shifted: same. Doubled: 4 times. Both false">
      {(t, ready) => (ready ? [["x", (v) => v, HOT], ["x + 5", (v) => v + 5, INK], ["2x", (v) => 2 * v, GOOD]] : [["x", (v) => v, HOT]]).map(([name, f, color], i) => { const list = [1, 2, 4, 5].map(f); return <g key={name}><Note x={42} y={42 + i * 58} at="end" color={color}>{name}</Note><Numbers x={64} w={290} y={46 + i * 58} from={0} to={11} marks={list}>{(at) => <>{heap(at, 46 + i * 58, list, color)}{ready && <Note x={at(f(3))} y={28 + i * 58} color={color} size={13}>{["2.5", "2.5", "10"][i]}</Note>}</>}</Numbers></g>; })}
    </Stage>
  ),
  "a-test-that-is-nearly-right": (p) => (
    <Stage {...p} label="1000 people, 10 of them are ill" height={176} answer="9 of 98 alarms are right: 9.2 %">
      {(t, ready) => { const spot = (n) => `M${34 + (n % 50) * 6.7} ${20 + Math.floor(n / 50) * 6.4}h4.4v4.4h-4.4z`; const ill = range(10).map((i) => i * 50); const alarm = [...ill.slice(0, 9), ...range(1000).filter((n) => n % 50 && (n % 50) * 20 + Math.floor(n / 50) < 109 && (n % 50) * 20 + Math.floor(n / 50) >= 20)].slice(0, 98); const set = new Set([...ill, ...alarm]); return <><path d={range(1000).filter((n) => (ready ? !set.has(n) : n % 50 || n >= 500)).map(spot).join("")} fill={LINE} fillOpacity="0.45" />{ready && <path d={alarm.filter((n) => n % 50).map(spot).join("")} fill={BAD} />}<path d={ill.map(spot).join("")} fill={ready ? GOOD : HOT} /><Note x={34} y={164} at="start" color={ready ? GOOD : HOT}>{ready ? "9 ill with alarm" : "10 ill"}</Note>{ready ? <Note x={366} y={164} at="end" color={BAD}>89 healthy with alarm</Note> : <Note x={366} y={164} at="end">990 healthy</Note>}</>; }}
    </Stage>
  ),
  "which-box-was-it": (p) => (
    <Stage {...p} label="Box 1 with 3 red and 1 white ball, box 2 with 1 red and 3 white balls" height={p.done ? 164 : 130} answer="3 · 1 of 6 pairs in both boxes: ½">
      {(t, ready) => <>{[[110, [BAD, BAD, BAD, INK], "box 1"], [290, [BAD, INK, INK, INK], "box 2"]].map(([x, list, words], i) => <g key={x}><Urn x={x} y={90} list={list} cols={2} r={15}>{words}</Urn>{ready && <Note x={x} y={138} color={GOOD}>{i ? "1 · 3 = 3 of 6" : "3 · 1 = 3 of 6"}</Note>}</g>)}</>}
    </Stage>
  ),
  "three-heads-out-of-five": (p) => (
    <Stage {...p} label="Five throws of a coin that shows heads with the probability two thirds" height={p.done ? 176 : 110} answer="10 · (⅔)³ · (⅓)² = 80/243">
      {(t, ready) => ready ? <Bars x={70} y={140} w={32} gap={12} k={1.25} list={range(6).map((k) => [choose(5, k) * 2 ** k, k, k === 3 ? GOOD : HOT, choose(5, k) * 2 ** k])} /> : <>{range(5).map((i) => <Coin key={i} x={92 + i * 54} y={46} r={21}>?</Coin>)}<Note x={200} y={98} color={INK}>heads: ⅔</Note></>}
    </Stage>
  ),
  "mean-and-variance-tell-all": (p) => (
    <Stage {...p} label="The mean 6 and the deviation 2 on a line" height={p.done ? 176 : 110} answer="q = 4/6 = ⅔, p = ⅓: n = 6 · 3 = 18">
      {(t, ready) => <>{ready && range(15).map((k) => { const v = choose(18, k) * 2 ** (18 - k) / 3 ** 18; return <rect key={k} x={30 + k * 23.57 - 8} y={134 - v * 480} width="16" height={v * 480} fill={GOOD} fillOpacity="0.35" stroke={GOOD} strokeWidth="1.4" />; })}<Numbers y={ready ? 134 : 62} from={0} to={14} marks={ready ? [0, 6, 12] : [6]} name={ready ? "" : "hits"}>{(at) => !ready && <><Stretch from={at(4)} to={at(8)} y={46} color={HOT} /><Note x={at(6)} y={34} color={HOT} size={13}>√4 = 2 to both sides</Note></>}</Numbers></>}
    </Stage>
  ),
  "how-much-is-the-game-worth": (p) => (
    <Stage {...p} label="The six faces of a die with the gain of each" height={p.done ? 136 : 120} answer="(30 + 24 − 18)/6 = 6 rupees">
      {() => row(50, 60, (i, x) => <g key={i}><Die x={x} y={46} n={i + 1} s={42} color={i > 2 ? GOOD : BAD} /><Note x={x} y={94} color={i > 2 ? GOOD : BAD} size={16}>{["−6", "−6", "−6", "+12", "+12", "+30"][i]}</Note></g>)}
    </Stage>
  ),
  "no-two-at-the-ends": (p) => (
    <Stage {...p} label="Four boys and two girls in a row" seconds={6} height={p.done ? 130 : 110} answer="C(4, 2) of C(6, 2): 6/15 = 2/5">
      {(t, ready) => { const places = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]; const n = ready ? Math.min(5, Math.floor(t)) : -1; const on = n < 0 ? [0, 4] : places[n]; return <>{ready && <rect x={92} y={16} width="216" height="62" rx="8" stroke={GOOD} strokeWidth="1.8" strokeDasharray="5 5" />}{row(65, 54, (i, x) => <Folk key={i} x={x} y={48} s={1.5} color={on.includes(i) ? HOT : LINE} />)}<Note x={120} y={100} color={HOT} size={13}>girls</Note><Note x={280} y={100} size={13}>boys</Note>{ready && <Note x={200} y={116} color={GOOD}>{`${n + 1} of 6`}</Note>}</>; }}
    </Stage>
  ),
  "two-lists-become-one": (p) => (
    <Stage {...p} label="A group with the mean 4 and the variance 2 and a group with the mean 8 and the variance 6" height={p.done ? 186 : 140} answer="Mean of the variances 4, plus 2² = 8">
      {(t, ready) => <Numbers y={ready ? 150 : 104} from={0} to={12} marks={ready ? [4, 6, 8] : [4, 8]}>{(at) => <>{[[4, 2, HOT, 34], [8, 6, INK, 72], ...(ready ? [[6, 8, GOOD, 114]] : [])].map(([m, v, color, y]) => <g key={m}><Stretch from={at(m - Math.sqrt(v))} to={at(m + Math.sqrt(v))} y={y} color={color} /><Dot x={at(m)} y={y} r={5} color={color} /><Note x={at(m)} y={y - 12} color={color} size={13}>{`variance ${v}`}</Note></g>)}</>}</Numbers>}
    </Stage>
  ),
  "two-unknown-numbers": (p) => (
    <Stage {...p} label="The numbers 3, 6 and 10 on a line, the mean of all five is 6" height={p.done ? 130 : 120} answer="Sum 11, squares 69: (121 − 69)/2 = 26">
      {(t, ready) => <Numbers y={66} from={0} to={12} marks={[3, 6, 10]}>{(at) => <>{heap(at, 66, [3, 6, 10])}{pin(at(6), 86, "mean", LINE)}{ready && [3.44, 7.56].map((v) => <g key={v}><Dot x={at(v)} y={57} r={5} color={GOOD} /><Note x={at(v)} y={40} color={GOOD} size={13}>{v}</Note></g>)}</>}</Numbers>}
    </Stage>
  ),
  "first-success": (p) => (
    <Stage {...p} label="Two players throw a die in turn" height={p.done ? 176 : 130} answer="A : B = 6 : 5, so A wins with 6/11">
      {(t, ready) => ready ? <Bars x={38} y={140} w={26} gap={10} k={640} list={range(9).map((i) => [(5 / 6) ** i / 6, i % 2 ? "B" : "A", i % 2 ? LINE : GOOD])} /> : <><Folk x={110} y={56} s={1.8} color={HOT} /><Note x={110} y={106} color={HOT}>A begins</Note><Folk x={290} y={56} s={1.8} color={INK} /><Note x={290} y={106} color={INK}>B</Note><Die x={200} y={52} n={6} s={44} /><Arrow from={[140, 52]} to={[168, 52]} color={LINE} /><Arrow from={[232, 52]} to={[260, 52]} color={LINE} /></>}
    </Stage>
  ),
  "drawn-one-after-the-other": (p) => (
    <Stage {...p} label="A box with 5 red and 4 blue balls and three places for the balls that are drawn" height={150} answer="Every place is equal: 5/9 = 0.556">
      {(t, ready) => <><Urn x={90} y={112} list={[BAD, "#4f8fd0", BAD, "#4f8fd0", BAD, "#4f8fd0", BAD, "#4f8fd0", BAD]} cols={3} r={13}>5 red, 4 blue</Urn><Arrow from={[150, 64]} to={[188, 64]} color={LINE} /><Slots x={290} y={64} w={46} h={46} gap={14} list={range(3).map((i) => [ready ? "5/9" : "", `${i + 1}.`, i === 2 ? (ready ? GOOD : HOT) : undefined])} size={16} /></>}
    </Stage>
  ),
  "independent-or-not": (p) => (
    <Stage {...p} label="Two events A and B with the probabilities 0.5 and 0.4" height={176} answer="Both: 0.2 = 0.5 · 0.4. P, R and S">
      {(t, ready) => <>{[[160, 62, HOT, "A", 0.5, 108], [244, 54, INK, "B", 0.4, 292]].map(([x, r, color, name, v, nx]) => <g key={name}><circle cx={x} cy="88" r={r} stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.1" /><Note x={nx < 200 ? 84 : 312} y={44} color={color}>{`${name}: ${v}`}</Note></g>)}<rect x="40" y="14" width="320" height="150" rx="8" stroke={LINE} strokeWidth="1.6" />{ready && <><Note x={142} y={94} color={INK}>0.3</Note><Note x={207} y={94} color={GOOD}>0.2</Note><Note x={264} y={94} color={INK}>0.2</Note><Note x={334} y={148} color={INK}>0.3</Note></>}</>}
    </Stage>
  ),
  "what-does-it-do-to-the-data": (p) => (
    <Stage {...p} label="Two numbers with the mean m = 2 and the deviation s = 1" height={p.done ? 206 : 90} answer="P-3, Q-4, R-1, S-2">
      {(t, ready) => (ready ? [["P", [-6, -2], "· (−2)"], ["Q", [4, 6], "+ 3"], ["R", [1, 1, 3, 3], "twice"], ["S", [-1, 1], "− m, : s"]] : [["", [1, 3], ""]]).map(([name, list, words], i) => { const m = list.reduce((a, b) => a + b) / list.length; return <g key={name}><Note x={16} y={40 + i * 46} at="start" color={INK}>{name}</Note><Note x={38} y={40 + i * 46} at="start" size={13}>{words}</Note><Numbers x={116} w={244} y={42 + i * 46} from={-6.5} to={6.5} marks={[...new Set(list)]} size={12}>{(at) => <>{heap(at, 42 + i * 46, list, ready ? GOOD : HOT, 4)}<Line d={`M${at(m)} ${36 + i * 46}v12`} color={INK} w={2.4} /></>}</Numbers></g>; })}
    </Stage>
  ),
  "one-girl-two-girls": (p) => (
    <Stage {...p} label="A family with an older and a younger child" height={p.done ? 150 : 110} answer="A, C. With a girl: 3 cases, 1 with two girls">
      {(t, ready) => (ready ? [["G", "G"], ["G", "B"], ["B", "G"], ["B", "B"]] : [["?", "?"]]).map((kids, i, all) => { const x = all.length > 1 ? 62 + i * 92 : 200; return <g key={i}>{kids.map((w, k) => <g key={k}><Folk x={x - 17 + k * 34} y={50 + k * 5} s={k ? 1.3 : 1.6} color={w === "G" ? HOT : w === "B" ? INK : LINE} /><Note x={x - 17 + k * 34} y={94} color={w === "G" ? HOT : INK}>{w}</Note></g>)}{ready && <rect x={x - 39} y={18} width="78" height="86" rx="8" stroke={i < 3 ? GOOD : LINE} strokeWidth="1.8" strokeDasharray={i < 3 ? undefined : "4 5"} />}{ready && <Note x={x} y={126} color={i < 3 ? GOOD : LINE} size={13}>{i < 3 ? "a girl" : "no girl"}</Note>}</g>; })}
    </Stage>
  ),
  "how-long-until-all-are-there": (p) => (
    <Stage {...p} label="Three different cards" height={p.done ? 166 : 110} answer="1 + 3/2 + 3 = 5.5 packets">
      {(t, ready) => <>{[HOT, INK, GOOD].map((color, i) => <Card key={i} x={ready ? [57, 127, 268][i] : 130 + i * 70} y={ready ? 42 : 56} w={42} h={56} edge={color} color={color} size={20}>{i + 1}</Card>)}{ready && [[30, 1, HOT, "1"], [90, 1.5, INK, "3/2"], [180, 3, GOOD, "3"]].map(([x, l, color, words]) => <g key={x}><rect x={x - 3} y={94} width={l * 60 - 4} height="24" rx="4" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.8" /><Note x={x + l * 30 - 5} y={142} color={color}>{words}</Note></g>)}</>}
    </Stage>
  ),
  "the-last-seat": (p) => (
    <Stage {...p} label="The seats 1 to 100 of a plane; the first passenger sits down anywhere" height={130} answer="At the end seat 1 or seat 100 is free: ½">
      {(t, ready) => <>{range(9).map((i) => { const words = i < 4 ? i + 1 : i > 5 ? 92 + i : ""; const edge = i === 0 || i === 8; const x = 40 + i * 40; return words === "" ? i === 4 && <Note key={i} x={x + 20} y={58} size={18}>…</Note> : <g key={i}><path d={`M${x - 13} 32V60Q${x - 13} 70 ${x - 3} 70H${x + 3}Q${x + 13} 70 ${x + 13} 60V32`} stroke={ready && edge ? GOOD : LINE} strokeWidth="2.2" fill={ready && !edge ? INK : "none"} fillOpacity="0.28" /><Note x={x} y={56} color={ready && edge ? GOOD : INK} size={13}>{words}</Note></g>; })}{ready && <><Note x={40} y={96} color={GOOD}>½</Note><Note x={360} y={96} color={GOOD}>½</Note><Note x={200} y={96}>taken</Note></>}</>}
    </Stage>
  ),
  "broken-into-three": (p) => (
    <Stage {...p} label="A stick of 1 m with two breaking points x and y" height={p.done ? 190 : 90} answer="Every piece under ½: a quarter of the square">
      {(t, ready) => ready ? (() => { const at = ([x, y]) => [130 + x * 148, 166 - y * 148]; return <><Poly of={[[0, 0], [1, 0], [1, 1], [0, 1]].map(at)} />{[[[0, 0.5], [0.5, 0.5], [0.5, 1]], [[0.5, 0], [0.5, 0.5], [1, 0.5]]].map((f, i) => <Poly key={i} of={f.map(at)} color={GOOD} fill={GOOD} opacity={0.35} />)}<Note x={at([0.5, 0])[0]} y={184} size={13}>½</Note><Note x={120} y={97} at="end" size={13}>½</Note><Note x={288} y={170} at="start">x</Note><Note x={120} y={24} at="end">y</Note><Note x={300} y={92} at="start" color={GOOD}>triangle</Note></>; })() : <><Line d="M50 44H350" color={HOT} w={6} />{[[158, "x"], [262, "y"]].map(([x, w]) => <g key={w}><Line d={`M${x} 32v24`} color={INK} w={2.6} /><Note x={x} y={76} color={INK}>{w}</Note></g>)}<Note x={50} y={76}>0</Note><Note x={350} y={76}>1 m</Note></>}
    </Stage>
  ),
  "never-two-heads-together": (p) => (
    <Stage {...p} label="Eight throws of a coin" height={p.done ? 136 : 100} answer="55 of 256 rows: 0.215">
      {(t, ready) => ready ? <Slots y={60} w={36} h={38} gap={9} size={15} list={[2, 3, 5, 8, 13, 21, 34, 55].map((v, i) => [v, String(i + 1), i === 7 ? GOOD : undefined])} /> : range(8).map((i) => <Coin key={i} x={46 + i * 44} y={50} r={18}>?</Coin>)}
    </Stage>
  ),
  "one-more-ball": (p) => (
    <Stage {...p} label="A box with one unknown ball; a white ball is put in" height={p.done ? 176 : 130} answer="2 of the 3 ways to draw white leave white">
      {(t, ready) => ready ? [["#e8e8e8", "old", "#e8e8e8", GOOD], ["#e8e8e8", "new", "#e8e8e8", GOOD], ["#e8e8e8", "new", "#4a4a4a", BAD], ["#4a4a4a", "old", "#e8e8e8", LINE]].map(([drawn, words, left, color], i) => { const x = 104 + i * 76; return <g key={i} opacity={i === 3 ? 0.4 : 1}><circle cx={x} cy="30" r="14" fill={drawn} stroke={LINE} strokeWidth="1.6" /><Note x={x} y={62} size={13}>{words}</Note><path d={`M${x - 22} 82V120H${x + 22}V82`} stroke={color} strokeWidth="2.2" /><circle cx={x} cy="104" r="14" fill={left} stroke={LINE} strokeWidth="1.6" />{i === 3 && <Line d={`M${x - 24} 14L${x + 24} 122`} color={BAD} />}</g>; }).concat([<Note key="a" x={70} y={35} at="end" size={13}>drawn</Note>, <Note key="b" x={70} y={109} at="end" size={13}>left</Note>]) : <><Urn x={200} y={104} list={[LINE, INK]} cols={2} r={19} /><Note x={179.5} y={88} color={INK} size={18}>?</Note><Arrow from={[272, 30]} to={[236, 62]} color={INK} /><circle cx="288" cy="22" r="13" fill={INK} fillOpacity="0.85" /></>}
    </Stage>
  ),
  "does-one-know-about-the-other": (p) => (
    <Stage {...p} label="The table of the 36 throws of two dice" height={178} answer="Sum 7: 3 of 6 even. Sum 8: 3 of 5. A, D">
      {(t, ready) => <>{pairs(80, 24, 24, (a, b) => ready && (a + b === 7 ? HOT : a + b === 8 ? GOOD : a % 2 === 0 ? LINE : undefined))}<Note x={54} y={18} at="end" size={13}>first</Note>{ready && <><Note x={252} y={62} at="start" color={HOT}>F: sum 7</Note><Note x={252} y={90} at="start" color={GOOD}>G: sum 8</Note><Note x={252} y={118} at="start">E: grey rows</Note></>}</>}
    </Stage>
  ),
  "only-two-numbers-known": (p) => (
    <Stage {...p} label="A line with the mean 10 and the deviation 2" height={p.done ? 200 : 110} answer="All four. 20 · (100 + 4) = 2080">
      {(t, ready) => <Numbers y={ready ? 156 : 70} from={4} to={16} marks={[8, 10, 12]}>{(at) => ready ? <>{heap(at, 156, [...Array(10).fill(8), ...Array(10).fill(12)], GOOD, 5)}<Note x={at(5.6)} y={60}>for example</Note></> : <><Stretch from={at(8)} to={at(12)} y={50} color={HOT} /><Dot x={at(10)} y={50} r={5} color={HOT} /></>}</Numbers>}
    </Stage>
  ),
  "the-beetle-on-the-cube": (p) => (
    <Stage {...p} label="A cube with a beetle at the lower front corner P; Q is the corner at the other end of the diagonal through the cube" seconds={4} height={190} answer="1 · ⅔ · ⅓ = 2/9">
      {(t, ready) => { const at = view({ x: 180, y: 106, k: 96, turn: 26, tilt: 22 }); const way = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]]; const s = ready ? clamp(t / 3.4) * 3 : 0; const i = Math.min(2, Math.floor(s)); const here = at(way[i].map((v, k) => mix(v, way[i + 1][k], s - i))); return <><Box3 at={at} size={[1, 1, 1]} />{ready && range(3).map((k) => { const [a, b] = [at(way[k]), at(way[k + 1])]; return k <= s && <g key={k}><Line d={`M${a}L${k < i ? b : here}`} color={GOOD} w={4} /><Note x={(a[0] + b[0]) / 2 + [0, 12, -12][k]} y={(a[1] + b[1]) / 2 + [22, 5, -6][k]} at={["middle", "start", "end"][k]} color={GOOD} size={16}>{["1", "⅔", "⅓"][k]}</Note></g>; })}<Note x={at(way[0])[0] - 14} y={at(way[0])[1] + 8} at="end" color={INK}>P</Note><Note x={at(way[3])[0] + 12} y={at(way[3])[1]} at="start" color={INK}>Q</Note><Dot x={at(way[3])[0]} y={at(way[3])[1]} r={4.4} /><g transform={`translate(${here[0]} ${here[1]})`}><ellipse rx="8" ry="6" fill={HOT} /><path d="M-5 -5l-4 -5M0 -6v-6M5 -5l4 -5M-5 5l-4 5M0 6v6M5 5l4 5" stroke={HOT} strokeWidth="1.6" /></g></>; }}
    </Stage>
  ),
  "will-they-meet": (p) => (
    <Stage {...p} label="Asha waits 20 minutes, Bela waits 10 minutes, between 5 and 6 o'clock" height={p.done ? 190 : 130} answer="1 − (40² + 50²)/(2 · 60²) = 0.43">
      {(t, ready) => ready ? (() => { const at = ([x, y]) => [130 + x * 2.45, 164 - y * 2.45]; return <><Poly of={[[0, 0], [60, 0], [60, 60], [0, 60]].map(at)} /><Poly of={[[0, 0], [10, 0], [60, 50], [60, 60], [40, 60], [0, 20]].map(at)} color={GOOD} fill={GOOD} opacity={0.35} /><Note x={at([30, 0])[0]} y={182} size={13}>Asha arrives</Note><Note x={120} y={at([0, 42])[1]} at="end" size={13}>Bela arrives</Note><Note x={at([26, 32])[0]} y={at([0, 31])[1]} color={GOOD}>meet</Note></>; })() : <>{[["Asha", 12, 20, HOT, 46], ["Bela", 27, 10, INK, 84]].map(([name, a, l, color, y]) => <g key={name}><Note x={64} y={y + 5} at="end" color={color}>{name}</Note><Line d={`M80 ${y}H350`} w={1.6} /><Line d={`M${80 + a * 4.5} ${y}H${80 + (a + l) * 4.5}`} color={color} w={7} opacity="0.7" /><Note x={80 + (a + l / 2) * 4.5} y={y - 10} color={color} size={13}>{`${l} min`}</Note></g>)}<Note x={80} y={116} size={13}>5:00</Note><Note x={350} y={116} size={13}>6:00</Note></>}
    </Stage>
  ),
  "three-times-heads-please": (p) => (
    <Stage {...p} label="How many heads stand in a row: 0, 1, 2 or 3" height={p.done ? 168 : 130} answer="2 + 4 + 8 = 14 throws">
      {(t, ready) => <>{range(4).map((i) => { const x = 62 + i * 92; return <g key={i}><circle cx={x} cy="58" r="21" stroke={i === 3 ? GOOD : HOT} strokeWidth="2.2" fill={i === 3 ? GOOD : HOT} fillOpacity="0.12" /><Note x={x} y={64} color={INK} size={17}>{i}</Note>{i < 3 && <><Arrow from={[x + 24, 58]} to={[x + 67, 58]} color={INK} /><Note x={x + 45} y={50} color={INK} size={13}>H</Note></>}{i > 0 && i < 3 && <path d={`M${x} 82Q${x} ${92 + i * 12} ${x - 30} ${92 + i * 12}H${92}Q62 ${92 + i * 12} 62 84`} stroke={LINE} strokeWidth="1.6" />}{ready && <Note x={x} y={26} color={GOOD} size={16}>{[14, 12, 8, 0][i]}</Note>}</g>; })}<Note x={200} y={126} size={13} clear>T: back to 0</Note>{ready && <Note x={370} y={156} at="end" color={GOOD} size={13}>throws still to come on average</Note>}</>}
    </Stage>
  ),
  "the-best-of-four": (p) => (
    <Stage {...p} label="Four candidates in a random order, 1 is the best" height={p.done ? 178 : 120} answer="11 of the 24 orders: 0.458">
      {(t, ready) => { if (!ready) return range(4).map((i) => <g key={i}><Folk x={80 + i * 80} y={52} s={1.8} color={i ? INK : LINE} /><Note x={80 + i * 80} y={104}>{i ? `${i + 1}.` : "1. no"}</Note></g>); const all = range(4).flatMap((a) => range(4).flatMap((b) => range(4).flatMap((c) => range(4).filter((d) => new Set([a, b, c, d]).size === 4).map((d) => [a, b, c, d].map((v) => v + 1))))); return all.map((list, n) => { const k = list.findIndex((v, i) => i && v < list[0]); const won = k > 0 && list[k] === 1; return <g key={n}>{list.map((v, i) => <Note key={i} x={28 + (n % 6) * 63 + i * 12} y={32 + Math.floor(n / 6) * 38} color={won ? (i === k ? GOOD : INK) : i === k ? BAD : LINE} size={15}>{v}</Note>)}{won && <Line d={`M${24 + (n % 6) * 63} ${40 + Math.floor(n / 6) * 38}h44`} color={GOOD} w={2.4} />}</g>; }); }}
    </Stage>
  ),
};

import { Dot, Line, Note } from "../kit";
import { Burette, Mol, To } from "../chem";
import { hill } from "../molecule";
import { Jump, Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, clamp, mix, range, soft } from "../math";

const go = (t, a, b) => soft(clamp((t - a) / (b - a)));
/** Energy along the way of a reaction: `ways` are [points, options]. */
const way = (p, label, answer, y, ways, more = {}) => <Plot {...p} label={label} answer={answer} x={[0, 10]} y={y} names={["way", "energy"]} xt={[]} yt={[]} curves={ways.map(([points, options]) => [hill(points), options])} {...more} />;
const arrow = (at, x, from, to, words, color = GOOD, left) => { const [a, b] = [at([x, from]), at([x, to])]; return <Jump x={a[0]} from={a[1]} to={b[1]} color={color} left={left}>{words}</Jump>; };

export default {
  "twice-as-much-and-nothing-happens": (p) => (
    <Plot {...p} label="The rate against the concentration of X" x={[0, 2.4]} y={[0, 10]} names={["[X]", "rate"]} xt={[[1, "c"], [2, "2c"]]} yt={[]} answer="Zero order: the rate is always k" run={p.done ? () => 6 : undefined} runs={[1, 2]} then={{ curves: [[() => 6, { from: 0.1 }]], dots: [[1, 6]] }} />
  ),
  "one-goes-the-other-comes": (p) => (
    <Stage {...p} label="One nitrogen and three hydrogen molecules become two ammonia" height={170} answer="0.060/3·2 = 0.040">
      {(t, done) => <><Mol x={60} y={70} kind="N2" s={1.1} />{[36, 70, 104].map((y) => <Mol key={y} x={140} y={y} kind="H2" s={1.1} />)}<To x={212} y={70} w={50} />{[48, 94].map((y) => <Mol key={y} x={300} y={y} kind="NH3" s={1.1} />)}<Note x={140} y={144} color={HOT}>3 : 0.060</Note><Note x={300} y={144} color={done ? GOOD : INK}>2 : {done ? "0.040" : "?"}</Note></>}
    </Stage>
  ),
  "until-a-quarter-is-left": (p) => (
    <Plot {...p} label="A first-order reaction against the time" x={[0, 100]} y={[0, 1.08]} names={["t (min)", "share left"]} xt={p.done ? [30, 60] : []} yt={[[0.25, "¼"], [0.5, "½"], 1]} dots={[[0, 1]]} run={p.done ? (x) => 0.5 ** (x / 30) : undefined} runs={[0, 60]} answer="Two half-lives of 30 min" then={{ curves: [[(x) => 0.5 ** (x / 30)]], drop: [[30, 0.5], [60, 0.25]] }} />
  ),
  "reading-a-table-of-rates": (p) => (
    <Stage {...p} label="Three measured rates" height={176} answer="Order 1 in A, order 2 in B: 1 + 2 = 3">
      {(t, done) => <><Rows x={[70, 150, 236]} y={36} step={40} size={15} rows={[["[A]", "[B]", "rate"], ["0.1", "0.1", "0.002"], ["0.2", "0.1", "0.004"], ["0.2", "0.3", "0.036"]]} />{done && <><Note x={50} y={96} at="end" color={HOT} size={13}>·2</Note><Note x={306} y={96} at="start" color={HOT}>·2</Note><Note x={200} y={136} at="end" color={GOOD} size={13}>·3</Note><Note x={306} y={136} at="start" color={GOOD}>·9</Note></>}</>}
    </Stage>
  ),
  "nearly-all-of-it": (p) => (
    <Stage {...p} label="What is left after one half-life after the other" seconds={4} height={186} answer="1/2¹⁰ = 1/1024: ten half-lives">
      {(t, done) => { const n = done ? Math.min(11, Math.floor(t / 0.34) + 1) : 1; return <>{range(n).map((i) => <g key={i}><rect x={30 + i * 32} y={154 - 124 / 2 ** i} width="22" height={124 / 2 ** i} fill={i === 10 ? GOOD : HOT} fillOpacity="0.3" stroke={i === 10 ? GOOD : HOT} strokeWidth="1.8" /><Note x={41 + i * 32} y={174} size={13} color={i === 10 ? GOOD : undefined}>{i}</Note></g>)}{!done && <Note x={220} y={90}>halved and halved again…</Note>}</>; }}
    </Stage>
  ),
  "always-the-same-speed": (p) => (
    <Plot {...p} label="Ammonia starts at 0.50 mol/L" x={[0, 28]} y={[0, 0.56]} names={["t (min)", "mol/L"]} xt={p.done ? [12.5, 25] : []} yt={[[0.25, "0.25"], [0.5, "0.50"]]} dots={[[0, 0.5]]} run={p.done ? (x) => 0.5 - 0.02 * x : undefined} runs={[0, 12.5]} answer="0.25/0.020 = 12.5 min" then={{ curves: [[(x) => 0.5 - 0.02 * x, { from: 0, to: 25 }]], drop: [[12.5, 0.25]] }} />
  ),
  "ten-times-as-fast": (p) => { const f = (T) => Math.exp((50000 / 8.314) * (1 / 300 - 1 / T)); return (
    <Plot {...p} label="The rate against the temperature. At 300 K it is one unit" x={[290, 346]} y={[0, 12]} zero={[290, 0]} names={["T (K)", "k/k(300 K)"]} xt={p.done ? [300, 339] : [300]} yt={[1, 10]} dots={[[300, 1]]} run={p.done ? f : undefined} runs={[300, 339]} answer="1/T = 1/300 − 2.303/6014: T = 339 K" then={{ curves: [[f, { to: 342 }]], drop: [[339, 10]] }} />
  ); },
  "what-a-catalyst-cannot-do": (p) => way(p, "The energy hill of a reaction", "Both ways get the same lower hill: K stays", [0, 10], [[[[0, 4], [1.5, 4], [5, 9], [8.5, 2], [10, 2]], {}]], { then: { curves: [[hill([[0, 4], [1.5, 4], [5, 6.4], [8.5, 2], [10, 2]]), { color: GOOD, name: [5, "with catalyst", 0, 34, "middle"] }]] } }),
  "follow-the-pressure": (p) => (
    <Stage {...p} label="A at 100 mbar, after 10 min 160 mbar in total" seconds={3} height={196} answer="30 of 100 are gone: t½ = 10·ln 2/ln(1/0.7) = 19.4">
      {(t, done) => { const s = done ? go(t, 0.3, 2.6) : 0; return <><Stack x={70} y={166} w={70} k={0.86} parts={[[100, "A 100", HOT]]} />{done ? <Stack x={230} y={166} w={70} k={0.86} parts={[[100 - 30 * s, `A ${Math.round(100 - 30 * s)}`, HOT], [60 * s, "2 B 60", INK], [30 * s, "C 30", GOOD]]} /> : <Stack x={230} y={166} w={70} k={0.86} parts={[[160, "160", LINE]]} />}<Note x={105} y={186} size={13}>start</Note><Note x={265} y={186} size={13}>after 10 min</Note><To x={185} y={120} w={44} /></>; }}
    </Stage>
  ),
  "the-half-life-gives-the-order-away": (p) => (
    <Plot {...p} label="Half-life 10 min at 2 mol/L and 40 min at 1 mol/L" x={[0, 2.6]} y={[0, 52]} names={["start (mol/L)", "t½ (min)"]} xt={[1, 2]} yt={[10, 40]} dots={[[1, 40], [2, 10]]} answer="Half as much, four times as long: t½ ~ 1/a², order 3" then={{ curves: [[(a) => 40 / (a * a), { from: 0.9, to: 2.6 }]], drop: [[1, 40], [2, 10]] }} />
  ),
  "ozone-slows-itself": (p) => (
    <Stage {...p} label="Ozone splits quickly into O₂ and O, then O meets ozone slowly" height={186} answer="rate ~ [O₃]²/[O₂] = 4/2 = 2">
      {(t, done) => <><Mol x={56} y={48} kind="O3" s={1.1} /><To x={126} y={48} both w={44}>fast</To><Mol x={196} y={48} kind="O2" s={1.1} /><Note x={232} y={53}>+</Note><Mol x={262} y={48} kind="O2" s={0} /><circle cx="262" cy="48" r="10" fill={HOT} /><circle cx="56" cy="118" r="10" fill={HOT} /><Note x={82} y={123}>+</Note><Mol x={116} y={118} kind="O3" s={1.1} /><To x={184} y={118} w={44}>slow</To><Mol x={246} y={118} kind="O2" s={1.1} /><Mol x={296} y={118} kind="O2" s={1.1} /><Note x={200} y={168} color={done ? INK : undefined}>{done ? "[O] ~ [O₃]/[O₂]" : "O₃ and O₂ are both doubled"}</Note></>}
    </Stage>
  ),
  "two-ways-out": (p) => (
    <Stage {...p} label="A substance with two ways out, 20 min and 30 min" seconds={5} live height={186} answer="1/20 + 1/30 = 1/12: 12 min">
      {(t, done) => <><rect x="50" y="56" width="90" height="74" rx="6" stroke={INK} strokeWidth="2.2" fill={HOT} fillOpacity="0.2" /><Note x={95} y={99} color={INK} size={17}>A</Note>{[[34, 20, 3], [142, 30, 2]].map(([y, T, n], i) => <g key={T}><Line d={`M140 ${i ? 112 : 74}Q190 ${i ? 112 : 74} 220 ${y}H300`} color={LINE} />{range(n).map((k) => { const s = ((t * 0.3 + k / n) % 1); const x = mix(150, 300, s); return <Dot key={k} x={x} y={x > 220 ? y : mix(i ? 112 : 74, y, soft(clamp((x - 150) / 70)))} r={4} color={HOT} />; })}<Note x={312} y={y + 5} at="start" color={INK}>{T} min</Note></g>)}{done && <Note x={312} y={93} at="start" color={GOOD} size={16}>12 min</Note>}</>}
    </Stage>
  ),
  "a-lower-mountain-pass": (p) => way(p, "An energy hill, and one that is 10 kJ/mol lower", "e^(10 000/(8.314·300)) = e^4.01 = 55", [0, 10], [[[[0, 3], [1.5, 3], [5, 9], [8.5, 2], [10, 2]], {}], [[[0, 3], [1.5, 3], [5, 7], [8.5, 2], [10, 2]], { color: INK }]], { children: (at, now, done) => <><Line d={`M${at([5, 9]).join(" ")}H${at([8.2, 9])[0]}M${at([5, 7]).join(" ")}H${at([8.2, 7])[0]}`} color={LINE} dash />{arrow(at, 8, 9, 7, "10 kJ/mol", done ? GOOD : HOT)}</> }),
  "which-hill-counts": (p) => way(p, "Energy diagram: A at 0, first peak at 90, valley B at 30, second peak at 110, product C at -50 kJ/mol", "From A to the highest top: 110 kJ/mol", [-62, 122], [[[[0, 0], [1, 0], [3, 90], [4.7, 30], [6.6, 110], [9, -50], [10, -50]], {}]], { height: 216, box: [56, 26, 344, 200], names: ["", "kJ/mol"], yt: [-50, 0, 30, 90, 110], children: (at, now, done) => <>{[[0.6, 0, "A"], [4.7, 30, "B"], [9.6, -50, "C"]].map(([x, y, w]) => <Note key={w} x={at([x, y])[0]} y={at([x, y])[1] + (w === "C" ? -10 : 18)} color={INK}>{w}</Note>)}{done && <>{arrow(at, 6.6, 0, 108, "110")}</>}</> }),
  "the-slower-one-gains": (p) => { const f = (E) => (T) => (E / 8.314) * 1000 * (1 / 300 - 1 / T); return (
    <Plot {...p} label="ln k of two reactions with the same rate constant at 300 K" x={[280, 420]} y={[-3, 11]} zero={[280, -3]} names={["T (K)", "ln k"]} xt={[300, 400]} yt={[]} dots={[[300, 0, "same", -4, -12, "middle"]]} answer="e^(30 000/8.314·(1/300 − 1/400)) = e^3.0 = 20" then={{ curves: [[f(50), { color: LINE, name: [384, "50 kJ", 8, 16] }], [f(80), { name: [350, "80 kJ", -8, -8, "end"] }], [[[400, 5.01], [400, 8.02]], { color: GOOD, name: [[400, 6.5], "·20", 6, 4] }]] }} />
  ); },
  "an-ester-and-a-burette": (p) => (
    <Plot {...p} label="Used sodium hydroxide: 10 mL at the start, 20 mL after 10 min, 50 mL at the end" x={[0, 60]} y={[0, 58]} names={["t (min)", "NaOH (mL)"]} xt={p.done ? [10, 24.1] : [10]} yt={[10, 20, 30, 50]} curves={[[() => 50, { color: LINE, dash: true, w: 1.6 }]]} dots={[[0, 10], [10, 20]]} run={p.done ? (x) => 50 - 40 * 0.75 ** (x / 10) : undefined} runs={[0, 24.1]} answer="40 → 30 → 20 left: 10·ln 2/ln(4/3) = 24.1" then={{ curves: [[(x) => 50 - 40 * 0.75 ** (x / 10)]], drop: [[24.1, 30]] }}>{(at) => <Burette x={at([53, 0])[0]} y={at([0, 6])[1]} h={78} used={0.4} />}</Plot>
  ),
  "how-the-half-life-behaves": (p) => (
    <Plot {...p} label="The half-life against the starting concentration" x={[0, 3]} y={[0, 3.2]} names={["a", "t½"]} xt={[]} yt={[]} answer="P-3, Q-1, R-2, S-4" then={{ curves: [[(a) => a, { to: 2.9, name: [2.6, "zero", -6, -4, "end"] }], [() => 1, { color: INK, name: [2.95, "first", 4, 4] }], [(a) => 1 / a, { from: 0.32, color: LINE, name: [1.7, "second", 6, -6] }], [(a) => 1 / (a * a), { from: 0.565, color: GOOD, name: [0.62, "third", 8, 0] }]] }} />
  ),
  "true-for-every-reaction": (p) => way(p, "An energy hill seen from both sides", "P, Q, R. Uphill the forward way costs more", [0, 10], [[[[0, 2], [1.5, 2], [5, 9], [8.5, 5], [10, 5]], {}]], { children: (at, now, done) => done && <>{arrow(at, 1, 2, 8.9, "forward")}{arrow(at, 9, 5, 8.9, "back", INK)}<Line d={`M${at([1, 9]).join(" ")}H${at([9, 9])[0]}`} color={LINE} dash /></> }),
  "more-than-ten-degrees": (p) => { const f = (T) => 8 * Math.exp((Math.log(8) * (1 / T - 1 / 303)) / (1 / 276 - 1 / 303)); return (
    <Plot {...p} label="Milk becomes sour after 64 h at 276 K and after 8 h at 303 K" x={[270, 308]} y={[0, 74]} zero={[270, 0]} names={["T (K)", "hours"]} xt={[276, 288, 303]} yt={p.done ? [8, 24, 64] : [8, 64]} dots={[[276, 64], [303, 8]]} answer="8·8^0.53 = 24 h" then={{ curves: [[f, { from: 274 }]], drop: [[288, 24]], dots: [[288, 24, "", 0, 0, "start", GOOD]] }} />
  ); },
  "number-in-the-equation": (p) => (
    <Plot {...p} label="Concentrations against the time" x={[0, 10]} y={[0, 1.1]} names={["t", "[A]"]} xt={[]} yt={[]} dots={[[0, 1]]} answer="Zero order ends, its half-life shrinks: both false" then={{ curves: [[(x) => 1 - x / 6, { to: 6, color: GOOD, name: [2.4, "zero order", 8, -4] }], [(x) => Math.exp(-x / 3), { color: LINE, name: [7.4, "first order", 0, -8] }]], dots: [[6, 0, "end", 0, -10, "start", GOOD]] }} />
  ),
  "rise-and-fall-of-b": (p) => { const [a, b] = [(x) => Math.exp(-x), (x) => 2 * (Math.exp(-x / 2) - Math.exp(-x))]; return (
    <Plot {...p} label="Concentrations against time: A falls from 1, B rises to a maximum of 0.5 and falls again, C starts flat and rises towards 1" height={216} box={[56, 26, 340, 188]} x={[0, 8]} y={[0, 1.08]} names={["time", "mol/L"]} xt={[]} yt={[0.5, 1]} curves={[[a, { name: [0.5, "A", 10, 0] }], [b, { color: INK, name: [2.4, "B"] }], [(x) => 1 - a(x) - b(x), { color: LINE, name: [5, "C", -4, -10, "end"] }]]} answer="A and B: at the top of B both steps are equally fast" then={{ drop: [[1.386, 0.5]], dots: [[1.386, 0.5, "", 0, 0, "start", GOOD], [1.386, 0.25, "steepest", 8, 14, "start", GOOD]] }} />
  ); },
  "stop-before-b-is-used-up": (p) => { const b = (x) => 2 * (Math.exp(-x / 10) - Math.exp(-x / 5)); return (
    <Plot {...p} label="A turns into B and B into C" x={[0, 40]} y={[0, 0.62]} names={["t (min)", "[B]"]} xt={p.done ? [6.9] : []} yt={p.done ? [0.5] : []} run={p.done ? b : undefined} runs={[0, 6.93]} answer="t = ln(0.20/0.10)/(0.20 − 0.10) = 6.9 min" then={{ curves: [[b]], drop: [[6.93, 0.5]] }}>{(at, now, done) => !done && <Note x={200} y={92} color={INK} size={17}>A → B → C</Note>}</Plot>
  ); },
  "there-and-back": (p) => { const b = (x) => 0.75 * (1 - Math.exp(-0.04 * x)); return (
    <Plot {...p} label="A turns into B and back" x={[0, 100]} y={[0, 0.86]} names={["t (min)", "[B]"]} xt={p.done ? [17.3] : []} yt={p.done ? [[0.375, "half"], [0.75, "end"]] : [[0.75, "end"]]} curves={[[() => 0.75, { color: LINE, dash: true, w: 1.6 }]]} run={p.done ? b : undefined} runs={[0, 17.33]} answer="ln 2/(0.03 + 0.01) = 17.3 min" then={{ curves: [[b]], drop: [[17.33, 0.375]] }} />
  ); },
  "a-mixed-barrier": (p) => way(p, "A substance A with a hill of 60 kJ/mol on one side and of 100 kJ/mol on the other", "0.75·60 + 0.25·100 = 70 kJ/mol", [0, 116], [[[[0, 6], [2.2, 62], [4.4, 2], [5.6, 2], [7.8, 102], [10, 6]], {}]], { names: ["", ""], children: (at, now, done) => <><Note x={at([5, 0])[0]} y={at([5, 14])[1]} color={INK} size={16}>A</Note><Note x={at([2.2, 62])[0]} y={at([2.2, 62])[1] - 10} color={HOT}>60</Note><Note x={at([7.8, 102])[0]} y={at([7.8, 102])[1] - 8} color={HOT}>100</Note>{done && <><Note x={at([1.1, 0])[0] + 34} y={at([0, 12])[1]} color={GOOD}>75%</Note><Note x={at([7.8, 0])[0]} y={at([0, 12])[1]} color={GOOD}>25%</Note></>}</> }),
  "a-tablet-every-eight-hours": (p) => (
    <Plot {...p} label="A tablet of 100 mg every eight hours, half of the medicine leaves in eight hours" x={[0, 64]} y={[0, 225]} seconds={5} names={["hours", "mg"]} xt={[8, 16, 24, 40, 56]} yt={p.done ? [100, 200] : [100]} dots={[[0, 100]]} answer="x = x/2 + 100: 200 mg">
      {(at, now, done) => { const points = [[0, 100]]; if (done) { let m = 100; for (let i = 0; i < 8; i++) { for (let k = 1; k <= 8; k++) { const T = i * 8 + k; if (T <= now) points.push([T, m * 0.5 ** (k / 8)]); } if ((i + 1) * 8 <= now) { m = m / 2 + 100; points.push([(i + 1) * 8, m]); } } } return <>{done && <Line d={`M${at([0, 200]).join(" ")}H${at([64, 0])[0]}`} color={GOOD} dash />}<Line d={`M${points.map((q) => at(q).join(" ")).join("L")}`} color={HOT} w={2.4} /></>; }}
    </Plot>
  ),
  "busy-enzymes": (p) => (
    <Plot {...p} label="The rate is 40 at 2 mmol/L and 60 at 6 mmol/L" x={[0, 24]} y={[0, 90]} names={["[S]", "v"]} xt={[2, 6]} yt={p.done ? [40, 60, 80] : [40, 60]} dots={[[2, 40], [6, 60]]} answer="K = 2 and V = 80" then={{ curves: [[(s) => (80 * s) / (2 + s)], [() => 80, { color: GOOD, dash: true, name: [18, "V", 0, -7] }]] }} />
  ),
  "two-lines-in-one-plot": (p) => (
    <Plot {...p} label="ln k against 1000 K divided by T: line 1 falls from 8 at 2.0 to -4 at 3.0; line 2 falls from 4.5 at 2.0 to -0.5 at 3.0; they cross at 2.5" height={216} box={[56, 26, 340, 196]} x={[1.96, 3.04]} y={[-4.6, 9]} zero={[1.96, 0]} names={["1000 K/T", "ln k"]} xt={[[2, "2.0"], [2.5, "2.5"], [3, "3.0"]]} yt={[-4, 2, 8]} curves={[[(x) => 32 - 12 * x, { from: 2, to: 3, name: [2.12, "1"] }], [(x) => 14.5 - 5 * x, { from: 2, to: 3, color: INK, name: [2.06, "2", 0, 20] }]]} dots={[[2.5, 2]]} answer="Only A: the slopes are −12 and −5, 12/5 = 2.4" then={{ dots: [[2.5, 2, "400 K", 8, -10, "start", GOOD]] }} />
  ),
  "a-reaction-that-dislikes-heat": (p) => way(p, "The start 2 NO + O₂, and N₂O₂ that lies 52 kJ/mol lower", "−52 + 48 = −4 kJ/mol", [-140, 26], [[p.done ? [[0, 0], [1, 0], [1.9, 12], [3.4, -52], [4.2, -52], [5.8, -4], [8.4, -120], [10, -120]] : [[0, 0], [1, 0], [1.9, 12], [3.4, -52], [4.2, -52]], { to: p.done ? 10 : 4.2 }]], { zero: [0, -140], children: (at, now, done) => <><Note x={at([0, 0])[0] + 8} y={at([0, 0])[1] + 20} at="start" color={INK} size={13}>2 NO + O₂</Note><Note x={at([3.8, 0])[0]} y={at([0, -52])[1] + 20} color={INK} size={13}>N₂O₂</Note>{done && <><Line d={`M${at([1, 0]).join(" ")}H${at([8, 0])[0]}`} color={LINE} dash />{arrow(at, 5.8, -52, -6, "48", INK)}<Note x={at([6, 0])[0]} y={at([0, 6])[1]} at="start" color={GOOD}>−4</Note></>}</> }),
  "a-reaction-that-feeds-itself": (p) => { const b = (x) => 1 / (1 + 99 * Math.exp(-0.1 * x)); return (
    <Plot {...p} label="B helps to make more B, starting with 0.01 mol/L" x={[0, 90]} y={[0, 1.1]} names={["t (min)", "[B]"]} xt={p.done ? [46] : []} yt={p.done ? [0.5, 1] : [1]} dots={[[0, 0.01]]} run={p.done ? b : undefined} runs={[0, 45.95]} answer="Fastest at [A] = [B]: t = ln 99/0.1 = 46 min" then={{ curves: [[b]], drop: [[45.95, 0.5]] }} />
  ); },
  "the-catalyst-gets-tired": (p) => { const a = (x) => Math.exp(-2 * (1 - Math.exp(-0.1 * x))); return (
    <Plot {...p} label="The share that is left while the catalyst dies" x={[0, 60]} y={[0, 1.08]} names={["t (min)", "share left"]} xt={[]} yt={p.done ? [[a(400), "0.135"], 1] : [1]} dots={[[0, 1]]} run={p.done ? a : undefined} runs={[0, 60]} answer="e^(−0.20/0.10) = e^(−2) = 13.5%" then={{ curves: [[a], [() => a(400), { color: GOOD, dash: true, w: 1.6 }]] }} />
  ); },
};

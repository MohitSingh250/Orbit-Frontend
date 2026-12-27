import { Dot, Line, Note, Ring, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, grid, mix, part, range, soft, through, trace } from "../math";
import { Bow, Knot, Loop, Tile } from "./kit-maths-a";

/* 40 students. First they stand in a block, then they go into the two circles. */
const CRICKET = [112, 112, 80];
const FOOTBALL = [206, 112, 72];
const inside = ([cx, cy, r], x, y, edge) => Math.hypot(x - cx, y - cy) < r + edge;
const places = (n, middle, fits) => range(17).flatMap((i) => range(11).map((j) => [32 + i * 17 + (j % 2) * 8.5, 37 + j * 15]))
  .filter(([x, y]) => fits(x, y)).sort((a, b) => Math.hypot(a[0] - middle, a[1] - 112) - Math.hypot(b[0] - middle, b[1] - 112)).slice(0, n);
const STUDENTS = [
  ...places(10, 163, (x, y) => inside(CRICKET, x, y, -7) && inside(FOOTBALL, x, y, -7)),
  ...places(15, 80, (x, y) => inside(CRICKET, x, y, -7) && !inside(FOOTBALL, x, y, 7)),
  ...places(10, 238, (x, y) => inside(FOOTBALL, x, y, -7) && !inside(CRICKET, x, y, 7)),
];
export function TwoGames({ done }) {
  return (
    <Scene label="Two circles for the players of cricket and football. They share the students who play both." seconds={done ? 6 : 3} height={222} done={done}>
      {(t) => {
        const near = done ? 0 : 1 - soft(part(t, 0.2, 2));
        return (
          <>
            {[[CRICKET, -24, "25 play cricket", 90], [FOOTBALL, 13, "20 play football", 240]].map(([[x, y, r], away, words, place]) => <g key={words}><Ring x={x + away * near} y={y} r={r} color={INK} w={2.2} fill="var(--bg-hover)" fillOpacity="0.4" /><Note x={place + away * near} y={20}>{words}</Note></g>)}
            {!done && <>{near === 0 && <><Note x={166} y={110} color={HOT} size={17}>10</Note><Note x={166} y={127} size={13}>both</Note></>}<Note x={336} y={84}>40 students</Note><Note x={336} y={120} color={HOT} size={24}>?</Note><Note x={336} y={142} size={13}>play neither</Note></>}
            {done && range(40).map((i) => {
              const from = [308 + (i % 5) * 15, 38 + Math.floor(i / 5) * 15];
              const start = i < 10 ? 0.3 + i * 0.06 : i < 25 ? 1.7 + (i - 10) * 0.05 : 3.1 + (i - 25) * 0.06;
              const share = soft(part(t, start, start + 0.7));
              const [x, y] = i < 35 ? [0, 1].map((k) => mix(from[k], STUDENTS[i][k], share)) : from;
              return <Dot key={i} x={x} y={y} r={4.6} color={i > 34 && t > 4.4 ? GOOD : i < 35 && share > 0 ? HOT : LINE} />;
            })}
            {done && <>{t > 1.6 && <Note x={166} y={212}>10</Note>}{t > 3.1 && <Note x={70} y={212}>15</Note>}{t > 4.4 && <><Note x={250} y={212}>10</Note><Note x={338} y={170} color={GOOD} size={15}>5 play neither</Note><Note x={338} y={212} color={GOOD} size={15}>40 − 35 = 5</Note></>}</>}
          </>
        );
      }}
    </Scene>
  );
}

const PICKS = [["a", "c"], ["b", "c", "e"], ["d"], ["a", "b", "d", "e"]];
export function InOrOut({ done }) {
  return (
    <Scene label="Every letter is either in a subset or not" seconds={done ? 5.5 : 6} height={190} done={done}>
      {(t) => {
        if (!done) {
          const pick = PICKS[Math.min(3, Math.floor(t / 1.5))];
          return (
            <>
              {[..."abcde"].map((letter, i) => <g key={letter}><Tile x={88 + i * 56} y={pick.includes(letter) ? 62 : 78} w={38} color={pick.includes(letter) ? HOT : LINE} lit={pick.includes(letter) ? 0.24 : 0} size={18}>{letter}</Tile><Note x={88 + i * 56} y={118} color={pick.includes(letter) ? HOT : LINE} size={13}>{pick.includes(letter) ? "in" : "out"}</Note></g>)}
              <Note x={200} y={158} size={15} color={INK}>{`{ ${pick.join(", ")} }`}</Note><Note x={200} y={24}>one of the subsets</Note>
            </>
          );
        }
        // Every letter cuts all the parts above it in two: with it (orange) and without it
        return (
          <>
            <Note x={176} y={18} size={13}>every letter doubles the number</Note>
            {[..."abcde"].map((letter, row) => {
              const show = part(t, row * 0.9 - 0.7, row * 0.9);
              const n = 2 ** (row + 1);
              const wide = 304 / n;
              return show <= 0 ? <Note key={letter} x={14} y={47 + row * 30} color={LINE} size={16}>{letter}</Note> : (
                <g key={letter} opacity={show}>
                  <Note x={14} y={47 + row * 30} color={INK} size={16}>{letter}</Note>
                  {range(n).map((i) => <rect key={i} x={28 + i * wide + 1} y={30 + row * 30} width={wide - 2} height={24} rx="2.5" fill={i % 2 ? "var(--bg-tertiary)" : HOT} fillOpacity={i % 2 ? 1 : 0.55} stroke={i % 2 ? SOFT : HOT} strokeWidth="1" />)}
                  <Note x={364} y={47 + row * 30} color={row === 4 ? GOOD : INK} size={row === 4 ? 17 : 15}>{n}</Note>
                </g>
              );
            })}
          </>
        );
      }}
    </Scene>
  );
}
const f = (x) => 2 + 5 / (x - 1);
export function MirrorOfAGraph({ done }) {
  const at = grid(178, 122, 14);
  const branches = [[-11.6, 0.42], [1.8, 14]];
  return (
    <Scene label="The graph of (2x + 3)/(x − 1) and the line y = x" seconds={6} height={232} done={done}>
      {(t) => {
        // The point runs on the right branch and then on the left one
        const x = t < 3 ? mix(1.85, 9, soft(t / 3)) : mix(-7, 0.36, soft(part(t, 3, 6)));
        const [p, q] = [[x, f(x)], [f(x), x]];
        const shown = branches.map(([a, b], i) => (i ? [a, t < 3 ? x : b] : t < 3 ? null : [a, x])).filter(Boolean);
        return (
          <>
            <Cross at={at} box={[-12, 15, -7.4, 8.2]} />
            <Line d={through([at([-7.4, -7.4]), at([8, 8])])} dash w={1.6} /><Note x={at([8, 8])[0] + 8} y={at([0, 7.4])[1]} at="start" size={13}>y = x</Note>
            {branches.map(([a, b]) => <Line key={a} d={through(trace((s) => at([s, f(s)]), a, b, 70))} color={HOT} w={2.4} />)}
            <Note x={at([14.4, 0])[0]} y={at([0, 3.1])[1]} at="end" color={HOT}>y = f(x)</Note>
            {done && shown.map(([a, b]) => <Line key={a} d={through(trace((s) => at([f(s), s]), a, b, 70))} color={GOOD} w={2.6} />)}
            {done ? <><Line d={through([at(p), at(q)])} color={LINE} w={1.4} /><Dot x={at(q)[0]} y={at(q)[1]} r={5} color={GOOD} /></> : <Line d={through([at([x, 0]), at(p), at([0, f(x)])])} color={LINE} w={1.4} />}
            <Dot x={at(p)[0]} y={at(p)[1]} r={5} color={HOT} />
            <Note x={8} y={24} at="start" color={done ? GOOD : TEXT}>{done ? "f⁻¹(x) =" : "Which graph"}</Note><Note x={8} y={44} at="start" color={done ? GOOD : TEXT}>{done ? "(x + 3)/(x − 2)" : "leads back to x?"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

const THREE = { 1: [70, 128], 2: [200, 62], 3: [330, 128] };
export function ArrowsOfARelation({ done }) {
  return (
    <Scene label="The numbers 1, 2 and 3 with an arrow for every pair of the relation" seconds={done ? 6 : 3.4} height={212} done={done}>
      {(t) => {
        const shown = done ? 9 : (t + 0.1) / 0.6;
        const step = done ? Math.min(2, Math.floor(t / 2)) : -1;
        return (
          <>
            {[1, 2, 3].map((n, i) => shown > i && <Loop key={n} x={THREE[n][0]} y={THREE[n][1]} color={step === 0 ? GOOD : HOT} />)}
            {[[1, 2], [2, 3]].map(([a, b], i) => <Bow key={a} from={THREE[a]} to={THREE[b]} color={HOT} share={part(shown, 3 + i, 3.9 + i)} w={2.4} />)}
            {step >= 1 && <Bow from={THREE[2]} to={THREE[1]} bend={-20} color={BAD} dash />}
            {step >= 2 && <Bow from={THREE[1]} to={THREE[3]} color={BAD} dash />}
            {[1, 2, 3].map((n) => <Knot key={n} x={THREE[n][0]} y={THREE[n][1]}>{n}</Knot>)}
            {done ? <Note x={200} y={194} color={step ? BAD : GOOD} size={15}>{["1 → 1, 2 → 2, 3 → 3: reflexive", "2 → 1 is missing: not symmetric", "1 → 2 → 3, but 1 → 3 is missing: not transitive"][step]}</Note> : <Note x={200} y={194}>an arrow for each of the 5 pairs</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** Arrows from the numbers on the left to those on the right. `f` holds the place on the right for every number on the left. */
const Mapping = ({ f, n, x1 = 50, x2 = 150, y = 100, gap = 42, share = 1, color = HOT }) => {
  const left = f.map((_, i) => [x1, y + (i - (f.length - 1) / 2) * gap]);
  const right = range(n).map((i) => [x2, y + (i - (n - 1) / 2) * gap]);
  return (
    <>
      <ellipse cx={x1} cy={y} rx="26" ry={(f.length * gap) / 2 + 6} stroke={SOFT} strokeWidth="2" /><ellipse cx={x2} cy={y} rx="26" ry={(n * gap) / 2 + 6} stroke={SOFT} strokeWidth="2" />
      {f.map((to, i) => <Bow key={i} from={left[i]} to={right[to]} r={8} color={color} share={part(share, i / f.length, (i + 1) / f.length)} />)}
      {[...left, ...right].map(([px, py], i) => <Dot key={i} x={px} y={py} r={5.5} color={i < f.length ? INK : f.includes(i - f.length) || share < 1 ? INK : LINE} />)}
    </>
  );
};
const ALL = range(81).map((i) => [Math.floor(i / 27), Math.floor(i / 9) % 3, Math.floor(i / 3) % 3, i % 3]);
const EXAMPLES = [[0, 1, 2, 2], [2, 0, 0, 1], [1, 2, 0, 1]];
export function ReachAll({ done }) {
  return (
    <Scene label="Arrows from four things to three things" seconds={done ? 5 : 6} height={206} done={done}>
      {(t) => {
        const nth = Math.min(2, Math.floor(t / 2));
        if (!done) return <><Mapping f={EXAMPLES[nth]} n={3} x1={130} x2={270} y={110} share={part(t - nth * 2, 0, 1.3)} /><Note x={130} y={14} size={13}>4 elements</Note><Note x={270} y={14} size={13}>3 elements</Note></>;
        // Every cell is one of the 81 functions. Those that miss an element go out.
        const missed = [0, 1, 2].filter((k) => t > 0.9 + k * 0.9);
        const end = t > 3.8;
        return (
          <>
            {ALL.map((one, i) => {
              const out = missed.some((k) => !one.includes(k));
              return <Tile key={i} x={32 + (i % 9) * 20} y={24 + Math.floor(i / 9) * 20} w={16} color={out ? SOFT : end ? GOOD : HOT} lit={out ? 0 : 0.5} />;
            })}
            <Note x={222} y={34} at="start" color={INK}>3⁴ = 81 functions</Note>
            {missed.map((k) => <Note key={k} x={222} y={62 + k * 22} at="start">{`16 of them miss element ${k + 1}`}</Note>)}
            {end && <><Note x={222} y={132} at="start">3 were taken off twice</Note><Note x={222} y={166} at="start" color={GOOD} size={16}>81 − 48 + 3 = 36</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** The pairs (row, column) of a relation as cells of a table. */
const Pairs = ({ x, y, n, size, look }) => (
  <>
    {range(n).map((i) => <g key={i}><Note x={x + i * size} y={y - size * 0.62} size={13}>{i + 1}</Note><Note x={x - size * 0.72} y={y + i * size + 5} size={13}>{i + 1}</Note></g>)}
    {range(n * n).map((i) => {
      const { color = SOFT, lit = 0 } = look(Math.floor(i / n) + 1, (i % n) + 1);
      return <Tile key={i} x={x + (i % n) * size} y={y + Math.floor(i / n) * size} w={size - 4} color={color} lit={lit} />;
    })}
  </>
);

const FIVE = { 1: [46, 128], 2: [96, 56], 3: [146, 128], 4: [52, 186], 5: [140, 186] };
const GIVEN = [[1, 2], [2, 3], [4, 5]];
const ADDED = [[2, 1], [3, 2], [1, 3], [3, 1], [5, 4], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]];
const same = ([a, b]) => ([c, d]) => a === c && b === d;
export function CompleteTheClasses({ done }) {
  return (
    <Scene label="A relation on 1 to 5 with three pairs, as arrows and as cells of a table" seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => {
        const n = done ? Math.min(10, Math.floor((t - 0.2) / 0.5)) : 0;
        const now = ADDED.slice(0, Math.max(0, n));
        return (
          <>
            {GIVEN.map(([a, b]) => <Bow key={a} from={FIVE[a]} to={FIVE[b]} bend={-7} r={12} color={HOT} w={2.2} />)}
            {now.map(([a, b]) => (a === b ? <Loop key={`${a}${b}`} x={FIVE[a][0]} y={FIVE[a][1]} r={12} color={GOOD} turn={{ 1: -90, 2: 0, 3: 90, 4: -90, 5: 90 }[a]} /> : <Bow key={`${a}${b}`} from={FIVE[a]} to={FIVE[b]} bend={-7} r={12} color={GOOD} w={2.2} />))}
            {[1, 2, 3, 4, 5].map((k) => <Knot key={k} x={FIVE[k][0]} y={FIVE[k][1]} r={12}>{k}</Knot>)}
            <Pairs x={236} y={44} n={5} size={27} look={(r, c) => (GIVEN.some(same([r, c])) ? { color: HOT, lit: 0.6 } : now.some(same([r, c])) ? { color: GOOD, lit: 0.5 } : {})} />
            {done ? <Note x={290} y={196} color={GOOD} size={15}>{n === 10 ? "3² + 2² − 3 = 10 new pairs" : `new pairs: ${now.length}`}</Note> : <Note x={290} y={196}>3 pairs are there</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const FREE = [[1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
export function FreePairs({ done }) {
  return (
    <Scene label="A table of all pairs of the numbers 1 to 4. The pair (1, 2) is in the relation." seconds={done ? 5.5 : 0} height={196} done={done} later>
      {(t) => {
        const n = done ? Math.min(5, Math.floor((t - 1.2) / 0.7)) : -1; // How many free pairs have been looked at
        const at = FREE[n >= 0 && n < 5 ? n : -1];
        return (
          <>
            <Pairs
              x={60} y={42} n={4} size={38}
              look={(r, c) => {
                const pair = [Math.min(r, c), Math.max(r, c)];
                if (pair[0] === 1 && pair[1] === 2) return r < c || (done && t > 0.7) ? { color: HOT, lit: 0.6 } : {};
                if (r === c) return done && t > 0.3 ? { color: HOT, lit: 0.6 } : {};
                if (at && same(at)(pair)) return { color: GOOD, lit: (t * 10) % 7 < 3.5 ? 0.5 : 0.12 };
                return FREE.findIndex(same(pair)) < n ? { color: GOOD, lit: 0.28 } : {};
              }}
            />
            {done && <Line d="M41 23L193 175" color={LINE} w={1.4} dash />}
            {!done && <><Note x={222} y={60} at="start">Reflexive and symmetric,</Note><Note x={222} y={80} at="start">and (1, 2) is in it.</Note><Note x={222} y={120} at="start" color={HOT}>Which cells are still free?</Note></>}
            {done && t > 0.3 && <Note x={222} y={50} at="start" color={HOT}>orange: must be there</Note>}
            {done && n >= 0 && <><Note x={222} y={84} at="start" color={INK}>each free pair and its</Note><Note x={222} y={102} at="start" color={INK}>mirror pair: in or out</Note><Note x={222} y={140} at="start" color={GOOD} size={16}>{n < 5 ? range(n + 1).map(() => "2").join(" · ") : "2 · 2 · 2 · 2 · 2 = 32"}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const corner = (i, x, y, r) => [x + r * Math.sin((TAU * i) / 5), y - r * Math.cos((TAU * i) / 5)];
const ONE_SWAP = range(5).flatMap((a) => range(5).filter((b) => b > a).map((b) => [[a, b]]));
const TWO_SWAPS = ONE_SWAP.flatMap(([p], i) => ONE_SWAP.slice(i + 1).filter(([q]) => !q.includes(p[0]) && !q.includes(p[1])).map(([q]) => [p, q]));
export function SwapsAmongFive({ done }) {
  return (
    <Scene label="Five numbers. A function swaps some of them and leaves the others where they are." seconds={done ? 5 : 6} height={218} done={done}>
      {(t) => {
        if (!done) {
          // f is used four times: every number comes back after two steps
          const step = Math.min(3, Math.floor(t / 1.5));
          const share = soft(part(t - step * 1.5, 0.2, 1.1));
          const to = [2, 1, 0, 3, 4];
          return (
            <>
              <Line d={through([corner(0, 236, 108, 76), corner(2, 236, 108, 76)])} color={SOFT} w={2} />
              {range(5).map((i) => <Knot key={i} x={corner(i, 236, 108, 76)[0]} y={corner(i, 236, 108, 76)[1]} r={15} color={LINE}>{i + 1}</Knot>)}
              {range(5).map((i) => {
                const [a, b] = step % 2 ? [to[i], i] : [i, to[i]];
                const [p, q] = [corner(a, 236, 108, 98), corner(b, 236, 108, 98)];
                const way = a === b ? 0 : Math.sin(share * Math.PI) * (i ? 10 : -10);
                return <Dot key={i} x={mix(p[0], q[0], share) + way} y={mix(p[1], q[1], share) + way} r={5} color={a === b ? LINE : HOT} />;
              })}
              <Note x={8} y={30} at="start" color={HOT}>{["f", "f(f)", "f", "f(f)"][step]}</Note><Note x={8} y={96} at="start" size={13}>one example:</Note><Note x={8} y={114} at="start" size={13}>1 and 3 swap</Note>
            </>
          );
        }
        const rows = [[[[]], "no swap", 1, 26], [ONE_SWAP, "one swap", 10, 72], [TWO_SWAPS.slice(0, 8), "two swaps", 15, 122], [TWO_SWAPS.slice(8), "", 0, 164]];
        return (
          <>
            {rows.map(([list, words, count, y], row) => {
              const begin = [0, 0.6, 2, 3][row];
              const each = [1, 0.12, 0.12, 0.12][row];
              return (
                <g key={y}>
                  <Note x={6} y={y + 5} at="start" size={13}>{words}</Note>
                  {list.map((pairs, i) => t >= begin + i * each && (
                    <g key={i}>
                      {range(5).map((k) => <Dot key={k} x={corner(k, 94 + i * 29, y, 9.5)[0]} y={corner(k, 94 + i * 29, y, 9.5)[1]} r={pairs.some((p) => p.includes(k)) ? 2.4 : 1.8} color={pairs.some((p) => p.includes(k)) ? HOT : LINE} />)}
                      {pairs.map(([a, b]) => <Line key={a} d={through([corner(a, 94 + i * 29, y, 9.5), corner(b, 94 + i * 29, y, 9.5)])} color={HOT} w={2} />)}
                    </g>
                  ))}
                  {count > 0 && t > [0, 1.8, 4][row] && <Note x={392} y={y + 5 + (row === 2 ? 21 : 0)} at="end" color={INK} size={15}>{count}</Note>}
                </g>
              );
            })}
            {t > 4.2 && <Note x={200} y={208} color={GOOD} size={16}>1 + 10 + 15 = 26</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const RANGES = [["1 in the range", [0, 0, 0, 0], "4 · 1 = 4"], ["2 in the range", [0, 1, 0, 1], "6 · 4 = 24"], ["3 in the range", [0, 1, 2, 1], "4 · 3 = 12"], ["4 in the range", [0, 1, 2, 3], "1 · 1 = 1"]];
export function OnceIsEnough({ done }) {
  return (
    <Scene label="Four numbers. After one step the function changes nothing any more." seconds={done ? 5 : 4} height={done ? 214 : 180} done={done}>
      {(t) => {
        if (!done) {
          const to = [1, 1, 3, 3];
          const x = (i) => 80 + i * 80;
          const [one, two] = [soft(part(t, 0.4, 1.5)), part(t, 2.1, 3.2)];
          return (
            <>
              {[0, 2].map((i) => <Bow key={i} from={[x(i), 96]} to={[x(to[i]), 96]} r={16} w={2.2} />)}{[1, 3].map((i) => <Loop key={i} x={x(i)} y={96} r={16} turn={180} />)}
              {range(4).map((i) => <Knot key={i} x={x(i)} y={96} r={16}>{i + 1}</Knot>)}
              {range(4).map((i) => <Dot key={i} x={mix(x(i), x(to[i]), one) + (i % 2 ? 7 : -7)} y={66 - 6 * Math.sin(Math.PI * two)} r={5} color={HOT} />)}
              <Note x={200} y={30} color={HOT}>{t < 1.8 ? "f: every point takes its arrow" : "f again: nothing moves on"}</Note><Note x={200} y={168} size={13}>one example</Note>
            </>
          );
        }
        return (
          <>
            {RANGES.map(([words, to, count], k) => t >= k * 0.95 && (
              <g key={words}>
                <Note x={52 + k * 98} y={18} size={13}>{words}</Note>
                {to.map((goal, i) => (goal === i
                  ? <g key={i}><Loop x={62 + k * 98} y={48 + i * 32} r={6} turn={90} color={GOOD} /><Dot x={62 + k * 98} y={48 + i * 32} r={6} color={GOOD} /></g>
                  : <g key={i}><Bow from={[30 + k * 98, 48 + i * 32]} to={[62 + k * 98, 48 + goal * 32]} r={7} color={HOT} w={1.8} /><Dot x={30 + k * 98} y={48 + i * 32} r={5} color={HOT} /></g>))}
                <Note x={52 + k * 98} y={180} color={INK}>{count}</Note>
              </g>
            ))}
            {t > 3.6 && <Note x={200} y={207} color={GOOD} size={16}>4 + 24 + 12 + 1 = 41</Note>}
          </>
        );
      }}
    </Scene>
  );
}

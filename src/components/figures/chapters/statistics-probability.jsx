import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, part, range, soft } from "../math";

const Box = ({ x, y, w, h, color = LINE, fill = "none", share = 0.25, line = 1.4 }) => <rect x={x} y={y} width={w} height={h} stroke={color} strokeWidth={line} fill={fill} fillOpacity={share} />;

/* The dots of a die, by its number. */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const Die = ({ x, y, n, size = 38, color = INK }) => (
  <g>
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size / 6} fill="var(--bg-tertiary)" stroke={color} strokeWidth="2" />
    {PIPS[n].map(([a, b]) => <Dot key={`${a}${b}`} x={x + (a * size) / 3.8} y={y + (b * size) / 3.8} r={size / 11} color={color} />)}
  </g>
);

const THROWS = [[2, 3], [5, 1], [6, 4], [1, 1], [3, 5], [4, 2], [6, 6], [2, 6]];
export function TwoDice({ done }) {
  const [left, top, cell] = [52, 36, 25];
  return (
    <Scene label="Two dice and the table of all 36 pairs" seconds={done ? 5 : 8} height={200} done={done}>
      {(t) => {
        const good = done ? clamp(Math.floor((t - 0.3) / 0.6) + 1, 0, 6) : 0;
        const [a, b] = done ? [Math.max(1, good), 7 - Math.max(1, good)] : THROWS[Math.min(7, Math.floor(t))];
        const place = (i, j) => [left + (i - 1) * cell, top + (j - 1) * cell];
        return (
          <>
            {range(good).map((i) => { const [x, y] = place(i + 1, 6 - i); return <rect key={i} x={x} y={y} width={cell} height={cell} fill={GOOD} fillOpacity="0.45" />; })}
            {range(6).flatMap((i) => range(6).map((j) => { const [x, y] = place(i + 1, j + 1); return <Box key={`${i}${j}`} x={x} y={y} w={cell} h={cell} color={SOFT} />; }))}
            {range(6).map((i) => <g key={i}><Note x={left + (i + 0.5) * cell} y={28} color={HOT} size={13}>{i + 1}</Note><Note x={left - 11} y={top + (i + 0.5) * cell + 5} size={13} color={INK}>{i + 1}</Note></g>)}
            {(!done || good > 0) && <rect x={place(a, b)[0]} y={place(a, b)[1]} width={cell} height={cell} stroke={done ? GOOD : HOT} strokeWidth="2.6" fill={HOT} fillOpacity={done ? 0 : 0.3} />}
            <Die x={272} y={74} n={a} color={HOT} /><Die x={328} y={74} n={b} />
            {done ? <Note x={300} y={118} color={GOOD}>{a} + {b} = 7</Note> : <Note x={300} y={118}>36 equal pairs</Note>}
            {done && good === 6 && t > 3.8 ? <Note x={300} y={152} color={GOOD} size={15}>6 of 36 = 1/6</Note> : <Note x={300} y={152} color={HOT}>{done ? "" : "sum 7: how many?"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const VALUES = [1, 4, 7, 10, 13]; // Mean 7, standard deviation √18
export function MovedValues({ done }) {
  const at = (x) => 24 + x * 18.5;
  return (
    <Scene label="Five values on a line. Each of them grows by 5." seconds={done ? 4 : 0} height={176} done={done} later>
      {(t) => {
        const move = done ? 5 * soft(part(t, 0.5, 2.8)) : 0;
        const [mean, spread] = [7 + move, Math.sqrt(18)];
        return (
          <>
            <Line d={`M14 100H388${range(20).map((i) => `M${at(i)} 96v8`).join("")}`} w={1.5} />{[0, 5, 10, 15].map((x) => <Note key={x} x={at(x)} y={119} size={13}>{x}</Note>)}
            <rect x={at(mean - spread)} y="70" width={2 * spread * 18.5} height="60" rx="3" fill={HOT} fillOpacity="0.12" /><Line d={`M${at(mean)} 58V130`} color={HOT} w={2.4} /><Note x={at(mean)} y={50} color={HOT}>{done ? `mean ${mean.toFixed(0)}` : "mean"}</Note>
            <Arrow from={[at(mean), 146]} to={[at(mean + spread), 146]} color={INK} both w={1.8} /><Note x={at(mean + spread / 2)} y={166} color={INK} size={13}>{done ? "SD 4.2" : "SD"}</Note>
            {VALUES.map((x, i) => <g key={x}>{done && move > 0 && <Dot x={at(x)} y={88} r={4} color={SOFT} />}{!done && <Arrow from={[at(x) + 8, 88]} to={[at(x) + 28, 88]} w={1.6} />}<Dot x={at(x + move)} y={88} r={6} color={INK} />{!done && i === 0 && <Note x={at(x) + 16} y={78} color={HOT} size={13}>+5</Note>}</g>)}
            {done && move === 5 && <Note x={16} y={24} at="start" color={GOOD}>All move together: the spread stays</Note>}{!done && <Note x={16} y={24} at="start">Every value grows by 5. Mean? SD?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SquaresOfDistances({ done }) {
  const [unit, base] = [26, 124];
  const at = (x) => 24 + (x - 1) * unit;
  // The square on each distance from the mean 6. The small ones hang under the line, so they do not cover the others.
  const squares = [[2, 4, 0], [4, 2, 1], [8, 2, 1], [10, 4, 0]];
  return (
    <Scene label="The numbers 2, 4, 6, 8, 10 on a line" seconds={done ? 5 : 0} height={208} done={done} later>
      {(t) => (
        <>
          {done && squares.map(([x, d, under], i) => { const s = d * unit * soft(part(t, 0.6 + i * 0.6, 1.2 + i * 0.6)); return s > 1 && <g key={x}><Box x={x < 6 ? at(6) - s : at(6)} y={under ? base : base - s} w={s} h={s} color={HOT} fill={HOT} line={1.8} />{s === d * unit && <Note x={at(6) + ((x < 6 ? -1 : 1) * s) / 2} y={(under ? base + s / 2 : base - s / 2) + 6} color={HOT} size={15}>{d * d}</Note>}</g>; })}
          <Line d={`M14 ${base}H296`} w={1.6} />{[2, 4, 6, 8, 10].map((x) => <g key={x}><Dot x={at(x)} y={base} r={6} color={x === 6 && done ? GOOD : INK} />{(!done || (x !== 4 && x !== 8)) && <Note x={at(x)} y={base + (x === 6 && done ? 74 : 24)} color={INK}>{x === 6 && done ? "mean 6" : x}</Note>}</g>)}
          {!done && <><Note x={at(6)} y={64} color={HOT}>How far are they from their mean?</Note></>}
          {done && t > 3.4 && <><Note x={392} y={76} at="end">16 + 4 + 0</Note><Note x={392} y={96} at="end">+ 4 + 16 = 40</Note><Note x={392} y={126} at="end" color={GOOD} size={15}>40 : 5 = 8</Note></>}
        </>
      )}
    </Scene>
  );
}

export function TwoChildren({ done }) {
  const child = (x, y, girl, color) => <g key={x}><Dot x={x} y={y} r={17} color={color} /><Note x={x} y={y + 5} color="var(--bg-primary)" size={15}>{girl ? "G" : "B"}</Note></g>;
  return (
    <Scene label="The four families with two children: boy and boy, boy and girl, girl and boy, girl and girl" seconds={done ? 4 : 0} height={170} done={done} later>
      {(t) => (
        <>
          <Note x={200} y={26} color={done && t > 1.6 ? INK : HOT}>{done ? "At least one girl: three families are left" : "At least one is a girl. Which can it be?"}</Note>
          {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => {
            const x = 56 + i * 96;
            const out = done && i === 0 ? part(t, 0.5, 1.3) : 0;
            const win = done && i === 3 && t > 2.2;
            return (
              <g key={i}>
                <g opacity={1 - 0.7 * out}><rect x={x - 42} y="46" width="84" height="66" rx="8" stroke={win ? GOOD : LINE} strokeWidth={win ? 2.8 : 1.5} fill={win ? GOOD : "none"} fillOpacity="0.14" />{child(x - 19, 79, a, a ? HOT : LINE)}{child(x + 19, 79, b, b ? HOT : LINE)}</g>
                {out > 0 && <Line d={`M${x - 36} 52l${72 * out} ${54 * out}`} color={BAD} w={2.6} />}
              </g>
            );
          })}
          {done ? t > 2.2 && <Note x={200} y={148} color={GOOD} size={15}>Both girls: 1 of 3</Note> : <Note x={200} y={148}>first child, second child: all equally likely</Note>}
        </>
      )}
    </Scene>
  );
}

/** Two events as parts of a square, one in columns and one in rows. With the solution they are laid on each other. */
function TwoEventsSquare({ label, n, a, b, names, answers, done }) {
  const [side, left, top] = [144, 24, 34];
  const cell = side / n;
  const cells = (x, on, color, share) => <><Box x={x} y={top} w={side} h={side} color={LINE} />{on && range(n * n).filter((i) => on(i % n, Math.floor(i / n))).map((i) => <rect key={i} x={x + (i % n) * cell} y={top + Math.floor(i / n) * cell} width={cell} height={cell} fill={color} fillOpacity={share} />)}</>;
  return (
    <Scene label={label} seconds={done ? 5 : 0} height={194} done={done} later>
      {(t) => {
        const x = done ? mix(224, left, soft(part(t, 0.5, 2.2))) : 224;
        const over = done && x === left;
        return (
          <>
            {cells(left, (i) => i < a, HOT, 0.45)}{cells(x, (i, j) => j < b, INK, 0.28)}
            {over && <rect x={left} y={top} width={a * cell} height={b * cell} fill={GOOD} fillOpacity={0.75 * part(t, 2.4, 3)} />}
            <Line d={[left, x].map((from) => range(n - 1).map((i) => `M${from + (i + 1) * cell} ${top}v${side}M${from} ${top + (i + 1) * cell}h${side}`).join("")).join("")} color={SOFT} w={1} />
            <Note x={left + (a * cell) / 2} y={26} color={HOT}>{names[0]}</Note>{over ? <Note x={left + side + 9} y={top + (b * cell) / 2 + 5} at="start" color={INK}>{names[1]}</Note> : <Note x={x + side / 2 + 20} y={26} color={INK}>{names[1]}</Note>}
            {over && t > 2.8 && answers.map(([words, y, good]) => <Note key={words} x={392} y={y} at="end" color={good ? GOOD : INK} size={good ? 15 : 14}>{words}</Note>)}
          </>
        );
      }}
    </Scene>
  );
}
export const AtLeastOne = ({ done }) => (
  <TwoEventsSquare done={done} label="Two squares of 100 cells. A fills 40 of them and B fills 50." n={10} a={4} b={5} names={["A: 0.4", "B: 0.5"]} answers={[["both: 0.4 · 0.5 = 0.2", 118], ["0.4 + 0.5 − 0.2", 146], ["= 0.7", 170, true]]} />
);
export const SixthsOfASquare = ({ done }) => (
  <TwoEventsSquare done={done} label="Two squares of 36 cells. A fills a third of the cells and B fills half of them." n={6} a={2} b={3} names={["A: ⅓", "B: ½"]} answers={[["A or B: ⅔ of the cells", 114], ["both: 1/6 = ⅓ · ½", 140, true], ["A without B: 1/6", 166, true]]} />
);

const PAIRS = [[3, 8], [5, 7], [2, 10], [1, 9], [4, 6], [7, 8]];
export function EvenProducts({ done }) {
  const [left, top, cell] = [36, 14, 17];
  const odd = range(10).flatMap((i) => range(i).map((j) => [j + 1, i + 1])).filter(([a, b]) => a % 2 && b % 2);
  return (
    <Scene label="All 45 pairs of two different numbers from 1 to 10" seconds={done ? 5 : 6} height={206} done={done}>
      {(t) => {
        const count = done ? clamp(Math.floor((t - 0.4) / 0.25), 0, 10) : 0;
        const [a, b] = PAIRS[Math.min(5, Math.floor(t))];
        const place = (p, q) => [left + (p - 1) * cell, top + (q - 1) * cell];
        const rest = done && t > 3.4;
        return (
          <>
            {range(10).flatMap((i) => range(i).map((j) => { const [x, y] = place(j + 1, i + 1); const bad = odd.findIndex(([p, q]) => p === j + 1 && q === i + 1); return <Box key={`${i}${j}`} x={x} y={y} w={cell} h={cell} color={LINE} line={1} fill={bad >= 0 && bad < count ? HOT : rest ? GOOD : "none"} share={bad >= 0 && bad < count ? 0.75 : 0.3} />; }))}
            {range(9).map((i) => <Note key={i} x={left + (i + 0.5) * cell} y={201} size={12}>{i + 1}</Note>)}{range(9).map((i) => <Note key={i} x={left - 7} y={top + (i + 1.5) * cell + 4.5} at="end" size={12}>{i + 2}</Note>)}
            {!done && <><Box x={place(a, b)[0]} y={place(a, b)[1]} w={cell} h={cell} color={HOT} fill={HOT} share={0.4} line={2.4} /><Note x={300} y={82} color={HOT} size={16}>{a} · {b}</Note><Note x={300} y={112}>45 pairs. Even or odd?</Note></>}
            {done && <><Note x={300} y={70} color={HOT}>both odd: {count} pairs</Note>{rest && <><Note x={300} y={100} color={GOOD}>all others: 35 of 45</Note><Note x={300} y={128} color={GOOD} size={15}>35/45 = 7/9</Note></>}</>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoMissing({ done }) {
  const at = (x) => 26 + (x - 2) * 34;
  return (
    <Scene label="The numbers 3, 5 and 7 on a line with the mean 6, and two more numbers a and b" seconds={done ? 6 : 0} height={190} done={done} later>
      {(t) => {
        // The sum 15 stays, and the two numbers come closer in steps: 4 and 11, 5 and 10, 6 and 9, 7 and 8
        const step = clamp(Math.floor(t / 1.4), 0, 3);
        const d = done ? 3.5 - step - (step < 3 ? soft(part(t, step * 1.4 + 0.9, (step + 1) * 1.4)) : 0) : 3.5;
        const [a, b] = [7.5 - d, 7.5 + d];
        const spread = (11 + (a - 6) ** 2 + (b - 6) ** 2) / 5;
        const whole = Math.abs(d * 2 - Math.round(d * 2)) < 0.01 && Math.round(d * 2) % 2 === 1;
        const end = done && step === 3;
        return (
          <>
            <Line d={`M14 110H388${range(11).map((i) => `M${at(i + 2)} 106v8`).join("")}`} w={1.5} />{range(11).map((i) => <Note key={i} x={at(i + 2)} y={131} size={13}>{i + 2}</Note>)}
            <Line d={`M${at(6)} 44V118`} color={INK} w={1.8} dash /><Note x={at(6)} y={36} color={INK}>mean 6</Note>
            {[3, 5, 7].map((x) => <Dot key={x} x={at(x)} y={98} r={7} />)}
            {done ? [[a, "a"], [b, "b"]].map(([x, name]) => <g key={name}><Dot x={at(x)} y={82} r={7} color={end ? GOOD : HOT} /><Note x={at(x)} y={68} color={end ? GOOD : HOT}>{name}</Note></g>) : <Note x={300} y={82} color={HOT} size={15}>a = ?  b = ?</Note>}
            {done ? <><Note x={16} y={166} at="start" color={end ? GOOD : HOT}>{whole ? `a = ${a.toFixed(0)}, b = ${b.toFixed(0)}: sum 15` : "sum 15"}</Note><Note x={384} y={166} at="end" color={end ? GOOD : HOT}>variance {spread.toFixed(1)}</Note></> : <><Note x={16} y={166} at="start">mean 6</Note><Note x={384} y={166} at="end">variance 3.2</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Fixed places of the bad parts among the parts of each machine (column, row). */
const BAD_I = range(12).map((i) => [(i * 7 + 3) % 30, (i * 11 + 4) % 20]);
const BAD_II = range(12).map((i) => [30 + ((i * 7 + 2) % 20), (i * 9 + 5) % 20]);
export function TwoMachines({ done }) {
  const at = ([i, j], shift) => [28 + i * 6.6 + shift, 40 + j * 5.4];
  const field = (from, to, shift) => range((to - from) * 20).map((n) => at([from + (n % (to - from)), Math.floor(n / (to - from))], shift)).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join("");
  return (
    <Scene label="1000 parts: 600 from machine I and 400 from machine II" seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => (
        <>
          <Line d={field(0, 30, 0)} color={LINE} w={3} /><Line d={field(30, 50, 22)} color={LINE} w={3} />
          <Note x={124} y={24} color={INK}>I: 60% of the parts</Note><Note x={312} y={24} color={INK}>II: 40%</Note>
          {done && [[BAD_I, 0, 70], [BAD_II, 22, 258]].map(([list, shift, x0]) => list.map((p, i) => {
            const on = t > 0.4 + i * 0.05;
            const fall = soft(part(t, 1.6 + i * 0.06, 2.8 + i * 0.06));
            const [x, y] = at(p, shift);
            return on && <Dot key={`${shift}${i}`} x={mix(x, x0 + i * 9.6, fall)} y={mix(y, 162, fall)} r={3.8} color={HOT} />;
          }))}
          {done ? t > 3.6 && <><Note x={124} y={182} color={HOT}>2% of 600 = 12</Note><Note x={312} y={182} color={HOT}>3% of 400 = 12</Note><Note x={214} y={202} color={GOOD} size={15}>12 of 24 = 0.5</Note></>
            : <><Note x={124} y={166}>2% of them are bad</Note><Note x={312} y={166}>3% are bad</Note><Note x={214} y={194} color={HOT}>A bad part: from which machine?</Note></>}
        </>
      )}
    </Scene>
  );
}

/* One list of 20 values with the mean 10 and the standard deviation 2. The 8 is the wrong one. */
const LIST = { 6: 1, 7: 2, 8: 1, 9: 2, 10: 8, 11: 2, 12: 1, 13: 2, 14: 1 };
export function CorrectedValue({ done }) {
  const at = (x) => 44 + (x - 5) * 26;
  return (
    <Scene label="A list of 20 values as dots. One value was written as 8 instead of 12." seconds={done ? 4 : 0} height={196} done={done} later>
      {(t) => {
        const share = soft(part(t, 0.5, 2.2));
        const mean = 10 + 0.2 * share;
        const end = done && share === 1;
        return (
          <>
            <Line d="M24 160H320" w={1.6} />{range(10).map((i) => <Note key={i} x={at(i + 5)} y={179} size={13} color={i === 3 || i === 7 ? HOT : undefined}>{i + 5}</Note>)}
            {Object.entries(LIST).flatMap(([x, n]) => range(n - (x === "8" ? 1 : 0)).map((i) => <Dot key={`${x}${i}`} x={at(Number(x))} y={151 - i * 14.5} r={6} color={LINE} />))}
            {!done && <path d={`M${at(8)} 132Q${at(10)} 40 ${at(12)} 118`} stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" />}
            <Dot x={at(8 + 4 * share)} y={151 - 14.5 * share - 86 * Math.sin(Math.PI * share)} r={6.5} color={end ? GOOD : HOT} />
            <path d={`M${at(mean)} 183l-7 10h14z`} fill={end ? GOOD : INK} />
            <Note x={330} y={54} at="start">mean</Note><Note x={330} y={74} at="start" color={end ? GOOD : INK} size={15}>{done ? mean.toFixed(1) : "10 → ?"}</Note><Note x={330} y={106} at="start">variance</Note><Note x={330} y={126} at="start" color={end ? GOOD : INK} size={15}>{done ? (end ? "3.96" : "4.00") : "4 → ?"}</Note>
            <Note x={24} y={24} at="start" size={13}>One of many lists that fit</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function Blocks({ done }) {
  const [base, size] = [160, 28];
  const at = (x) => 26 + x * 52;
  return (
    <Scene label="A bar chart: the probabilities k, 2k, 3k and 4k of the values 1, 2, 3, 4" seconds={done ? 5 : 0} height={196} done={done} later>
      {(t) => {
        const count = done ? clamp(Math.floor((t - 0.3) / 0.15), 0, 10) : 0;
        return (
          <>
            {[1, 2, 3, 4].flatMap((x) => range(x).map((i) => <Box key={`${x}${i}`} x={at(x) - 20} y={base - (i + 1) * size} w={40} h={size} color={HOT} fill={HOT} share={(x * (x - 1)) / 2 + i < count ? 0.6 : 0.2} line={1.6} />))}
            <Line d="M44 160H266" w={1.6} />{[1, 2, 3, 4].map((x) => <g key={x}><Note x={at(x)} y={179} color={INK}>{x}</Note><Note x={at(x)} y={base - x * size - 8} color={HOT}>{done && count === 10 ? `0.${x}` : x === 1 ? "k" : `${x}k`}</Note></g>)}
            {done && t > 2.2 && <path d={`M${at(3)} 183l-7 10h14z`} fill={GOOD} />}
            {done ? <><Note x={282} y={56} at="start">{count} blocks{count === 10 ? " = 1" : ""}</Note>{count === 10 && <Note x={282} y={78} at="start">k = 0.1</Note>}{t > 2.2 && <Note x={282} y={106} at="start" color={GOOD}>mean 3</Note>}{t > 3.2 && <><Note x={282} y={132} at="start">E(X²) = 10</Note><Note x={282} y={158} at="start" color={GOOD} size={15}>10 − 3² = 1</Note></>}</>
              : <><Note x={282} y={80} at="start">all together: 1</Note><Note x={282} y={106} at="start" color={HOT}>k = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoGroups({ done }) {
  const at = (x) => 20 + (x - 22) * 13.6;
  const group = (y, mean, spread, color, words, push = 0) => <g><Line d={`M${at(mean - spread)} ${y}H${at(mean + spread)}`} color={color} w={12} opacity="0.4" strokeLinecap="butt" /><Line d={`M${at(mean)} ${y - 10}v20`} color={color} w={3} /><Note x={at(mean) + push} y={y - 16} color={color}>{words}</Note></g>;
  return (
    <Scene label="Two groups with their means and their standard deviations" seconds={done ? 5 : 0} height={208} done={done} later>
      {(t) => {
        const [grow, inside, between] = [soft(part(t, 0.4, 1.8)), part(t, 2.2, 3), part(t, 3, 3.8)];
        return (
          <>
            <Line d={`M14 118H386${[25, 30, 35, 40, 45].map((x) => `M${at(x)} 114v8`).join("")}`} w={1.5} />{[25, 30, 35, 40, 45].map((x) => <Note key={x} x={at(x)} y={136} size={13}>{x}</Note>)}
            {group(44, 30, 4, HOT, "20 students: 30 ± 4", -16)}{group(44, 40, 5, INK, "30 students: 40 ± 5", 16)}
            {done && grow > 0 && group(94, 36, Math.sqrt(45.4) * grow, GOOD, "all 50: mean 36")}{!done && <Note x={200} y={98} color={HOT} size={15}>all 50 together: ?</Note>}
            {done && inside > 0 && <><Box x={40} y={156} w={21.4 * 6.6 * inside} h={18} color={INK} fill={INK} /><Note x={40 + 10.7 * 6.6} y={194} color={INK}>inside: 21.4</Note></>}
            {done && between > 0 && <><Box x={40 + 21.4 * 6.6} y={156} w={24 * 6.6 * between} h={18} color={HOT} fill={HOT} /><Note x={40 + 33.4 * 6.6} y={194} color={HOT}>between: 24</Note></>}{done && between === 1 && <Note x={392} y={170} at="end" color={GOOD} size={15}>45.4</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const Ball = ({ x, y, red, r = 10, words }) => <g><circle cx={x} cy={y} r={r} fill={red ? HOT : red === undefined ? "var(--stage)" : LINE} stroke={red === undefined ? HOT : "none"} strokeWidth="2" /><Note x={x} y={y + 4.5} size={12} color={red === undefined ? HOT : "var(--bg-primary)"}>{words ?? (red ? "R" : "B")}</Note></g>;
const Bag = ({ x, y, w = 96, h = 74, children }) => <><path d={`M${x - w / 2} ${y - h / 2}V${y + h / 2 - 12}q0 12 12 12H${x + w / 2 - 12}q12 0 12 -12V${y - h / 2}`} stroke={LINE} strokeWidth="2" fill="var(--bg-hover)" /><Note x={x} y={y + h / 2 + 18} color={INK}>{children}</Note></>;
const SPOTS = [[-26, 22], [0, 22], [26, 22], [-13, 0], [13, 0], [0, -21]];
export function MovedBall({ done }) {
  return (
    <Scene label="Bag P with 3 red and 2 black balls, bag Q with 2 red and 3 black balls. One ball goes from P to Q." seconds={done ? 5 : 6} height={196} done={done}>
      {(t) => {
        if (!done) {
          const [go, out] = [soft(part(t, 1, 2.8)), soft(part(t, 3.8, 5.4))];
          return (
            <>
              <Bag x={92} y={112}>P</Bag><Bag x={248} y={112}>Q</Bag>
              {[1, 1, 1, 0, 0].map((red, i) => (i !== 4 || go === 0) && <Ball key={i} x={92 + SPOTS[i][0]} y={112 + SPOTS[i][1]} red={Boolean(red)} />)}{[1, 1, 0, 0, 0].map((red, i) => <Ball key={i} x={248 + SPOTS[i][0]} y={112 + SPOTS[i][1]} red={Boolean(red)} />)}
              {go > 0 && <Ball x={mix(105, 248, go)} y={mix(112, 91, go) - 74 * Math.sin(Math.PI * go) * 0.75} words="?" />}{out > 0 && <Ball x={mix(248, 356, out)} y={mix(91, 112, out) - 44 * Math.sin(Math.PI * out)} words="?" />}
              {out === 1 && <Note x={356} y={148} color={HOT}>red?</Note>}<Note x={92} y={26}>{go === 0 ? "3 red, 2 black" : "one ball less"}</Note>
            </>
          );
        }
        return [[true, "3/5", "3/6", "9/30", 52], [false, "2/5", "2/6", "4/30", 138]].map(([red, first, second, product, y], i) => {
          const [a, b, c] = [part(t, 0.3 + i * 0.3, 1.1 + i * 0.3), part(t, 1.6, 2.2), part(t, 2.6 + i * 0.4, 3 + i * 0.4)];
          const inQ = [true, true, false, false, false, red];
          return (
            <g key={first}>
              <Line d={`M24 95L${mix(24, 84, a)} ${mix(95, y, a)}`} w={1.8} />{a === 1 && <><Ball x={96} y={y} red={red} /><Note x={48} y={i ? 134 : 66} at="end" color={INK}>{first}</Note></>}
              {a === 1 && <Arrow from={[112, y]} to={[142, y]} color={LINE} w={1.6} />}
              {b > 0 && <g opacity={b}><rect x="150" y={y - 27} width="92" height="54" rx="8" stroke={LINE} strokeWidth="1.6" fill="var(--bg-hover)" />{inQ.map((v, n) => <Ball key={n} x={170 + (n % 3) * 26} y={y - 12 + Math.floor(n / 3) * 24} red={v} />)}<Note x={254} y={y + 5} at="start" color={INK}>red: {second}</Note></g>}
              {c > 0 && <g opacity={c}><Note x={392} y={y + 5} at="end" color={GOOD}>{product}</Note></g>}
              {i === 1 && t > 3.6 && <><Line d="M346 156H392" w={1.4} /><Note x={392} y={180} at="end" color={GOOD} size={15}>13/30</Note></>}{i === 0 && <Note x={196} y={16} size={13}>Q now has 6 balls</Note>}
            </g>
          );
        });
      }}
    </Scene>
  );
}

const TURNS = [3, 5, 1, 4, 2, 5];
export function FirstSix({ done }) {
  const [left, wide] = [24, 352];
  return (
    <Scene label="Two players throw a die in turn until one of them throws a six" seconds={6} height={176} done={done}>
      {(t) => {
        if (!done) {
          const now = Math.min(5, Math.floor(t));
          return (
            <>
              {TURNS.map((n, i) => i <= now && <g key={i}><Die x={42 + i * 58} y={92} n={n} color={i % 2 ? INK : HOT} /><Note x={42 + i * 58} y={58} color={i % 2 ? INK : HOT}>{i % 2 ? "2nd" : "1st"}</Note></g>)}
              <Note x={382} y={98} color={LINE} size={16}>…</Note><Note x={200} y={24}>They go on until a six comes</Note><Note x={200} y={152} color={HOT}>Who wins more often?</Note>
            </>
          );
        }
        // The first player's chances fill the bar from the left, the second player's from the right
        const chances = range(24).map((i) => (5 / 6) ** i / 6);
        const seen = part(t, 0.4, 4.6) * 24;
        const sumOf = (who) => chances.reduce((sum, p, i) => (i % 2 === who ? sum + p * clamp(seen - i) : sum), 0);
        const edges = (who) => chances.reduce((list, p, i) => (i % 2 === who && seen >= i + 1 && i < 14 ? [...list, (list.at(-1) ?? 0) + p] : list), []);
        const [one, two] = [sumOf(0), sumOf(1)];
        const end = t > 4.6;
        return (
          <>
            <rect x={left} y="66" width={one * wide} height="44" fill={HOT} fillOpacity="0.4" /><rect x={left + wide * (1 - two)} y="66" width={two * wide} height="44" fill={INK} fillOpacity="0.25" />
            <Line d={edges(0).map((s) => `M${left + s * wide} 66v44`).join("") + edges(1).map((s) => `M${left + wide * (1 - s)} 66v44`).join("")} color="var(--stage)" w={1.6} /><Box x={left} y={66} w={wide} h={44} />
            <Note x={left} y={54} at="start" color={HOT}>first player: 1/6 + 25/216 + …</Note><Note x={left + wide} y={54} at="end" color={INK}>second: 5/36 + …</Note>
            <Note x={left + 29} y={93} color={INK} size={13}>1/6</Note>{seen >= 2 && <Note x={left + wide - 24} y={93} color={INK} size={13}>5/36</Note>}
            {end && <><Line d={`M${left + (wide * 6) / 11} 60v56`} color={GOOD} w={2.8} /><Note x={left + (wide * 3) / 11} y={138} color={GOOD} size={15}>6/11</Note><Note x={left + (wide * 17) / 22} y={138} color={INK} size={15}>5/11</Note></>}
            <Note x={200} y={24}>{end ? "The one who starts has more" : `throw ${Math.min(24, Math.floor(seen) + 1)}`}</Note>{end && <Note x={200} y={166} size={13}>ratio 1/6 to 5/36 = 6 to 5, round after round</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ThreeCoins({ done }) {
  const cell = 27;
  // A square with the side p has the area p²: the chance for heads twice
  const coins = [["fair", 2, "½", 78], ["two heads", 4, "1", 178], ["third", 3, "¾", 300]];
  return (
    <Scene label="Three coins that show heads with the chances ½, 1 and ¾" seconds={done ? 5 : 0} height={200} done={done} later>
      {(t) => coins.map(([name, n, p, low], i) => {
        const x = done ? low : 80 + i * 120;
        const [wide, y] = [n * cell, 152];
        const grow = done ? soft(part(t, 0.4 + i * 0.7, 1.1 + i * 0.7)) : 0;
        const two = name === "two heads";
        const color = done && two && t > 3 ? GOOD : HOT;
        return (
          <g key={name}>
            {done ? <>
              <rect x={x - wide / 2} y={y - wide * Math.max(grow, 0.02)} width={wide} height={wide * Math.max(grow, 0.02)} fill={color} fillOpacity="0.32" stroke={color} strokeWidth="2" />
              {grow === 1 && <><Line d={range(n - 1).map((k) => `M${x - wide / 2 + (k + 1) * cell} ${y}v${-wide}M${x - wide / 2} ${y - (k + 1) * cell}h${wide}`).join("")} color={color} w={0.9} /><Note x={x} y={y - wide - 8} color={color}>{n * n} parts</Note></>}
            </> : <><Ring x={x} y={96} r={36} color={HOT} w={2.4} /><Note x={x} y={92} color={HOT}>heads</Note><Note x={x} y={112} color={HOT} size={16}>{p}</Note></>}
            <Note x={x} y={172} color={INK}>{done ? `${name}: ${p}` : name}</Note>
            {i === 1 && done && t > 3 && <Note x={200} y={195} color={GOOD} size={15}>16 of 4 + 16 + 9: 16/29</Note>}{i === 1 && !done && <Note x={200} y={28}>Heads came twice. Which coin was it?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const WALK = [0, 1, 0, -1, 0, 1, 0]; // The lead of the better player, point after point
export function TwoAhead({ done }) {
  const at = (lead) => 200 + lead * 76;
  return (
    <Scene label="The lead of the better player: from 0 to two points ahead or two points behind" seconds={6} height={196} done={done}>
      {(t) => {
        const i = Math.min(5, Math.floor(t));
        const share = soft(part(t - i, 0.2, 0.8));
        const x = mix(at(WALK[i]), at(WALK[i + 1]), share);
        // Each round of two points: 4/9 win, 1/9 lose, 4/9 are level again
        const rounds = done ? clamp((t - 0.4) / 0.5, 0, 9) : 0;
        const full = Math.floor(rounds);
        const level = (4 / 9) ** full * (1 - (5 / 9) * (rounds - full));
        const [win, lose] = [0.8 * (1 - level), 0.2 * (1 - level)];
        const bar = (lead, value, color) => <rect x={at(lead) - 20} y={118 - value * 88} width="40" height={value * 88} fill={color} fillOpacity="0.5" />;
        return (
          <>
            {!done && [-2, -1, 0, 1].map((lead) => <Line key={lead} d={`M${at(lead) + 14} 118H${at(lead + 1) - 14}`} w={1.8} />)}
            {done && <><Line d="M30 118H370" w={1.6} />{bar(-2, lose, BAD)}{bar(0, level, HOT)}{bar(2, win, GOOD)}<Note x={at(-2)} y={118 - lose * 88 - 8} color={INK}>{lose.toFixed(2)}</Note><Note x={at(0)} y={118 - level * 88 - 8} color={HOT}>{level.toFixed(2)}</Note><Note x={at(2)} y={118 - win * 88 - 8} color={GOOD} size={15}>{win.toFixed(2)}</Note></>}
            {!done && [-2, -1, 0, 1, 2].map((lead) => <g key={lead}><Ring x={at(lead)} y={118} r={14} color={Math.abs(lead) === 2 ? INK : LINE} /><Note x={at(lead)} y={123} size={13}>{lead ? `${lead > 0 ? "+" : "−"}${Math.abs(lead)}` : "0"}</Note></g>)}
            {!done && <><Ring x={x} y={118 - 18 * Math.sin(Math.PI * share)} r={17} color={HOT} w={3} /><Arrow from={[at(0) + 16, 82]} to={[at(1) - 10, 82]} /><Note x={at(0.55)} y={72} color={HOT}>⅔</Note><Arrow from={[at(0) - 16, 82]} to={[at(-1) + 10, 82]} color={INK} /><Note x={at(-0.55)} y={72} color={INK}>⅓</Note></>}
            <Note x={at(-2)} y={done ? 138 : 154} color={INK}>lost</Note><Note x={at(2)} y={done ? 138 : 154} color={INK}>won</Note><Note x={at(0)} y={done ? 138 : 154}>{done ? "level again" : "level"}</Note>
            {done ? <Note x={200} y={174} color={GOOD}>{t > 5 ? "win to lose = 4/9 to 1/9, so 4 of 5 = 0.8" : `after ${full * 2} points`}</Note> : <Note x={200} y={186}>Two points ahead ends the game</Note>}
          </>
        );
      }}
    </Scene>
  );
}

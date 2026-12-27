import { Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, mix, part, range, soft, through } from "../math";
import { Bow, Tile, Words } from "./kit-maths-a";

const choose = (n, r) => range(r).reduce((product, i) => (product * (n - i)) / (i + 1), 1);

export function ElevenTerms({ done }) {
  return (
    <Scene label="Every term is a product of ten factors, some of them 2x and the others 3y" seconds={done ? 5 : 2.4} height={198} done={done}>
      {(t) => {
        const shown = done ? Math.min(11, 3 + Math.floor(t / 0.48)) : Math.min(3, 1 + Math.floor(t / 0.8));
        return (
          <>
            {range(shown).map((r) => (
              <g key={r}>
                {range(10).map((i) => <rect key={i} x={24 + r * 33} y={136 - i * 12} width={24} height={10} rx="2" fill={i < r ? HOT : INK} fillOpacity={i < r ? 0.75 : 0.3} />)}
                <Note x={36 + r * 33} y={164} color={HOT} size={13}>{r}</Note>
              </g>
            ))}
            {!done && <Note x={136} y={92} at="start" size={20}>…</Note>}
            {!done && <Words x={186} y={62} lines={[["Every term has ten factors,", TEXT], ["2x (grey) or 3y (orange)."], null, ["How many columns?", HOT]]} />}
            {done ? <Note x={200} y={190} color={shown === 11 ? GOOD : TEXT} size={shown === 11 ? 16 : 14}>{shown === 11 ? "0 to 10 factors 3y: 11 terms" : "number of factors 3y"}</Note> : <Note x={24} y={188} at="start" size={13}>number of factors 3y</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** Brackets under each other. In each bracket one of the `options` is taken. */
const Brackets = ({ options, picks, y = 24, x = 40, wide = 66, tall = 30 }) => picks.map((pick, i) => (
  <g key={i}>
    <Line d={`M${x + i * wide - 17} ${y - 4}q-9 ${(options.length * tall) / 2 - 2} 0 ${options.length * tall - 4}M${x + i * wide + 17} ${y - 4}q9 ${(options.length * tall) / 2 - 2} 0 ${options.length * tall - 4}`} />
    {options.map((words, k) => <g key={words}>{pick === k && <rect x={x + i * wide - 17} y={y + k * tall - 3} width={34} height={25} rx="5" fill={HOT} fillOpacity="0.32" stroke={HOT} strokeWidth="1.6" />}<Note x={x + i * wide} y={y + 15 + k * tall} color={pick === k ? INK : LINE} size={16}>{words}</Note></g>)}
  </g>
));
const THREE_OF_FIVE = range(5).flatMap((a) => range(5).filter((b) => b > a).flatMap((b) => range(5).filter((c) => c > b).map((c) => [a, b, c])));
export function ThreeOfFiveBrackets({ done }) {
  return (
    <Scene label="Five brackets 1 + 2x. From each one either 1 or 2x is taken." seconds={done ? 6 : 0} height={done ? 190 : 130} done={done} later>
      {(t) => {
        const n = done ? Math.min(9, Math.floor(t / 0.48)) : 4;
        const way = THREE_OF_FIVE[n];
        return (
          <>
            <Brackets options={["1", "2x"]} picks={range(5).map((i) => (way.includes(i) ? 1 : 0))} x={68} />
            {done ? range(n + 1).map((k) => range(5).map((i) => <Tile key={`${k}${i}`} x={32 + (k % 5) * 74 + i * 12} y={108 + Math.floor(k / 5) * 22} w={10} h={15} color={THREE_OF_FIVE[k].includes(i) ? HOT : SOFT} lit={THREE_OF_FIVE[k].includes(i) ? 0.7 : 0} />)) : <Note x={200} y={116}>One way to get x³. How many are there?</Note>}
            {done && t > 5 ? <Note x={200} y={176} color={GOOD} size={17}>10 ways · 2 · 2 · 2 = 80</Note> : done && <Note x={200} y={176}>{`way ${n + 1}: three times 2x gives 8x³`}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const KINDS = [[[2, 2, 0, 0, 0], "10 ways"], [[2, 1, 1, 0, 0], "30 ways"], [[1, 1, 1, 1, 0], "5 ways"]];
export function PowersThatMakeFour({ done }) {
  return (
    <Scene label="Five brackets 1 + x + x². One part of each bracket is taken." seconds={done ? 5 : 3.6} height={done ? 188 : 164} done={done}>
      {(t) => {
        if (!done) {
          const picks = [2, 0, 1, 1, 0].map((pick, i) => (t > 0.3 + i * 0.6 ? pick : -1));
          return <><Brackets options={["1", "x", "x²"]} picks={picks} x={68} /><Note x={200} y={146} color={t > 3 ? HOT : TEXT}>{t > 3 ? "x² · 1 · x · x · 1 = x⁴" : "Take one part of each bracket."}</Note></>;
        }
        return (
          <>
            {KINDS.map(([powers, ways], row) => t >= row * 1.2 && (
              <g key={ways}>
                {powers.map((p, i) => <Tile key={i} x={42 + i * 42} y={32 + row * 44} w={34} color={p ? HOT : LINE} lit={p * 0.2} size={16}>{["1", "x", "x²"][p]}</Tile>)}
                {t > row * 1.2 + 0.5 && <><Note x={254} y={29 + row * 44} at="start" size={13}>{["5!/(2! · 3!)", "5!/(2! · 2!)", "5!/4!"][row]}</Note><Note x={254} y={47 + row * 44} at="start" color={INK} size={15}>{ways}</Note></>}
              </g>
            ))}
            {t > 4 && <Note x={200} y={176} color={GOOD} size={17}>10 + 30 + 5 = 45</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** Where the number r of row n of Pascal's triangle stands. */
const spot = (n, r, [x, y, dx, dy]) => [x + (r - n / 2) * dx, y + n * dy];
const Pascal = ({ rows, frame, look = () => ({}) }) => range(rows).flatMap((n) => range(n + 1).map((r) => {
  const [x, y] = spot(n, r, frame);
  const { color = TEXT, size = 14, ring } = look(n, r);
  return <g key={`${n}-${r}`}>{ring && <Ring x={x} y={y} r={14} color={color} w={2} />}<Note x={x} y={y + 5} color={color} size={size}>{choose(n, r)}</Note></g>;
}));

const WALK = [1, 0, 0, 1, 1, 0]; // 1 is a step to the right
export function BackToTheMiddle({ done }) {
  const frame = [128, 22, 38, 27];
  return (
    <Scene label="Six steps, each to the right for x or to the left for 1/x" seconds={done ? 5 : 4.2} height={210} done={done}>
      {(t) => {
        const s = done ? 6 : Math.min(6, Math.max(0, (t - 0.3) / 0.6));
        const at = (k) => spot(k, WALK.slice(0, k).reduce((a, b) => a + b, 0), frame);
        const n = Math.floor(s);
        const now = n < 6 ? at(n).map((v, i) => mix(v, at(n + 1)[i], s - n)) : at(6);
        const rows = done ? Math.min(7, 1 + Math.floor(t / 0.6)) : 0;
        return (
          <>
            {range(7).flatMap((k) => range(k + 1).map((r) => k >= rows && <Dot key={`${k}${r}`} x={spot(k, r, frame)[0]} y={spot(k, r, frame)[1]} r={3.5} color={LINE} />))}
            {!done && <><Line d={through([...range(n + 1).map(at), now])} color={HOT} w={3} /><Dot x={now[0]} y={now[1]} r={7} color={HOT} /></>}
            {done && <Pascal rows={rows} frame={frame} look={(k, r) => (k === 6 && r === 3 ? { color: GOOD, size: 17, ring: true } : k === rows - 1 ? { color: INK } : {})} />}
            {done ? <Words x={254} y={56} lines={[["Each number counts"], ["the ways to its place."], null, rows === 7 && ["6 steps and back in"], rows === 7 && ["the middle: 20 ways", GOOD]]} /> : <Words x={254} y={60} lines={[["x: to the right"], ["1/x: to the left"], null, ["How many ways lead", HOT], ["back to the middle?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function EqualStepsInARow({ done }) {
  const frame = [146, 18, 38, 24];
  return (
    <Scene label="Pascal's triangle. In every row the 2nd, 3rd and 4th number are marked." seconds={done ? 5 : 0} height={done ? 212 : 150} done={done} later>
      {(t) => {
        const rows = done ? Math.min(8, 5 + Math.floor((t + 0.2) / 0.9)) : 5;
        const n = rows - 1;
        const three = [1, 2, 3].map((r) => choose(n, r));
        const [first, second] = [three[1] - three[0], three[2] - three[1]].map((v) => (v < 0 ? `−${-v}` : `+${v}`));
        const end = n === 7;
        return (
          <>
            <Pascal rows={rows} frame={frame} look={(k, r) => (k > 2 && r > 0 && r < 4 ? (k === n ? { color: end ? GOOD : HOT, size: 15 } : { color: HOT }) : {})} />
            <Words x={274} y={32} lines={done ? [[`n = ${n}`, end ? GOOD : HOT, 17], [three.join(", "), INK, 15], [`steps ${first}, ${second}`, end ? GOOD : TEXT], end && ["equal steps", GOOD]] : [["2nd, 3rd and 4th"], ["number of a row:"], null, ["When are the two", HOT], ["steps equal?", HOT]]} />
          </>
        );
      }}
    </Scene>
  );
}

export function OddAndEven({ done }) {
  const ROW = range(11).map((r) => choose(10, r));
  const place = (i) => 38 + i * 32.4;
  const u = 0.36;
  return (
    <Scene label="The binomial coefficients of the tenth power as bars. Every second one is marked." seconds={done ? 5 : 0} height={done ? 214 : 158} done={done} later>
      {(t) => (
        <>
          <Line d="M18 112H382" w={1.6} />
          {ROW.map((v, r) => <g key={r}><rect x={place(r) - 11} y={112 - v * u} width={22} height={v * u} fill={r % 2 ? HOT : INK} fillOpacity={r % 2 ? 0.7 : 0.25} /><Note x={place(r)} y={129} size={13} color={r % 2 ? HOT : LINE}>{r}</Note></g>)}
          {!done && <Note x={200} y={151}>How much are the orange bars together?</Note>}
          {done && [1, 0].map((odd) => {
            let x = 24;
            return ROW.map((v, r) => {
              if (r % 2 !== odd) return null;
              const from = x;
              x += v * 0.6;
              const show = part(t, 0.3 + r * 0.32, 0.7 + r * 0.32);
              return show > 0 && <rect key={r} x={from} y={odd ? 146 : 172} width={v * 0.6 - (v > 5 ? 1.5 : 0)} height={18} fill={odd ? HOT : INK} fillOpacity={(odd ? 0.7 : 0.25) * show} />;
            });
          })}
          {done && t > 4 && <><Note x={342} y={160} at="start" color={GOOD} size={16}>512</Note><Note x={342} y={186} at="start" size={16}>512</Note><Note x={200} y={208}>Both rows are equal, and together 2¹⁰ = 1024.</Note></>}
        </>
      )}
    </Scene>
  );
}

export function PowersOnAClock({ done }) {
  const at = (n, r = 84) => [112 + r * Math.sin((TAU * n) / 13), 108 - r * Math.cos((TAU * n) / 13)];
  const visits = [5, 12, 8, 1]; // The remainders of 5, 5², 5³ and 5⁴
  return (
    <Scene label="A clock with 13 hours. It shows remainders when a number is divided by 13." seconds={done ? 5.5 : 2.6} height={218} done={done}>
      {(t) => {
        const n = done ? Math.min(3, Math.floor(t / 0.9)) : 0;
        const on = done && n < 3 ? soft(part(t, n * 0.9 + 0.35, n * 0.9 + 0.9)) : 0;
        const end = done && t > 4;
        const steps = done ? 5 : 5 * soft(part(t, 0.2, 2));
        return (
          <>
            <Ring x={112} y={108} r={84} color={LINE} />
            {!done && steps > 0.05 && <Line d={through(range(31).map((i) => at((steps * i) / 30, 84)))} color={HOT} w={4} />}
            {range(13).map((k) => {
              const nth = visits.indexOf(k);
              const lit = done ? nth >= 0 && nth <= n : k === 5 && steps === 5;
              const color = end && k === 8 ? GOOD : lit ? HOT : LINE;
              return <g key={k}><Dot x={at(k)[0]} y={at(k)[1]} r={lit ? 6 : 3.5} color={color} /><Note x={at(k, 101)[0]} y={at(k, 101)[1] + 5} color={lit ? color : TEXT} size={lit ? 16 : 13}>{k}</Note></g>;
            })}
            {done && range(n).map((i) => <Bow key={i} from={at(visits[i])} to={at(visits[i + 1])} r={8} color={HOT} w={2} />)}
            {on > 0 && <Bow from={at(visits[n])} to={at(visits[n + 1])} r={8} color={HOT} w={2} share={on} />}
            {done ? <Words x={246} y={44} gap={23} lines={[["5¹ leaves 5"], n > 0 && ["5² = 25 leaves 12"], n > 1 && ["5³ leaves 8", end ? GOOD : TEXT], n > 2 && ["5⁴ leaves 1"], end && ["then it repeats"], end && ["99 = 4 · 24 + 3:", INK], end && ["5⁹⁹ leaves 8", GOOD, 17]]} /> : <Words x={246} y={78} lines={[["After 12 comes 0."], [steps === 5 ? "5¹ leaves 5." : ""], null, ["Where is 5⁹⁹?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function EveryFourthTerm({ done }) {
  return (
    <Scene label="The 101 terms, numbered from r = 0 to r = 100" seconds={done ? 5 : 0} height={184} done={done} later>
      {(t) => {
        const n = done ? Math.floor((t / 3.6) * 101) : -1; // Everything up to this r has been looked at
        const end = done && t > 3.9;
        return (
          <>
            {range(101).map((r) => {
              const good = r % 4 === 0 && r <= n;
              const [x, y] = [48 + (r % 20) * 17.4, 22 + Math.floor(r / 20) * 21];
              return <g key={r}><Tile x={x} y={y} w={14.5} color={good ? (end ? GOOD : HOT) : r <= n ? SOFT : LINE} lit={good ? 0.6 : 0} />{r % 20 === 0 && <Note x={34} y={y + 4.5} at="end" size={13}>{r}</Note>}</g>;
            })}
            {done ? <Note x={62} y={132} at="start">{end ? "r = 100 as well" : ""}</Note> : <Note x={62} y={132} at="start">r from 0 to 100</Note>}
            {done ? <><Note x={200} y={154}>√3 goes when r is even, ⁴√5 when 4 divides r.</Note>{end && <Note x={200} y={177} color={GOOD} size={16}>5 · 5 + 1 = 26</Note>}</> : <Note x={200} y={164} color={HOT}>For which r do both roots go away?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ProductsAsAreas({ done }) {
  const FIVE = [1, 5, 10, 10, 5, 1];
  const start = FIVE.map((_, i) => FIVE.slice(0, i).reduce((a, b) => a + b, 0));
  const u = 5.6;
  const [x, y] = [36, 24];
  return (
    <Scene label="A square with the side 32, cut into rectangles with the sides 1, 5, 10, 10, 5, 1" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const [square, mirror] = [done ? part(t, 0.4, 1.2) : 0, done ? part(t, 2, 2.8) : 0];
        const end = done && t > 3.6;
        return (
          <>
            {range(36).map((k) => {
              const [i, j] = [Math.floor(k / 6), k % 6];
              const [fill, light] = i < j ? [end ? GOOD : HOT, 0.45] : i === j ? [INK, 0.45 * square] : [end ? GOOD : HOT, 0.2 * mirror];
              return <rect key={k} x={x + start[j] * u} y={y + start[i] * u} width={FIVE[j] * u} height={FIVE[i] * u} fill={fill} fillOpacity={light} stroke={LINE} strokeWidth="1.2" />;
            })}
            {FIVE.map((v, i) => i % 5 > 0 && <g key={i}><Note x={x + (start[i] + v / 2) * u} y={17} size={13}>{v}</Note><Note x={26} y={y + (start[i] + v / 2) * u + 5} size={13}>{v}</Note></g>)}
            {done ? <Words x={236} y={48} gap={24} lines={[["whole: 32² = 1024"], square > 0 && ["squares on the", INK], square > 0 && ["diagonal: 252", INK], mirror > 0 && ["both sides are equal:"], end && ["(1024 − 252)/2 = 386", GOOD, 15]]} /> : <Words x={236} y={70} lines={[["Sides 1, 5, 10, 10, 5, 1."], ["Each part: a product."], null, ["How large is the", HOT], ["orange area?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

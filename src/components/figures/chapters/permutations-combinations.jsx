import { Dot, Line, Note, Ring, Scene } from "../kit";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, range, soft, through } from "../math";
import { Bow, Tile, Words } from "./kit-maths-a";

/** Things that go into places one after another. `filling` is the order of the places, `choices` how many things are left for each of them. */
function Places({ done, label, things, word, filling = range(word.length), choices, special, example, words, result }) {
  const x = (i) => 200 + (i - (word.length - 1) / 2) * 58;
  const home = (i) => 200 + (i - (things.length - 1) / 2) * 50;
  const order = done ? filling : range(word.length);
  return (
    <Scene label={label} seconds={done ? 5.5 : 4.5} height={212} done={done}>
      {(t) => {
        const when = (i) => 0.3 + order.indexOf(i) * (done ? 0.85 : 0.75); // The time at which the place `i` is filled
        return (
          <>
            {range(word.length).map((i) => <g key={i}><Tile x={x(i)} y={78} w={44} color={i === special ? HOT : LINE} />{done && t > when(i) && <Note x={x(i)} y={44} color={i === special ? HOT : INK} size={18}>{choices[i]}</Note>}{done && i > 0 && t > when(order[order.length - 1]) && <Note x={(x(i) + x(i - 1)) / 2} y={44}>·</Note>}</g>)}
            {things.map((thing, k) => {
              const to = word.indexOf(thing);
              const share = to < 0 ? 0 : soft(part(t, when(to), when(to) + 0.6));
              return <Tile key={thing} x={mix(home(k), x(to < 0 ? 0 : to), share)} y={mix(154, 78, share)} w={34} color={share === 1 ? HOT : INK} lit={share === 1 ? 0.26 : 0} size={18}>{thing}</Tile>;
            })}
            {done && <Note x={200} y={18} size={13}>choices for each place</Note>}
            {done ? t > 4.6 && <Note x={200} y={200} color={GOOD} size={17}>{result}</Note> : <Note x={200} y={200}>{t > 3.8 ? example : words}</Note>}
            {done && t <= 4.6 && <Note x={200} y={200}>{words}</Note>}
          </>
        );
      }}
    </Scene>
  );
}
export const FiveLetters = (p) => <Places {...p} label="The letters of LEMON go into five places" things={[..."LEMON"]} word={[..."MELON"]} choices={[5, 4, 3, 2, 1]} words="Every letter that is used is gone." example="MELON is one of the arrangements." result="5 · 4 · 3 · 2 · 1 = 120" />;
export const LastDigitFirst = (p) => <Places {...p} label="Digits from 1 to 5 go into four places so that the number is even" things={[..."12345"]} word={[..."3152"]} filling={[3, 0, 1, 2]} special={3} choices={[4, 3, 2, 2]} words={p.done ? "Begin with the last place: 2 or 4." : "The last digit must be even."} example="3152 is one of these numbers." result="4 · 3 · 2 · 2 = 48" />;

const ENDINGS = ["12", "24", "32", "52"];
const FITTING = [["35124", "35124 = 4 · 8781"], ["54132", "54132 = 4 · 13533"]];
export function EndingsOfFour({ done }) {
  return (
    <Scene label="Five-digit numbers from the digits 1 to 5 that can be divided by 4" seconds={done ? 5 : 4} height={done ? 214 : 150} done={done}>
      {(t) => {
        if (!done) {
          const [digits, words] = FITTING[Math.min(1, Math.floor(t / 2))];
          return <><Note x={200} y={24}>two of these numbers</Note>{[...digits].map((d, i) => <Tile key={i} x={96 + i * 52} y={72} w={42} color={INK} size={20}>{d}</Tile>)}<Note x={200} y={128} color={INK} size={15}>{words}</Note></>;
        }
        return (
          <>
            {ENDINGS.map((end, row) => {
              const rest = [..."12345"].filter((d) => !end.includes(d));
              const show = part(t, row * 0.9 - 0.5, row * 0.9);
              const y = 30 + row * 41;
              return show > 0 && (
                <g key={end} opacity={show}>
                  {range(3).map((i) => <Tile key={i} x={56 + i * 38} y={y} w={31} color={SOFT} />)}{[...end].map((d, i) => <Tile key={i} x={176 + i * 38} y={y} w={31} color={HOT} lit={0.28} size={17}>{d}</Tile>)}
                  <Note x={246} y={y + 5} at="start">{`${rest.join(", ")} in 3! = 6 ways`}</Note>
                </g>
              );
            })}
            {t > 4 && <Note x={200} y={204} color={GOOD} size={17}>4 endings · 6 = 24</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const TEN = range(10).map((i) => [112 + 86 * Math.sin((TAU * i) / 10), 108 - 86 * Math.cos((TAU * i) / 10)]);
const PAIRS = range(10).flatMap((a) => range(10 - a - 1).map((k) => [a, a + k + 1]));
const isSide = ([a, b]) => b - a === 1 || b - a === 9;
/** Ten points on a circle and the lines between them. With `sides` the points are the corners of a polygon. */
function TenPoints({ done, label, sides, tries, words, lines }) {
  return (
    <Scene label={label} seconds={done ? 6 : 4} height={216} done={done}>
      {(t) => {
        const one = done ? Math.min(9, 1 + Math.floor(t / 0.55)) : -1; // The point whose lines come next
        const drawn = PAIRS.filter(([a]) => a < one);
        const example = tries[Math.min(tries.length - 1, Math.floor(t + 0.6))];
        const off = done && t > 5;
        return (
          <>
            {sides && <Line d={through(TEN, true)} color={done ? LINE : INK} w={2.2} />}
            {drawn.map((p) => <Line key={p.join()} d={through(p.map((i) => TEN[i]))} color={off ? (sides && isSide(p) ? LINE : GOOD) : HOT} w={p[0] === one - 1 && !off ? 2.4 : 1.4} opacity={p[0] === one - 1 || off ? 1 : 0.6} />)}
            {!done && tries.map(([a, b], i) => {
              const share = i ? soft(part(t, i - 0.6, i)) : 1;
              return share > 0 && <Line key={a} d={through([TEN[a], TEN[b].map((v, k) => mix(TEN[a][k], v, share))])} color={HOT} w={2.6} />;
            })}
            {TEN.map(([x, y], i) => <Dot key={i} x={x} y={y} r={sides ? 5 : 7.5} color={(done && i === one - 1 && !off) || (!done && example.includes(i)) ? HOT : INK} />)}
            {done ? <Words x={234} y={44} gap={25} lines={[one > 0 && one < 9 && [`point ${one}: ${10 - one} new lines`], one > 0 && one < 9 && [`${drawn.length} lines`, INK, 17], one === 9 && ["9 + 8 + … + 1 = 45"], ...(off ? lines : [])]} /> : <Words x={234} y={92} lines={words} />}
          </>
        );
      }}
    </Scene>
  );
}
export const Handshakes = (p) => <TenPoints {...p} label="Ten people in a circle. A line is a handshake." tries={[[0, 3], [5, 9], [2, 7], [1, 4]]} words={[["A line joins two people"], ["who shake hands."], null, ["How many lines?", HOT]]} lines={[["45 handshakes", GOOD, 17]]} />;
export const Diagonals = (p) => <TenPoints {...p} sides label="A polygon with ten corners and some of its diagonals" tries={[[0, 3], [5, 9], [2, 7], [1, 4]]} words={[["10 corners. A diagonal"], ["joins two corners that"], ["are not neighbours."]]} lines={[["10 of them are sides"], ["45 − 10 = 35", GOOD, 17]]} />;

const BLOCK = 360;
export function BlocksOfWords({ done }) {
  return (
    <Scene label="The 120 arrangements of the letters of ORBIT in the order of a dictionary" seconds={done ? 6 : 0} height={206} done={done} later>
      {(t) => {
        if (!done) {
          return [["1", "BIORT"], ["2", "BIOTR"], ["3", "BIROT"], ["", "…"], ["?", "ORBIT"], ["", "…"], ["120", "TROIB"]].map(([n, word], i) => <g key={i}><Note x={168} y={26 + i * 28} at="end" color={n === "?" ? HOT : LINE}>{n}</Note><Note x={192} y={26 + i * 28} at="start" color={n === "?" ? HOT : INK} size={16}>{word}</Note></g>);
        }
        const row = (words, y, from, wide, lit, start, count) => words.map((w, i) => {
          const passed = i < lit && t > start + i * 0.5;
          return t > start - 0.4 && <g key={w}><rect x={from + i * wide + 1.5} y={y} width={wide - 3} height={30} rx="4" fill={passed ? HOT : "var(--bg-tertiary)"} fillOpacity={passed ? 0.35 : 1} stroke={i === lit ? INK : passed ? HOT : SOFT} strokeWidth="1.8" /><Note x={from + (i + 0.5) * wide} y={y + 20} color={i <= lit ? INK : LINE}>{wide > 60 ? `${w} … ${count}` : w}</Note></g>;
        });
        return (
          <>
            {row(["B", "I", "O", "R", "T"], 16, 20, BLOCK / 5, 2, 0.3, 24)}
            {t > 1.8 && <Line d="M164 47L20 78M236 47L380 78" color={LINE} dash w={1.4} />}
            {row(["OB", "OI", "OR", "OT"], 78, 20, BLOCK / 4, 2, 2.4, 6)}
            {t > 3.6 && <Line d="M200 109L20 140M290 109L380 140" color={LINE} dash w={1.4} />}
            {t > 3.9 && ["ORBIT", "ORBTI", "ORIBT", "ORITB", "ORTBI", "ORTIB"].map((w, i) => <g key={w}><rect x={21.5 + i * 60} y={140} width={57} height={28} rx="4" fill={i ? "var(--bg-tertiary)" : GOOD} fillOpacity={i ? 1 : 0.3} stroke={i ? SOFT : GOOD} strokeWidth="1.8" /><Note x={50 + i * 60} y={159} color={i ? LINE : INK} size={13}>{w}</Note></g>)}
            {t > 1.6 && t <= 4.8 && <Note x={200} y={196}>{t > 3.4 ? "48 + 6 + 6 = 60 words come before" : "24 + 24 = 48 words come before"}</Note>}
            {t > 4.8 && <Note x={200} y={196} color={GOOD} size={16}>48 + 12 + 1 = 61</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const SPLITS = [[3, 4, 3], [1, 2, 7], [6, 4, 0]];
const BARS = [[2, 5], [0, 1], [3, 8], [4, 6]];
export function StarsAndBars({ done }) {
  return (
    <Scene label="Ten points are shared out to x, y and z by two bars" seconds={done ? 6.5 : 4.5} height={done ? 190 : 150} done={done}>
      {(t) => {
        if (!done) {
          const nth = Math.min(2, Math.floor(t / 1.5));
          const [x, y, z] = SPLITS[nth];
          return (
            <>
              {range(12).map((i) => (i === x || i === x + y + 1 ? <Line key={i} d={`M${46 + i * 28} 44V84`} color={HOT} w={4} /> : <Dot key={i} x={46 + i * 28} y={64} r={7} />))}
              {[["x", x, x / 2 - 0.5], ["y", y, x + y / 2 + 0.5], ["z", z, x + y + z / 2 + 1.5]].map(([name, n, middle]) => <Note key={name} x={n ? 46 + middle * 28 : 374} y={116} color={INK} size={15}>{`${name} = ${n}`}</Note>)}
              <Note x={200} y={24}>some of the solutions of x + y + z = 10</Note>
            </>
          );
        }
        // Three points are given away first: one to x and two to y. The other seven stay in nine places with two bars.
        const away = soft(part(t, 0.4, 1.6));
        const nth = Math.min(3, Math.floor(Math.max(0, t - 2.2) / 0.9));
        const [a, b] = BARS[nth];
        const place = (i) => 88 + i * 28;
        const free = range(9).filter((i) => t < 2 || (i !== a && i !== b));
        return (
          <>
            {range(3).map((i) => <Dot key={i} x={mix(60 + i * 28, [66, 172, 194][i], away)} y={mix(92, 34, away)} r={7} color={HOT} />)}
            {t < 2 && <Note x={200} y={136}>First x gets one point and y gets two.</Note>}
            {away === 1 && <><Note x={84} y={39} at="start" size={13}>x ≥ 1</Note><Note x={212} y={39} at="start" size={13}>y ≥ 2</Note></>}
            {range(7).map((i) => <Dot key={i} x={t < 2 ? mix(144 + i * 28, place(i + 1), away) : place(free[i])} y={92} r={7} />)}
            {t >= 2 && <>{range(9).map((i) => <rect key={i} x={place(i) - 12} y={74} width={24} height={36} rx="5" stroke={SOFT} strokeWidth="1.6" />)}{[a, b].map((i) => <Line key={i} d={`M${place(i)} 78V106`} color={HOT} w={4} />)}<Note x={200} y={136}>7 points and 2 bars in 9 places</Note></>}
            {t > 2.2 && <Note x={390} y={97} at="end" size={13}>{`(${1 + a}, ${2 + b - a - 1}, ${8 - b})`}</Note>}
            {t > 5.4 && <Note x={200} y={172} color={GOOD} size={17}>9 · 8 / 2 = 36</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function VowelsInTheGaps({ done }) {
  const goals = [1, 3, 4]; // The gaps of one example, for I, A and E
  return (
    <Scene label="The letters of TRIANGLE. The vowels I, A and E must not touch." seconds={done ? 6 : 0} height={done ? 212 : 150} done={done} later>
      {(t) => {
        const word = [..."TRIANGLE"];
        if (!done) return <>{word.map((l, i) => <Tile key={l} x={46 + i * 44} y={70} w={36} color={"IAE".includes(l) ? HOT : LINE} lit={"IAE".includes(l) ? 0.28 : 0} size={18}>{l}</Tile>)}<Line d="M116 98v8h88v-8" color={BAD} /><Note x={160} y={128} color={BAD}>I and A touch: this is not allowed</Note></>;
        const apart = soft(part(t, 0.4, 1.5));
        const gap = (i) => 35 + i * 66;
        return (
          <>
            {range(6).map((i) => apart === 1 && t > 1.6 + i * 0.12 && <g key={i}><rect x={gap(i) - 14} y={77} width={28} height={36} rx="5" stroke={LINE} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={gap(i)} y={134} size={13}>{i + 1}</Note></g>)}
            {[..."TRNGL"].map((l, i) => <Tile key={l} x={mix(46 + word.indexOf(l) * 44, 68 + i * 66, apart)} y={95} w={30} h={36} color={INK} size={18}>{l}</Tile>)}
            {[..."IAE"].map((l, i) => { const share = soft(part(t, 2.8 + i * 0.6, 3.4 + i * 0.6)); return <Tile key={l} x={mix(mix(46 + word.indexOf(l) * 44, 150 + i * 50, apart), gap(goals[i]), share)} y={mix(mix(95, 32, apart), 95, share)} w={28} h={36} color={HOT} lit={0.3} size={18}>{l}</Tile>; })}
            {t > 1 && <Note x={16} y={166} at="start">5 consonants in a row: 5! = 120 ways</Note>}{t > 2.6 && <Note x={16} y={187} at="start">3 vowels into 6 gaps: 6 · 5 · 4 = 120 ways</Note>}
            {t > 5 && <Note x={16} y={208} at="start" color={GOOD} size={16}>120 · 120 = 14400</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* All 20 ways: two letters stay, the other three go round in one of two directions. */
const MIXED = range(5).flatMap((a) => range(5).filter((b) => b > a).flatMap((b) => {
  const rest = range(5).filter((i) => i !== a && i !== b);
  return [1, 2].map((shift) => range(5).map((i) => (rest.includes(i) ? rest[(rest.indexOf(i) + shift) % 3] : i)));
}));
export function TwoLettersRight({ done }) {
  const x = (i) => 72 + i * 64;
  const example = [0, 3, 2, 4, 1];
  return (
    <Scene label="Five letters and five envelopes with the numbers 1 to 5" seconds={done ? 5 : 3.5} height={done ? 200 : 178} done={done}>
      {(t) => {
        if (!done) {
          return (
            <>
              {range(5).map((letter) => {
                const to = example.indexOf(letter);
                const share = soft(part(t, 0.3 + letter * 0.35, 1.2 + letter * 0.35));
                const right = to === letter;
                return <Tile key={letter} x={mix(x(letter), x(to), share)} y={mix(36, 92, share)} w={36} h={40} color={share === 1 ? (right ? HOT : LINE) : INK} lit={share === 1 && right ? 0.3 : 0} size={18}>{letter + 1}</Tile>;
              })}
              {range(5).map((i) => <g key={i}><path d={`M${x(i) - 25} 100V136H${x(i) + 25}V100L${x(i)} 120Z`} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><Note x={x(i)} y={133} color={INK} size={13}>{i + 1}</Note></g>)}
              <Note x={200} y={168}>{t > 2.8 ? "one way: only 1 and 3 are right" : "Exactly two letters must be right."}</Note>
            </>
          );
        }
        return (
          <>
            {MIXED.map((way, n) => t >= n * 0.18 && (
              <g key={n}>
                {way.map((letter, i) => <Tile key={i} x={24 + (n % 5) * 76 + i * 14} y={24 + Math.floor(n / 5) * 34} w={13} h={20} color={letter === i ? GOOD : SOFT} lit={letter === i ? 0.4 : 0} size={12}>{letter + 1}</Tile>)}
              </g>
            ))}
            <Note x={200} y={166}>10 ways to choose the two right letters (green),</Note>
            {t > 3.8 && <Note x={200} y={188} color={GOOD}>2 ways to mix the other three: 10 · 2 = 20</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const GROW = [2, 4, 6, 10, 16, 26, 42, 68];
export function NoThreeInARow({ done }) {
  const word = [..."AABABBAB"];
  return (
    <Scene label="A word of eight letters A and B in which no letter stands three times in a row" seconds={done ? 6 : 4.6} height={done ? 214 : 150} done={done}>
      {(t) => {
        if (!done) {
          const wrong = t > 1 && t < 1.8; // A third A is tried and taken back
          const n = t < 1.8 ? Math.min(2, Math.floor(t / 0.4)) : Math.min(8, 3 + Math.floor((t - 1.8) / 0.4));
          return (
            <>
              {word.map((l, i) => { const bad = wrong && i === 2; const on = i < n || bad; return <Tile key={i} x={46 + i * 44} y={70} w={36} color={bad ? BAD : on ? (l === "A" ? HOT : INK) : SOFT} lit={on ? 0.24 : 0} size={18}>{on ? (bad ? "A" : l) : null}</Tile>; })}
              {wrong && <Line d="M118 54l32 32M150 54l-32 32" color={BAD} w={2.6} />}
              <Note x={200} y={24}>eight letters, each one A or B</Note><Note x={200} y={128} color={wrong ? BAD : LINE}>{wrong ? "AAA is not allowed" : n === 8 ? "one good word" : ""}</Note>
            </>
          );
        }
        const n = Math.min(8, Math.max(2, 2 + Math.floor((t - 0.4) / 0.8)));
        const bar = (v) => v * 1.9;
        return (
          <>
            <Line d="M20 172H384" w={1.6} />
            {GROW.slice(0, n).map((v, i) => {
              const now = i === n - 1 && i > 1;
              const [low, high] = i < 2 ? [v, 0] : [GROW[i - 1], GROW[i - 2]];
              const x = 26 + i * 45;
              return (
                <g key={i}>
                  <rect x={x} y={172 - bar(low)} width={34} height={bar(low)} fill={i === 7 ? GOOD : HOT} fillOpacity="0.5" />{high > 0 && <rect x={x} y={172 - bar(low + high)} width={34} height={bar(high)} fill={i === 7 ? GOOD : INK} fillOpacity={i === 7 ? 0.28 : 0.35} />}
                  <Note x={x + 17} y={164 - bar(v)} color={i === 7 ? GOOD : now ? INK : LINE} size={i === 7 ? 18 : 15}>{v}</Note><Note x={x + 17} y={190} size={13}>{i + 1}</Note>
                </g>
              );
            })}
            <Note x={200} y={209} size={13}>number of letters</Note>
            <Words x={20} y={28} lines={[["Each number is the sum of", INK], ["the two before it.", INK], n > 2 && [`${GROW[n - 2]} + ${GROW[n - 3]} = ${GROW[n - 1]}`, n === 8 ? GOOD : HOT, 16]]} />
          </>
        );
      }}
    </Scene>
  );
}

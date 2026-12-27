import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, grid, mix, part, range, soft, through } from "../math";
import { Bow, Matrix, Tile, Words } from "./kit-maths-a";

/** Empty cells of a matrix. `lit` says which of them have a light. */
const Cells = ({ x, y, rows, columns, lit = () => false, color = HOT, size = 23 }) => range(rows * columns).map((i) => {
  const on = lit(Math.floor(i / columns), i % columns);
  return <Tile key={i} x={x + (i % columns) * size} y={y + Math.floor(i / columns) * size} w={size - 4} color={on ? color : LINE} lit={on ? 0.55 : 0} />;
});
export function RowsTimesColumns({ done }) {
  return (
    <Scene label="A matrix with 2 rows and 3 columns times a matrix with 3 rows and 4 columns" seconds={done ? 5.6 : 4} height={174} done={done}>
      {(t) => {
        const n = done ? Math.min(7, Math.floor(t / 0.62)) : 0;
        const all = done && t > 4.96;
        const [row, column] = [Math.floor(n / 4), n % 4];
        const pair = done ? -1 : Math.min(2, Math.floor((t - 0.6) / 0.9)); // The elements that meet
        return (
          <>
            <Cells x={26} y={70} rows={2} columns={3} lit={(r, c) => !all && r === row && (done || c <= pair)} />
            <Note x={98} y={86} size={18}>·</Note>
            <Cells x={122} y={58} rows={3} columns={4} lit={(r, c) => !all && c === column && (done || r <= pair)} />
            <Note x={224} y={87} size={18}>=</Note>
            {done ? <Cells x={254} y={70} rows={2} columns={4} color={GOOD} lit={(r, c) => r * 4 + c <= n} /> : <Note x={296} y={90} color={HOT} size={24}>?</Note>}
            <Note x={49} y={134} color={INK}>A</Note><Note x={156} y={134} color={INK}>B</Note><Note x={49} y={154} size={13}>2 × 3</Note><Note x={156} y={154} size={13}>3 × 4</Note>
            {done ? <><Note x={288} y={134} color={INK}>AB</Note>{all && <Note x={288} y={154} color={GOOD} size={15}>2 × 4</Note>}</> : <Note x={296} y={134} color={INK}>AB</Note>}
            <Note x={200} y={24}>a row of A meets a column of B</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function AreaOfAShape({ done }) {
  const at = grid(232, 172, 27);
  return (
    <Scene label="The columns of the matrix as arrows. They span a parallelogram." seconds={done ? 5 : 3} height={196} done={done}>
      {(t) => {
        const open = done ? 1 : soft(part(t, 0.3, 2.2)); // The unit square becomes the shape of the matrix
        const [u, v] = [[mix(1, 3, open), mix(0, 1, open)], [mix(0, 2, open), mix(1, 4, open)]];
        const step = done ? Math.floor(t / 1.4) : -1;
        return (
          <>
            {range(6).map((i) => <Line key={i} d={through([at([i, 0]), at([i, 5.6])]) + through([at([0, i]), at([5.6, i])])} color={SOFT} w={1} />)}
            <Cross at={at} box={[-0.4, 6.1, -0.4, 6.1]} names={["", ""]} />
            <path d={through([[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].map(at), true)} fill={step > 2 ? GOOD : HOT} fillOpacity="0.24" />
            <Arrow from={at([0, 0])} to={at(u)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(v)} color={INK} w={2.6} />
            {open === 1 && <><Note x={at(u)[0] + 6} y={at(u)[1] + 15} at="start" size={13} clear>(3, 1)</Note><Note x={at(v)[0] - 6} y={at(v)[1] - 7} at="end" size={13} clear>(2, 4)</Note></>}
            {step === 0 && <Line d="M57 51L119 89" color={HOT} w={24} opacity="0.35" />}
            {step === 1 && <Line d="M119 51L57 89" color={HOT} w={24} opacity="0.35" />}
            <Matrix x={64} y={52} dx={48} dy={38} bars rows={[["3", "2"], ["1", "4"]]} size={19} />
            {done ? <Words x={34} y={138} lines={[step >= 0 && ["3 · 4 = 12"], step >= 1 && ["2 · 1 = 2"], step >= 2 && ["12 − 2 = 10", GOOD, 16]]} /> : <Words x={34} y={138} lines={[["The determinant is"], ["the area of the shape.", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function DoubledBox({ done }) {
  return (
    <Scene label="A box with the volume 5" seconds={done ? 5 : 0} height={196} done={done} later>
      {(t) => {
        const grow = [0, 1, 2].map((i) => (done ? 1 + soft(part(t, 0.5 + i * 1.4, 1.5 + i * 1.4)) : 1));
        const [a, b, c] = [2 * grow[0], 2.5 * grow[1], grow[2]];
        const put = (x, y, z) => [34 + x * 38 + y * 17, 176 - z * 38 - y * 13];
        const full = grow.filter((g) => g === 2).length;
        const cuts = [
          grow[0] > 1 && [put(2, 0, 0), put(2, 0, c), put(2, b, c)],
          grow[1] > 1 && [put(a, 2.5, 0), put(a, 2.5, c), put(0, 2.5, c)],
          grow[2] > 1 && [put(0, 0, 1), put(a, 0, 1), put(a, b, 1)],
        ].filter(Boolean);
        return (
          <>
            {[[[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c]], [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]], [[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]]].map((side, i) => <path key={i} d={through(side.map((p) => put(...p)), true)} fill={full === 3 ? GOOD : HOT} fillOpacity={[0.26, 0.14, 0.38][i]} stroke={INK} strokeWidth="2.2" />)}
            {cuts.map((line, i) => <Line key={i} d={through(line)} color={INK} w={1.4} dash />)}
            {done ? <Words x={286} y={36} gap={24} lines={[["volume 5"], full > 0 && ["· 2 = 10"], full > 1 && ["· 2 = 20"], full > 2 && ["· 2 = 40", GOOD, 17]]} /> : <Words x={222} y={62} lines={[["The volume of the box"], ["is |A| = 5."], null, ["Every edge twice as", HOT], ["long: |2A| = ?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function SwapAndChangeSigns({ done }) {
  return (
    <Scene label="The matrix with the rows 2, 1 and 5, 3 times its inverse gives the identity matrix" seconds={done ? 5 : 0} height={164} done={done} later>
      {(t) => {
        const swap = done ? soft(part(t, 0.6, 2)) : 0;
        const signs = done && t > 2.7;
        const out = done && t > 3.8;
        const bow = 8 * Math.sin(Math.PI * swap);
        const spots = [["2", mix(182, 222, swap) + bow, mix(56, 94, swap) - bow, HOT], ["3", mix(222, 182, swap) - bow, mix(94, 56, swap) + bow, HOT], [signs ? "−1" : "1", 222, 56, signs ? HOT : INK], [signs ? "−5" : "5", 182, 94, signs ? HOT : INK]];
        return (
          <>
            <Matrix x={42} y={56} dx={40} dy={38} rows={[["2", "1"], ["5", "3"]]} size={19} /><Note x={122} y={81} size={18}>·</Note>
            <Matrix x={182} y={56} dx={40} dy={38} rows={done ? [["", ""], ["", ""]] : [["?", "?"], ["?", "?"]]} look={() => ({ color: HOT })} size={19} color={out ? GOOD : LINE} />
            {done && spots.map(([words, x, y, color]) => <Note key={words} x={x} y={y + 6.6} color={out ? GOOD : color} size={19}>{words}</Note>)}
            <Note x={270} y={81} size={18}>=</Note><Matrix x={318} y={56} dx={40} dy={38} rows={[["1", "0"], ["0", "1"]]} size={19} />
            {done && <Note x={200} y={146} color={out ? GOOD : TEXT} size={15}>{out ? "The determinant is 6 − 5 = 1: done." : t > 2.7 ? "Change the signs of 1 and 5." : "Swap 2 and 3."}</Note>}
            {!done && <Note x={200} y={146}>Which matrix undoes the first one?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LightTheMinors({ done }) {
  return (
    <Scene label="A determinant with the unknown number k is worked out along its first row" seconds={done ? 6 : 0} height={180} done={done} later>
      {(t) => {
        const step = done ? Math.min(3, Math.floor(t / 1.3)) : -1;
        const end = done && t > 4.9;
        const look = (r, c) => {
          if (step < 0 || step > 2) return { color: r === 1 && c === 1 ? (end ? GOOD : HOT) : INK, lit: r === 1 && c === 1 ? 1 : 0 };
          if (r === 0) return c === step ? { color: HOT, lit: 1 } : { color: LINE };
          return c === step ? { color: LINE } : { color: INK, lit: 0.9 };
        };
        return (
          <>
            <Matrix x={52} y={44} dx={48} dy={42} bars size={20} rows={[["1", "2", "3"], ["4", end ? "5" : "k", "6"], ["7", "8", "9"]]} look={look} />
            {done ? <Words x={210} y={40} gap={26} lines={[["1 · (9k − 48)", step === 0 ? HOT : TEXT, 15], step > 0 && ["− 2 · (36 − 42)", step === 1 ? HOT : TEXT, 15], step > 1 && ["+ 3 · (32 − 7k)", step === 2 ? HOT : TEXT, 15], step > 2 && ["= 60 − 12k", INK, 16], end && ["It is 0 for k = 5.", GOOD, 16]]} /> : <Words x={210} y={76} lines={[["For which k is"], ["the determinant 0?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function ThirdRowFromTwo({ done }) {
  const x = (c) => 60 + c * 52 + (c === 3 ? 14 : 0);
  return (
    <Scene label="The numbers of the three equations in a table" seconds={done ? 5 : 0} height={190} done={done} later>
      {(t) => {
        const twice = done && t > 1;
        const adding = done && t > 2;
        const met = done && t > 3.6;
        const rows = [twice ? [2, 2, 2, 8] : [1, 1, 1, 4], [2, -1, 3, 1], met ? [4, 1, 5, 9] : adding ? ["2 + 2", "2 − 1", "2 + 3", "8 + 1"] : [4, 1, "λ", "μ"]];
        const show = (v) => String(v).replace("-", "−");
        const small = adding && !met;
        return (
          <>
            {["x", "y", "z", "="].map((name, c) => <Note key={name} x={x(c)} y={22}>{name}</Note>)}
            <Line d="M197 34V170" color={SOFT} />
            {rows.map((row, r) => row.map((v, c) => <Tile key={`${r}${c}`} x={x(c)} y={52 + r * 50} w={r === 2 && small ? 46 : 40} h={34} size={r === 2 && small ? 14 : 17} color={r < 2 ? LINE : met ? GOOD : HOT} lit={r < 2 ? 0 : 0.2}>{show(v)}</Tile>))}
            {twice && <Note x={262} y={58} at="start" color={HOT}>first row · 2</Note>}{adding && <Note x={262} y={108} at="start" color={HOT}>+ second row</Note>}
            {met ? <><Note x={262} y={150} at="start" color={GOOD}>λ = 5 and μ = 9</Note><Note x={262} y={171} at="start" color={GOOD}>5 + 9 = 14</Note></> : !done && <><Note x={262} y={58} at="start">nothing new in</Note><Note x={262} y={77} at="start">the third row:</Note><Note x={262} y={158} at="start" color={HOT}>λ and μ = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlidingTop({ done }) {
  const at = grid(36, 128, 27, 62);
  return (
    <Scene label="The matrix slides the top of a square to the right by 2" seconds={done ? 5.5 : 2.6} height={190} done={done}>
      {(t) => {
        const steps = done ? 5 : 1;
        const n = Math.min(steps, Math.floor((t + 0.3) / 0.9));
        const s = n < steps ? n + soft(part(t, n * 0.9 + 0.1, n * 0.9 + 0.6)) : n;
        return (
          <>
            <Cross at={at} box={[-0.6, 13, -0.3, 1.75]} names={["", ""]} />
            {range(Math.floor(s) + 1).map((k) => <Line key={k} d={through([[0, 0], [1, 0], [2 * k + 1, 1], [2 * k, 1]].map(at), true)} color={LINE} w={1.2} />)}
            <path d={through([[0, 0], [1, 0], [2 * s + 1, 1], [2 * s, 1]].map(at), true)} fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="2.4" />
            {range(n).map((k) => <g key={k}><Arrow from={at([2 * k, 1.14])} to={at([2 * k + 2, 1.14])} color={INK} w={1.8} /><Note x={at([2 * k + 1, 0])[0]} y={at([0, 1.24])[1]} size={13}>+2</Note></g>)}
            {done ? <><Note x={388} y={30} at="end" color={HOT} size={17}>{`A${["⁰", "¹", "²", "³", "⁴", "⁵"][n]}`}</Note><Note x={36} y={163} at="start">50 steps slide the top by 50 · 2 = 100.</Note>{n === 5 && <Note x={36} y={183} at="start" color={GOOD} size={15}>1 + 100 + 0 + 1 = 102</Note>}</> : <Note x={36} y={168} at="start">A keeps the bottom and slides the top. And A⁵⁰?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const UPPER = [[0, 1], [0, 2], [1, 2]];
export function MirroredMatrices({ done }) {
  // `zero` is the place of the 0 on the diagonal, the three bits of `n` stand above it
  const value = (zero, n, r, c) => (r === c ? r !== zero : (n >> UPPER.findIndex(([a, b]) => a === Math.min(r, c) && b === Math.max(r, c))) & 1);
  return (
    <Scene label="Symmetric matrices with the elements 0 and 1 and two ones on the diagonal" seconds={done ? 5 : 4} height={196} done={done}>
      {(t) => {
        if (!done) {
          const pair = UPPER[Math.min(2, Math.floor(t / 1.33))];
          return (
            <>
              <Line d="M30 14L194 178" color={LINE} dash w={1.6} />
              {range(9).map((i) => {
                const [r, c] = [Math.floor(i / 3), i % 3];
                const on = pair.includes(r) && pair.includes(c) && r !== c;
                return <Tile key={i} x={62 + c * 50} y={46 + r * 50} w={42} size={19} color={on ? HOT : LINE} lit={on ? 0.3 : 0}>{value(2, 5, r, c) ? 1 : 0}</Tile>;
              })}
              <Words x={222} y={76} lines={[["one example:"], ["1 + 1 + 0 = 2 on the"], ["diagonal, and equal"], ["numbers on both sides"]]} />
            </>
          );
        }
        return (
          <>
            {range(24).map((i) => t >= i * 0.17 && (
              <g key={i}>
                {range(9).map((k) => {
                  const [r, c] = [Math.floor(k / 3), k % 3];
                  const one = value(2 - Math.floor(i / 8), i % 8, r, c);
                  return <rect key={k} x={24 + (i % 8) * 45 + c * 11} y={14 + Math.floor(i / 8) * 47 + r * 11} width="9.5" height="9.5" rx="2" fill={one ? (r === c ? INK : HOT) : "var(--bg-tertiary)"} stroke={one ? "none" : SOFT} />;
                })}
              </g>
            ))}
            <Note x={200} y={166}>3 diagonals, each with 2 · 2 · 2 ways above them</Note>
            {t > 4.2 && <Note x={200} y={188} color={GOOD} size={16}>3 · 8 = 24</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const LETTERS = [["a", "b", "c"], ["b", "c", "a"], ["c", "a", "b"]];
export function SixDiagonals({ done }) {
  const at = (r, c) => [42 + c * 38, 46 + r * 46];
  return (
    <Scene label="The letters a, b and c in a determinant. Each row starts one letter later." seconds={done ? 6 : 0} height={184} done={done} later>
      {(t) => {
        const n = done ? Math.min(6, Math.floor(t / 0.75)) : -1; // Three products go down, three go up
        const lines = range(6).map((k) => (k < 3 ? [at(0, k), at(2, k + 2)] : [at(2, k - 3), at(0, k - 1)]));
        return (
          <>
            {lines.map((line, k) => k <= n && <Line key={k} d={through(line)} color={k < 3 ? HOT : LINE} w={k === n ? 20 : 3} opacity={k === n ? 0.4 : 0.55} />)}
            <Line d={`M20 24V160M${at(0, 2)[0] + 21} 24V160`} color={LINE} />
            {range(15).map((i) => { const [r, c] = [Math.floor(i / 5), i % 5]; return (c < 3 || done) && <Note key={i} x={at(r, c)[0]} y={at(r, c)[1] + 7} color={c < 3 ? INK : LINE} size={20}>{LETTERS[r][c % 3]}</Note>; })}
            {done ? <Words x={228} y={36} gap={24} lines={[["down: + acb + bac + cba", n < 3 ? HOT : TEXT], n > 2 && ["up: − c³ − a³ − b³", n < 6 ? INK : TEXT], n > 5 && ["3abc − a³ − b³ − c³"], n > 5 && ["= −6 · (36 − 3 · 11)"], n > 5 && ["= −18", GOOD, 17]]} /> : <Words x={186} y={66} lines={[["a + b + c = 6"], ["ab + bc + ca = 11"], null, ["determinant = ?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function OntoTheLine({ done }) {
  const [x, y] = [46, 158];
  const along = 36; // The length of Av
  const v = [along + 22, 92];
  const at = (n) => [x + v[0] + along * n, y - v[1]];
  return (
    <Scene label="A moves the point v to a line. Used once more, A changes nothing." seconds={done ? 6.5 : 4} height={194} done={done}>
      {(t) => {
        const fall = done ? 1 : soft(part(t, 0.4, 1.8));
        const steps = done && t > 3 ? [0, 1, 3, 7].slice(0, 1 + Math.floor((t - 3) / 0.8)) : [];
        return (
          <>
            <Line d={`M12 ${y}H388`} w={1.6} /><Dot x={x} y={y} r={3.5} />
            <Arrow from={[x, y]} to={at(0)} color={INK} w={2.6} /><Note x={at(0)[0] - 8} y={at(0)[1] - 8} color={INK} size={15}>v</Note>
            <Line d={through([at(0), [x + along, y]])} dash w={1.6} />
            {fall < 1 && <Dot x={mix(at(0)[0], x + along, fall)} y={mix(at(0)[1], y, fall)} r={6} color={HOT} />}
            {fall === 1 && <><Arrow from={[x, y]} to={[x + along, y]} color={HOT} w={3.4} /><Note x={x + along - 4} y={y + 20} color={HOT}>Av</Note></>}
            {!done && fall === 1 && <><circle cx={x + along} cy={y} r={7 + 5 * Math.sin(Math.PI * part(t, 2.4, 3.2))} stroke={HOT} strokeWidth="2" /><Note x={156} y={y + 20} at="start">A²v = Av: it stays where it is</Note></>}
            {!done && <Words x={186} y={58} lines={[["A takes v to a line."], ["B = I − A is the rest."]]} />}
            {done && <Arrow from={[x, y]} to={[x + 22, y - v[1]]} color={GOOD} w={2.6} />}{done && <Note x={x + 6} y={y - v[1] - 8} color={GOOD}>Bv</Note>}
            {done && t < 3 && <Words x={156} y={52} lines={[["v = Av + Bv", INK, 15], ["Bv goes to 0 under A: AB = 0", GOOD], ["and B twice is B: B² = B", GOOD]]} />}
            {steps.map((n, i) => <g key={n}>{i > 0 && <Bow from={at(steps[i - 1])} to={at(n)} r={5} bend={-10 - 3 * i} color={HOT} />}<Dot x={at(n)[0]} y={at(n)[1]} r={5} color={i ? GOOD : INK} />{i > 0 && <Note x={at(n)[0]} y={at(n)[1] + 22} color={GOOD} size={13}>{`v + ${n === 1 ? "" : n}Av`}</Note>}</g>)}
            {steps.length > 0 && <Note x={384} y={20} at="end">I + A again and again: 1, 3, 7, … = 2ⁿ − 1</Note>}
            {done && t > 5.4 && <Note x={384} y={y + 26} at="end">Everything lands on a line, so |A| = 0.</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function EqualSteps({ done }) {
  const at = grid(40, 30, 17, 9.4);
  return (
    <Scene label="The matrix moves the point (1, 0) to (3, −4)" seconds={done ? 5 : 2.6} height={200} done={done}>
      {(t) => {
        const steps = done ? 4 : 1;
        const s = Math.min(steps, Math.max(0, t - 0.4) * (done ? 1 : 0.7));
        const n = Math.floor(s);
        return (
          <>
            <Cross at={at} box={[-1, 11, -17.4, 1.6]} names={["", ""]} />
            {n > 0 && <><Line d={through([at([1, 0]), at([3, 0]), at([3, -4])])} color={INK} dash w={1.5} /><Note x={at([3, 0])[0] + 7} y={at([0, -2])[1] + 5} at="start" size={13}>4</Note></>}
            {range(n).map((k) => <Arrow key={k} from={at([2 * k + 1, -4 * k])} to={at([2 * k + 3, -4 * k - 4])} color={HOT} w={2.6} />)}
            {range(n + 1).map((k) => <Mark key={k} at={at} p={[2 * k + 1, -4 * k]} dx={k ? 12 : 6} dy={k ? 4 : -9}>{`(${2 * k + 1}, ${k ? "−" + 4 * k : 0})`}</Mark>)}
            {s > n && <Dot x={at([2 * s + 1, 0])[0]} y={at([0, -4 * s])[1]} r={6} color={HOT} />}
            {done ? <Words x={232} y={60} lines={[["every step: 2 to the"], ["right and 4 down"], null, n === 4 && ["after 100 steps:"], n === 4 && ["1 + 100 · 2 = 201", GOOD, 16]]} /> : <Words x={222} y={70} lines={[["A moves (1, 0) to its"], ["first column (3, −4)."], null, ["Where is the point", HOT], ["after 100 steps?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

const PRODUCTS = [0, 0, 0, 0, 0, 1, 2, 2, 4]; // All products of two numbers from 0, 1 and 2
const TRIES = [[1, 2, 0, 2], [2, 1, 2, 1], [1, 1, 2, 0]];
export function EqualProducts({ done }) {
  return (
    <Scene label="Matrices with the elements 0, 1 and 2 and their two products ad and bc" seconds={done ? 5.5 : 4.5} height={208} done={done}>
      {(t) => {
        if (!done) {
          const [a, b, c, d] = TRIES[Math.min(2, Math.floor(t / 1.5))];
          return (
            <>
              <Matrix x={92} y={76} dx={58} dy={54} size={24} rows={[[a, b], [c, d]]} look={(r, col) => ({ color: r === col ? HOT : INK, lit: 0.6 })} />
              <Words x={212} y={80} gap={26} lines={[[`ad = ${a * d}`, HOT, 17], [`bc = ${b * c}`, INK, 17], [a * d === b * c ? "equal: determinant 0" : "not equal"]]} /><Note x={121} y={188} size={13}>examples</Note>
            </>
          );
        }
        const step = Math.floor(t / 1.05);
        const values = [0, 1, 2, 4];
        return (
          <>
            <Note x={127} y={14} size={13}>bc</Note><Note x={14} y={112} size={13}>ad</Note>
            {PRODUCTS.map((v, i) => <g key={i}><Note x={52 + i * 19} y={30} size={12}>{v}</Note><Note x={33} y={48 + i * 19} size={12}>{v}</Note></g>)}
            {range(81).map((i) => {
              const [p, q] = [PRODUCTS[Math.floor(i / 9)], PRODUCTS[i % 9]];
              const on = p === q && values.indexOf(p) <= step;
              return <Tile key={i} x={52 + (i % 9) * 19} y={44 + Math.floor(i / 9) * 19} w={15} color={on ? (step > 3 ? GOOD : HOT) : SOFT} lit={on ? 0.6 : 0} />;
            })}
            <Words x={244} y={50} gap={25} lines={[["both 0: 5 · 5 = 25"], step > 0 && ["both 1: 1"], step > 1 && ["both 2: 2 · 2 = 4"], step > 2 && ["both 4: 1"], step > 3 && ["31 of 81", GOOD, 17]]} />
          </>
        );
      }}
    </Scene>
  );
}

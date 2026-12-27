import { Line, Note, Scene } from "../kit";
import { Cross } from "../kitPlane";
import { GOOD, HOT, INK, LINE, TAU, clamp, grid, mix, part, range, soft, through, trace } from "../math";

const Region = ({ at, low, high, from, to, color, opacity = 0.26 }) => (
  <path d={through([...trace((x) => at([x, low(x)]), from, to, 70), ...trace((x) => at([x, high(x)]), from, to, 70).reverse()], true)} fill={color} fillOpacity={opacity} />
);

/**
 * An integral whose area fits twice under `top`: the area is turned over and put on itself.
 * `top(x)` = f(x) + f(a + b − x), with the limits a = `from` and b = `to`.
 */
function FitsTwice({ label, at, box, from, to, f, top, xs, words, both, after, done, height = 205 }) {
  const zero = () => 0;
  return (
    <Scene label={label} seconds={done ? 6 : 4} height={height} done={done}>
      {(t) => {
        const now = mix(from, to, soft(part(t, 0.2, done ? 1.4 : 3)));
        const [turn, lift] = [soft(part(t, 1.8, 3)), soft(part(t, 3.2, 4.4))];
        // The copy: first f, then its mirror image, then on top of f
        const middle = (from + to) / 2;
        const flip = (x) => middle + (x - middle) * (1 - 2 * turn);
        const copy = [...trace((x) => at([flip(x), 0]), from, to, 70), ...trace((x) => at([flip(x), f(x)]), from, to, 70).reverse()];
        const mirror = (x) => top(x) - f(x);
        return (
          <>
            {now > from && <Region at={at} low={zero} high={f} from={from} to={now} color={done && lift === 1 ? GOOD : HOT} opacity={0.3} />}
            {done && turn > 0 && lift === 0 && <path d={through(copy, true)} fill={INK} fillOpacity="0.2" stroke={INK} strokeWidth="1.6" />}
            {done && lift > 0 && <Region at={at} low={(x) => lift * f(x)} high={(x) => mirror(x) + lift * f(x)} from={from} to={to} color={INK} opacity={0.2} />}
            <Cross at={at} box={box} />
            {done && lift === 1 && <Line d={through(trace((x) => at([x, top(x)]), from, to, 70))} color={GOOD} w={2.4} />}
            <Line d={through(trace((x) => at([x, f(x)]), from, to, 90))} color={HOT} w={2.6} />
            {xs.map(([x, name]) => <g key={name}><Line d={`M${at([x, 0])[0]} ${at([0, 0])[1] - 4}v8`} w={1.6} /><Note x={at([x, 0])[0]} y={at([0, 0])[1] + 18} size={13}>{name}</Note></g>)}
            <Note x={words[1]} y={words[2]} at="start" color={HOT}>{words[0]}</Note>
            {done && t > 4.5 && <><Note x={both[1]} y={both[2]} at={both[3] ?? "start"}>{both[0]}</Note><Note x={after[1]} y={after[2]} at={both[3] ?? "start"} color={GOOD} size={15}>{after[0]}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
const HALF = Math.PI / 2;
export const MeanOfSquare = ({ done }) => (
  <FitsTwice done={done} label="The area under y = sin² x from 0 to π/2" at={grid(50, 172, 130, 128)} box={[-0.15, 2.6, -0.1, 1.24]} from={0} to={HALF} f={(x) => Math.sin(x) ** 2} top={() => 1} xs={[[HALF, "π/2"]]}
    words={["y = sin² x", 268, 58]} both={["twice: 1 · π/2", 268, 96]} after={["once: π/4", 268, 122]} />
);
const root = (x) => Math.sqrt(x) / (Math.sqrt(x) + Math.sqrt(10 - x));
export const RootsThatSwap = ({ done }) => (
  <FitsTwice done={done} label="The area under y = √x / (√x + √(10 − x)) from 2 to 8" at={grid(34, 172, 30, 125)} box={[-0.5, 9.6, -0.1, 1.24]} from={2} to={8} f={root} top={() => 1} xs={[[2, "2"], [8, "8"]]}
    words={["f(x)", 280, 86]} both={["twice: 6 · 1", 318, 60]} after={["once: 3", 318, 86]} />
);
const factor = (x) => Math.cos(x) / (1 + Math.exp(x));
export const FactorThatDisappears = ({ done }) => (
  <FitsTwice done={done} label="The area under y = cos x / (1 + eˣ) from −π/2 to π/2" at={grid(200, 172, 92, 128)} box={[-2, 2, -0.1, 1.24]} from={-HALF} to={HALF} f={factor} top={Math.cos} xs={[[-HALF, "−π/2"], [HALF, "π/2"]]}
    words={["f(x)", 156, 146]} both={["twice: under cos x", 276, 40]} after={["2 : 2 = 1", 276, 64]} />
);
const bell = (x) => Math.sin(x) / (1 + Math.cos(x) ** 2);
export const RemovingX = ({ done }) => (
  <FitsTwice done={done} label="The area under y = x sin x / (1 + cos² x) from 0 to π" at={grid(50, 176, 78, 47)} box={[-0.25, 4.3, -0.2, 3.45]} from={0} to={Math.PI} f={(x) => x * bell(x)} top={(x) => Math.PI * bell(x)} xs={[[Math.PI, "π"]]} height={208}
    words={["y = x · g(x)", 268, 82]} both={["twice: under π · g(x)", 252, 36]} after={["½ · π · π/2 = π²/4", 252, 60]} />
);

export function Staircase({ done }) {
  const at = grid(52, 186, 118, 40);
  const steps = [[0, 1, 0], [1, Math.SQRT2, 1], [Math.SQRT2, Math.sqrt(3), 2], [Math.sqrt(3), 2, 3]];
  return (
    <Scene label="The curve y = x² and the staircase of its whole parts" seconds={5} height={212} done={done}>
      {(t) => {
        const x = 2 * soft(part(t, 0.2, 3.6));
        return (
          <>
            {[1, 2, 3, 4].map((y) => <Line key={y} d={through([at([0, y]), at([2.1, y])])} color="var(--border-primary)" w={1.3} />)}
            {done && steps.map(([a, b, h]) => x > a && h > 0 && <path key={a} d={through([[a, 0], [a, h], [Math.min(x, b), h], [Math.min(x, b), 0]].map(at), true)} fill={GOOD} fillOpacity="0.24" />)}
            <Cross at={at} box={[-0.12, 2.35, -0.2, 4.45]} />
            <Line d={through(trace((s) => at([s, s * s]), 0, 2.06, 60))} color={INK} w={2} dash />
            {steps.map(([a, b, h]) => x > a && <Line key={a} d={through([at([a, h]), at([Math.min(x, b), h])])} color={HOT} w={3.4} />)}
            {[1, 2, 3, 4].map((y) => <Note key={y} x={43} y={at([0, y])[1] + 5} at="end" size={13}>{y}</Note>)}
            <Note x={at([2, 0])[0]} y={205} size={13}>2</Note>{done && [[1, "1"], [Math.SQRT2, "√2"], [Math.sqrt(3), "√3"]].map(([s, name]) => x > s && <Note key={name} x={at([s, 0])[0]} y={205} size={13} color={GOOD}>{name}</Note>)}
            <Note x={150} y={98} at="end">y = x²</Note>{!done && <Note x={314} y={76} at="start" color={HOT}>y = [x²]</Note>}
            {done && x === 2 && <><Note x={306} y={74} at="start" color={INK}>1 · (√2 − 1)</Note><Note x={306} y={96} at="start" color={INK}>2 · (√3 − √2)</Note><Note x={306} y={118} at="start" color={INK}>3 · (2 − √3)</Note><Line d="M306 128H392" w={1.4} /><Note x={306} y={148} at="start" color={GOOD}>5 − √2 − √3</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function MovingLimits({ done }) {
  const at = grid(36, 178, 172, 62);
  const f = (x) => Math.sqrt(1 + x ** 3);
  return (
    <Scene label="The area under y = √(1 + t³) between the moving limits x and x²" seconds={done ? 5 : 6} height={208} done={done}>
      {(t) => {
        const x = done ? 1 + 0.14 * soft(part(t, 0.3, 2.8)) : 1.24 - 0.09 * Math.cos((TAU * t) / 6);
        const end = done && t > 2.9;
        return (
          <>
            {!done && <Region at={at} low={() => 0} high={f} from={x} to={x * x} color={HOT} />}
            {done && x > 1 && <><Region at={at} low={() => 0} high={f} from={x} to={x * x} color={GOOD} opacity={0.32} /><Region at={at} low={() => 0} high={f} from={1} to={x} color={HOT} opacity={0.32} /></>}
            <Cross at={at} box={[-0.06, 2, -0.1, 2.72]} names={["t", ""]} /><Line d={through(trace((s) => at([s, f(s)]), 0, 1.76, 80))} color={INK} w={2.4} /><Note x={52} y={98} at="start">y = √(1 + t³)</Note>
            {[[x, "x", HOT], [x * x, "x²", done ? GOOD : HOT]].map(([s, name, color], i) => (!done || x > 1.06) && <g key={name}><Line d={through([at([s, 0]), at([s, f(s)])])} color={color} w={2.4} /><Note x={at([s, 0])[0] + (i ? 5 : 0)} y={197} color={color}>{name}</Note></g>)}
            {done && <><Line d={through([at([1, 0]), at([1, f(1)])])} color={INK} w={1.8} /><Note x={at([1, 0])[0] - (x > 1.06 ? 9 : 0)} y={197}>1</Note></>}
            {end && <><Note x={200} y={32} at="end" color={GOOD}>x² runs twice as fast</Note><Note x={200} y={52} at="end" color={GOOD}>2√2 − √2 = √2</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SumToIntegral({ done }) {
  const at = grid(46, 170, 150, 262);
  const f = (x) => x / (1 + x * x);
  return (
    <Scene label="Bars of width 1/n under the curve y = x / (1 + x²)" seconds={6} height={200} done={done}>
      {(t) => {
        const n = [2, 4, 8, 16, 32][clamp(Math.floor(t / 1.04), 0, 4)];
        const fine = done && t > 5.2;
        return (
          <>
            {fine ? <Region at={at} low={() => 0} high={f} from={0} to={2} color={GOOD} opacity={0.3} />
              : range(2 * n).map((i) => { const [a, y] = at([i / n, f((i + 1) / n)]); return <rect key={i} x={a} y={y} width={150 / n} height={170 - y} fill={HOT} fillOpacity="0.26" stroke={HOT} strokeWidth={n > 20 ? 0.7 : 1.4} />; })}
            <Cross at={at} box={[-0.12, 2.3, -0.02, 0.61]} /><Line d={through(trace((x) => at([x, f(x)]), 0, 2.15, 80))} color={INK} w={2.4} />
            <Note x={at([2, 0])[0]} y={189} color={done ? GOOD : HOT}>{done ? "2n/n = 2" : "?"}</Note><Note x={38} y={186}>0</Note>
            <Note x={64} y={42} at="start">{fine ? "n → ∞" : `n = ${n}`}</Note>
            {fine ? <Note x={200} y={112} color={GOOD} size={15}>½ ln 5</Note> : <Note x={384} y={24} at="end">{2 * n} bars, each 1/n wide</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function PowersOfTangent({ done }) {
  const at = grid(60, 172, 300, 142);
  const power = (n) => (x) => Math.tan(x) ** n;
  const end = Math.PI / 4;
  return (
    <Scene label={done ? "The curves y = tanⁿ x from 0 to π/4 for growing n" : "The area under y = tan² x from 0 to π/4"} seconds={done ? 6 : 0} height={202} done={done} later>
      {(t) => {
        const n = done ? mix(1, 10, part(t, 0.4, 4.6)) : 2;
        return (
          <>
            {done && [1, 2, 4, 6, 8].map((k) => k < n && <Line key={k} d={through(trace((x) => at([x, power(k)(x)]), 0, end, 60))} color={LINE} w={1.3} />)}
            <Region at={at} low={() => 0} high={power(n)} from={0} to={end} color={done ? GOOD : HOT} opacity={0.32} />
            <Cross at={at} box={[-0.06, 1.05, -0.05, 1.12]} /><Line d={through([at([end, 0]), at([end, 1])]) + through([at([0, 1]), at([end, 1])])} dash w={1.4} />
            <Line d={through(trace((x) => at([x, power(n)(x)]), 0, end, 70))} color={done ? GOOD : HOT} w={2.6} />
            <Note x={at([end, 0])[0]} y={191}>π/4</Note><Note x={51} y={at([0, 1])[1] + 5} at="end">1</Note>
            <Note x={84} y={52} at="start" color={done ? GOOD : HOT} size={15}>{done ? `n = ${Math.floor(n)}` : "I₂ = this area"}</Note>
            {done && t > 4.8 && <><Note x={84} y={76} at="start">I₈ + I₁₀ = 1/9</Note><Note x={84} y={97} at="start" color={GOOD}>I₁₀ &lt; 1/18</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

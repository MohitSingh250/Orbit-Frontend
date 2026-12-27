import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, grid, mix, part, rad, range, soft, through, trace } from "../math";
import { Arc, Tile } from "./kit-maths-a";

const NAMES = ["Re", "Im"];
const turn = (a, r = 1) => [r * Math.cos(a), r * Math.sin(a)];

export function QuarterTurns({ done }) {
  const at = grid(112, 112, 72);
  const first = done ? 2024 : 0;
  const steps = done ? 3 : 2;
  return (
    <Scene label="A pointer that makes a quarter turn for every factor i" seconds={done ? 5 : 3.4} height={224} done={done}>
      {(t) => {
        const n = Math.min(steps, Math.floor((t + 0.3) / 1.4));
        const on = n < steps ? soft(part(t, n * 1.4 + 0.3, n * 1.4 + 1.1)) : 0;
        const a = ((n + on) * Math.PI) / 2;
        const now = first + n + (on > 0.5 ? 1 : 0);
        const last = done && now === 2027;
        return (
          <>
            <Cross at={at} box={[-1.45, 1.5, -1.45, 1.5]} names={["", ""]} /><Ring x={112} y={112} r={72} color={SOFT} />
            {["1", "i", "−1", "−i"].map((words, k) => { const p = turn((k * Math.PI) / 2); return <Mark key={words} at={at} p={p} dx={k % 2 ? 16 : p[0] * 17} dy={k % 2 ? 3 - p[1] * 9 : 19} side="middle" color={last && k === 3 ? GOOD : INK}>{words}</Mark>; })}
            <Arc x={112} y={112} r={30} to={a} color={HOT} w={2} head />
            <Arrow from={at([0, 0])} to={at(turn(a))} color={last ? GOOD : HOT} w={3} />
            <Note x={226} y={64} at="start">every factor i is</Note><Note x={226} y={83} at="start">a quarter turn</Note>
            {done ? <><Note x={226} y={118} at="start">2024 = 4 · 506: back at 1</Note><Note x={226} y={156} at="start" color={last ? GOOD : HOT} size={18}>{`i${sup(now)} = ${["1", "i", "−1", "−i"][now % 4]}`}</Note></> : <><Note x={226} y={120} at="start" color={HOT} size={18}>{`i${sup(now)} = ${["1", "i", "−1"][now]}`}</Note><Note x={226} y={156} at="start" size={18}>i²⁰²⁷ = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
const sup = (n) => [...String(n)].map((digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[digit]).join("");

export function DividingTurns({ done }) {
  const at = grid(96, 112, 66);
  return (
    <Scene label="The numbers 1 + i and 1 − i as arrows" seconds={done ? 4 : 0} height={218} done={done} later>
      {(t) => {
        // Dividing both by 1 − i turns them by 45° and makes them shorter by √2
        const share = done ? soft(part(t, 0.8, 2.6)) : 0;
        const length = Math.SQRT2 ** (1 - share);
        const [top, low] = [turn(rad(45 + 45 * share), length), turn(rad(-45 + 45 * share), length)];
        const over = share === 1;
        return (
          <>
            <Cross at={at} box={[-1.2, 1.9, -1.45, 1.5]} names={NAMES} />
            {done && <><Line d={through([at([0, 0]), at([1, 1])])} color={SOFT} /><Line d={through([at([0, 0]), at([1, -1])])} color={SOFT} /></>}
            {done && <Arc x={96} y={112} r={26} from={rad(-45 + 45 * share)} to={rad(45 + 45 * share)} color={HOT} fill={0.2} w={1.8} />}
            <Arrow from={at([0, 0])} to={at(low)} color={INK} w={2.8} /><Arrow from={at([0, 0])} to={at(top)} color={over ? GOOD : HOT} w={2.8} />
            <Note x={at([1, 0])[0] + 12} y={at([0, 1])[1] - 4} at="start" color={share ? LINE : HOT}>1 + i</Note><Note x={at([1, 0])[0] + 12} y={at([0, -1])[1] + 12} at="start" color={share ? LINE : INK}>1 − i</Note>
            {over && <><Note x={at([0, 0])[0] - 12} y={at([0, 1])[1] + 6} at="end" color={GOOD} size={17}>i</Note><Note x={at([1, 0])[0]} y={132} color={INK}>1</Note></>}
            {done ? <><Note x={234} y={78} at="start">Divide both by 1 − i:</Note><Note x={234} y={97} at="start">both turn by 45°.</Note>{over && <><Note x={234} y={136} at="start" color={GOOD}>45° − (−45°) = 90°</Note><Note x={234} y={160} at="start" color={GOOD}>(1 + i)/(1 − i) = i</Note></>}</> : <><Note x={234} y={104} at="start">(1 + i)/(1 − i):</Note><Note x={234} y={124} at="start" color={HOT}>in which direction?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TouchingParabola({ done }) {
  const at = grid(54, 152, 28, 12);
  return (
    <Scene label="The parabola y = x² − kx + 9 for different k" seconds={done ? 4 : 6} height={214} done={done}>
      {(t) => {
        const k = done ? mix(7.2, 6, soft(part(t, 0.3, 2.8))) : 5.9 + 1.3 * Math.cos((TAU * t) / 6);
        const under = (k * k) / 4 - 9;
        const touch = done && k === 6;
        const roots = under < 0 ? [] : [k / 2 - Math.sqrt(under), k / 2 + Math.sqrt(under)];
        return (
          <>
            <Cross at={at} box={[-1, 8.6, -4.4, 11.6]} />
            <Line d={through(trace((x) => at([x, x * x - k * x + 9]), k / 2 - Math.sqrt(11 + under), k / 2 + Math.sqrt(11 + under), 70).filter(([x]) => x > 24))} color={touch ? GOOD : HOT} w={2.6} />
            <Mark at={at} p={[0, 9]} dx={-9} dy={5} side="end">9</Mark>
            {roots.map((x, i) => <Dot key={i} x={at([x, 0])[0]} y={152} r={6} color={touch ? GOOD : INK} />)}
            {touch && <Note x={at([3, 0])[0]} y={172} color={GOOD}>x = 3, twice</Note>}
            <Note x={286} y={done ? 78 : 88} at="start" color={done ? (touch ? GOOD : HOT) : TEXT} size={done ? 17 : 14}>{done ? `k = ${k.toFixed(1)}` : "k moves it."}</Note>
            {!done && <><Note x={286} y={108} at="start" color={HOT}>When is there</Note><Note x={286} y={127} at="start" color={HOT}>only one root?</Note></>}
            {done && <Note x={286} y={104} at="start">{touch ? "k² − 36 = 0" : "two roots"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const [A, B] = [(5 + Math.sqrt(13)) / 2, (5 - Math.sqrt(13)) / 2]; // The roots of x² − 5x + 3
export function SquareOfTheSum({ done }) {
  const u = 36;
  const [a, b] = [A * u, B * u];
  return (
    <Scene label="A square with the side α and a square with the side β" seconds={done ? 4.5 : 0} height={212} done={done} later>
      {(t) => {
        const near = done ? soft(part(t, 0.3, 1.5)) : 0; // The small square moves to the corner of the large one
        const fill = done ? part(t, 1.7, 2.5) : 0;
        const [x, y] = [28, 18 + b];
        const [bx, by] = [mix(214, x + a, near), mix(y + a - b, y - b, near)];
        return (
          <>
            <Tile x={x + a / 2} y={y + a / 2} w={a} color={HOT} lit={0.2} size={20}>α²</Tile>
            <rect x={bx} y={by} width={b} height={b} rx="2" fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="1.8" /><Note x={bx + b / 2} y={by + b / 2 + 5} color={INK} size={13}>β²</Note>
            {fill > 0 && <g opacity={fill}><Tile x={x + a / 2} y={y - b / 2} w={a} h={b} color={LINE} lit={0.18} size={14}>αβ = 3</Tile><Tile x={x + a + b / 2} y={y + a / 2} w={b} h={a} color={LINE} lit={0.18} size={14}>3</Tile></g>}
            {near < 0.02 && <><Note x={x + a + 8} y={y + 40} at="start" size={13}>side α</Note><Note x={214 + b / 2} y={y + a - b - 9} size={13}>side β</Note></>}
            {!done && <><Note x={256} y={62} at="start">α, β: roots of</Note><Note x={256} y={81} at="start">x² − 5x + 3 = 0</Note><Note x={256} y={118} at="start" color={HOT}>α² + β² = ?</Note></>}
            {near === 1 && <><Note x={232} y={62} at="start" color={INK}>side α + β = 5</Note><Note x={232} y={86} at="start" color={INK}>whole square 25</Note></>}
            {done && t > 2.8 && <><Note x={232} y={122} at="start">Take off αβ two times:</Note><Note x={232} y={150} at="start" color={GOOD} size={17}>25 − 3 − 3 = 19</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function RootsOfOne({ done }) {
  const at = grid(110, 120, 54);
  const w = turn(rad(120));
  const w2 = turn(rad(240));
  return (
    <Scene label="The three cube roots of 1 as arrows in the plane" seconds={done ? 5.5 : 0} height={218} done={done} later>
      {(t) => {
        const one = done ? soft(part(t, 0.4, 1.6)) : 0; // ω moves to the end of 1
        const two = done ? soft(part(t, 2.4, 3.6)) : 0; // −ω² comes after it
        const half = turn(rad(60));
        return (
          <>
            <Cross at={at} box={[-1.7, 1.9, -1.6, 2.05]} names={["", ""]} /><Ring x={110} y={120} r={54} color={SOFT} />
            <Arrow from={at([0, 0])} to={at([1, 0])} color={INK} w={2.6} /><Note x={at([1, 0])[0] + 8} y={138}>1</Note>
            <Arrow from={at([one, 0])} to={at([one + w[0], w[1]])} color={INK} w={2.6} />{one < 0.1 && <Note x={at(w)[0] - 8} y={at(w)[1] - 6} color={INK}>ω</Note>}
            <Arrow from={at([0, 0])} to={at(w2)} color={HOT} w={2.6} /><Note x={at(w2)[0] - 8} y={at(w2)[1] + 16} color={HOT}>ω²</Note>
            {one === 1 && <Arrow from={at([0, 0])} to={at(half)} color={GOOD} w={2.8} />}
            {two > 0 && <Arrow from={at(half)} to={at([half[0] * (1 + two), half[1] * (1 + two)])} color={GOOD} w={2.8} />}
            {!done && <><Note x={236} y={78} at="start">1, ω and ω² stand</Note><Note x={236} y={97} at="start">120° apart.</Note><Note x={236} y={134} at="start" color={HOT}>(1 + ω − ω²)⁶ = ?</Note></>}
            {one === 1 && <Note x={236} y={58} at="start" color={GOOD}>1 + ω = −ω²</Note>}
            {two === 1 && <Note x={236} y={86} at="start" color={GOOD}>1 + ω − ω² = −2ω²</Note>}
            {done && t > 4.2 && <><Note x={236} y={126} at="start">length 2, direction 60°</Note><Note x={236} y={145} at="start">6 · 60° = one full turn</Note><Note x={236} y={176} at="start" color={GOOD} size={17}>2⁶ = 64</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function BeyondTwo({ done }) {
  const at = grid(42, 132, 30, 15);
  return (
    <Scene label="The parabola x² − 2ax + a² − a + 1 and the place x = 2" seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => {
        const a = done ? 2 + soft(part(t, 0.5, 1.9)) + soft(part(t, 3, 4.8)) : 2;
        const w = Math.sqrt(a - 1);
        const end = a === 4;
        const words = a <= 2 ? "one root is only 1" : a === 3 ? "one root is only 1.59" : end ? "both lie beyond 2" : "";
        return (
          <>
            <Cross at={at} box={[-0.7, 11.4, -4, 8]} />
            <Line d={through([at([2, -4]), at([2, 7.4])])} dash w={1.6} /><Note x={at([2, 0])[0]} y={at([0, -4])[1] + 14} size={13}>2</Note>
            <Line d={through(trace((x) => at([x, (x - a) ** 2 - a + 1]), a - Math.sqrt(7 + a - 1), a + Math.sqrt(7 + a - 1), 60).filter(([x]) => x > 16))} color={end ? GOOD : INK} w={2.6} />
            {[a - w, a + w].map((x, i) => <Dot key={i} x={at([x, 0])[0]} y={132} r={6} color={x > 2 && done ? GOOD : HOT} />)}
            <Note x={392} y={32} at="end" color={end ? GOOD : HOT} size={17}>{`a = ${done ? a.toFixed(1).replace(".0", "") : "2"}`}</Note><Note x={392} y={54} at="end" color={end ? GOOD : TEXT}>{words}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function SixSteps({ done }) {
  const at = grid(112, 112, 74);
  return (
    <Scene label="A number x on the unit circle and its reciprocal 1/x, its mirror image" seconds={done ? 6 : 0} height={224} done={done} later>
      {(t) => {
        const n = done ? Math.min(5, Math.floor(t / 1.05)) : 1;
        const on = done && n < 5 ? soft(part(t, n * 1.05 + 0.45, n * 1.05 + 1.05)) : 0;
        const a = rad(60 * (n + on));
        const still = on === 0;
        const last = done && n === 5;
        const value = [2, 1, -1, -2, -1, 1][n];
        return (
          <>
            <Cross at={at} box={[-1.35, 1.7, -1.4, 1.42]} names={["", ""]} /><Ring x={112} y={112} r={74} color={SOFT} />
            {done && range(6).map((k) => <Dot key={k} x={at(turn(rad(60 * k)))[0]} y={at(turn(rad(60 * k)))[1]} r={3} color={LINE} />)}
            <Line d={through([at(turn(a)), at([2 * Math.cos(a), 0]), at(turn(-a))])} dash w={1.5} />
            <Arrow from={at([0, 0])} to={at(turn(a))} color={HOT} w={2.8} /><Arrow from={at([0, 0])} to={at(turn(-a))} color={INK} w={2.8} />
            {!done && <><Note x={at(turn(a))[0] + 8} y={at(turn(a))[1] - 8} at="start" color={HOT}>x</Note><Note x={at(turn(-a))[0] + 8} y={at(turn(-a))[1] + 16} at="start" color={INK}>1/x</Note><Mark at={at} p={[1, 0]} dx={12} dy={-8}>1</Mark></>}
            {done && still && Math.abs(value) < 2 && <Dot x={at([value, 0])[0]} y={112} r={5.5} color={last ? GOOD : INK} />}
            {!done ? <><Note x={246} y={86} at="start">x + 1/x = 1</Note><Note x={246} y={122} at="start" color={HOT}>x²⁰²⁷ + 1/x²⁰²⁷ = ?</Note></> : (
              <>
                <Note x={246} y={56} at="start">x⁶ = 1 and</Note><Note x={246} y={75} at="start">2022 = 6 · 337</Note>
                <Note x={246} y={116} at="start" color={HOT} size={17}>{`x${sup(2022 + n)}`}</Note><Note x={246} y={146} at="start" color={last ? GOOD : INK} size={15}>{still ? `sum with 1/x${sup(2022 + n)}: ${String(value).replace("-", "−")}` : ""}</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function QuarterTurnView({ done }) {
  const at = grid(130, 112, 44);
  return (
    <Scene label="The arrows from −2 and from 2 to the number z" seconds={done ? 7 : 0} height={224} done={done} later>
      {(t) => {
        const a = 1.05 + (done ? (TAU * t) / 7 : 0);
        const z = turn(a, 2);
        // A small square shows the right angle at z
        const [u, v] = [[-2, 0], [2, 0]].map(([x]) => { const [dx, dy] = [x - z[0], -z[1]]; const d = Math.hypot(dx, dy) || 1; return [(dx / d) * 0.28, (dy / d) * 0.28]; });
        return (
          <>
            <Cross at={at} box={[-2.8, 2.9, -2.4, 2.45]} names={["", ""]} />
            {done && <Line d={through(trace((s) => at(turn(s, 2)), 1.05, a + 0.001, 90))} color={GOOD} w={2.8} />}
            {done && <Line d={through([at([z[0] + u[0], z[1] + u[1]]), at([z[0] + u[0] + v[0], z[1] + u[1] + v[1]]), at([z[0] + v[0], z[1] + v[1]])])} color={INK} w={1.6} />}
            <Arrow from={at([-2, 0])} to={at(z)} color={INK} w={2.4} /><Arrow from={at([2, 0])} to={at(z)} color={HOT} w={2.4} />
            {[-2, 2].map((x) => <g key={x}><circle cx={at([x, 0])[0]} cy="112" r="5" fill="var(--stage)" stroke={INK} strokeWidth="2" /><Note x={at([x, 0])[0] + (x < 0 ? -13 : 12)} y={130}>{x < 0 ? "−2" : "2"}</Note></g>)}
            <Dot x={at(z)[0]} y={at(z)[1]} r={5.5} color={HOT} /><Note x={at(z)[0] + 13 * Math.cos(a)} y={at(z)[1] + 5 - 13 * Math.sin(a)} color={HOT} size={15}>z</Note>
            <Note x={264} y={60} at="start" color={HOT}>z − 2</Note><Note x={264} y={80} at="start" color={INK}>z + 2</Note><Note x={264} y={114} at="start">imaginary quotient:</Note><Note x={264} y={133} at="start" color={done ? TEXT : HOT}>{done ? "a right angle at z" : "where can z be?"}</Note>
            {done && t > 6 && <Note x={264} y={172} at="start" color={GOOD} size={17}>|z| = 2</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SevenCorners({ done }) {
  const at = grid(116, 130, 58);
  const corner = (k) => turn((TAU * k) / 7);
  const chain = [0, 1, 2, 4].reduce((list, k) => (k ? [...list, list[list.length - 1].map((v, i) => v + corner(k)[i])] : [[0, 0]]), []);
  return (
    <Scene label="The seven 7th roots of 1 on a circle of radius 1" seconds={done ? 5.5 : 4} height={222} done={done}>
      {(t) => (
        <>
          <Cross at={at} box={[-1.6, 1.9, -1.4, 1.95]} names={["", ""]} /><Ring x={116} y={130} r={58} color={SOFT} />
          {range(7).map((k) => (done || t > k * 0.5) && <Mark key={k} at={at} p={corner(k)} dx={(done && k === 2 ? -16 : 16) * corner(k)[0]} dy={5 - (done && k === 2 ? -16 : 16) * corner(k)[1] + (k ? 0 : 12)} side="middle" color={[1, 2, 4].includes(k) ? HOT : INK}>{["1", "α", "α²", "α³", "α⁴", "α⁵", "α⁶"][k]}</Mark>)}
          {!done && <Arrow from={at([0, 0])} to={at(turn((TAU * Math.min(6, t / 0.5)) / 7))} color={HOT} w={2.4} />}
          {done && [1, 2, 3].map((i) => {
            const share = soft(part(t, i * 1.1 - 0.8, i * 1.1));
            return share > 0 && <Arrow key={i} from={at(chain[i - 1])} to={at(chain[i - 1].map((v, d) => mix(v, chain[i][d], share)))} color={HOT} w={2.6} />;
          })}
          {done && t > 3.4 && <><Line d={through([at([-0.5, 0]), at(chain[3])])} color={GOOD} dash w={2} /><Dot x={at(chain[3])[0]} y={at(chain[3])[1]} r={5.5} color={GOOD} /><Note x={at([-0.5, 0])[0] - 2} y={148} color={GOOD} clear>−½</Note></>}
          {done ? <>{t > 3.4 && <><Note x={250} y={60} at="start" color={HOT}>α + α² + α⁴</Note><Note x={250} y={80} at="start">real part −½,</Note><Note x={250} y={99} at="start">but not a real number</Note></>}{t > 4.4 && <><Note x={250} y={140} at="start">all seven add up to 0,</Note><Note x={250} y={162} at="start" color={GOOD}>so α + … + α⁶ = −1</Note></>}</> : <><Note x={250} y={92} at="start">Every factor α is</Note><Note x={250} y={111} at="start">a seventh of a turn.</Note></>}
        </>
      )}
    </Scene>
  );
}

/* All z on the right side with |z − 4/z| = 3. For z = r(cos a + i sin a) this means r² + 16/r² − 9 = 8 cos 2a. */
const loop = (s) => {
  const r = 2.5 - 1.5 * Math.cos(s);
  return turn(Math.sign(Math.sin(s)) * 0.5 * Math.acos(Math.min(1, (r * r + 16 / (r * r) - 9) / 8)), r);
};
export function FarthestZ({ done }) {
  const at = grid(30, 114, 54);
  return (
    <Scene label="z and 4/z are always 3 apart. z runs on a closed curve." seconds={done ? 6 : 0} height={228} done={done} later>
      {(t) => {
        const s = done ? -Math.PI + (TAU * t) / 6 : 1.7;
        const z = loop(s);
        const r = Math.hypot(...z);
        const w = [(4 * z[0]) / (r * r), (-4 * z[1]) / (r * r)];
        const far = done && (r > 3.995 || t >= 6);
        return (
          <>
            <Cross at={at} box={[-0.3, 4.7, -2, 2]} names={NAMES} />
            {done && <Line d={through(trace((x) => at(loop(x)), -Math.PI, s + 0.001, 120))} color={far ? GOOD : HOT} w={2} />}
            <Line d={through([at([0, 0]), at(z)])} color={far ? GOOD : HOT} w={2.6} /><Line d={through([at(w), at(z)])} color={INK} w={2.6} />
            <Mark at={at} p={w} dx={0} dy={w[1] > 0 ? -10 : 19} side="middle">4/z</Mark><Mark at={at} p={z} dx={far ? 5 : 10} dy={far ? -9 : 5} color={far ? GOOD : HOT}>z</Mark>
            <Note x={(at(z)[0] + at(w)[0]) / 2 + (far ? 0 : 12)} y={(at(z)[1] + at(w)[1]) / 2 + (far ? 20 : 5)} color={INK} clear>3</Note>
            {done ? <Note x={392} y={62} at="end" color={far ? GOOD : TEXT} size={16}>{`|z| = ${far ? 4 : r.toFixed(1)}`}</Note> : <><Note x={392} y={42} at="end">z and 4/z</Note><Note x={392} y={61} at="end">are 3 apart</Note></>}
            {far && <Note x={392} y={84} at="end">4 − 1 = 3</Note>}
          </>
        );
      }}
    </Scene>
  );
}

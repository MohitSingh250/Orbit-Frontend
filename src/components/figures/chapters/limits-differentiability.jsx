import { Dot, Line, Note, Ring, Scene } from "../kit";
import { Cross } from "../kitPlane";
import { GOOD, HOT, INK, LINE, TAU, grid, mix, part, range, soft, through, trace } from "../math";
import { Raised } from "./kit-maths-b";

export function SmallSine({ done }) {
  return (
    <Scene label="The curve y = sin 5x and the line y = 3x near 0" seconds={done ? 5 : 0} height={215} done={done} later>
      {(t) => {
        // We go closer to 0, until the sine looks like a straight line
        const share = done ? soft(part(t, 0.5, 3.4)) : 0;
        const at = grid(50, mix(112, 196, share), 255 * (2500 / 255) ** share, 78 * (240 / 78) ** share);
        const end = 320 / (255 * (2500 / 255) ** share);
        const x = 0.1;
        return (
          <>
            <Cross at={at} box={[-0.02, end * 1.03, share < 0.5 ? -1.15 * (1 - share) : -0.05, mix(1.18, 0.74, share)]} />
            {share > 0.6 && <Line d={through([at([0, 0]), at([end, 5 * end])])} dash w={1.6} />}
            <Line d={through([at([0, 0]), at([Math.min(end, 0.37), 3 * Math.min(end, 0.37)])])} color={INK} w={2.4} />
            <Line d={through(trace((s) => at([s, Math.sin(5 * s)]), 0, end, 90))} color={HOT} w={2.6} />
            {!done && <><Note x={206} y={82} at="start" color={HOT}>y = sin 5x</Note><Note x={150} y={30} at="start">y = 3x</Note></>}
            {share === 1 && <>
              <Line d={through([at([x, 0]), at([x, Math.sin(0.5)])])} color={GOOD} w={2.4} /><Dot x={at([x, 0])[0]} y={at([0, 0.3])[1]} r={4.5} /><Dot x={at([x, 0])[0]} y={at([0, Math.sin(0.5)])[1]} r={4.5} color={HOT} />
              <Note x={214} y={92} at="end" color={HOT}>sin 5x ≈ 5x</Note><Note x={310} y={150} at="start">3x</Note><Note x={76} y={26} at="start" color={GOOD} size={15}>Close to 0 the heights are as 5 to 3</Note>
            </>}
          </>
        );
      }}
    </Scene>
  );
}

export function FillingTheHole({ done }) {
  const at = grid(200, 156, 52, 38);
  const f = (x) => (x ? Math.sin(3 * x) / x : 3);
  return (
    <Scene label="The graph of sin 3x / x with a hole at x = 0, and the point (0, k)" seconds={4} height={196} done={done}>
      {(t) => {
        const k = done ? mix(1, 3, soft(part(t, 0.3, 2.6))) : 1.2 - 0.9 * Math.cos((TAU * t) / 4);
        const full = done && k === 3;
        return (
          <>
            <Cross at={at} box={[-3.6, 3.6, -0.9, 3.8]} />
            <Line d={through(trace((x) => at([x, f(x)]), -3.4, 3.4, 140))} color={INK} w={2.4} />
            <circle cx="200" cy={at([0, 3])[1]} r="6" fill="var(--stage)" stroke={INK} strokeWidth="2.2" />
            <Dot x={200} y={at([0, k])[1]} r={6} color={full ? GOOD : HOT} /><Note x={186} y={at([0, k])[1] + 5} at="end" color={full ? GOOD : HOT} clear size={15}>{full ? "k = 3" : "k"}</Note>
            <Note x={268} y={78} at="start">y = sin 3x / x</Note>
            {full && <Note x={268} y={102} at="start" color={GOOD}>no hole, no jump</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const CLOSER = [[1, 4], [0.5, 4], [0.2, 4], [0.1, 4], [0.01, 5]];
export function OneToInfinity({ done }) {
  return (
    <Scene label="A table with cos x, 1/x² and the power for smaller and smaller x" seconds={5} height={200} done={done}>
      {(t) => (
        <>
          {["x", "cos x", "1/x²"].map((words, i) => <Note key={words} x={[50, 130, 220][i]} y={24}>{words}</Note>)}
          <Note x={325} y={24} color={HOT}>(cos x)<Raised>1/x²</Raised></Note>
          <Line d="M16 34H384" w={1.5} />
          {CLOSER.map(([x, digits], i) => (
            <g key={x} opacity={i ? part(t, i * 0.8, i * 0.8 + 0.4) : 1}>
              {[String(x), Math.cos(x).toFixed(digits), String(Math.round(1 / x ** 2))].map((words, n) => <Note key={n} x={[50, 130, 220][n]} y={56 + i * 24} color={INK}>{words}</Note>)}
              <Note x={325} y={56 + i * 24} color={done ? INK : HOT}>{done ? (Math.cos(x) ** (1 / x ** 2)).toFixed(4) : "?"}</Note>
            </g>
          ))}
          {t > 4 && <><Note x={130} y={184}>to 1</Note><Note x={214} y={184}>without end</Note><Note x={325} y={184} color={done ? GOOD : HOT} size={15}>{done ? <>e<Raised>−1/2</Raised><tspan dy="5"> = 0.607</tspan></> : "?"}</Note></>}
        </>
      )}
    </Scene>
  );
}

const inside = (x) => x * x - 4 * Math.abs(x) + 3;
export function FiveCorners({ done }) {
  const at = grid(200, 168, 42, 35);
  return (
    <Scene label={done ? "The graph of |x² − 4|x| + 3| with its corners" : "The parabola y = x² − 4x + 3 for x from 0 on"} seconds={done ? 6 : 0} height={212} done={done} later>
      {(t) => {
        // First the left side comes as a mirror image, then everything under the axis is folded up
        const flip = done ? mix(1, -1, soft(part(t, 0.4, 1.6))) : 1;
        const fold = done ? mix(1, -1, soft(part(t, 2, 3.2))) : 1;
        const curve = (side) => trace((x) => at([side * x, inside(x) < 0 ? inside(x) * fold : inside(x)]), 0, 4.15, 90);
        return (
          <>
            <Cross at={at} box={[-4.6, 4.7, -1.15, 4.4]} />
            {flip < 1 && <Line d={through(curve(flip))} color={flip === -1 ? INK : LINE} w={2.5} />}
            <Line d={through(curve(1))} color={INK} w={2.5} />
            {[-3, -1, 1, 3].map((x) => (x > 0 || flip === -1) && <Note key={x} x={at([x, 0])[0] + (Math.abs(x) === 1 ? -8 : 8) * Math.sign(x)} y={193}>{String(x).replace("-", "−")}</Note>)}
            {!done && <><Note x={92} y={70}>y = x² − 4x + 3</Note><Note x={92} y={92}>for x ≥ 0</Note></>}
            {done && [-3, -1, 0, 1, 3].map((x, i) => t > 3.5 + i * 0.35 && <Ring key={x} x={at([x, 0])[0]} y={at([0, inside(x)])[1]} r={8} color={GOOD} w={2.6} />)}
            {done && t > 5.2 && <Note x={290} y={52} at="middle" color={GOOD} size={15}>5 corners</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function WhereItRises({ done }) {
  const at = grid(96, 182, 56, 96);
  const f = (x) => x * x * Math.exp(-x);
  return (
    <Scene label={done ? "The curve y = x² e^(−x) with its tangent" : "The curves y = x² and y = e^(−x)"} seconds={done ? 6 : 5} height={210} done={done}>
      {(t) => {
        const x = done ? mix(-0.6, 4.1, soft(part(t, 0.2, 5))) : 0.62 - 0.5 * Math.cos((TAU * t) / 5);
        const slope = x * (2 - x) * Math.exp(-x);
        const wide = 0.55 / Math.hypot(1, (slope * 96) / 56);
        return (
          <>
            <Cross at={at} box={[-1.4, 5.2, -0.15, 1.72]} />
            {done ? <>
              <Line d={through(trace((s) => at([s, f(s)]), -0.8, 4.8, 120))} color={INK} w={2.4} />
              {x > 0 && <Line d={through(trace((s) => at([s, f(s)]), 0, Math.min(2, x), 60))} color={GOOD} w={4} />}
              <Line d={through([at([x - wide, f(x) - wide * slope]), at([x + wide, f(x) + wide * slope])])} color={HOT} w={2.4} /><Dot x={at([x, 0])[0]} y={at([0, f(x)])[1]} r={5.5} color={HOT} />
              <Note x={at([2, 0])[0]} y={201} color={GOOD}>{x >= 2 ? "2" : ""}</Note><Note x={90} y={201} at="end">0</Note>
              {t > 5.2 && <Note x={208} y={70} at="start" color={GOOD} size={15}>It rises from 0 to 2</Note>}
            </> : <>
              <Line d={through(trace((s) => at([s, s * s]), -1.27, 1.27, 60))} color={INK} w={2.4} /><Line d={through(trace((s) => at([s, Math.exp(-s)]), -0.46, 5, 90))} color={HOT} w={2.4} />
              <Line d={through([at([x, 0]), at([x, Math.max(x * x, Math.exp(-x))])])} dash w={1.5} /><Dot x={at([x, 0])[0]} y={at([0, x * x])[1]} r={5.5} /><Dot x={at([x, 0])[0]} y={at([0, Math.exp(-x)])[1]} r={5.5} color={HOT} />
              <Note x={176} y={50} at="start">y = x²</Note><Note x={280} y={156} at="start" color={HOT}>y = e<Raised>−x</Raised></Note><Note x={240} y={90} at="start">f(x) is their product</Note>
            </>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlopeOfTheSlope({ done }) {
  const [left, right] = [grid(34, 186, 33, 16), grid(240, 186, 29, 42)];
  return (
    <Scene label="The curve x = t², y = t³ with its tangent" seconds={5} height={212} done={done}>
      {(t) => {
        const s = 2 * soft(part(t, 0.2, 3.6));
        const [x, y, slope] = [s * s, s ** 3, 1.5 * s];
        const wide = 1.6 / Math.hypot(1, slope * (16 / 33));
        const end = s === 2;
        return (
          <>
            <Cross at={left} box={[-0.4, 5.2, -0.5, 10.4]} /><Line d={through(trace((q) => left([q * q, q ** 3]), 0, 2.13, 60))} color={INK} w={2.4} />
            <Line d={through([left([x - wide, y - wide * slope]), left([x + wide, y + wide * slope])])} color={HOT} w={2.4} /><Dot x={left([x, 0])[0]} y={left([0, y])[1]} r={5.5} color={HOT} />
            {!done && <><Note x={238} y={70} at="start">x = t²</Note><Note x={238} y={94} at="start">y = t³</Note><Note x={238} y={126} at="start" color={HOT} size={15}>t = {s.toFixed(1)}</Note></>}
            {done && <>
              <Cross at={right} box={[-0.4, 5.2, -0.2, 3.9]} names={["x", "slope 3t/2"]} /><Line d={through(trace((q) => right([q * q, 1.5 * q]), 0, 2.2, 60))} color={INK} w={2.4} />
              {end && <Line d={through([right([1.2, 3 - 2.8 * 0.375]), right([5, 3.375])])} color={GOOD} w={2.6} />}<Dot x={right([x, 0])[0]} y={right([0, slope])[1]} r={5.5} color={end ? GOOD : HOT} />
              <Note x={left([4, 0])[0]} y={204} size={13}>{end ? "4" : ""}</Note><Note x={right([4, 0])[0]} y={204} size={13}>{end ? "4" : ""}</Note>
              {end && <Note x={388} y={120} at="end" color={GOOD}>its slope: 3/8</Note>}<Note x={60} y={60} at="start" color={HOT}>t = {s.toFixed(1)}</Note>
            </>}
          </>
        );
      }}
    </Scene>
  );
}

const wild = (x) => x * x * Math.sin(1 / x);
/* The steps are even in 1/x, so no swing is lost near 0. */
const WILD = [...range(420).map((i) => 1 / (1.95 + i * 0.22)).map((x) => [x, wild(x)]), [0, 0]];
export function WildFunction({ done }) {
  const at = grid(200, 106, 355, 355);
  return (
    <Scene label="The graph of x² sin(1/x)" seconds={done ? 6 : 0} height={212} done={done} later>
      {(t) => {
        const h = 0.46 * (1 - soft(part(t, 0.4, 5)));
        const slope = h > 0.004 ? h * Math.sin(1 / h) : 0;
        return (
          <>
            <Cross at={at} box={[-0.54, 0.54, -0.28, 0.28]} />
            {done && [1, -1].map((side) => <Line key={side} d={through(trace((x) => at([x, side * x * x]), -0.52, 0.52, 60))} dash w={1.6} />)}
            {[1, -1].map((side) => <Line key={side} d={through(WILD.map(([x, y]) => at([side * x, side * y])))} color={INK} w={1.8} />)}
            {done && range(9).map((i) => <Ring key={i} x={at([1 / ((i + 1) * Math.PI), 0])[0]} y={106} r={3.4} color={GOOD} w={1.8} />)}
            {done && <>
              <Line d={through([at([-0.5, -0.5 * slope]), at([0.5, 0.5 * slope])])} color={h > 0.004 ? HOT : GOOD} w={2.4} />{h > 0.004 && <Dot x={at([h, 0])[0]} y={at([0, wild(h)])[1]} r={5.5} color={HOT} />}
              <Note x={128} y={32}>between x² and −x²</Note><Note x={214} y={42} at="start" color={GOOD}>endless zeros</Note>{t > 5 && <Note x={214} y={196} at="start" color={GOOD}>line through 0: slope 0</Note>}
            </>}
            {!done && <Note x={26} y={40} at="start">y = x² sin(1/x)</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Each graph: the words for it, the function without the modulus, how it looks with it, its corners, and its scale. */
const FOUR = [
  ["P", "x²", "x |x|", (x) => x * x, (x) => x * Math.abs(x), [], [-1.4, 1.4], grid(0, 78, 27, 24)],
  ["Q", "x² − 1", "|x² − 1|", (x) => x * x - 1, (x) => Math.abs(x * x - 1), [-1, 1], [-1.65, 1.65], grid(0, 78, 24, 26)],
  ["R", "|x| − 1", "||x| − 1|", (x) => Math.abs(x) - 1, (x) => Math.abs(Math.abs(x) - 1), [-1, 0, 1], [-2.4, 2.4], grid(0, 78, 17, 26)],
  ["S", "sin x", "|sin x|", Math.sin, (x) => Math.abs(Math.sin(x)), [Math.PI], [0, TAU], grid(-38, 78, 12, 30)],
];
export function CountingCorners({ done }) {
  return (
    <Scene label={done ? "Four graphs with their corners" : "The four functions without the modulus"} seconds={done ? 5 : 0} height={164} done={done} later>
      {(t) => {
        const fold = done ? soft(part(t, 0.6, 2.2)) : 0;
        return FOUR.map(([name, plain, words, before, after, corners, [from, to], at], i) => (
          <g key={name} transform={`translate(${52 + i * 98.6} 0)`}>
            <Note x={0} y={20} color={INK}>({name})</Note><Line d={`M-44 78H44M${at([0, 0])[0]} 30V126`} color={LINE} w={1.3} />
            <Line d={through(trace((x) => at([x, mix(before(x), after(x), fold)]), from, to, 96))} color={fold === 1 ? INK : HOT} w={2.4} />
            {fold === 1 && corners.map((x, n) => t > 2.6 + n * 0.4 && <Ring key={x} x={at([x, 0])[0]} y={at([0, after(x)])[1]} r={7} color={GOOD} w={2.4} />)}
            {i === 0 && done && t > 2.6 && <Dot x={0} y={78} r={4} color={GOOD} />}
            <Note x={0} y={done && t > 3.8 ? 138 : 146}>{done ? words : plain}</Note>{done && t > 3.8 && <Note x={0} y={157} color={GOOD}>{["smooth: 0", "2", "3", "1"][i]}</Note>}
          </g>
        ));
      }}
    </Scene>
  );
}

export function ExpAndLog({ done }) {
  const at = grid(160, 142, 38);
  return (
    <Scene label="The curves y = eˣ and y = ln x, the line y = x, and a line from one curve to the other" seconds={5} height={214} done={done}>
      {(t) => {
        const share = done ? soft(part(t, 0.3, 3.2)) : 0;
        const swing = done ? 0 : 0.35 * Math.sin((TAU * t) / 5);
        const [a, b] = [mix(0.75, 0, share) + swing * 0.7, mix(2.9, 1, share) + swing * 2];
        const [A, B] = [[a, Math.exp(a)], [b, Math.log(b)]];
        const end = done && share === 1;
        return (
          <>
            <Cross at={at} box={[-3.8, 5.8, -1.7, 3.5]} /><Line d={through([at([-1.6, -1.6]), at([3.4, 3.4])])} dash w={1.6} />
            <Line d={through(trace((x) => at([x, Math.exp(x)]), -3.7, 1.24, 80))} color={INK} w={2.4} /><Line d={through(trace((y) => at([Math.exp(y), y]), -1.75, 1.72, 80))} color={INK} w={2.4} />
            <Line d={through([at(A), at(B)])} color={end ? GOOD : HOT} w={2.8} /><Dot x={at(A)[0]} y={at(A)[1]} r={5} color={end ? GOOD : HOT} /><Dot x={at(B)[0]} y={at(B)[1]} r={5} color={end ? GOOD : HOT} />
            <Note x={148} y={36} at="end">y = eˣ</Note><Note x={350} y={106} at="middle">y = ln x</Note><Note x={302} y={30} at="start">y = x</Note>
            {end && <><Note x={at([0, 1])[0] - 10} y={at([0, 1])[1] - 6} at="end" size={13}>(0, 1)</Note><Note x={at([1, 0])[0] + 4} y={at([1, 0])[1] + 19} at="start" size={13}>(1, 0)</Note><Line d={through([[-0.5, 0.5], [0.6, 1.6]].map(at)) + through([[0.5, -0.5], [1.7, 0.7]].map(at))} color={GOOD} w={1.8} dash /><Note x={260} y={196} at="start" color={GOOD} size={15}>√2 = 1.41</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

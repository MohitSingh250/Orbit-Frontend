import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, grid, mix, part, range, through } from "../math";
import { Balls, Bar, Climb, Curve, Ion } from "./kit-chemistry-a";
import { ease, fly, rows, sway } from "./math-chemistry-a";

/** What is left after `time` when one half goes in every `half`. */
const left = (time, half) => 0.5 ** (time / half);

const SIXTY_FOUR = rows(64, 8, 24, 38, 16.5);
export function ThreeHalfLives({ done }) {
  const at = grid(210, 164, 4.6, 126);
  return (
    <Scene label="A substance with a half-life of 10 minutes, as 64 dots and as a curve" seconds={done ? 6.5 : 4} height={208} done={done}>
      {(t) => {
        const time = (done ? 30 : 10) * part(t, 0.4, done ? 5.6 : 3.2);
        const n = Math.round(64 * left(time, 10));
        return (
          <>
            {SIXTY_FOUR.map(([x, y], i) => { const stays = (i * 37) % 64 < n; return <Dot key={i} x={x} y={y} r={stays ? 6 : 2.5} color={stays ? HOT : SOFT} />; })}
            <Note x={82} y={186} color={INK} size={15}>after {Math.round(time)} min</Note>
            <Axes x={210} y={164} right={176} up={146} yName="left" xTicks={[10, 20, 30].map((v) => [at([v, 0])[0], String(v)])} yTicks={[[38, "100%"]]} /><Note x={390} y={200} at="end" size={13}>time in min</Note>
            <Curve f={(x) => left(x, 10)} at={at} to={time} color={HOT} /><Dot x={at([time, 0])[0]} y={at([0, left(time, 10)])[1]} r={5} color={HOT} />
            {[1, 2, 3].map((k) => time >= 10 * k && <g key={k}><Line d={`M${at([10 * k, 0])[0]} 164V${at([0, 0.5 ** k])[1]}`} color={k === 3 ? GOOD : LINE} dash /><Note x={at([10 * k, 0])[0] + 5} y={at([0, 0.5 ** k])[1] - 7} at="start" color={k === 3 ? GOOD : INK} size={13}>{["50%", "25%", "12.5%"][k - 1]}</Note></g>)}
            {!done && <Note x={at([30, 0])[0]} y={140} color={HOT} size={18}>?</Note>}{done && t > 5.6 && <Note x={82} y={24} color={GOOD}>8 of 64 are left</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** A block in a slanting view. `a` goes to the right, `b` into the picture and `c` up. */
const Cube = ({ a, b, c, x, y, side = 40, color, shift = 0 }) => {
  const at = (p, q, s) => [x + (a + p) * side + (b + q) * side * 0.5, y - (c + s) * side - (b + q) * side * 0.42 - shift];
  return <g>{[[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]].map((face, i) => <g key={i}><path d={through(face.map((p) => at(...p)), true)} fill="var(--stage)" /><path d={through(face.map((p) => at(...p)), true)} fill={color} fillOpacity={[0.3, 0.16, 0.45][i]} stroke={color} strokeWidth="1.8" /></g>)}</g>;
};
export function DoubleEverything({ done }) {
  const [x, y] = [96, 176];
  return (
    <Scene label="A block for the rate. Its sides are the concentrations A, A and B." seconds={done ? 5.5 : 0} height={212} done={done} later>
      {(t) => {
        const stages = [ease(t, 0.5, 1.4), ease(t, 1.9, 2.8), ease(t, 3.3, 4.2)];
        const [one, two, three] = stages.map((s) => (done ? s : 0));
        const cubes = done ? range(8).map((i) => [i % 2, Math.floor(i / 2) % 2, Math.floor(i / 4)]).filter(([a, b, c]) => (!a || stages[0] > 0) && (!b || stages[1] > 0) && (!c || stages[2] > 0)) : [[0, 0, 0]];
        const n = 2 ** stages.filter((s) => s > 0.5).length;
        return (
          <>
            {cubes.sort((p, q) => q[1] - p[1] || p[2] - q[2] || p[0] - q[0]).map(([a, b, c]) => <g key={`${a}${b}${c}`} opacity={Math.min(a ? stages[0] : 1, b ? stages[1] : 1, c ? stages[2] : 1)}><Cube a={a} b={b} c={c} x={x} y={y} side={48} color={a || b || c ? GOOD : HOT} shift={c ? 26 * (1 - stages[2]) : 0} /></g>)}
            <Note x={x + 24 + 24 * one} y={y + 20} color={INK}>[A]</Note><Note x={x + 80 + 54 * one + 6 * two} y={y - 4 - 14 * two} color={INK}>[A]</Note><Note x={x - 12} y={y - 20 - 26 * three} at="end" color={INK}>[B]</Note>
            {done
              ? <>{[["[A] twice", 0], ["[A] twice again", 1], ["[B] twice", 2]].map(([words, i]) => stages[i] > 0 && <Note key={words} x={262} y={62 + i * 26} at="start" color={INK}>× 2: {words}</Note>)}<Note x={262} y={158} at="start" color={GOOD} size={17}>{n === 1 ? "1 block" : `${n} blocks`}</Note></>
              : <><Note x={226} y={78} at="start" color={INK}>rate = k [A] [A] [B]</Note><Note x={226} y={106} at="start">is the size of the block.</Note><Note x={226} y={140} at="start" color={HOT}>Now double every side.</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SteadyLoss({ done }) {
  const at = grid(60, 172, 11.6, 264);
  return (
    <Scene label="The concentration falls from 0.5 mol/L by 0.02 mol/L in every second" seconds={done ? 5.5 : 3.5} height={212} done={done}>
      {(t) => {
        const s = done ? (t < 3.4 ? 12.5 * part(t, 0.4, 3) : mix(12.5, 25, part(t, 3.8, 5.4))) : 5 * part(t, 0.4, 3);
        const [x, y] = at([s, 0.5 - 0.02 * s]);
        const half = done && t >= 3;
        return (
          <>
            <Axes x={60} y={172} right={320} up={154} yName="mol/L" xTicks={half ? [[at([12.5, 0])[0], "12.5"]] : []} yTicks={[[40, "0.5"], [106, "0.25"]]} /><Note x={392} y={190} at="end" size={13}>time in s</Note>
            <Line d={`M60 106H${done ? at([12.5, 0])[0] : 350}`} dash w={1.5} /><Line d={through([at([0, 0.5]), [x, y]])} color={HOT} w={2.8} />
            {half && <><Line d={`M${at([12.5, 0])[0]} 106V172`} color={GOOD} dash /><Dot x={at([12.5, 0])[0]} y={106} r={6} color={GOOD} /><Note x={392} y={56} at="end" color={GOOD}>Half is gone:</Note><Note x={392} y={76} at="end" color={GOOD}>0.25 / 0.02 = 12.5 s</Note></>}
            <Dot x={x} y={y} r={6} color={HOT} />
            {!done && <><Note x={214} y={58} at="start">Every second takes away</Note><Note x={214} y={76} at="start">the same 0.02 mol/L.</Note><Note x={214} y={98} at="start" color={HOT}>When is half left?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Rows of a table: A, B in 0.1 mol/L and the rate in 10⁻³. */
const RUNS = [[1, 1, 2], [2, 1, 8], [1, 2, 4]];
export function ReadingTable({ done }) {
  return (
    <Scene label="Three runs of a reaction with their concentrations and rates 2, 8 and 4" seconds={done ? 5 : 0} height={212} done={done} later>
      {(t) => (
        <>
          <Note x={52} y={22} size={13}>A</Note><Note x={118} y={22} size={13}>B</Note><Note x={176} y={22} at="start" size={13}>rate in 10⁻³</Note>
          {RUNS.map(([a, b, rate], i) => {
            const y = 54 + i * 56;
            const on = done && (i === 1 ? t > 0.5 : i === 2 ? t > 2.4 : true);
            return (
              <g key={i}>
                {[[a, 52, HOT, i === 1], [b, 118, INK, i === 2]].map(([n, x, color, changed]) => <g key={x}><rect x={x - 28} y={y - 17} width="56" height="34" rx="8" stroke={changed && on ? GOOD : SOFT} strokeWidth="2" />{range(n).map((k) => <Dot key={k} x={x + (n === 2 ? k * 20 - 10 : 0)} y={y} r={7} color={color} />)}</g>)}
                <rect x="176" y={y - 11} width={rate * 14} height="22" rx="3" fill={on && i ? GOOD : LINE} fillOpacity="0.35" stroke={on && i ? GOOD : LINE} strokeWidth="1.6" />{done && i > 0 && on && range(rate / 2 - 1).map((k) => <Line key={k} d={`M${176 + (k + 1) * 28} ${y - 11}v22`} color={GOOD} w={1.6} />)}
                <Note x={176 + rate * 14 + 8} y={y + 5} at="start" color={INK}>{rate}</Note>
                {on && i === 1 && <Note x={392} y={y + 30} at="end" color={GOOD}>A × 2: rate × 4, so order 2</Note>}{on && i === 2 && <Note x={392} y={y + 5} at="end" color={GOOD}>B × 2: rate × 2</Note>}
              </g>
            );
          })}
          {done ? t > 4 && <Note x={200} y={204} color={GOOD} size={15}>2 + 1: order 3</Note> : <Note x={200} y={204} color={HOT}>Compare two rows where only one box changes</Note>}
        </>
      )}
    </Scene>
  );
}

const hill = (top) => (s) => -34 * s * s * (3 - 2 * s) + top * Math.exp(-(((s - 0.5) / 0.15) ** 2)); // Height along the way from A to B
export function CatalystHill({ done }) {
  const at = grid(62, 128, 290, 1);
  const [high, low] = [hill(106), hill(56)];
  return (
    <Scene label="The energy along the way of a reaction, a hill between two valleys" seconds={done ? 6 : 4} height={214} done={done}>
      {(t) => {
        const s = done ? ease(t, 2, 5) : 0.36 * (0.5 - 0.5 * Math.cos((Math.PI * t) / 2)); // Without a catalyst the ball rolls back
        const lower = done ? part(t, 0.3, 1.8) : 0;
        const now = done ? low : high;
        return (
          <>
            <Arrow from={[40, 196]} to={[40, 18]} color={LINE} w={1.6} /><Note x={48} y={24} at="start" size={13}>energy</Note><Note x={392} y={206} at="end" size={13}>way of the reaction</Note>
            <Curve f={high} at={at} to={1} color={done ? LINE : INK} /><Curve f={low} at={at} to={lower} color={GOOD} />
            <Dot x={at([s, 0])[0]} y={at([0, now(s)])[1] - 9} r={8} color={HOT} />
            <Note x={74} y={at([0, 0])[1] + 22} at="start" color={INK}>before</Note><Note x={352} y={at([0, -34])[1] + 22} at="end" color={INK}>after</Note>
            {done
              ? <>{lower === 1 && <><Note x={at([0.5, 0])[0]} y={at([0, high(0.5)])[1] - 10}>without</Note><Note x={at([0.5, 0])[0]} y={152} color={GOOD}>with catalyst</Note></>}{t > 4.6 && <><Line d="M300 128H378" dash w={1.4} /><Arrow from={[372, 128]} to={[372, 162]} color={GOOD} /><Note x={392} y={118} at="end" color={GOOD}>ΔH stays</Note></>}</>
              : <><Note x={392} y={52} at="end" color={HOT}>What does a catalyst</Note><Note x={392} y={70} at="end" color={HOT}>change here?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const PARTS = [["A", HOT, (a) => a], ["B", INK, (a) => 2 * (100 - a)], ["C", LINE, (a) => 100 - a]];
export function GasPressure({ done }) {
  return (
    <Scene label="The pressure over a gas grows from 100 to 250 mm Hg in 20 minutes" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => (
        <>
          <Line d="M40 186H264" />
          {[0, 10, 20].map((min, i) => {
            const x = 76 + i * 74;
            const a = 100 * left(min, 10);
            const go = done && i ? ease(t, i * 2.2 - 1.8, i * 2.2 - 0.4) : i ? 0 : 1;
            const total = 300 - 2 * a;
            const starts = [0, a, a + 2 * (100 - a)];
            if (!done && i === 1) return null;
            return (
              <g key={min}>
                <Note x={x} y={204} size={13}>{min} min</Note>
                {done && i > 0 && go < 1 && <rect x={x - 23} y={186 - total * 0.62} width="46" height={total * 0.62} rx="3" stroke={SOFT} strokeWidth="1.8" strokeDasharray="4 5" />}
                {!done && i === 2 ? <><rect x={x - 23} y={186 - 155} width="46" height="155" rx="3" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={x} y={116} color={HOT} size={18}>?</Note></> : PARTS.map(([name, color, f], k) => f(a) > 0 && go > 0 && <g key={name}><rect x={x - 23} y={186 - (starts[k] + f(a)) * 0.62 * go} width="46" height={f(a) * 0.62 * go} rx="2" fill={color} fillOpacity="0.32" stroke={color} strokeWidth="1.6" />{go === 1 && <Note x={x} y={186 - (starts[k] + f(a) / 2) * 0.62 + 5} size={13} color={INK}>{f(a)} {name}</Note>}</g>)}
                {(go === 1 || i === 2) && <Note x={x} y={186 - total * 0.62 - 8} color={INK}>{go === 1 || !done ? total : ""}</Note>}
              </g>
            );
          })}
          <Note x={274} y={34} at="start" size={13}>pressure in mm Hg</Note>
          {done ? <><Note x={274} y={82} at="start">Each A that goes</Note><Note x={274} y={100} at="start">gives 2 B and 1 C</Note>{t > 5 && <><Note x={274} y={136} at="start" color={GOOD}>A: 100, 50, 25</Note><Note x={274} y={156} at="start" color={GOOD}>two half-lives</Note><Note x={274} y={176} at="start" color={GOOD}>in 20 min</Note></>}</> : <><Note x={274} y={82} at="start" color={INK}>A → 2 B + C</Note><Note x={274} y={112} at="start" color={HOT}>How much of the</Note><Note x={274} y={130} at="start" color={HOT}>250 is still A?</Note></>}
        </>
      )}
    </Scene>
  );
}

const GRAPHS = [["A", "t½", "[A]₀", (x) => 0.85 * x], ["B", "[A]", "time", (x) => 0.85 * (1 - x)], ["C", "ln [A]", "time", (x) => 0.85 + 0.26 * Math.log(1 - 0.96 * x)], ["D", "rate", "[A]", () => 0.5]];
export function ThroughOrigin({ done }) {
  return (
    <Scene label="Four empty graphs: half-life against first concentration, concentration against time, its logarithm against time, rate against concentration" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => GRAPHS.map(([name, up, right, f], i) => {
        const [x, y] = [46 + (i % 2) * 192, 86 + Math.floor(i / 2) * 104];
        const go = part(t, 0.3 + i * 0.9, 1.2 + i * 0.9);
        const color = i === 0 ? GOOD : HOT;
        return (
          <g key={name}>
            <Arrow from={[x, y]} to={[x + 128, y]} color={LINE} w={1.6} /><Arrow from={[x, y]} to={[x, y - 76]} color={LINE} w={1.6} />
            <Note x={x - 18} y={y - 62} color={INK} size={16}>{name}</Note><Note x={x + 8} y={y - 66} at="start" size={13}>{up}</Note><Note x={x + 126} y={y + 16} at="end" size={13}>{right}</Note>
            {done ? go > 0 && <><Line d={through(range(41).map((k) => { const s = (go * k) / 40; return [x + s * 104, y - f(s) * 66]; }))} color={color} w={2.8} />{i === 0 && <Dot x={x} y={y} r={5} color={GOOD} />}{i === 0 && go === 1 && <Note x={x + 10} y={y + 16} at="start" color={GOOD} size={13}>through 0</Note>}</> : <Note x={x + 62} y={y - 24} color={HOT} size={18}>?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const Scheme = ({ y = 26, x = 200, steps }) => steps.map(([name, dx, dy, color, words, wx, wy]) => <g key={name}><Ion x={x + dx} y={y + dy} r={14} size={14} color={color}>{name}</Ion>{words && <Note x={x + wx} y={y + wy} size={13}>{words}</Note>}</g>);
export function TwoWays({ done }) {
  const at = grid(172, 176, 3.35, 144);
  const A = (m) => Math.exp(-0.04 * m);
  return (
    <Scene label="A turns into B with 0.03 per minute and into C with 0.01 per minute" seconds={done ? 5.5 : 4} height={214} done={done}>
      {(t) => {
        const m = done ? 60 * part(t, 0.4, 4.6) : 0;
        return (
          <>
            <Scheme x={0} y={0} steps={[["A", 34, 104, HOT], ["B", 118, 52, INK, "0.03", 58, 66], ["C", 118, 156, TEXT, "0.01", 58, 152]]} />
            <Arrow from={[48, 94]} to={[102, 62]} color={INK} w={4} /><Arrow from={[48, 114]} to={[102, 146]} color={LINE} w={1.8} />
            {range(4).map((i) => { const go = (t * 0.6 + i / 4) % 1; const [x, y] = fly([48, i === 3 ? 114 : 94], [100, i === 3 ? 146 : 62], go); return <Dot key={i} x={x} y={y} r={3.6} color={HOT} />; })}
            <Note x={82} y={196} size={13}>per minute</Note>
            {done
              ? <>
                <Axes x={172} y={176} right={216} up={158} yName="amount" xTicks={m > 18 ? [[at([17.3, 0])[0], "17.3"]] : []} yTicks={[[at([0, 0.5])[1], "½"]]} /><Note x={390} y={194} at="end" size={13}>min</Note><Line d={`M172 ${at([0, 0.5])[1]}H380`} color={SOFT} dash />
                <Curve f={A} at={at} to={m} color={HOT} /><Curve f={(x) => 0.75 * (1 - A(x))} at={at} to={m} color={INK} /><Curve f={(x) => 0.25 * (1 - A(x))} at={at} to={m} color={LINE} />
                {m > 17.3 && <><Line d={`M${at([17.3, 0])[0]} 176V${at([0, 0.5])[1]}`} color={GOOD} dash /><Dot x={at([17.3, 0])[0]} y={at([0, 0.5])[1]} r={6} color={GOOD} /></>}
                {m === 60 && <><Note x={376} y={at([0, 0.72])[1] - 6} at="end" size={13} color={INK}>B: 3 parts</Note><Note x={376} y={at([0, 0.23])[1] - 8} at="end" size={13} clear>C: 1 part</Note><Note x={352} y={at([0, 0.09])[1] + 9} size={13} color={HOT}>A</Note><Note x={390} y={28} at="end" color={GOOD}>0.693 / 0.04 = 17.3</Note></>}
              </>
              : <><Note x={278} y={82} color={INK}>Two ways use up A</Note><Note x={278} y={102} color={INK}>at the same time.</Note><Note x={278} y={138} color={HOT}>When is half of A gone?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const STEP_A = (m) => Math.exp(-0.2 * m);
const STEP_B = (m) => 2 * (Math.exp(-0.1 * m) - Math.exp(-0.2 * m));
export function BestMoment({ done }) {
  const at = grid(46, 180, 11.2, 124);
  return (
    <Scene label="A changes into B, and B changes into C" seconds={done ? 6 : 4} height={218} done={done}>
      {(t) => {
        const m = 30 * part(t, 0.4, done ? 4.8 : 3.6);
        return (
          <>
            <Scheme x={0} y={0} steps={[["A", 204, 24, TEXT], ["B", 288, 24, HOT, "0.2", 246, 16], ["C", 372, 24, INK, "0.1", 330, 16]]} /><Arrow from={[222, 24]} to={[270, 24]} color={LINE} /><Arrow from={[306, 24]} to={[354, 24]} color={LINE} />
            <Axes x={46} y={180} right={344} up={150} yName="amount" xTicks={done && m > 7 ? [[at([6.93, 0])[0], "6.93"]] : []} yTicks={[]} /><Note x={390} y={198} at="end" size={13}>time in min</Note>
            <Curve f={STEP_A} at={at} to={m} color={LINE} />{m > 4 && <Note x={at([2.2, 0])[0]} y={at([0, 0.74])[1]} at="start" size={13}>A</Note>}
            {done
              ? <>
                <Curve f={STEP_B} at={at} to={m} color={HOT} w={3} /><Curve f={(x) => 1 - STEP_A(x) - STEP_B(x)} at={at} to={m} color={INK} />
                {m > 6.93 && <><Line d={`M${at([6.93, 0])[0]} 180V${at([0, 0.5])[1]}`} color={GOOD} dash /><Dot x={at([6.93, 0])[0]} y={at([0, 0.5])[1]} r={6} color={GOOD} /><Arrow from={[at([6.93, 0])[0], 82]} to={[at([6.93, 0])[0], 109]} color={GOOD} /><Note x={112} y={74} at="start" color={GOOD}>most B: stop here</Note></>}
                {m > 24 && <><Note x={at([23, 0])[0]} y={at([0, STEP_B(23)])[1] - 9} color={HOT} size={13}>B</Note><Note x={at([23, 0])[0]} y={at([0, 0.92])[1]} color={INK} size={13}>C</Note></>}
                {t > 5 && <Note x={200} y={214} color={GOOD} size={13}>there B is made as fast as it is used up</Note>}
              </>
              : <><Note x={250} y={92} color={HOT}>B grows and then falls again.</Note><Note x={250} y={112} color={HOT}>When is there most of it?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const NO = [[-8, 0, 8.5, HOT], [8, 0, 8, LINE]];
const N2O2 = [[-9, 0, 8.5, HOT], [9, 0, 8.5, HOT], [-22, 9, 8, LINE], [22, 9, 8, LINE]];
const O2 = [[-7, 0, 8, LINE], [7, 0, 8, LINE]];
const NO2 = [[-13, 7, 8, LINE], [13, 7, 8, LINE], [0, 0, 8.5, HOT]];
export function TwoStepWay({ done }) {
  return (
    <Scene label="Two molecules NO join to N₂O₂, and N₂O₂ reacts with O₂ to two molecules NO₂" seconds={done ? 7 : 4} height={216} done={done}>
      {(t) => {
        const swing = done ? 0 : ease(t, 0.4, 2); // Before: the first step only
        const join = done ? ease(t, 0.4, 1.8) : swing;
        const [come, split] = done ? [ease(t, 2.6, 4.2), ease(t, 4.4, 5.8)] : [0, 0];
        const [wx, wy] = sway(1, t, 3 * (1 - split));
        return (
          <>
            {join < 1 && [-1, 1].map((side) => <Balls key={side} x={120 + side * mix(70, 16, join) + wx} y={62 + wy} of={NO} turn={side < 0 ? 180 * (1 - part(join, 0, 0.6)) + 180 : 0} />)}
            {join === 1 && split === 0 && <Balls x={120 + wx} y={62 + wy} of={N2O2} />}
            {split === 0 && <Balls x={mix(336, 120, come) + sway(2, t)[0]} y={mix(62, 92, come) + sway(2, t)[1]} of={O2} />}
            {split > 0 && [-1, 1].map((side) => <Balls key={side} x={mix(120, 200 + side * 70, split) + side * 14 * (1 - split)} y={mix(70, 62, split)} of={NO2} />)}
            <Dot x={26} y={16} r={6} color={HOT} /><Note x={37} y={21} at="start" size={13}>N</Note><Dot x={62} y={16} r={6} color={LINE} /><Note x={73} y={21} at="start" size={13}>O</Note>
            <Note x={16} y={136} at="start" color={done && join < 1 ? INK : TEXT}>fast: 2 NO ⇌ N₂O₂</Note><Note x={16} y={158} at="start" color={done && join === 1 ? INK : TEXT}>slow: N₂O₂ + O₂ → 2 NO₂</Note>
            {done
              ? <>{t > 2 && <Note x={384} y={136} at="end" color={HOT}>N₂O₂ = K [NO]²</Note>}{t > 4.2 && <Note x={384} y={158} at="end" color={HOT}>two particles meet</Note>}{t > 6 && <Note x={200} y={196} color={GOOD} size={15}>rate = k K [NO]² [O₂]</Note>}</>
              : <><Note x={384} y={136} at="end">both ways, all the time</Note><Note x={200} y={196} color={HOT}>Which step decides how fast it goes?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

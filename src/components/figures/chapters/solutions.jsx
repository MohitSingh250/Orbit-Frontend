import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { Formula, Glass } from "../kitChem";
import { GOOD, HOT, INK, LINE, TAU, TEXT, grid, mix, part, range, through } from "../math";
import { Bar, Box, Curve, Ion } from "./kit-chemistry-a";
import { ease, fly, rows, sway } from "./math-chemistry-a";

/** A thermometer from 0 °C at the top. `drop` is how far the liquid has gone down, in pixels. */
const Cold = ({ x, y, h, drop, color = HOT }) => <g><Line d={`M${x} ${y}V${y + h}`} color={LINE} w={11} /><path d={`M${x} ${y + drop}V${y + h + 6}`} stroke={color} strokeWidth="5.5" /><Dot x={x} y={y + h + 10} r={9} color={color} /><Line d={`M${x - 11} ${y}h22`} w={1.4} /></g>;

const Bottle = ({ x, children }) => (
  <g>
    <path d={`M${x - 34} 100V186Q${x - 34} 194 ${x - 26} 194H${x + 26}Q${x + 34} 194 ${x + 34} 186V100Z`} fill={HOT} fillOpacity="0.2" />
    <Line d={`M${x - 11} 26V54Q${x - 34} 70 ${x - 34} 94V186Q${x - 34} 194 ${x - 26} 194H${x + 26}Q${x + 34} 194 ${x + 34} 186V94Q${x + 34} 70 ${x + 11} 54V26`} color={INK} w={2.4} />
    <Line d={`M${x - 34} 100H${x + 34}`} color={HOT} w={1.6} />{children}
  </g>
);
export function ColdDrink({ done }) {
  return (
    <Scene label="Two open bottles of soda, one cold and one warm. The warm one gives off more bubbles." seconds={6} height={222} done={done}>
      {(t) => (
        <>
          {[["5 °C", 74, 5, 2.8], ["30 °C", 194, 16, 1.3]].map(([name, x, n, solved], b) => (
            <Bottle key={name} x={x}>
              {range(n).map((i) => { const go = (t / 3 + (i * 0.618) % 1) % 1; return <Ring key={i} x={x - 24 + ((i * i * 7 + i * 3) % 49) + 2.5 * Math.sin(t * 5 + i)} y={186 - 84 * go} r={2 + 1.8 * go} color={INK} w={1.5} />; })}
              {range(b ? 3 : 1).map((i) => { const go = (t / 3 + i / 3) % 1; return <Dot key={i} x={x - 5 + i * 5 + 4 * Math.sin(t * 2 + i)} y={90 - 74 * go} r={2.6} color={TEXT} opacity={1 - go} />; })}
              <Note x={x} y={214} color={b ? HOT : INK}>{name}</Note>
              {done && <><Bar x={294 + b * 62} y={170} w={36} h={solved * 34 * ease(t, 0.4, 2)} color={b ? HOT : GOOD} strong={!b} />{t > 2 && <Note x={294 + b * 62} y={170 - solved * 34 - 8} color={b ? HOT : GOOD} size={13}>{solved} g</Note>}<Note x={294 + b * 62} y={188} size={13}>{name}</Note></>}
            </Bottle>
          ))}
          {done ? <><Note x={325} y={22} size={13}>CO₂ that stays in</Note><Note x={325} y={39} size={13}>1 L of water</Note></> : <><Note x={318} y={96} color={HOT}>Why does the</Note><Note x={318} y={116} color={HOT}>warm one lose</Note><Note x={318} y={136} color={HOT}>its gas faster?</Note></>}
        </>
      )}
    </Scene>
  );
}

const SALTS = [["glucose", ["G"], 1], ["NaCl", ["+", "−"], 2], ["K₂SO₄", ["+", "+", "2−"], 3], ["Al₂(SO₄)₃", ["3+", "3+", "2−", "2−", "2−"], 5]];
const CLOSE = { 1: 0, 2: 12, 3: 14, 5: 21 }; // So that the ions of one unit just touch
const SPREAD = { 1: [[0, 0]], 2: [[24, -16], [-22, 14]], 3: [[26, -6], [-12, 28], [-18, -24]], 5: [[27, 7], [5, 32], [-25, 15], [-22, -19], [10, -28]] };
export function FreezesLast({ done }) {
  return (
    <Scene label="One unit each of glucose, NaCl, K₂SO₄ and Al₂(SO₄)₃ is put into water" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => (
        <>
          {SALTS.map(([name, ions, n], i) => {
            const x = 48 + i * 98;
            const go = done ? ease(t, 0.4, 2.2) : 0;
            const color = done && i === 3 ? GOOD : HOT;
            const fall = 15 * n * (done ? ease(t, 2.4, 4) : 0);
            return (
              <g key={name}>
                <Box x={x - 42} y={12} w={84} h={96} fill={LINE} />
                {!done && <><rect x={x - 36} y={44} width="72" height="32" rx="8" fill="var(--bg-tertiary)" stroke={HOT} strokeWidth="2" /><Note x={x} y={65} size={13} color={INK}>{name}</Note></>}
                {done && ions.map((ion, k) => { const start = (TAU * k) / n; const [px, py] = fly([CLOSE[n] * Math.cos(start), CLOSE[n] * Math.sin(start)], SPREAD[n][k], go); const [wx, wy] = sway(k + i, t, 2 * go); return <Ion key={k} x={x + px + wx} y={60 + py + wy} r={11.5} size={12} color={n === 1 ? TEXT : ion.includes("+") ? HOT : INK}>{ion}</Ion>; })}
                {done && <><Note x={x} y={126} color={INK} size={13}>{name}</Note><Cold x={x - 22} y={140} h={56} drop={fall * 0.72} color={color} />{t > 4 && <Note x={x - 8} y={146 + fall * 0.72} at="start" color={color} size={13}>−{(0.186 * n).toFixed(2)} °C</Note>}</>}
              </g>
            );
          })}
          {!done && <><Note x={200} y={166} color={HOT}>Into how many particles does each one break?</Note><Note x={200} y={190}>Each particle lowers the freezing point</Note></>}
        </>
      )}
    </Scene>
  );
}

/* Vapour pressure of acetone and chloroform at 35 °C, in mm Hg. x is the part of chloroform. */
const PURE = (x) => 344 * (1 - x) + 293 * x;
const REAL = (x) => 344 * (1 - x) * Math.exp(-0.95 * x * x) + 293 * x * Math.exp(-0.95 * (1 - x) ** 2);
export function StrongerTogether({ done }) {
  const at = grid(44, 172, 168, 0.4);
  return (
    <Scene label="The vapour pressure over acetone and chloroform is lower than the straight line of Raoult's law" seconds={5} height={212} done={done}>
      {(t) => {
        const x = part(t, 0.2, 2.6);
        const near = done ? ease(t, 2.4, 3.6) : 0;
        const [ax, ay] = [310, 66 - 4 * (1 - near)];
        const cy = 128 + 16 * (1 - near);
        return (
          <>
            <Axes x={44} y={172} right={186} up={158} yName="pressure" /><Line d={through([at([0, PURE(0)]), at([1, PURE(1)])])} color={LINE} dash /><Line d={`M212 172V${at([1, 293])[1]}`} w={1.4} />
            <Curve f={REAL} at={at} to={x} color={HOT} />
            <Note x={48} y={190} at="start" size={13}>acetone</Note><Note x={222} y={190} at="end" size={13}>chloroform</Note><Note x={206} y={40} at="end" size={13}>Raoult's law</Note>{x > 0.6 && <Note x={at([0.45, 0])[0]} y={at([0, REAL(0.45)])[1] + 22} size={13} color={HOT}>real mixture</Note>}
            <Formula x={ax} y={ay} atoms={[["", 0, 0], ["CH₃", -34, -19], ["CH₃", 34, -19], ["O", 0, 28]]} bonds={[[0, 1], [0, 2], [0, 3, 2]]} size={14} />
            <Formula x={310} y={cy} atoms={[["H", 0, 0], ["C", 0, 26], ["Cl", -32, 40], ["Cl", 32, 40], ["Cl", 0, 54]]} bonds={[[0, 1], [1, 2], [1, 3], [1, 4]]} size={14} />
            {done ? near === 1 && <><Line d={`M310 ${ay + 40}V${cy - 10}`} color={GOOD} dash w={2.6} /><Note x={326} y={116} at="start" color={GOOD}>H bond</Note>{t > 4 && <Note x={200} y={209} color={GOOD}>They hold each other, so fewer molecules escape</Note>}</> : <Note x={310} y={124} color={HOT} size={17}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function PressureAbove({ done }) {
  const at = grid(62, 176, 280, 0.48);
  const [x4, zero] = at([0.4, 0]);
  return (
    <Scene label="The parts of the pressure of A and of B against the mole fraction of A" seconds={done ? 5 : 4} height={214} done={done}>
      {(t) => {
        const x = part(t, 0.2, 2.2);
        const [first, second] = [ease(t, 2.4, 3.2), ease(t, 3.2, 4)];
        return (
          <>
            <Axes x={62} y={176} right={298} up={162} yName="mm Hg" xTicks={[[x4, "0.4"]]} yTicks={[[at([0, 200])[1], "200"], [at([0, 300])[1], "300"]]} />
            <Note x={62} y={193} size={13}>only B</Note><Note x={342} y={193} size={13}>only A</Note><Line d={`M342 176V${at([1, 300])[1]}`} w={1.4} />
            {x > 0 && <><Line d={through([at([0, 0]), at([x, 300 * x])])} color={HOT} w={2.4} /><Line d={through([at([0, 200]), at([x, 200 - 200 * x])])} color={INK} w={2.4} /></>}
            {x > 0.9 && <><Note x={at([0.98, 0])[0]} y={at([0, 188])[1]} at="end" color={HOT}>part of A</Note><Note x={at([0.66, 0])[0]} y={at([0, 88])[1]} at="start" color={INK}>part of B</Note></>}
            {done
              ? <>
                <Bar x={x4} y={zero} w={16} h={120 * 0.48 * first} color={HOT} strong /><Bar x={x4} y={zero - 57.6} w={16} h={120 * 0.48 * second} color={INK} strong />
                {second === 1 && <><Line d={through([at([0, 200]), at([1, 300])])} color={GOOD} w={2.4} /><Dot x={x4} y={at([0, 240])[1]} r={6} color={GOOD} /><Note x={x4 - 4} y={at([0, 240])[1] - 14} color={GOOD} size={15}>120 + 120 = 240</Note></>}
              </>
              : <><Line d={`M${x4} 176V46`} color={HOT} dash /><Note x={x4} y={38} color={HOT} size={17}>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Mix = ({ a, n, wide, x, y, dx, t, from = 0 }) => rows(n, wide, x, y, dx).map(([px, py], i) => { const [wx, wy] = sway(i + from, t, 2); const isA = (i * a) % n < a; return <Dot key={i} x={px + wx} y={py + wy} r={5.5} color={isA ? HOT : INK} />; });
export function VapourContains({ done }) {
  return (
    <Scene label="A liquid in which 4 of 10 molecules are A, under its vapour" seconds={5} height={222} done={done}>
      {(t) => (
        <>
          <Line d="M24 14V206H196V14" color={LINE} w={2.4} /><rect x="25" y="132" width="170" height="73" fill={HOT} fillOpacity="0.12" /><Line d="M25 132H195" color={LINE} w={1.5} />
          <Mix a={4} n={10} wide={5} x={46} y={154} dx={32} t={t} />
          {done
            ? rows(13, 5, 46, 36, 32).map((place, i) => { const go = ease(t, 0.3 + i * 0.16, 1.2 + i * 0.16); const [px, py] = fly([place[0], 146], place, go); const [wx, wy] = sway(i * 2, t, 4); return go > 0 && <Dot key={i} x={px + wx * go} y={py + wy * go} r={5.5} color={[1, 4, 7, 11].includes(i) ? HOT : INK} />; })
            : <Note x={110} y={82} color={HOT} size={22}>?</Note>}
          <Note x={216} y={176} at="start" color={INK}>liquid: 4 A and 6 B</Note><Dot x={222} y={22} r={5.5} color={HOT} /><Note x={234} y={27} at="start" size={13}>A, alone 400 mm Hg</Note><Dot x={222} y={42} r={5.5} /><Note x={234} y={47} at="start" size={13}>B, alone 600 mm Hg</Note>
          {done
            ? t > 3.2 && <><Note x={216} y={82} at="start">0.4 × 400 = 160 from A</Note><Note x={216} y={102} at="start">0.6 × 600 = 360 from B</Note><Note x={216} y={130} at="start" color={GOOD} size={15}>160 / 520 = 0.31 is A</Note></>
            : <Note x={216} y={92} at="start" color={HOT}>vapour: how much A?</Note>}
        </>
      )}
    </Scene>
  );
}

const FLASKS = [[10, "1 : 1", "liquid"], [5, "1 : 3", "first vapour"], [2, "1 : 9", "second vapour"]];
export function DistillingTwice({ done }) {
  return (
    <Scene label="A liquid with equal moles of A and B, its vapour, and the vapour of the condensed vapour" seconds={done ? 6 : 4} height={206} done={done}>
      {(t) => (
        <>
          {FLASKS.map(([a, ratio, name], f) => {
            const x = 14 + f * 136;
            const on = f === 0 || (done && t > f * 1.8);
            return (
              <g key={name}>
                <Box x={x} y={30} w={100} h={114} color={f === 2 && on ? GOOD : LINE} dash={!on} fill={f ? undefined : HOT} />
                {on ? <g opacity={f ? ease(t, f * 1.8, f * 1.8 + 0.9) : 1}><Mix a={a} n={20} wide={4} x={x + 18} y={48} dx={21.5} t={t} from={f * 3} /></g> : <Note x={x + 50} y={94} color={HOT} size={20}>?</Note>}
                <Note x={x + 50} y={20} size={13}>{name}</Note><Note x={x + 50} y={166} color={on ? (f === 2 ? GOOD : INK) : HOT} size={15}>{on ? `A : B = ${ratio}` : "A : B = ?"}</Note>
                {f < 2 && <><Arrow from={[x + 105, 87]} to={[x + 131, 87]} color={on && done ? GOOD : LINE} />{done && t > 0.8 + f * 1.8 && <Note x={x + 118} y={74} size={13} color={GOOD}>÷ 3</Note>}</>}
              </g>
            );
          })}
          <Dot x={134} y={188} r={5.5} color={HOT} /><Note x={145} y={193} at="start" size={13}>A</Note><Dot x={174} y={188} r={5.5} /><Note x={185} y={193} at="start" size={13}>B, three times as volatile</Note>
        </>
      )}
    </Scene>
  );
}

const SINGLE = rows(10, 5, 60, 52, 70, 60);
export function PairUp({ done }) {
  return (
    <Scene label="Ten molecules of benzoic acid in benzene" seconds={5} height={204} done={done}>
      {(t) => {
        const go = done ? ease(t, 0.6, 2.8) : 0;
        return (
          <>
            <Box x={14} y={16} w={372} h={128} fill={LINE} />
            {SINGLE.map(([x, y], i) => {
              const pairs = i < 8;
              const mate = pairs ? [52 + 64 * Math.floor(i / 2) + (i % 2 ? 12.5 : -12.5), 72] : [i === 8 ? 302 : 356, 72];
              const [px, py] = fly([x, y], mate, go);
              const [[ax, ay], [bx, by]] = [sway(i, t, 5), sway(pairs ? Math.floor(i / 2) : i, t, 3)];
              const [wx, wy] = [mix(ax, bx, go), mix(ay, by, go)]; // The two in a pair shake together
              return <g key={i}><Dot x={px + wx} y={py + wy} r={12} color={pairs && go > 0.9 ? GOOD : HOT} /><Note x={px + wx} y={py + wy + 4.5} size={12} color="var(--bg-primary)">A</Note></g>;
            })}
            {done ? t > 3 && <><Note x={148} y={122} color={GOOD}>8 of 10 are in pairs</Note><Note x={200} y={170} color={INK}>4 pairs and 2 single ones: 6 particles, i = 0.6</Note><Note x={200} y={194} color={GOOD} size={15}>80% have paired up</Note></> : <><Note x={200} y={170}>Out of 10 molecules, only 6 particles are counted</Note><Note x={200} y={194} color={HOT}>How many of the 10 are in pairs?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function RedCells({ done }) {
  return (
    <Scene label="A red blood cell in a solution with more dissolved particles than there are inside the cell" seconds={done ? 5 : 4} height={218} done={done}>
      {(t) => {
        const go = done ? ease(t, 0.6, 3.8) : 0;
        const r = 62 - 20 * go;
        const edge = range(73).map((i) => { const a = (TAU * i) / 72; const wave = r * (1 + 0.09 * go * Math.sin(9 * a)); return [140 + wave * Math.cos(a), 105 - wave * Math.sin(a)]; });
        return (
          <>
            <Box x={14} y={14} w={252} h={182} fill={LINE} />
            <path d={through(edge, true)} fill={HOT} fillOpacity={0.2 + 0.2 * go} stroke={HOT} strokeWidth="2.4" />
            {rows(6, 3, -24, -14, 24, 28).map(([x, y], i) => <Dot key={i} x={140 + x * (r / 62) + sway(i, t)[0]} y={105 + y * (r / 62) + sway(i, t)[1]} r={4.5} />)}
            {range(24).map((i) => { const a = (TAU * i) / 24; const far = i % 2 ? 78 : 96; const [wx, wy] = sway(i + 7, t); return <Dot key={i} x={Math.min(252, Math.max(28, 140 + far * 1.18 * Math.cos(a) + wx))} y={Math.min(184, Math.max(27, 105 - far * 0.86 * Math.sin(a) + wy))} r={4.5} />; })}
            {done && go > 0.05 && t < 4.2 && range(8).map((i) => { const a = (TAU * (i + 0.5)) / 8; const s = (t * 0.9 + i * 0.13) % 1; const from = r - 14; return <circle key={i} cx={140 + (from + 34 * s) * Math.cos(a)} cy={105 - (from + 34 * s) * Math.sin(a)} r="3.4" stroke={GOOD} strokeWidth="1.8" />; })}
            <Dot x={284} y={34} r={4.5} /><Note x={296} y={39} at="start" size={13}>dissolved</Note><Note x={296} y={55} at="start" size={13}>particle</Note>
            {done
              ? <><circle cx="284" cy="80" r="3.4" stroke={GOOD} strokeWidth="1.8" /><Note x={296} y={85} at="start" size={13}>water</Note>{t > 3 && <><Note x={278} y={128} at="start" color={GOOD}>Water goes to</Note><Note x={278} y={146} at="start" color={GOOD}>the stronger side:</Note><Note x={278} y={164} at="start" color={GOOD}>the cell shrinks</Note></>}</>
              : <><Note x={278} y={110} at="start" color={HOT}>Only water can</Note><Note x={278} y={128} at="start" color={HOT}>pass the skin.</Note><Note x={278} y={152} at="start">Which way does</Note><Note x={278} y={170} at="start">it go?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HowMuchIce({ done }) {
  return (
    <Scene label="A solution of 62 g of glycol in 1000 g of water is cooled to −3.72 °C" seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => {
        const cold = done ? mix(0, 3.72, part(t, 0.3, 5)) : 0; // Below 0 °C
        const ice = Math.max(0, 1000 - (1000 * 1.86) / Math.max(cold, 0.01));
        const melt = 178 - 130 * (1 - ice / 1000); // Where the liquid ends at the top
        return (
          <>
            <Glass x={110} y={178} w={132} h={156} level={(130 * (1 - ice / 1000)) / 156} deep={0.14 + 0.14 * (ice / 500)}>{done ? "" : "1000 g of water, 1 mol of glycol"}</Glass>
            {ice > 0 && <><rect x="46" y="48" width="128" height={melt - 48} rx="4" fill={INK} fillOpacity="0.16" stroke={INK} strokeWidth="1.8" /><Line d={range(5).map((i) => `M${58 + i * 24} ${melt - 6}l12 ${-Math.min(16, (melt - 48) * 0.6)}`).join("")} color={INK} w={1.2} /></>}
            {rows(16, 8, 58, 0, 15, 1).map(([x, row], i) => <Dot key={i} x={x} y={mix(melt + 9, 170, (row + (i % 3) * 0.35) / 1.75)} r={4} color={HOT} />)}
            {ice > 150 && <Note x={110} y={melt - (melt - 48) / 2 + 5} color={INK} clear>ice</Note>}
            <Cold x={232} y={30} h={134} drop={cold * 32} color={done && t > 5 ? GOOD : HOT} /><Note x={248} y={35} at="start" size={13}>0 °C</Note><Note x={248} y={30 + 1.86 * 32 + 5} at="start" size={13}>{done ? "−1.86 °C: first ice" : ""}</Note><Note x={248} y={30 + 3.72 * 32 + 5} at="start" size={13} color={done && t > 5 ? GOOD : HOT}>−3.72 °C</Note>
            {done
              ? <><Note x={110} y={198}>{Math.round(1000 - ice)} g of water still liquid</Note>{t > 5 && <Note x={200} y={217} color={GOOD}>2 mol per kg: 500 g are ice</Note>}</>
              : <Note x={320} y={96} color={HOT}>How much ice?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

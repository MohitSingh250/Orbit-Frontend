import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, grid, mix, part, range, through, trace } from "../math";
import { Bar, Climb, Curve, Later, Level, Piston } from "./kit-chemistry-a";
import { ease, rows, sway } from "./math-chemistry-a";

export function HeatInWorkOut({ done }) {
  return (
    <Scene label="A gas under a piston takes in 50 J of heat and lifts a weight, which is 20 J of work" seconds={5} height={222} done={done}>
      {(t) => {
        const [heat, work] = [ease(t, 0.3, 2), ease(t, 1.6, 3.6)];
        const h = 62 + 34 * work;
        return (
          <>
            <Piston x={108} y={164} w={96} h={h} top={36} deep={0.12 + 0.16 * heat - 0.06 * work} rod={false} />
            <rect x={86} y={164 - h - 34} width="44" height="26" rx="3" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />
            {rows(12, 4, 74, 124, 23, 15).map(([x, y], i) => <Dot key={i} x={x + sway(i, t * (1 + heat), 4)[0]} y={164 - (164 - y) * (h / 62) + 2 + sway(i, t * (1 + heat), 3)[1]} r={3.6} color={HOT} />)}
            {[84, 108, 132].map((x, i) => <path key={x} d={`M${x - 7} 200Q${x - 9} 188 ${x + 2 * Math.sin(t * 7 + i)} ${176 - 3 * Math.sin(t * 5 + i)}Q${x + 9} 188 ${x + 7} 200Z`} stroke={HOT} strokeWidth="2" fill={HOT} fillOpacity={0.4 * (1 - part(t, 2, 2.4))} opacity={1 - 0.7 * part(t, 2, 2.4)} />)}
            <Note x={150} y={196} at="start" color={HOT}>heat in: 50 J</Note><Arrow from={[176, 130]} to={[176, 130 - 34 * work]} color={INK} /><Note x={186} y={122} at="start" color={INK}>work out: 20 J</Note>
            {done
              ? <>
                <Line d="M302 176H388" color={LINE} /><Bar x={322} y={176} w={30} h={125 * heat} color={HOT} /><Bar x={366} y={176} w={30} h={125 * heat - 50 * work} color={GOOD} strong />
                <Line d="M308 51H388" dash w={1.4} /><Note x={322} y={194} size={13}>heat</Note><Note x={366} y={194} size={13}>stays</Note><Note x={322} y={44} size={13} color={HOT}>50 J</Note>{t > 3.6 && <><Note x={366} y={71} size={13}>−20 J</Note><Note x={366} y={95} color={GOOD}>+30 J</Note></>}
              </>
              : <><Note x={336} y={80} color={INK}>What stays</Note><Note x={336} y={100} color={INK}>in the gas?</Note><Note x={336} y={134} color={HOT} size={20}>? J</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function EnergyFromBonds({ done }) {
  const y = (kj) => 176 - (kj + 184) * 0.158;
  return (
    <Scene label="The bonds H–H and Cl–Cl are broken and two bonds H–Cl are formed" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => {
        const [up1, up2, down] = done ? [ease(t, 0.3, 1.5), ease(t, 1.6, 2.6), ease(t, 3, 4.6)] : [1, 1, 0];
        return (
          <>
            {done && <Later levels={[[56, y(436), 82], [112, y(678), 150], [214, y(-184), 110]]} />}<Level x={14} y={y(0)} w={100} under>H₂ + Cl₂</Level>
            <Climb x={66} from={y(0)} to={y(436)} share={up1}>+436</Climb><Climb x={128} from={y(436)} to={y(678)} share={up2}>+242</Climb><Line d={`M56 ${y(436)}H138`} dash w={1.4} opacity={up1} />
            {up2 === 1 && <Level x={112} y={y(678)} w={150}>2 H and 2 Cl, all alone</Level>}
            {done
              ? <><Climb x={240} from={y(678)} to={y(-184)} share={down} color={INK}>−862</Climb>{down === 1 && <><Level x={214} y={y(-184)} w={110} color={GOOD} under>2 HCl</Level><Line d={`M114 ${y(0)}H344`} dash w={1.4} /><Arrow from={[336, y(0)]} to={[336, y(-184)]} color={GOOD} /><Note x={345} y={y(-92) + 5} at="start" color={GOOD}>−184</Note></>}</>
              : <><Arrow from={[240, y(678)]} to={[240, y(300)]} color={INK} /><Note x={250} y={y(480)} at="start" color={INK}>2 × 431 come back</Note><Note x={240} y={y(300) + 28} color={HOT} size={18}>?</Note><Note x={240} y={y(300) + 50}>Where does it end?</Note></>}
            <Note x={394} y={212} at="end" size={13}>kJ</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function WhenItStarts({ done }) {
  const at = grid(52, 176, 0.56, 3.3);
  return (
    <Scene label="ΔH is 30 kJ/mol at every temperature" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const T = done ? 580 * part(t, 0.4, 4) : 0;
        const [x, y] = at([T, 0.075 * T]);
        return (
          <>
            {done && T > 400 && <path d={through([at([400, 30]), at([T, 30]), at([T, 0.075 * T])], true)} fill={GOOD} fillOpacity="0.25" />}
            <Axes x={52} y={176} right={336} up={156} yName="kJ/mol" xTicks={done ? [100, 200, 300, 500].map((v) => [at([v, 0])[0], String(v)]) : []} yTicks={[[at([0, 30])[1], "30"]]} /><Note x={392} y={194} at="end" size={13}>T in K</Note>
            <Line d={`M52 ${at([0, 30])[1]}H376`} color={INK} w={2.4} /><Note x={66} y={at([0, 30])[1] - 8} at="start" color={INK}>ΔH</Note>
            {done
              ? <><Line d={through([at([0, 0]), [x, y]])} color={HOT} w={2.6} />{T > 230 && <Note x={at([215, 0])[0]} y={at([0, 12])[1]} at="start" color={HOT}>T ΔS</Note>}{T >= 400 && <><Line d={`M${at([400, 0])[0]} 176V${at([0, 30])[1]}`} color={GOOD} dash /><Dot x={at([400, 30])[0]} y={at([400, 30])[1]} r={6} color={GOOD} /><Note x={at([400, 0])[0]} y={194} color={GOOD} size={15}>400</Note></>}{t > 4 && <><Note x={250} y={30} at="end" color={GOOD}>From here T ΔS is</Note><Note x={250} y={48} at="end" color={GOOD}>larger, so ΔG {"<"} 0</Note></>}</>
              : <><Note x={210} y={128} color={HOT}>T ΔS grows by 75 J with every kelvin.</Note><Note x={210} y={150}>When has it caught up with ΔH?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function MethaneCycle({ done }) {
  const [top, low, bottom] = [48, done ? 60 : 48, 186]; // −966 kJ are 138 px, so −76 kJ are 11 px
  return (
    <Scene label="Carbon and hydrogen, methane, and the products of burning them" seconds={done ? 5.5 : 0} height={222} done={done} later>
      {(t) => {
        const [one, two, three] = done ? [ease(t, 0.3, 1.8), ease(t, 2, 3.4), ease(t, 3.8, 4.6)] : [1, 1, 0];
        return (
          <>
            <Level x={14} y={top} w={116}>C + 2 H₂ (+ 2 O₂)</Level><Level x={270} y={low} w={116}>CH₄ (+ 2 O₂)</Level><Level x={60} y={bottom} w={280} under>CO₂ + 2 H₂O</Level>
            <Climb x={92} from={top} to={bottom} share={one} color={HOT} size={13}>{done ? "−966" : "−394 and 2 × (−286)"}</Climb><Climb x={308} from={low} to={bottom} share={two} color={INK}>−890</Climb>
            {done ? <><Line d="M130 48H270" dash w={1.4} />{three > 0 && <><Line d={`M200 ${top}V${low}`} color={GOOD} w={5} /><Note x={200} y={36} color={GOOD} size={15}>−76</Note></>}{t > 4.8 && <><Note x={200} y={112} color={GOOD}>−966 − (−890)</Note><Note x={200} y={132} color={GOOD}>= −76 kJ/mol</Note></>}</> : <><Arrow from={[142, 48]} to={[258, 48]} color={HOT} /><Note x={200} y={36} color={HOT} size={18}>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const PRESSURE = (V) => 49.2 / V; // 2 mol at 300 K, in atm and litres
export function LargestWork({ done }) {
  const at = grid(56, 168, 6, 14);
  return (
    <Scene label="Pressure against volume for a gas that expands slowly from 5 L to 50 L at 300 K" seconds={5} height={240} done={done}>
      {(t) => {
        const V = mix(5, 50, ease(t, 0.3, 4.2));
        const [x, y] = at([V, PRESSURE(V)]);
        return (
          <>
            {V > 5 && <path d={through([...trace((v) => at([v, PRESSURE(v)]), 5, V, 60), at([V, 0]), at([5, 0])], true)} fill={done ? GOOD : HOT} fillOpacity="0.22" />}
            <Axes x={56} y={168} right={330} up={154} yName="P in atm" xTicks={[[at([5, 0])[0], "5"], [at([50, 0])[0], "50"]]} yTicks={[[at([0, 9.84])[1], "9.8"], [at([0, 0.984])[1], "1"]]} />
            <Note x={206} y={186} size={13}>V in L</Note><Curve f={PRESSURE} at={at} from={5} to={50} color={HOT} /><Line d={`M${x} 168V${y}`} color={INK} /><Dot x={x} y={y} r={6} />
            <rect x="56" y="200" width={V * 6} height="28" fill={HOT} fillOpacity={0.08 + PRESSURE(V) * 0.03} /><Line d="M386 198H56V230H386" color={INK} w={2.4} /><path d={`M${56 + V * 6} 200V228`} stroke={INK} strokeWidth="7" strokeLinecap="butt" /><Line d={`M${60 + V * 6} 214H${Math.min(392, 90 + V * 6)}`} color={INK} w={3} />
            {done ? t > 4.2 && <><Note x={384} y={52} at="end" color={GOOD} size={15}>Area: 11.5 kJ</Note><Note x={384} y={74} at="end">2 × 8.314 × 300 × ln 10 J</Note></> : <><Note x={384} y={52} at="end" color={INK}>The work is the area.</Note><Note x={384} y={74} at="end" color={HOT} size={16}>? kJ</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function WeakAcidCost({ done }) {
  const y = (kj) => 148 - kj * 2.3;
  return (
    <Scene label="A strong acid gives out 57.1 kJ/mol with NaOH, HCN only 12.1 kJ/mol" seconds={done ? 5.5 : 0} height={226} done={done} later>
      {(t) => {
        const [up, down, all] = [ease(t, 0.4, 1.8), ease(t, 2, 3.4), ease(t, 3.8, 4.6)];
        return done
          ? <>
            <Later levels={[[76, y(45), 212], [246, y(-12.1), 110]]} /><Level x={14} y={y(0)} w={96} under>HCN + OH⁻</Level><Climb x={86} from={y(0)} to={y(45)} share={up} color={GOOD} side="end">+45.0</Climb>
            {up === 1 && <Level x={76} y={y(45)} w={212} >H⁺ + CN⁻ + OH⁻</Level>}<Climb x={262} from={y(45)} to={y(-12.1)} share={down} color={HOT} side="end">−57.1</Climb>
            {down === 1 && <Level x={246} y={y(-12.1)} w={110} under>CN⁻ + H₂O</Level>}
            {all > 0 && <><Line d={`M110 ${y(0)}H340`} dash w={1.4} /><Climb x={332} from={y(0)} to={y(-12.1)} share={all} color={INK}>−12.1</Climb></>}
            {t > 4.6 && <Note x={200} y={212} color={GOOD}>45.0 kJ are spent to free the H⁺</Note>}
          </>
          : <>
            <Line d="M40 44H360" color={INK} w={2.4} />{[["strong acid", 110, 57.1], ["HCN", 290, 12.1]].map(([name, x, kj]) => <g key={name}><Note x={x} y={30} color={INK}>{name} + NaOH</Note><Bar x={x} y={44} w={54} h={-kj * 2.3} color={name === "HCN" ? HOT : LINE} /><Note x={x} y={44 + kj * 2.3 + 19}>−{kj} kJ/mol</Note></g>)}
            <Note x={200} y={219} color={HOT}>Where did the rest of the energy go?</Note>
          </>;
      }}
    </Scene>
  );
}

/* A gas with one atom in each molecule goes from 5 atm to 1 atm. The first volume is 1. */
const SLOW = (V) => 5 * V ** (-5 / 3);
const SLOW_END = 5 ** 0.6;
export function FastAndSlow({ done }) {
  const at = grid(52, 178, 76, 29);
  return (
    <Scene label="Pressure against volume for a gas in an insulated cylinder that expands from the same state to the same pressure in two ways" seconds={done ? 6.5 : 0} height={218} done={done} later>
      {(t) => {
        const [slow, fast] = done ? [mix(1, SLOW_END, part(t, 0.3, 2.6)), mix(1, 3.4, part(t, 3, 5))] : [1, 1];
        return (
          <>
            {slow > 1 && <path d={through([...trace((v) => at([v, SLOW(v)]), 1, slow, 40), at([slow, 0]), at([1, 0])], true)} fill={GOOD} fillOpacity="0.2" />}
            {fast > 1 && <path d={through([at([1, 1]), at([fast, 1]), at([fast, 0]), at([1, 0])], true)} fill={HOT} fillOpacity="0.3" />}
            <Axes x={52} y={178} right={334} up={164} yName="P" yTicks={[[at([0, 5])[1], "5"], [at([0, 1])[1], "1"]]} /><Note x={392} y={195} at="end" size={13}>V</Note><Line d={`M52 ${at([0, 1])[1]}H370`} dash w={1.4} />
            <Curve f={SLOW} at={at} from={1} to={slow} color={GOOD} />{done && fast > 1 && <><Line d={through([at([1, 5]), at([1, 1])])} color={HOT} dash /><Line d={through([at([1, 1]), at([fast, 1])])} color={HOT} w={2.6} /></>}
            <Dot x={at([1, 5])[0]} y={at([1, 5])[1]} r={6} />
            {done && t < 2.6 && <><Note x={at([1, 5])[0] + 12} y={at([1, 5])[1] + 5} at="start" color={INK}>300 K</Note><Note x={376} y={at([0, 1])[1] - 8} at="end" size={13}>final pressure</Note></>}
            {done
              ? <>
                {slow === SLOW_END && <><Dot x={at([slow, 1])[0]} y={at([0, 1])[1]} r={5.5} color={GOOD} /><Note x={at([1.5, 0])[0]} y={at([0, 3.4])[1]} at="start" color={GOOD}>reversible: the whole area,</Note><Note x={at([1.5, 0])[0]} y={at([0, 3.4])[1] + 19} at="start" color={GOOD}>more work, so it gets colder</Note><Note x={at([slow, 0])[0]} y={at([0, 1])[1] - 10} color={GOOD} size={13} clear>158 K</Note></>}
                {fast === 3.4 && <><Dot x={at([3.4, 1])[0]} y={at([0, 1])[1]} r={5.5} color={HOT} /><Note x={at([3.4, 0])[0]} y={at([0, 1])[1] - 10} color={HOT} size={13} clear>204 K</Note><Note x={210} y={210} color={HOT}>against 1 atm: only the box, less work</Note></>}
              </>
              : <><Note x={at([1, 5])[0] + 12} y={at([1, 5])[1] + 5} at="start" color={INK}>300 K</Note><Note x={at([2.4, 0])[0]} y={92} color={HOT}>Two ways down to the same pressure.</Note><Note x={at([2.4, 0])[0]} y={112}>Which one gives more work?</Note><Note x={376} y={at([0, 1])[1] - 8} at="end" size={13}>final pressure</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function CoolingPiston({ done }) {
  return (
    <Scene label="A gas at 5 atm and 300 K in an insulated cylinder under a constant outside pressure of 1 atm" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => {
        const v = done ? mix(1, 3.4, ease(t, 0.5, 3.4)) : 1;
        const T = 300 - 40 * (v - 1); // From 3/2 R (T − 300) = −1 atm × (V − V₁)
        const h = 38 * v;
        return (
          <>
            <path d="M64 28H74V198H176V28H186V208H64Z" fill={LINE} fillOpacity="0.35" /><Piston x={125} y={196} w={96} h={h} top={28} deep={0.36 - 0.09 * v} rod={false} />
            {rows(10, 5, 89, 172, 18, 14).map(([x, y], i) => <Dot key={i} x={x + sway(i, (t * T) / 300, 4)[0]} y={196 - (196 - y) * v + sway(i, (t * T) / 300, 3)[1]} r={3.6} color={HOT} />)}
            {[98, 125, 152].map((x) => <Arrow key={x} from={[x, 196 - h - 42]} to={[x, 196 - h - 10]} color={INK} w={1.8} />)}<Note x={54} y={196 - h - 20} at="end" color={INK} size={13}>1 atm</Note>
            <Note x={54} y={184} at="end" color={HOT} size={13}>{v === 1 ? "5 atm" : v > 3.39 ? "1 atm" : ""}</Note>
            <Line d="M236 40V176" color={LINE} w={11} /><path d={`M236 180V${180 - (T / 300) * 126}`} stroke={done && v > 3.39 ? GOOD : HOT} strokeWidth="6" /><Dot x={236} y={186} r={10} color={done && v > 3.39 ? GOOD : HOT} />
            <Line d="M244 54h10" w={1.4} /><Note x={260} y={59} at="start">300 K</Note>
            {done ? <>{v > 1.6 && v < 3.39 && <Note x={260} y={184 - (T / 300) * 126} at="start" color={HOT}>{Math.round(T)} K</Note>}{v > 3.39 && <><Note x={260} y={184 - 0.68 * 126} at="start" color={GOOD} size={16}>204 K</Note><Note x={260} y={136} at="start">The gas pays the</Note><Note x={260} y={154} at="start">work with its own</Note><Note x={260} y={172} at="start">energy</Note></>}</> : <><Note x={260} y={110} at="start" color={HOT} size={16}>T = ?</Note><Note x={260} y={140} at="start">No heat can get in</Note><Note x={260} y={158} at="start">or out</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const HABER = [[0, 108, "+108"], [108, 604, "+496"], [604, 725, "+121"], [725, 376, "−349"], [376, -411, "?"]];
const HABER_NAMES = ["Na(g)", "Na⁺", "Cl(g)", "Cl⁻"];
export function CrystalCycle({ done }) {
  const y = (kj) => 140 - kj * 0.152;
  return (
    <Scene label="Steps of energy from sodium metal and chlorine gas over the gas ions to the crystal NaCl" seconds={done ? 6.5 : 5} height={226} done={done}>
      {(t) => (
        <>
          <Later levels={HABER.slice(0, 4).map(([, to], i) => [64 + i * 58, y(to), 86])} /><Level x={10} y={y(0)} w={60}>Na, ½ Cl₂</Level><Climb x={26} from={y(0)} to={y(-411)} share={1} color={INK}>−411</Climb>
          {HABER.map(([from, to, words], i) => {
            const x = 78 + i * 58;
            const share = ease(t, 0.2 + i * 0.9, 1 + i * 0.9);
            const last = i === 4;
            if (last && !done) return t > 4 && <g key={i}><Line d={`M${x} ${y(from)}V${y(to)}`} color={HOT} dash /><Note x={x + 10} y={y(0)} at="start" color={HOT} size={20}>?</Note></g>;
            return (
              <g key={i}>
                <Climb x={x} from={y(from)} to={y(to)} share={share} color={last ? GOOD : HOT} />
                {share > 0.6 && <Note x={x + 9} y={(y(from) + y(to)) / 2 + 5} at="start" color={last ? GOOD : HOT} size={last ? 15 : 13} clear>{last ? "−787" : words}</Note>}
                {share === 1 && !last && <><Line d={`M${x - 14} ${y(to)}H${x + 72}`} color={INK} w={2} /><Note x={i === 3 ? x + 32 : i === 0 ? x + 60 : x - 20} y={i === 3 ? y(to) + 17 : i === 0 ? y(to) + 17 : y(to) + 4} at={i === 0 || i === 3 ? "middle" : "end"} size={12}>{HABER_NAMES[i]}</Note></>}
              </g>
            );
          })}
          <Level x={14} y={y(-411)} w={372} under>crystal NaCl</Level>
          {done && t > 5.2 && <Note x={190} y={y(-411) - 26} color={GOOD}>376 + 411 = 787 kJ/mol</Note>}
        </>
      )}
    </Scene>
  );
}

const STATIONS = [[96, 164, "water, −10 °C"], [96, 52, "water, 0 °C"], [304, 52, "ice, 0 °C"], [304, 164, "ice, −10 °C"]];
export function FreezeBelowZero({ done }) {
  return (
    <Scene label="Liquid water at −10 °C turns into ice at −10 °C. A second way goes over water and ice at 0 °C." seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => {
        const steps = done ? range(3).map((i) => ease(t, 0.4 + i * 1.3, 1.5 + i * 1.3)) : [0, 0, 0];
        const now = steps.findIndex((s) => s < 1);
        const i = now < 0 ? 2 : now;
        const [x, y] = [mix(STATIONS[i][0], STATIONS[i + 1][0], steps[i]), mix(STATIONS[i][1], STATIONS[i + 1][1], steps[i])];
        return (
          <>
            {STATIONS.map(([sx, sy, name], k) => <g key={name}><rect x={sx - 56} y={sy - 18} width="112" height="36" rx="8" stroke={done || k === 0 || k === 3 ? (k > 1 ? INK : HOT) : SOFT} strokeWidth="2" fill="var(--stage)" /><Note x={sx} y={sy + 5} color={done || k === 0 || k === 3 ? INK : TEXT}>{name}</Note></g>)}
            <Line d="M158 164H240" color={LINE} dash /><Arrow from={[236, 164]} to={[244, 164]} color={LINE} w={1} /><Note x={200} y={154} size={13}>all at once</Note>
            {[[[96, 142], [96, 76]], [[158, 52], [242, 52]], [[304, 74], [304, 140]]].map(([a, b], k) => done ? <Arrow key={k} from={a} to={[mix(a[0], b[0], steps[k]), mix(a[1], b[1], steps[k])]} color={GOOD} /> : <Line key={k} d={through([a, b])} color={SOFT} dash />)}
            {done && steps[0] === 1 && <Note x={106} y={114} at="start" color={GOOD}>+2.81</Note>}{done && steps[1] === 1 && <Note x={200} y={42} color={GOOD}>−22.01</Note>}{done && steps[2] === 1 && <Note x={296} y={114} at="end" color={GOOD}>−1.41</Note>}
            {done && t < 5 && <Dot x={x} y={y - 24} r={6} color={GOOD} />}
            {done ? t > 4.6 && <Note x={200} y={210} color={GOOD} size={15}>Together: −20.6 J/K</Note> : <Note x={200} y={210} color={HOT}>Which way can be done in small reversible steps?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

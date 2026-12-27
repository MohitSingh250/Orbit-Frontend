import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { Formula, Glass } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, grid, mix, part, range, through, trace } from "../math";
import { Balls, Bar, Box, Burette, Flask, Ion, Piston } from "./kit-chemistry-a";
import { ease, fly, pHWhere, rows, sway } from "./math-chemistry-a";

const pair = (r, color) => [[-r * 0.8, 0, r, color], [r * 0.8, 0, r, color]];
const [H2, N2] = [pair(4.5, INK), pair(7.5, HOT)];
const NH3 = [[-7, 5, 4.5, INK], [7, 5, 4.5, INK], [0, 9, 4.5, INK], [0, 0, 7.5, HOT]];
/* Places as parts of the width and the height of the gas. Four of the molecules react. */
const GAS = [[N2, 0.18, 0.2], [H2, 0.42, 0.12], [H2, 0.84, 0.16], [NH3, 0.63, 0.34], [H2, 0.14, 0.52], [N2, 0.8, 0.56], [H2, 0.4, 0.64], [H2, 0.62, 0.78], [NH3, 0.2, 0.84], [H2, 0.88, 0.86]];
const REACTS = [0, 1, 4, 6];
export function MoreAmmonia({ done }) {
  return (
    <Scene label="Nitrogen, hydrogen and ammonia in equilibrium under a piston" seconds={done ? 6 : 4} height={218} done={done}>
      {(t) => {
        const press = done ? ease(t, 0.5, 2.2) : 0;
        const [meet, born] = done ? [ease(t, 2.4, 3.6), ease(t, 3.6, 4.6)] : [0, 0];
        const h = mix(146, 92, press);
        const at = (px, py, i) => [30 + px * 140 + sway(i, t, 4)[0], 204 - h + 12 + py * (h - 22) + sway(i, t, 3)[1]];
        const middle = [66, 204 - h * 0.55];
        return (
          <>
            <Piston x={100} y={206} w={160} h={h} top={24} deep={0.08 + 0.1 * press} />
            {done && press > 0 && <Arrow from={[124, 206 - h - 44]} to={[124, 206 - h - 12]} color={INK} />}
            {GAS.map(([of, px, py], i) => { const goes = REACTS.includes(i); const [x, y] = fly(at(px, py, i), middle, goes ? meet : 0); return !(goes && born > 0) && <Balls key={i} x={x} y={y} of={of} turn={of === NH3 ? 0 : i * 47 + t * 25} />; })}
            {born > 0 && [-1, 1].map((side) => <Balls key={side} x={middle[0] + side * 20 * born} y={middle[1] + side * 8 * born} of={NH3} />)}
            <Balls x={222} y={40} of={N2} /><Note x={241} y={45}>+</Note>{[260, 281, 302].map((x) => <Balls key={x} x={x} y={40} of={H2} />)}<Note x={326} y={45}>⇌</Note><Balls x={350} y={37} of={NH3} /><Balls x={376} y={37} of={NH3} />
            <Note x={262} y={68} color={INK}>4 molecules</Note><Note x={363} y={68} color={INK}>2</Note>
            {done
              ? t > 4.6 && <><Note x={208} y={110} at="start" color={GOOD}>Less room: the side with</Note><Note x={208} y={130} at="start" color={GOOD}>fewer molecules wins,</Note><Note x={208} y={150} at="start" color={GOOD}>so there is more NH₃</Note></>
              : <><Note x={208} y={110} at="start">To the right it gives out heat.</Note><Note x={208} y={138} at="start" color={HOT}>What moves it to the right?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const cl = (n, from = 0, far = 11) => range(n).map((i) => [far * Math.cos((TAU * i) / n + from), far * Math.sin((TAU * i) / n + from), 6, LINE]);
const [PCL5, PCL3, CL2] = [[...cl(5, 0.3, 12), [0, 0, 7, HOT]], [...cl(3, 0.5), [0, 0, 7, HOT]], pair(6, LINE)];
export function BreakUp({ done }) {
  return (
    <Scene label="Four molecules of PCl₅ in a box. Half of them break into PCl₃ and Cl₂." seconds={done ? 5.5 : 4} height={214} done={done}>
      {(t) => {
        const go = done ? ease(t, 0.6, 2.4) : 0;
        return (
          <>
            <Box x={14} y={14} w={184} h={160} fill={LINE} />
            {[[62, 56], [150, 56], [62, 130], [150, 130]].map(([x, y], i) => {
              const [wx, wy] = sway(i, t, 4);
              const breaks = i === 0 || i === 3;
              return breaks && go > 0
                ? <g key={i}><Balls x={x + wx - 14 * go} y={y + wy + 6 * go} of={PCL3} turn={t * 20} /><Balls x={x + wx + 22 * go} y={y + wy - 16 * go} of={CL2} turn={t * 30 + 40} /></g>
                : <Balls key={i} x={x + wx} y={y + wy} of={PCL5} turn={t * 20 + i * 30} />;
            })}
            <Note x={106} y={198}>{done ? "4 molecules became 6" : "at 3 atm half of them break up"}</Note>
            {[["PCl₅", PCL5], ["PCl₃", PCL3], ["Cl₂", CL2]].map(([name, of], i) => {
              const on = done && t > 2.6 + i * 0.5;
              const x = 240 + i * 62;
              return <g key={name}><Balls x={x} y={186} of={of} scale={0.8} /><Note x={x} y={166} size={13} color={INK}>{name}</Note>{on ? <><Bar x={x} y={148} w={38} h={76 * ease(t, 2.6 + i * 0.5, 3.3 + i * 0.5)} color={GOOD} />{t > 3.4 + i * 0.5 && <Note x={x} y={64} color={GOOD} size={13}>1 atm</Note>}</> : <Note x={x} y={116} color={HOT} size={18}>?</Note>}</g>;
            })}
            <Note x={302} y={28}>{done ? "2 of 6 parts each, of 3 atm" : "the pressure of each gas"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

const KA = 10 ** -4.74;
/* pH of 50 mL of 0.1 M acetic acid after `mL` of 0.05 M NaOH. */
const TITRATION = trace((mL) => { const all = 50 + mL; const [salt, acid] = [(0.05 * mL) / all, 5 / all]; return [mL, pHWhere((h) => h + salt - 1e-14 / h - (acid * KA) / (KA + h))]; }, 0, 130, 130);
export function HalfNeutralised({ done }) {
  const at = grid(166, 178, 1.66, 12);
  return (
    <Scene label="50 mL of NaOH run into 50 mL of acetic acid. There are 5 mmol of acid and 2.5 mmol of base." seconds={6} height={218} done={done}>
      {(t) => {
        const mL = 50 * part(t, 0.4, 3.4);
        const more = done ? 80 * part(t, 3.8, 5.6) : 0;
        const [x, y] = at(TITRATION[Math.round(mL)]);
        return (
          <>
            <Burette x={62} left={1 - mL / 70} t={t} runs={mL > 0 && mL < 50} floor={160} color={INK} /><Flask x={62} y={194} w={96} h={72} level={0.3 + mL / 220} />
            <Note x={16} y={212} at="start" size={13}>50 mL of acid</Note>
            {done
              ? <>
                <Axes x={166} y={178} right={226} up={162} yName="pH" xTicks={[[at([50, 0])[0], "50"], [at([100, 0])[0], "100"]]} yTicks={[[at([0, 7])[1], "7"]]} /><Note x={392} y={212} at="end" size={13}>mL of NaOH</Note>
                {mL > 1 && <Line d={through(TITRATION.slice(0, Math.floor(mL) + 1).map(at))} color={HOT} w={2.6} />}{more > 1 && <Line d={through(TITRATION.slice(50, 51 + Math.floor(more)).map(at))} color={LINE} dash />}
                <Dot x={x} y={y} r={6} color={mL === 50 ? GOOD : INK} />
                {mL === 50 && <><Line d={`M166 ${y}H${x}V178`} color={GOOD} dash w={1.6} /><Note x={x + 6} y={y + 22} at="start" color={GOOD}>pH = pKₐ = 4.74</Note><Note x={x - 6} y={44} color={GOOD}>2.5 acid, 2.5 salt</Note></>}
              </>
              : <><Note x={150} y={34} at="start" color={INK}>in the flask, in mmol</Note><Bar x={188} y={150} w={44} h={90} color={HOT} /><Note x={188} y={170}>acid</Note><Note x={188} y={52} color={HOT}>5</Note><Bar x={262} y={150} w={44} h={45 * (mL / 50)} color={INK} /><Note x={262} y={170}>base</Note>{mL === 50 && <Note x={262} y={97} color={INK}>2.5</Note>}<Note x={348} y={112} color={HOT} size={18}>pH ?</Note><Note x={262} y={204}>What is left when they have reacted?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Ions of the crystal, and where three units of them go in the water. */
const SOLID = range(27).map((i) => [40 + (i % 9) * 17, 182 - Math.floor(i / 9) * 17, i % 3 === 0]);
const FREE = [[18, 60, 70], [19, 90, 38], [20, 34, 112], [21, 118, 82], [22, 146, 48], [23, 104, 120], [24, 162, 104], [25, 174, 66], [26, 146, 128]];
export function DissolvingFluoride({ done }) {
  return (
    <Scene label="Calcium fluoride at the bottom of a glass of water. Some of it breaks into ions." seconds={done ? 5.5 : 5} height={216} done={done}>
      {(t) => (
        <>
          <Glass x={108} y={194} w={180} h={174} level={0.95} color={LINE} deep={0.1} />
          {SOLID.map(([x, y, metal], i) => {
            const free = FREE.find((f) => f[0] === i);
            const go = free ? ease(t, 0.4 + Math.floor((i - 18) / 3) * 0.9, 1.8 + Math.floor((i - 18) / 3) * 0.9) : 0;
            const [px, py] = free ? fly([x, y], [free[1], free[2]], go) : [x, y];
            const [wx, wy] = sway(i, t, 3 * go);
            return <Dot key={i} x={px + wx} y={py + wy} r={metal ? 8 : 7} color={metal ? HOT : TEXT} />;
          })}
          <Dot x={226} y={30} r={8} color={HOT} /><Note x={240} y={35} at="start">Ca²⁺</Note><Dot x={302} y={30} r={7} color={TEXT} /><Note x={315} y={35} at="start">F⁻</Note>
          <Note x={218} y={78} at="start" color={INK}>s mol of CaF₂ give</Note><Note x={218} y={100} at="start" color={HOT}>s mol of Ca²⁺</Note><Note x={218} y={120} at="start">{done ? "2s mol of F⁻" : "? mol of F⁻"}</Note>
          {done ? t > 3.8 && <><Note x={218} y={154} at="start" color={GOOD}>s × (2s)² = 4s³</Note><Note x={218} y={176} at="start" color={GOOD}>s = 2 × 10⁻⁴ mol/L</Note></> : <Note x={218} y={154} at="start">What is their product?</Note>}
        </>
      )}
    </Scene>
  );
}

const [SILVER_CL, SILVER_CRO] = [Math.log10(1.8e-9), Math.log10(3.3e-6)];
export function FallsOutFirst({ done }) {
  const x = (power) => 40 + (power + 10) * 66;
  return (
    <Scene label="AgNO₃ is dropped into a solution with chloride and chromate ions" seconds={done ? 6.5 : 0} height={224} done={done} later>
      {(t) => {
        const now = done ? mix(-10, -5.2, part(t, 0.4, 5.6)) : -10;
        const [white, red] = [part(now, SILVER_CL, -6), part(now, SILVER_CRO, -5.2)];
        return (
          <>
            <Glass x={92} y={140} w={130} h={104} level={0.8} color={LINE} deep={0.14} />{done && t < 5.6 && <Dot x={92} y={14 + 36 * ((t * 1.5) % 1)} r={3.4} color={HOT} />}{!done && <Dot x={92} y={24} r={3.4} color={HOT} />}<Note x={104} y={24} at="start" color={HOT}>Ag⁺</Note>
            {range(16).map((i) => white * 16 > i && <Dot key={i} x={38 + (i % 8) * 15.4} y={mix(76, 132 - Math.floor(i / 8) * 9, Math.min(1, (white * 16 - i) / 3))} r={4.5} />)}
            {range(6).map((i) => red * 6 > i && <Dot key={i} x={46 + i * 18} y={mix(74, 113, Math.min(1, red * 6 - i))} r={4.5} color={HOT} />)}
            {!done && <Note x={92} y={104}>Cl⁻ and CrO₄²⁻</Note>}
            <Arrow from={[26, 190]} to={[384, 190]} color={LINE} w={1.6} /><Note x={x(-7)} y={214} size={13}>Ag⁺ in mol/L</Note>{[-10, -9, -8, -7, -6].map((p) => <g key={p}><Line d={`M${x(p)} 186v8`} w={1.6} /><Note x={x(p)} y={214} size={13}>{{ 10: "10⁻¹⁰", 8: "10⁻⁸", 6: "10⁻⁶" }[-p]}</Note></g>)}
            {done
              ? <>
                <Line d={`M40 190H${x(now)}`} color={HOT} w={5} />
                {now > SILVER_CL && <><Line d={`M${x(SILVER_CL)} 172V196`} color={GOOD} w={2.6} /><Note x={x(SILVER_CL)} y={166} color={GOOD} size={13}>1.8 × 10⁻⁹</Note><Note x={176} y={62} at="start" color={GOOD} size={15}>AgCl falls out first</Note></>}
                {now > SILVER_CRO && <><Line d={`M${x(SILVER_CRO)} 172V196`} color={INK} w={2.6} /><Note x={x(SILVER_CRO)} y={166} color={INK} size={13}>3.3 × 10⁻⁶</Note><Note x={176} y={88} at="start" color={INK}>Ag₂CrO₄ needs far more Ag⁺</Note></>}
              </>
              : <><Note x={176} y={66} at="start" color={HOT}>Ag⁺ grows slowly.</Note><Note x={176} y={88} at="start" color={HOT}>Which salt falls out first?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* One dot is 5 × 10⁻⁵ mol/L of H⁺ in the volume of one glass, so pH 3 has 20 dots and pH 4 has 2. */
const ACIDS = [...rows(20, 5, 24, 66, 19, 18), [146, 84], [184, 120]];
const MIXED = [...rows(20, 5, 266, 66, 23.5, 18), [289.5, 138], [336.5, 138]];
export function TwoAcids({ done }) {
  const scale = (pH) => 60 + (pH - 3) * 280;
  return (
    <Scene label="Two glasses of HCl with pH 3 and pH 4. The first has ten times as many H⁺ ions." seconds={done ? 5.5 : 4} height={222} done={done}>
      {(t) => {
        const pour = done ? ease(t, 0.5, 2.8) : 0;
        return (
          <>
            <Glass x={62} y={150} w={94} h={104} level={(92 / 104) * (1 - pour)} deep={0.24} /><Glass x={164} y={150} w={94} h={104} level={(92 / 104) * (1 - pour)} deep={0.08} /><Glass x={313} y={150} w={114} h={104} level={(96 / 104) * pour} color={done ? GOOD : HOT} deep={0.16} />
            <Note x={62} y={30} color={INK}>pH 3</Note><Note x={164} y={30} color={INK}>pH 4</Note><Note x={313} y={30} color={done ? (pour === 1 ? GOOD : TEXT) : HOT}>{pour === 1 ? "5.5 × 10⁻⁴ mol/L" : done ? "together" : "pH ?"}</Note><Arrow from={[222, 100]} to={[246, 100]} color={LINE} />
            {ACIDS.map((from, i) => { const go = done ? ease(t, 0.4 + (i % 5) * 0.08, 2.6 + (i % 5) * 0.08) : 0; const [x, y] = fly(from, MIXED[i], go, 50); const [wx, wy] = sway(i, t, 2); return <Dot key={i} x={x + wx} y={y + wy} r={4.5} color={go === 1 ? GOOD : HOT} />; })}
            <Line d="M60 186H340" color={INK} />{[3, 4].map((v) => <g key={v}><Line d={`M${scale(v)} 180v12`} color={INK} /><Note x={scale(v)} y={210}>{v}</Note></g>)}
            {!done && <Note x={200} y={178} size={13}>each dot is the same number of H⁺ ions</Note>}
            {done && t > 3 && <><Dot x={scale(3.26)} y={186} r={6} color={GOOD} /><Note x={scale(3.26)} y={210} color={GOOD} size={15}>3.26</Note></>}
            {done && t > 3.8 && <><Line d={`M${scale(3.5) - 5} 181l10 10m0 -10l-10 10`} color={BAD} w={2.4} /><Note x={scale(3.5) + 12} y={210} size={13}>not the middle</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* pH of HCl with the concentration 10^−p. Water adds its own H⁺. */
const THIN = (p) => { const c = 10 ** -p; return -Math.log10((c + Math.sqrt(c * c + 4e-14)) / 2); };
export function SurprisesWithPh({ done }) {
  const at = grid(56, 176, 30, 15.4);
  return (
    <Scene label="The pH of HCl against its dilution" seconds={5} height={214} done={done}>
      {(t) => {
        const p = mix(1, done ? 10 : 5.4, part(t, 0.3, 3.6));
        return (
          <>
            <Axes x={56} y={176} right={334} up={160} yName="pH" xTicks={[[2, "10⁻²"], [4, "10⁻⁴"], [6, "10⁻⁶"], [8, "10⁻⁸"]].map(([v, words]) => [at([v, 0])[0], words])} yTicks={[3, 7].map((v) => [at([0, v])[1], String(v)])} /><Note x={392} y={208} at="end" size={13}>HCl in mol/L</Note>
            <Line d={`M56 ${at([0, 7])[1]}H376`} color={SOFT} dash /><Note x={64} y={at([0, 7])[1] - 7} at="start" size={13}>neutral at 25 °C</Note>
            <Line d={through([at([5.4, 5.4]), at([9.6, 9.6])])} color={done ? BAD : LINE} dash />
            {p > 1 && <Line d={through(trace((v) => at([v, THIN(v)]), 1, p, 80))} color={HOT} w={2.8} />}<Dot x={at([p, 0])[0]} y={at([0, THIN(p)])[1]} r={5.5} color={HOT} />
            {done
              ? <>{p > 8 && <><Dot x={at([8, 0])[0]} y={at([0, THIN(8)])[1]} r={6} color={GOOD} /><Note x={394} y={at([0, 5.6])[1]} at="end" color={GOOD}>6.98, never above 7</Note></>}{t > 3.8 && <Note x={at([9.5, 0])[0] + 6} y={26} at="start" size={13} color={BAD}>false</Note>}</>
              : <><Note x={at([8, 0])[0]} y={at([0, 6.2])[1]} color={HOT} size={18}>?</Note><Note x={at([8.4, 0])[0]} y={118}>Does it go on like this?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const GLASSES = [["HCl + NaOH", 5, "NaCl", 7], ["CH₃COOH + NaOH", 5, "acetate, a base", 8.72], ["HCl + NH₃", 5, "NH₄⁺, an acid", 5.28], ["CH₃COOH + NaOH", 10, "acid and salt", 4.74]];
export function FourMixtures({ done }) {
  const x = (pH) => 236 + (pH - 3) * 21;
  return (
    <Scene label="Four mixtures with 5 mmol of base each and 5, 5, 5 and 10 mmol of acid" seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => (
        <>
          <Note x={16} y={20} at="start" size={13}>acid and base in mmol</Note>
          {done && <><Note x={x(7)} y={20} size={13}>pH</Note><Line d={`M${x(7)} 28V196`} color={SOFT} dash /></>}
          {GLASSES.map(([name, acid, left, pH], i) => {
            const y = 52 + i * 46;
            const go = done ? ease(t, 0.3 + i * 1.2, 1.2 + i * 1.2) : 0;
            const base = i === 2 ? "NH₃" : "NaOH";
            return (
              <g key={i}>
                <Note x={16} y={y - 6} at="start" size={13} color={INK}>{"PQRS"[i]}: {name}</Note>
                <rect x="16" y={y} width={acid * 9 * (go === 1 ? (acid - 5) / acid : 1)} height="13" rx="3" fill={HOT} fillOpacity={0.5} opacity={acid === 5 ? 1 - go : 1} />
                <rect x={16 + acid * 9 + 4} y={y} width="45" height="13" rx="3" fill={INK} fillOpacity="0.5" opacity={1 - go} />
                {!done && <Note x={16 + acid * 9 + 58} y={y + 11} at="start" size={13}>{acid} and 5 {base}</Note>}
                {go === 1 && <><rect x={16 + (acid - 5) * 9 + (acid > 5 ? 4 : 0)} y={y} width="45" height="13" rx="3" fill={GOOD} fillOpacity="0.6" /><Note x={16 + (acid - 5) * 9 + 54} y={y + 11} at="start" size={13} color={GOOD}>{left}</Note></>}
                {done && <><Line d={`M${x(3)} ${y + 4}H${x(10)}`} color={LINE} w={1.6} />{go === 1 && <><Dot x={x(pH)} y={y + 4} r={6} color={GOOD} /><Note x={x(pH)} y={y - 7} color={GOOD} size={13} clear>{pH.toFixed(2)}</Note></>}</>}
              </g>
            );
          })}
          {!done && <Note x={300} y={118} color={HOT} size={17}>What is left?</Note>}
          {done && [4, 7, 10].map((v) => <Note key={v} x={x(v)} y={212} size={13}>{v}</Note>)}
        </>
      )}
    </Scene>
  );
}

const [AMMONIA, SULFIDE] = [[["N", HOT]], [["S", INK]]];
const PLACES = [[40, 50], [92, 38], [150, 60], [66, 92], [168, 104], [52, 128], [122, 122], [118, 78], [30, 86], [174, 34], [170, 142]];
export function TwoGases({ done }) {
  return (
    <Scene label="Solid NH₄HS in a vessel that already has NH₃ at 0.5 atm" seconds={done ? 6 : 4} height={218} done={done}>
      {(t) => {
        const x = done ? 0.3 * part(t, 0.6, 3.6) : 0;
        return (
          <>
            <Box x={14} y={14} w={184} h={188} fill={LINE} />
            <path d="M52 196L64 176L92 168L124 170L148 182L156 196Z" fill={TEXT} fillOpacity="0.5" stroke={INK} strokeWidth="2" /><Note x={104} y={189} color={INK} size={13}>NH₄HS</Note>
            {PLACES.map((place, i) => {
              const extra = i > 4 ? Math.floor((i - 5) / 2) : -1; // Three times one NH₃ and one H₂S leave the solid
              const go = extra < 0 ? 1 : done ? ease(t, 0.6 + extra, 1.6 + extra) : 0;
              const [px, py] = fly([104 + (i % 2 ? 11 : -11), 172], place, go);
              const [wx, wy] = sway(i, t, 4 * go);
              const [[name, color]] = i < 5 || i % 2 ? AMMONIA : SULFIDE;
              return go > 0 && <Ion key={i} x={px + wx} y={py + wy} r={9} size={11} color={color}>{name}</Ion>;
            })}
            <Line d="M228 170H390" /><Note x={262} y={188} size={13}>NH₃</Note><Note x={344} y={188} size={13}>H₂S</Note>
            <Bar x={262} y={170} w={46} h={75} color={HOT} /><Note x={262} y={138} color={INK} size={13}>0.5</Note>
            {done
              ? <>
                {x > 0 && <><Bar x={262} y={95} w={46} h={x * 150} color={GOOD} strong /><Bar x={344} y={170} w={46} h={x * 150} color={GOOD} strong /></>}
                {t > 3.8 && <><Note x={262} y={78} color={INK} size={13}>0.3</Note><Note x={344} y={153} color={INK} size={13}>0.3</Note><Note x={262} y={42} color={GOOD}>0.8 atm</Note><Note x={344} y={117} color={GOOD}>0.3 atm</Note><Note x={392} y={22} at="end" size={13}>0.8 × 0.3 = 0.24</Note><Note x={302} y={211} color={GOOD} size={15}>0.8 + 0.3 = 1.1 atm</Note></>}
              </>
              : <><rect x="239" y="61" width="46" height="32" rx="3" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={262} y={82} color={HOT}>+x</Note><rect x="321" y="138" width="46" height="32" rx="3" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={344} y={159} color={HOT}>x</Note><Note x={302} y={32}>pressure in atm</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const PROTONS = [
  ["HCO₃⁻", [["C", 0, 0], ["O", 0, -29], ["O⁻", -27, 15], ["O", 27, 15], ["H", 52, 4, "+"]], [[0, 1, 2], [0, 2], [0, 3], [3, 4]]],
  ["H₂PO₄⁻", [["P", 0, 0], ["O", 0, -29], ["O⁻", -31, 0], ["O", 30, 0], ["H", 54, -10, "+"], ["O", 0, 29], ["H", 25, 34, "+"]], [[0, 1, 2], [0, 2], [0, 3], [3, 4], [0, 5], [5, 6]]],
  ["H₂PO₂⁻", [["P", 0, 0], ["O", 0, -29], ["O⁻", -31, 0], ["H", 30, 0, "−"], ["H", 0, 29, "−"]], [[0, 1, 2], [0, 2], [0, 3], [0, 4]]],
  ["H₂O", [["O", 0, 0], ["H", -24, 17, "+"], ["H", 24, 17, "+"]], [[0, 1], [0, 2]]],
];
export function GivingProtons({ done }) {
  return (
    <Scene label="The particles HCO₃⁻, H₂PO₄⁻, H₂PO₂⁻ and H₂O" seconds={done ? 5 : 0} height={226} done={done} later>
      {(t) => PROTONS.map(([name, atoms, bonds], i) => {
        const [x, y] = [128 + (i % 2) * 196, 50 + Math.floor(i / 2) * 100];
        const on = done && t > 0.8 + i * 0.8;
        const only = i === 2;
        return (
          <g key={name}>
            <Box x={x - 118} y={y - 42} w={186} h={92} color={only && on ? GOOD : SOFT} />
            <Note x={x - 108} y={y - 20} at="start" color={INK} size={15}>{name}</Note>
            {done
              ? <><Formula x={x} y={y} atoms={atoms.map(([words, ax, ay, kind]) => [words, ax, ay, !on || !kind ? INK : kind === "+" ? HOT : LINE])} bonds={bonds} size={14} />{on && <Note x={x - 108} y={y + 38} at="start" size={13} color={only ? GOOD : TEXT}>{only ? "no H on O" : ""}</Note>}</>
              : <Note x={x + 6} y={y + 12} color={HOT} size={18}>?</Note>}
            {i === 0 && <Note x={200} y={219} color={done ? GOOD : TEXT}>{done ? (t > 4 ? "Only an H on oxygen can leave as H⁺ here" : "") : "Which atom holds each H?"}</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

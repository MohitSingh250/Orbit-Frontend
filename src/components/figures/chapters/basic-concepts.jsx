import { Arrow, Axes, Line, Note, Scene } from "../kit";
import { Glass } from "../kitChem";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, clamp, grid, mix, part, range } from "../math";
import { Balls, Box, Burette, Curve, Flask, Ion } from "./kit-chemistry-a";
import { ease, fly, rows, sway } from "./math-chemistry-a";

const two = (r, color) => [[-r * 0.8, 0, r, color], [r * 0.8, 0, r, color]];
const [H2, N2, O2] = [two(4, INK), two(7, HOT), two(6.5, LINE)];
const CO2 = [[-10, 0, 6.5, LINE], [10, 0, 6.5, LINE], [0, 0, 6, INK]];
const NH3 = [[-7, 5, 4, INK], [7, 5, 4, INK], [0, 9, 4, INK], [0, 0, 7, HOT]];

/* One dot is 0.01 mol, so 1 g has 100 / M dots. */
const GASES = [["H₂", H2, 50], ["O₂", O2, 3], ["N₂", N2, 4], ["CO₂", CO2, 2]];
export function MostMolecules({ done }) {
  return (
    <Scene label="Four boxes with 1 gram each of hydrogen, oxygen, nitrogen and carbon dioxide" seconds={4} height={206} done={done}>
      {(t) => GASES.map(([name, one, n], g) => {
        const x = 14 + g * 96;
        const [dx, dy] = sway(g * 3, t, 5);
        return (
          <g key={name}>
            <Note x={x + 42} y={24} color={INK} size={15}>{name}</Note><Note x={x + 42} y={178}>1 g</Note>
            <Box x={x} y={36} w={84} h={122} />
            {done
              ? rows(n, 6, x + 12, 50, 12, 12.5).map(([px, py], i) => i / n < part(t, 0.2, 2.8) && <circle key={i} cx={px + sway(i, t, 1)[0]} cy={py + sway(i, t, 1)[1]} r="4" fill={g ? HOT : GOOD} />)
              : <><Balls x={x + 42 + dx} y={82 + dy} of={one} turn={t * 45 + g * 40} scale={1.5} /><Note x={x + 42} y={144} color={HOT} size={17}>?</Note></>}
            {done && !g && t > 2.8 && <Note x={200} y={200} color={GOOD}>One dot is 0.01 mol. The lightest gas has the most.</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const PARTS = [["C", 40, 12, 3.33, 1], ["H", 6.7, 1, 6.7, 2], ["O", 53.3, 16, 3.33, 1]];
export function SimpleFormula({ done }) {
  return (
    <Scene label="In 100 grams of the compound there are 40.0 g of carbon, 6.7 g of hydrogen and 53.3 g of oxygen" seconds={done ? 6 : 0} height={204} done={done} later>
      {(t) => (
        <>
          <Note x={98} y={26} size={13}>in 100 g</Note><Note x={230} y={26} size={13}>moles</Note><Note x={342} y={26} size={13}>atoms</Note>
          {PARTS.map(([name, mass, atom, moles, n], i) => {
            const y = 66 + i * 46;
            const change = ease(t, 0.4 + i * 0.8, 1.2 + i * 0.8);
            return (
              <g key={name}>
                <Note x={18} y={y + 5} color={INK} size={16}>{name}</Note>
                <rect x="34" y={y - 11} width={mass * 1.6} height="22" rx="3" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="1.6" />
                <Note x={34 + mass * 1.6 + 7} y={y + 5} at="start" size={13}>{mass.toFixed(1)} g</Note>
                {done && change > 0 && <><rect x="194" y={y - 11} width={moles * 9 * change} height="22" rx="3" fill={INK} fillOpacity="0.2" stroke={INK} strokeWidth="1.6" /><Note x={194 + moles * 9 + 7} y={y + 5} at="start" size={13}>{moles.toFixed(2)}</Note></>}
                {!done && <><Note x={230} y={y + 5} color={HOT} size={16}>?</Note><Note x={342} y={y + 5} color={HOT} size={16}>?</Note></>}
                {done && i < 3 && t > 3.2 + i * 0.4 && range(n).map((k) => <Ion key={k} x={342 + (k - (n - 1) / 2) * 32} y={y} r={13} color={GOOD}>{name}</Ion>)}
                {done && change > 0 && change < 1 && <Note x={170} y={y - 14} size={13} color={INK} clear>÷ {atom}</Note>}
              </g>
            );
          })}
          {done && t > 4.8 && <Note x={200} y={199} color={GOOD} size={15}>1 : 2 : 1 is CH₂O</Note>}
        </>
      )}
    </Scene>
  );
}

/* 1 mol of N₂ to 2.5 mol of H₂ is 6 molecules to 15. */
const NITROGEN = rows(6, 2, 38, 58, 36, 40);
const HYDROGEN = rows(15, 3, 114, 46, 31, 27);
export function RunsOutFirst({ done }) {
  return (
    <Scene label="A box with molecules of nitrogen and hydrogen" seconds={done ? 7 : 4} height={222} done={done}>
      {(t) => {
        const step = (k) => ease(t, 0.5 + k, 1.4 + k);
        return (
          <>
            <Box x={12} y={30} w={184} h={144} /><Box x={246} y={30} w={142} h={144} dash={!done} />
            <Note x={56} y={20}>28 g of N₂</Note><Note x={146} y={20}>5 g of H₂</Note><Note x={317} y={20} color={done ? GOOD : TEXT}>NH₃</Note>
            <Arrow from={[204, 102]} to={[238, 102]} color={LINE} />
            {!done && <Note x={317} y={109} color={HOT} size={20}>? g</Note>}
            {NITROGEN.map((place, k) => { const go = done && k < 5 ? step(k) : 0; const [x, y] = fly(place, [221, 102], go); return go < 1 && <Balls key={k} x={x + sway(k, t)[0]} y={y + sway(k, t)[1]} of={N2} turn={k * 50 + t * 20} />; })}
            {HYDROGEN.map((place, i) => { const go = done ? step(Math.floor(i / 3)) : 0; const [x, y] = fly(place, [221, 102], go); return go < 1 && <Balls key={i} x={x + sway(i + 9, t)[0]} y={y + sway(i + 9, t)[1]} of={H2} turn={i * 70 + t * 40} />; })}
            {done && rows(10, 2, 286, 47, 62, 27).map((place, i) => { const born = ease(t, 1.4 + Math.floor(i / 2), 1.9 + Math.floor(i / 2)); const [x, y] = fly([221, 102], place, born); return born > 0 && <Balls key={i} x={x + sway(i, t, 2)[0]} y={y + sway(i, t, 2)[1]} of={NH3} />; })}
            {done && t > 6 && <><Note x={104} y={194} color={INK}>H₂ is gone, some N₂ is left</Note><Note x={317} y={194} color={GOOD} size={15}>1.67 mol: 28.3 g</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* One dot is 1 mmol of HCl. 100 mL is 32 px high. */
const FIRST = rows(20, 10, 33, 168, 8.6, 12);
const SECOND = rows(30, 6, 148, 97, 14.5, 18);
const BOTH = rows(50, 5, 285, 67, 20, 12.4);
export function MixingSolutions({ done }) {
  return (
    <Scene label="A glass with 100 mL of 0.2 M HCl and a glass with 300 mL of 0.1 M HCl" seconds={done ? 5 : 4} height={226} done={done}>
      {(t) => {
        const pour = done ? ease(t, 0.6, 3.2) : 0;
        return (
          <>
            <Glass x={72} y={186} h={136} level={(32 / 136) * (1 - pour)} deep={0.3}>100 mL, 0.2 M</Glass>
            <Glass x={184} y={186} h={136} level={(96 / 136) * (1 - pour)} deep={0.15}>300 mL, 0.1 M</Glass>
            <Glass x={325} y={186} w={106} h={136} level={(128 / 136) * pour} color={done ? GOOD : HOT} deep={0.19}>{done ? "400 mL" : "together"}</Glass>
            <Arrow from={[238, 120]} to={[264, 120]} color={LINE} />
            {[...FIRST, ...SECOND].map((from, i) => {
              const go = done ? ease(t, 0.5 + (i % 10) * 0.06, 2.8 + (i % 10) * 0.06) : 0;
              const [x, y] = fly(from, BOTH[i], go, 44);
              return <circle key={i} cx={x + sway(i, t, 1.2)[0]} cy={y + sway(i, t, 1.2)[1]} r="3.2" fill={go === 1 ? GOOD : HOT} />;
            })}
            <Note x={128} y={26} size={13}>each dot is 1 mmol of HCl</Note>
            {done ? t > 3.4 && <Note x={394} y={26} at="end" color={GOOD} size={15}>50 mmol: 0.125 M</Note> : <Note x={325} y={130} color={HOT} size={20}>? M</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function BlueCrystal({ done }) {
  return (
    <Scene label="Blue crystals are heated in a dish on a scale. Water leaves them." seconds={done ? 6.5 : 5} height={226} done={done}>
      {(t) => {
        const dry = ease(t, 0.4, done ? 3 : 4.4);
        return (
          <>
            {range(9).map((i) => { const go = (t * 0.5 + i * 0.37) % 1; const x = 162 + (i % 5) * 19; return dry > 0 && dry < 0.97 && <g key={i} opacity={1 - go}><circle cx={x + 7 * Math.sin(t * 2 + i)} cy={76 - go * 58} r="4" fill={LINE} /></g>; })}
            {rows(7, 7, 158, 92, 14).concat(rows(5, 5, 172, 80, 14)).map(([x, y], i) => <path key={i} d={`M${x - 7} ${y}l5 -7h8l4 7l-6 6h-7z`} fill={HOT} fillOpacity={mix(0.75, 0.15, dry)} stroke={HOT} strokeWidth="1.3" />)}
            <Line d="M142 88Q148 108 168 108H232Q252 108 258 88" color={INK} w={2.4} />
            <Line d="M200 108V116M150 116H250" color={INK} w={2.4} /><Box x={156} y={118} w={88} h={28} color={INK} />
            <Note x={200} y={138} color={INK} size={15}>{(100 - 36.07 * dry).toFixed(1)} g</Note>
            <Note x={300} y={56} at="start" size={13}>water leaves</Note><Note x={22} y={56} at="start" size={13}>CuSO₄·xH₂O</Note>
            <rect x="20" y="166" width="230" height="26" rx="4" fill={INK} fillOpacity="0.12" stroke={INK} strokeWidth="1.8" /><Note x={135} y={184} color={INK}>CuSO₄{done ? ": 159.5" : ""}</Note>
            {done
              ? range(5).map((i) => t > 3.4 + i * 0.4 && <g key={i}><rect x={252 + i * 26} y="166" width="24" height="26" rx="4" fill={GOOD} fillOpacity="0.25" stroke={GOOD} strokeWidth="1.8" /><Note x={264 + i * 26} y={184} color={GOOD}>18</Note></g>)
              : <><rect x="252" y="166" width="128" height="26" rx="4" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={316} y={184} color={HOT}>x H₂O: 36.07%</Note></>}
            {done && t > 5.6 && <Note x={200} y={216} color={GOOD}>5 × 18 = 90 of 249.5 is 36.07%</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function WarmDay({ done }) {
  return (
    <Scene label="A solution in a flask with a thin neck, on a cool day and on a warm day" seconds={done ? 5 : 0} height={212} done={done} later>
      {(t) => {
        const warm = done ? ease(t, 0.5, 3.2) : 0;
        const level = 100 - 44 * warm;
        const shown = (at) => t > at && GOOD;
        return (
          <>
            <path d={`M103 ${level}V120C52 128 50 190 82 192H138C170 190 168 128 117 120V${level}Z`} fill={HOT} fillOpacity={0.24 - 0.05 * warm} />
            <Line d="M103 22V120C52 128 50 190 82 192H138C170 190 168 128 117 120V22" color={INK} w={2.4} />
            <Line d={`M103 ${level}H117`} color={HOT} /><Line d="M94 100H126" dash w={1.5} />
            {rows(10, 5, 74, 146, 18, 20).map(([x, y], i) => <circle key={i} cx={x + sway(i, t * (1 + warm), 3)[0]} cy={y - 3 * warm + sway(i, t * (1 + warm), 3)[1]} r="4" fill={HOT} />)}
            <Line d="M24 60V160" color={LINE} w={9} /><path d={`M24 160V${140 - 60 * warm}`} stroke={HOT} strokeWidth="5" /><circle cx="24" cy="166" r="8" fill={HOT} />
            {done
              ? <>
                {warm > 0.2 && <Arrow from={[134, 100]} to={[134, level]} color={GOOD} />}
                <Note x={186} y={42} at="start" color={INK}>Warmer: more volume,</Note><Note x={186} y={62} at="start" color={INK}>the same mass and moles</Note>
                {shown(3.2) && <><Note x={186} y={100} at="start" color={GOOD}>Molarity: changes</Note><Note x={186} y={122} at="start" color={GOOD}>Mass per volume: changes</Note></>}
                {shown(4) && <><Note x={186} y={156} at="start">Molality: stays</Note><Note x={186} y={178} at="start">Mole fraction: stays</Note></>}
              </>
              : <><Note x={186} y={70} at="start" color={INK}>What happens to</Note><Note x={186} y={100} at="start">the volume?</Note><Note x={186} y={122} at="start">the mass?</Note><Note x={186} y={144} at="start">the number of particles?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Tile = ({ x, y, color, children }) => <g><rect x={x - 19} y={y - 17} width="38" height="34" rx="5" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.8" /><Note x={x} y={y + 5} color={color === LINE ? TEXT : color} size={13}>{children}</Note></g>;
export function GasIsBurnt({ done }) {
  return (
    <Scene label="One box of the gas and five boxes of oxygen become three boxes of carbon dioxide and water" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => {
        const [first, second] = [ease(t, 0.4, 2), ease(t, 2.6, 4.2)];
        return (
          <>
            <Note x={394} y={20} at="end" size={13}>one box is 10 mL</Note>
            <Tile x={44} y={54} color={HOT}>CₓHᵧ</Tile><Note x={83} y={60} size={18}>+</Note>
            {range(5).map((i) => { const go = done ? (i < 3 ? first : second) : 0; const x = 122 + i * 46; return <g key={i} opacity={1 - go * 0.75}><Tile x={x} y={54} color={LINE}>O₂</Tile></g>; })}
            {done && range(3).map((i) => { const [x, y] = fly([122 + i * 46, 54], [44 + i * 46, 150], first); return first > 0.02 && <Tile key={i} x={x} y={y} color={INK}>{first > 0.6 ? "CO₂" : "O₂"}</Tile>; })}
            {done && range(4).map((i) => { const [x, y] = fly([260 + Math.floor(i / 2) * 46, 54], [218 + i * 46, 150], second); return second > 0.02 && <Tile key={i} x={x} y={y} color={GOOD}>{second > 0.75 ? "H₂O" : ""}</Tile>; })}
            {!done && <>{range(3).map((i) => <Tile key={i} x={44 + i * 46} y={150} color={INK}>CO₂</Tile>)}<Tile x={218} y={150} color={HOT}>?</Tile><Note x={248} y={155} at="start" size={13}>H₂O, not measured</Note></>}
            {(!done || first === 1) && <Note x={177} y={156} size={18}>+</Note>}<Arrow from={[200, 82]} to={[200, 120]} color={LINE} />
            {done && t > 2 && <Note x={90} y={190} color={INK}>3 C</Note>}
            {done && t > 4.2 && <><Note x={287} y={190} color={GOOD}>4 O from 2 O₂, so 8 H</Note><Note x={200} y={213} color={GOOD} size={15}>C₃H₈</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* What is in the flask while acid runs in, in mmol. 10 mL of acid is 1 mmol. */
const CARBONATE = (v) => clamp(1 - v / 10, 0, 1);
const HYDROGENCARBONATE = (v) => (v < 10 ? 1.5 + v / 10 : 2.5 - (v - 10) / 10);
export function TwoEndPoints({ done }) {
  const at = grid(168, 172, 5.6, 48);
  return (
    <Scene label="Acid runs from a burette into a solution of Na₂CO₃ and NaHCO₃: 10 mL to the first and 25 mL more to the second change of colour" seconds={7} height={210} done={done}>
      {(t) => {
        const v = t < 3 ? 10 * part(t, 0.3, 2.4) : 10 + 25 * part(t, 3.4, 6.4);
        return (
          <>
            <Burette x={62} left={1 - v / 42} t={t} runs={v > 0 && v < 35 && v !== 10} floor={172} color={INK} />
            <Flask x={62} y={194} w={92} h={70} level={0.3 + v / 200} deep={v < 10 ? 0.3 : v < 35 ? 0.06 : 0.5} />
            <Axes x={168} y={172} right={222} up={132} yName="mmol" xTicks={[]} yTicks={done ? [[at([0, 1])[1], "1"], [at([0, 2])[1], "2"]] : []} />
            <Note x={at([22.5, 0])[0]} y={188} size={13}>acid in mL</Note>
            {[10, 35].map((end) => v >= end && <g key={end}><Line d={`M${at([end, 0])[0]} 172V36`} dash w={1.5} /><Note x={at([end, 0])[0]} y={188} size={13} color={INK}>{end}</Note></g>)}
            {done
              ? <>
                <Curve f={CARBONATE} at={at} to={v} color={INK} /><Curve f={HYDROGENCARBONATE} at={at} to={v} steps={140} color={HOT} />
                {v > 6 && <Note x={at([5.4, 0])[0]} y={at([0, 0.72])[1]} at="start" size={13} color={INK} clear>CO₃²⁻</Note>}{v > 20 && <Note x={at([21, 0])[0]} y={at([0, 1.62])[1]} at="start" size={13} color={HOT}>HCO₃⁻</Note>}
                <circle cx={168} cy={at([0, 1.5])[1]} r="5" fill={GOOD} />{t > 6.4 && <><Note x={394} y={24} at="end" color={GOOD}>1.5 mmol at the start: 126 mg</Note></>}
              </>
              : <><Note x={at([5, 0])[0]} y={110} size={18} color={HOT}>?</Note><Note x={at([22.5, 0])[0]} y={110} size={18} color={HOT}>?</Note>{v >= 10 && <Note x={at([10, 0])[0]} y={26} size={13}>first change</Note>}{v >= 35 && <Note x={394} y={26} at="end" size={13}>second change</Note>}</>}
          </>
        );
      }}
    </Scene>
  );
}

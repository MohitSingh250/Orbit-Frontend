import { Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, mix, part, range } from "../math";
import { Bar, Orbitals, Wanted } from "./kit-chemistry-a";
import { ease, hund, rows } from "./math-chemistry-a";

/** Four atoms or ions side by side. `items` are [name, protons, radius in pm], the radius is drawn with `scale`. */
function Sizes({ done, label, items, scale, best, after }) {
  return (
    <Scene label={label} seconds={done ? 5 : 0} height={204} done={done} later>
      {(t) => (
        <>
          {items.map(([name, z, pm], i) => {
            const x = [60, 166, 260, 340][i];
            const go = done ? ease(t, 0.3 + i * 0.6, 1.7 + i * 0.6) : 0;
            const r = mix(36, pm * scale, go);
            const color = done && name === best && t > 3.6 ? GOOD : HOT;
            return (
              <g key={name}>
                <circle cx={x} cy={82} r={r} fill={color} fillOpacity={go ? 0.2 : 0.06} stroke={color} strokeWidth="2" strokeDasharray={go === 1 ? undefined : "4 5"} />
                <Dot x={x} y={82} r={13} /><Note x={x} y={86.5} size={12} color="var(--bg-primary)">+{z}</Note>
                <Note x={x} y={154} color={color === GOOD ? GOOD : INK} size={15}>{name}</Note><Note x={x} y={174} size={13} color={go === 1 ? TEXT : HOT}>{go === 1 ? `${pm} pm` : "?"}</Note>
              </g>
            );
          })}
          {done ? t > 3.6 && <Note x={200} y={198} color={GOOD}>{after}</Note> : <Note x={200} y={198} size={13}>the number is the charge of the nucleus</Note>}
        </>
      )}
    </Scene>
  );
}
export const LargestAtom = ({ done }) => <Sizes done={done} label="The atoms Na, Mg, Al and Cl with 11, 12, 13 and 17 protons" items={[["Na", 11, 186], ["Mg", 12, 160], ["Al", 13, 143], ["Cl", 17, 99]]} scale={0.29} best="Na" after="11 protons pull the least: Na is the largest" />;
export const SameElectrons = ({ done }) => <Sizes done={done} label="The ions O²⁻, F⁻, Na⁺ and Mg²⁺ with 8, 9, 11 and 12 protons and 10 electrons each" items={[["O²⁻", 8, 140], ["F⁻", 9, 133], ["Na⁺", 11, 102], ["Mg²⁺", 12, 72]]} scale={0.36} best="Mg²⁺" after="12 protons pull the same 10 electrons closest" />;

const STEPS = [738, 1451, 7733, 10540];
const LEAVE = [0.4, 1.4, 2.5, 3.6];
export function JumpInNumbers({ done }) {
  return (
    <Scene label="Four electrons leave an atom one after the other. This takes 738, 1451, 7733 and 10540 kJ/mol." seconds={5.6} height={212} done={done}>
      {(t) => (
        <>
          {done
            ? <><Ring x={86} y={106} r={54} w={1.5} /><Ring x={86} y={106} r={26} w={1.5} /><Dot x={86} y={106} r={9} /></>
            : <><circle cx={86} cy={106} r={54} fill={LINE} fillOpacity="0.14" stroke={LINE} strokeWidth="2" /><Note x={86} y={114} color={HOT} size={22}>?</Note></>}
          {done && range(6).map((i) => <Dot key={i} x={86 + 26 * Math.cos((TAU * (i + 2)) / 8 + 1)} y={106 - 26 * Math.sin((TAU * (i + 2)) / 8 + 1)} r={4.5} color={TEXT} />)}
          {STEPS.map((kj, i) => {
            const go = part(t, LEAVE[i], LEAVE[i] + 0.9);
            const a = i < 2 ? [2.4, 0.7][i] : (TAU * (i - 2)) / 8 + 1;
            const r = (done ? (i < 2 ? 54 : 26) : 54) + go * 60;
            const x = 208 + i * 52;
            const color = done && i > 1 ? HOT : done ? GOOD : HOT;
            return (
              <g key={kj}>
                {(done || go > 0) && go < 1 && <g opacity={1 - go * 0.7}><Dot x={86 + r * Math.cos(a)} y={106 - r * Math.sin(a)} r={5} color={i < 2 && done ? GOOD : HOT} /></g>}
                {done ? <Bar x={x} y={176} w={36} h={(kj / 10540) * 136 * go} color={color} /> : go > 0 && <rect x={x - 22} y={96 - 8} width="44" height="26" rx="5" stroke={LINE} strokeWidth="1.6" />}
                {go > (done ? 0.95 : 0) && <Note x={x} y={done ? 176 - (kj / 10540) * 136 - 8 : 106} size={13} color={INK}>{kj}</Note>}
                <Note x={x} y={done ? 194 : 142} size={13}>{["1st", "2nd", "3rd", "4th"][i]}</Note>
              </g>
            );
          })}
          {!done && <Note x={286} y={70} size={13}>energy in kJ/mol</Note>}
          {done && t > 4.6 && <><Note x={150} y={26} at="start" color={GOOD}>2 outer electrons: group 2</Note></>}
        </>
      )}
    </Scene>
  );
}

export function NitrogenOxygen({ done }) {
  return (
    <Scene label="The outer electrons of nitrogen and of oxygen" seconds={done ? 6.5 : 0} height={204} done={done} later>
      {(t) => {
        const put = done ? Math.floor(Math.max(0, t - 0.2) / 0.6) : 0;
        const go = done ? ease(t, 4, 5.4) : 0;
        return (
          <>
            {[["nitrogen", 3, 38, 1402], ["oxygen", 4, 238, 1314]].map(([name, n, x, kj]) => {
              const have = done ? Math.min(n, put) : 0;
              const spins = hund(have, 3);
              if (n === 4 && go > 0) spins[0] = "u";
              return (
                <g key={name}>
                  <Note x={x + 62} y={24} color={INK} size={15}>{name}</Note>
                  <Orbitals x={x + 4} y={118} side={38} spins={spins} color={n === 3 ? GOOD : HOT} /><Orbitals x={x + 43} y={174} side={38} spins={["ud"]} color={LINE} /><Note x={x - 3} y={104} at="end">2p</Note><Note x={x + 36} y={160} at="end">2s</Note>
                  {done && n === 4 && put >= 4 && go === 0 && <Note x={x + 24} y={66} color={HOT} size={13}>pushed</Note>}
                  {done && go > 0 && go < 1 && n === 4 && <g><Dot x={x + 30 - 52 * go} y={96 - 40 * go} r={8} color={HOT} /><Note x={x + 30 - 52 * go} y={100.5 - 40 * go} color="var(--bg-primary)">−</Note></g>}
                  {done && t > 5.2 && <Note x={x + 62} y={198} color={n === 3 ? GOOD : TEXT}>{kj} kJ/mol</Note>}
                  {!done && <Note x={x + 62} y={66} color={HOT}>{n} electrons go into 2p</Note>}
                </g>
              );
            })}
            {done && t > 5.2 && <><Note x={100} y={66} color={GOOD}>half full: stable</Note><Note x={300} y={66} color={HOT}>the pair lets go more easily</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* The long form of the table: 2 places for s, 14 for f, 10 for d and 6 for p. */
const LONG = [[0, 31], [0, 1, ...range(6).map((i) => 26 + i)], [0, 1, ...range(6).map((i) => 26 + i)], [0, 1, ...range(16).map((i) => 16 + i)], [0, 1, ...range(16).map((i) => 16 + i)]];
const BLOCKS = [["6s", 0, 2], ["4f", 2, 14], ["5d", 16, 10], ["6p", 26, 6]];
export function LongPeriod({ done }) {
  const x = (i) => 34 + i * 11.2;
  return (
    <Scene label="The periods 1 to 5 of the periodic table with 2, 8, 8, 18 and 18 elements, and period 6" seconds={done ? 6 : 0} height={206} done={done} later>
      {(t) => {
        const filled = done ? Math.floor(32 * part(t, 0.4, 4.4)) : 0;
        return (
          <>
            {LONG.map((places, row) => <g key={row}><Note x={20} y={29 + row * 21} size={13}>{row + 1}</Note>{places.map((i) => <rect key={i} x={x(i)} y={16 + row * 21} width="9.6" height="17" rx="2" fill={LINE} fillOpacity="0.4" />)}</g>)}
            <Note x={20} y={136} size={13} color={HOT}>6</Note>
            {range(done ? 32 : 2).map((i) => <rect key={i} x={x(i)} y={123} width="9.6" height="17" rx="2" fill={i < filled ? GOOD : HOT} fillOpacity={i < filled ? 0.8 : 0.16} />)}
            {done
              ? BLOCKS.map(([name, start, n]) => filled >= start + n && <g key={name}><Line d={`M${x(start)} 147H${x(start + n) - 2}`} color={GOOD} /><Note x={(x(start) + x(start + n)) / 2} y={165} size={13} color={GOOD}>{n === 2 ? "2" : `${name}: ${n}`}</Note></g>)
              : <Note x={200} y={138} color={HOT} size={16}>how many?</Note>}
            {done && t > 4.6 && <Note x={200} y={194} color={GOOD} size={15}>2 + 14 + 10 + 6 = 32</Note>}
            {!done && <Note x={200} y={186} size={13}>periods 1 to 5: 2, 8, 8, 18 and 18 elements</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const SHORT = [[0, 17], [0, 1, ...range(6).map((i) => 12 + i)], [0, 1, ...range(6).map((i) => 12 + i)]];
export function PlaceInTable({ done }) {
  const x = (i) => 26 + i * 20;
  return (
    <Scene label="The first periods of the table up to argon with the atomic number 18, and the empty period 4" seconds={done ? 5.5 : 0} height={176} done={done} later>
      {(t) => {
        const filled = done ? Math.floor(16 * part(t, 0.4, 4)) : 0;
        return (
          <>
            {SHORT.map((places, row) => places.map((i) => <rect key={`${row}${i}`} x={x(i)} y={28 + row * 22} width="18" height="20" rx="3" fill={LINE} fillOpacity="0.35" />))}
            <Note x={x(17) + 9} y={86} size={12} color={INK}>Ar</Note>
            {range(18).map((i) => <rect key={i} x={x(i)} y={94} width="18" height="20" rx="3" stroke={i < filled ? GOOD : SOFT} fill={i < filled ? GOOD : "none"} fillOpacity="0.3" strokeWidth="1.6" />)}
            <Note x={x(0) + 9} y={20} size={13}>1</Note><Note x={x(17) + 9} y={20} size={13}>18</Note><Note x={200} y={48} size={13}>argon is number 18</Note>
            {done
              ? <>
                {[["4s²", 0, 2], ["3d¹⁰", 2, 12], ["4p⁴", 12, 16]].map(([name, a, b]) => filled >= b && <g key={name}><Line d={`M${x(a)} 121H${x(b) - 2}`} color={GOOD} /><Note x={(x(a) + x(b)) / 2 - 1} y={139} color={GOOD}>{name}</Note></g>)}
                {t > 4.2 && <><Note x={x(15) + 9} y={108.5} size={12} color={GOOD}>Se</Note><Note x={x(15) + 9} y={44} color={GOOD}>16</Note><Note x={200} y={168} color={GOOD}>16 places after argon: selenium in group 16</Note></>}
              </>
              : <Note x={200} y={146} color={HOT}>Where is number 34?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FourNeighbours({ done }) {
  return (
    <Scene label="Boron, carbon, nitrogen and oxygen stand side by side in period 2" seconds={done ? 5.5 : 0} height={222} done={done} later>
      {(t) => (
        <>
          {[["B", 801, 1], ["C", 1086, 2], ["N", 1402, 3], ["O", 1314, 4]].map(([name, kj, p], i) => {
            const x = 62 + i * 92;
            const go = ease(t, 0.3 + i * 0.9, 1.3 + i * 0.9);
            const color = name === "O" ? HOT : GOOD;
            return (
              <g key={name}>
                <Note x={x} y={192} color={INK} size={15}>{name}</Note>
                {done ? <><rect x={x - 23} y={74} width="46" height="100" rx="3" stroke={SOFT} strokeWidth="2" strokeDasharray="4 5" opacity={1 - go} /><Bar x={x} y={174} w={46} h={kj * 0.088 * go} color={color} />{go === 1 && <Note x={x} y={174 - kj * 0.088 - 8} color={color} size={13}>{kj}</Note>}<Orbitals x={x - 24} y={216} side={16} spins={go > 0 ? hund(p, 3) : ["", "", ""]} color={color} /></> : <><Wanted x={x} y={174} w={46} h={100} /><Note x={x} y={213} size={13}>2p{["¹", "²", "³", "⁴"][i]}</Note></>}
              </g>
            );
          })}
          {done ? t > 4.2 && <Note x={16} y={22} at="start" color={GOOD}>O is lower than N: its 2p has a pair</Note> : <Note x={200} y={40}>first ionisation energy</Note>}
        </>
      )}
    </Scene>
  );
}

const CROWD = [["F", 100, 40, 328], ["Cl", 300, 62, 349]];
export function ChlorineFluorine({ done }) {
  return (
    <Scene label="One more electron comes to a small fluorine atom and to a larger chlorine atom" seconds={5} height={218} done={done}>
      {(t) => (
        <>
          {CROWD.map(([name, x, r, kj]) => {
            const go = ease(t, 0.3, 2.4);
            const far = mix(82, done ? r : r + 14, go);
            const a = (i) => (TAU * i) / 8 + Math.PI / 2;
            return (
              <g key={name}>
                <circle cx={x} cy={84} r={r} fill={HOT} fillOpacity={name === "F" ? 0.24 : 0.1} stroke={LINE} strokeWidth="1.6" />
                {name === "Cl" && <Ring x={x} y={84} r={30} w={1.3} color={SOFT} />}
                <Dot x={x} y={84} r={15} /><Note x={x} y={89} color="var(--bg-primary)" size={13}>{name}</Note>
                {range(7).map((i) => <Dot key={i} x={x + r * Math.cos(a(i + 1))} y={84 - r * Math.sin(a(i + 1))} r={5} color={TEXT} />)}
                <Dot x={x + (name === "F" ? 1 : -1) * far * Math.cos(1.1) * (1 - (done ? go : 0))} y={84 - (done ? mix(far * Math.sin(1.1), r, go) : far * Math.sin(1.1))} r={6} color={HOT} />
                {done && t > 2.8 && <><rect x={x - 80} y="172" width={(kj / 349) * 160 * ease(t, 2.8, 3.8)} height="14" rx="3" fill={name === "Cl" ? GOOD : LINE} fillOpacity="0.6" />{t > 3.8 && <Note x={x} y={208} color={name === "Cl" ? GOOD : TEXT}>gives out {kj} kJ/mol</Note>}</>}
                {!done && <Note x={x} y={190} color={HOT}>gives out ?</Note>}
              </g>
            );
          })}
          {done && t > 4.2 && <Note x={100} y={26} color={HOT}>crowded</Note>}
        </>
      )}
    </Scene>
  );
}

/* 100 atoms of magnesium stand for 0.1 mol. 3 px on the bar are 1 kJ. */
const ATOMS = rows(100, 20, 29, 92, 18);
export function HalfIonised({ done }) {
  return (
    <Scene label="0.1 mol of magnesium atoms take up 120 kJ" seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => {
        const kj = done ? 74 * part(t, 0.4, 2.6) + 46 * part(t, 3, 4.8) : 0;
        const [once, twice] = [Math.floor((kj / 74) * 100), Math.round((Math.max(0, kj - 74) / 1450) * 1000)];
        return (
          <>
            <rect x="20" y="34" width="360" height="24" rx="4" stroke={LINE} strokeWidth="1.8" /><Note x={200} y={24}>{done ? "120 kJ = 74 kJ + 46 kJ" : "120 kJ go in"}</Note>
            {kj > 0 && <rect x="20" y="34" width={3 * Math.min(74, kj)} height="24" rx="4" fill={HOT} fillOpacity="0.45" />}{kj > 74 && <rect x="242" y="34" width={3 * (kj - 74)} height="24" rx="4" fill={GOOD} fillOpacity="0.45" />}
            {kj >= 74 && <Note x={131} y={51} color={INK} size={13}>first step, all atoms</Note>}{kj > 115 && <Note x={311} y={51} color={INK} size={13}>second step</Note>}
            {ATOMS.map(([x, y], i) => <Dot key={i} x={x} y={y} r={6.4} color={i < twice ? GOOD : i < once ? HOT : LINE} />)}
            {done
              ? <><Dot x={34} y={194} r={5} color={LINE} /><Note x={45} y={199} at="start" size={13}>Mg</Note><Dot x={84} y={194} r={5} color={HOT} /><Note x={95} y={199} at="start" size={13}>Mg⁺</Note><Dot x={140} y={194} r={5} color={GOOD} /><Note x={151} y={199} at="start" size={13}>Mg²⁺</Note>{t > 4.8 && <Note x={380} y={199} at="end" color={GOOD}>about 32 of 100 are Mg²⁺</Note>}</>
              : <Note x={200} y={200} color={HOT}>How many of 100 atoms become Mg²⁺?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

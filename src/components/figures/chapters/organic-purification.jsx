import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Formula, Glass } from "../kitChem";
import { GOOD, HOT, INK, LINE, TEXT, along, lengthOf, mix, part, range, soft } from "../math";
import { Bar, From, Lines, Tube } from "./kit-chemistry-b";
import { dice, join, ring } from "./shapes-chemistry-b";

/* o- and p-Nitrophenol in steam. The path leads from the flask over the cooler into the other flask. */
const ORTHO = join(ring(66, 66, { r: 20 }), { atoms: [["O", 66, 20], ["H", 88, 12, HOT], ["N", 108, 44], ["O", 116, 18], ["O", 132, 60]], bonds: [[0, 6], [6, 7], [1, 8], [8, 9, 2], [8, 10]] });
const PATH = [[66, 150], [66, 122], [120, 122], [282, 168], [282, 196]];
export function SteamIsomers({ done }) {
  const para = (x) => join(ring(x, 48, { r: 15, turn: 180 }), { atoms: [["HO", x - 36, 48, HOT], ["NO₂", x + 38, 48]], bonds: [[0, 6], [3, 7]] });
  return (
    <Scene label="A mixture of o-nitrophenol and p-nitrophenol is distilled with steam" seconds={done ? 5.6 : 0} height={234} done={done} later>
      {(t) => {
        const bound = done && t > 0.6;
        return (
          <>
            <Formula {...ORTHO} size={13} /><Note x={66} y={104} size={13} color={HOT}>o-nitrophenol</Note>
            <Formula {...para(214)} size={13} />{bound && <><Formula {...para(334)} size={13} /><Line d="M268 48H285" color={GOOD} w={2.4} dash /></>}
            <Note x={done ? 274 : 214} y={82} size={13} color={INK}>p-nitrophenol</Note>
            {bound && <Line d="M95 13L107 16" color={GOOD} w={2.6} strokeDasharray="3 4" />}
            <path d="M60 128V150A34 34 0 1 0 72 150V128H122L276 172V178H288V166L124 116H66Q60 116 60 128" stroke={LINE} strokeWidth="2" />
            <path d="M36 194A34 34 0 0 0 96 194Z" fill={HOT} fillOpacity="0.15" />
            <Line d="M258 184V222H306V184" w={2} />
            <Line d="M8 140H22L46 200" color={LINE} w={3} /><Note x={12} y={132} at="start" size={12}>steam</Note>
            <Note x={214} y={132} at="start" size={13}>cooler</Note>
            {range(5).map((i) => {
              const s = done ? soft(part(t, 1.2 + i * 0.4, 3.2 + i * 0.4)) : 0;
              const [x, y] = along(PATH, s * lengthOf(PATH));
              return <Dot key={i} x={s === 0 ? 48 + 9 * i : s === 1 ? 266 + 8 * i : x} y={s === 0 ? 203 + (i % 2) * 7 : s === 1 ? 216 : y} r={4} color={HOT} />;
            })}
            {range(5).map((i) => <Dot key={i} x={46 + 10 * i} y={198 + ((i + 1) % 2) * 9} r={4} color={INK} />)}
            {done
              ? <From t={t} at={4.6}><Note x={322} y={204} at="start" color={GOOD}>only o-</Note><Note x={112} y={198} at="start" size={13}>p- molecules hold</Note><Note x={112} y={214} at="start" size={13}>each other</Note></From>
              : <Note x={318} y={210} at="start" color={HOT} size={16}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* A thin layer plate. 1 cm is 30 pixels. */
export function PlateSpot({ done }) {
  const [base, cm] = [190, 30];
  return (
    <Scene label="A thin layer plate: the solvent moves 5.0 cm and a spot moves 3.0 cm" seconds={done ? 5 : 4} height={226} done={done}>
      {(t) => {
        const s = part(t, 0.3, 3.2);
        const [front, spot] = [base - 5 * cm * s, base - 3 * cm * s];
        return (
          <>
            <rect x="96" y="16" width="92" height="196" rx="3" fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" />
            <rect x="97" y={front} width="90" height={211 - front} fill={HOT} fillOpacity="0.1" />
            <Line d="M60 204V218H224V204" w={2} /><Line d="M62 204H94M190 204H222" color={HOT} w={1.6} />
            <Line d={`M96 ${base}H188`} color={LINE} w={1.6} dash /><Line d={`M96 ${front}H188`} color={INK} w={1.6} />
            <ellipse cx="142" cy={spot} rx={7 + 3 * s} ry={6 + 1.5 * s} fill={HOT} />
            <Note x={90} y={base + 4} at="end" size={13}>base line</Note>
            {s === 1 && <><Arrow from={[210, base]} to={[210, front]} color={INK} both w={1.6} /><Note x={218} y={82} at="start" color={INK}>solvent 5.0 cm</Note><Arrow from={[78, base - 6]} to={[78, spot]} color={HOT} both w={1.6} /><Note x={70} y={spot + 50} at="end" color={HOT}>3.0 cm</Note></>}
            {done && <From t={t} at={3.6}><Note x={300} y={134} color={GOOD}>3.0</Note><Line d="M282 140H318" color={GOOD} w={1.8} /><Note x={300} y={158} color={GOOD}>5.0</Note><Note x={326} y={146} at="start" color={GOOD} size={18}>= 0.6</Note></From>}
            {!done && s === 1 && <Note x={300} y={142} color={HOT} size={16}>the ratio?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Ammonia bubbles into the acid. What NaOH does not find was used up by ammonia. */
export function Kjeldahl({ done }) {
  return (
    <Scene label="Ammonia is led into 25 mL of 0.10 M sulfuric acid" seconds={done ? 5.4 : 4} height={212} done={done}>
      {(t) => (
        <>
          <Glass x={78} y={178} w={110} h={104} level={0.6} deep={0.14} />
          <Line d="M10 34H78V164" color={LINE} w={5} /><Line d="M10 34H78V164" color="var(--stage)" w={1.6} />
          <Note x={16} y={24} at="start" color={HOT}>NH₃</Note>
          {range(7).map((i) => { const s = (t / 2 + dice(i)) % 1; return <circle key={i} cx={78 + (i % 2 ? 12 : -12) + 5 * Math.sin(5 * s + i)} cy={164 - 46 * s} r={2 + 3 * (1 - s)} stroke={HOT} strokeWidth="1.5" />; })}
          <Note x={78} y={198} size={13}>25 mL 0.10 M H₂SO₄</Note>
          {done ? (
            <>
              <Note x={164} y={40} at="start" size={13}>the acid can take up</Note><Bar x={164} y={56} w={200 * soft(part(t, 0.3, 1.2))} color={LINE} /><Note x={264} y={61} color={INK}>5.0 mmol</Note>
              <From t={t} at={1.6}><Bar x={164 + 120} y={84} w={80} color={LINE} /><Note x={324} y={89} color={INK} size={13}>NaOH: 2.0</Note></From>
              <From t={t} at={2.5}><Bar x={164} y={84} w={118} color={GOOD} /><Note x={223} y={89} color={GOOD}>NH₃: 3.0</Note></From>
              <Lines t={t} x={164} y={128} step={24} lines={[[3.3, "3.0 mmol of N: 3.0 · 14 mg = 42 mg", TEXT], [4.2, "42 mg of 300 mg = 14%", GOOD]]} />
            </>
          ) : <><Note x={164} y={70} at="start">The acid that is left</Note><Note x={164} y={90} at="start">needs NaOH:</Note><Note x={164} y={114} at="start" color={INK}>20 mL, 0.10 M</Note><Note x={164} y={150} at="start" color={HOT}>How much NH₃ came in?</Note></>}
        </>
      )}
    </Scene>
  );
}

/* Nitrogen over water: 40 mL with 725 mm Hg, of which 25 come from water. */
export function NitrogenOverWater({ done }) {
  return (
    <Scene label="A tube with 40 mL of nitrogen over water at 300 K and 725 mm Hg" seconds={done ? 5.6 : 4} height={226} done={done}>
      {(t) => {
        const full = done ? 1 : part(t, 0.3, 3.2);
        const level = mix(40, 128, full);
        return (
          <>
            <path d={`M66 ${level}H110V186H66Z`} fill={HOT} fillOpacity="0.14" /><path d="M16 170H160V212H16Z" fill={HOT} fillOpacity="0.14" />
            <Line d="M16 156V212H160V156" w={2.2} /><Line d="M16 170H66M110 170H160" color={HOT} w={1.6} /><Line d={`M66 ${level}H110`} color={HOT} w={1.6} />
            <Line d="M66 194V44A22 22 0 0 1 110 44V194" w={2.4} />
            {range(9).map((i) => { const y = 34 + 88 * dice(i, 0.7549); const x = 74 + 28 * dice(i, 0.5698) + 2 * Math.sin(2 * t + i); return y < level - 6 && <Dot key={i} x={x} y={y} r={3.2} color={i % 4 === 3 ? HOT : INK} />; })}
            {!done && full < 1 && range(3).map((i) => { const s = (t + i / 3) % 1; return <circle key={i} cx={88} cy={mix(196, level + 4, s)} r={3.5} stroke={INK} strokeWidth="1.5" />; })}
            <Line d="M10 200H84" color={LINE} w={4} />
            <Note x={120} y={62} at="start" color={INK}>40 mL</Note><Note x={120} y={82} at="start" size={13}>300 K</Note>
            {done ? (
              <>
                <Bar x={196} y={34} w={180} color={INK} /><Note x={286} y={39} color={INK}>725 mm Hg</Note>
                <From t={t} at={0.7}><Bar x={196} y={62} w={174} color={GOOD} /><Note x={283} y={67} color={GOOD}>N₂: 700</Note><Bar x={371} y={62} w={6} color={HOT} /><Note x={378} y={88} at="end" color={HOT} size={13}>water: 25</Note></From>
                <Lines t={t} x={196} y={118} step={24} lines={[[1.8, "at 273 K and 760 mm:", TEXT], [2.3, "33.5 mL of dry N₂", INK], [3.4, "0.0419 g of nitrogen", TEXT], [4.5, "0.0419 of 0.25 g = 16.8%", GOOD]]} />
              </>
            ) : <><Note x={200} y={66} at="start">in the tube: 725 mm Hg</Note><Note x={200} y={90} at="start" color={HOT}>of this water: 25 mm Hg</Note><Note x={200} y={134} at="start" color={HOT}>How much is nitrogen?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* A solid sinks in the tube. Part of its mass is the element that was in the sample. 1 g is 860 pixels. */
function Precipitate({ done, label, sample, solid, name, element, share, percent, lines }) {
  const k = 860;
  return (
    <Scene label={label} seconds={done ? 5 : 3.4} height={202} done={done}>
      {(t) => {
        const cut = done ? soft(part(t, 1.6, 2.6)) : 0;
        return (
          <>
            <Tube x={48} y={170} w={48} h={140} level={0.66} color={LINE} deep={0.14} solid={part(t, 0, done ? 1.4 : 3)} grains={40} grain={HOT}>{name}</Tube>
            <Note x={112} y={32} at="start" size={13}>the compound: {sample.toFixed(2)} g</Note><Bar x={112} y={48} w={sample * k} color={LINE} />
            <Note x={112} y={86} at="start" size={13}>the solid {name}: {solid.toFixed(3)} g</Note><Bar x={112} y={102} w={solid * k} color={HOT} />
            {done
              ? <><rect x={112} y={94} width={solid * k * share * cut} height="16" rx="3" fill={GOOD} fillOpacity="0.7" />{cut === 1 && <Note x={112} y={132} at="start" color={GOOD}>{element}: {(solid * share).toFixed(3)} g</Note>}<Lines t={t} x={112} y={162} step={24} lines={[[3, lines, TEXT], [3.8, percent, GOOD]]} /></>
              : <Note x={112} y={146} at="start" color={HOT}>How much of it is {element}?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
export const SilverBromide = ({ done }) => <Precipitate done={done} label="Silver bromide falls out: 0.188 g from 0.20 g of a compound" sample={0.2} solid={0.188} name="AgBr" element="bromine" share={80 / 188} lines="80 of 188 parts of AgBr are bromine" percent="0.080 of 0.20 g = 40%" />;
export const BariumSulfate = ({ done }) => <Precipitate done={done} label="Barium sulfate falls out: 0.233 g from 0.16 g of a compound" sample={0.16} solid={0.233} name="BaSO₄" element="sulfur" share={32 / 233} lines="32 of 233 parts of BaSO₄ are sulfur" percent="0.032 of 0.16 g = 20%" />;

/* 0.59 g of an amine: carbon from CO₂, hydrogen from H₂O, the rest is nitrogen. */
export function AmineAshes({ done }) {
  const k = 560;
  const pieces = [["C", 0.36, INK, 0.5], ["H", 0.09, HOT, 1.3], ["N", 0.14, GOOD, 2.1]];
  const amines = [["CH₃–CH₂–CH₂–NH₂", "primary"], ["(CH₃)₂CH–NH₂", "primary"], ["CH₃–NH–CH₂–CH₃", "secondary"], ["(CH₃)₃N", "tertiary"]];
  return (
    <Scene label="0.59 g of an amine gives 1.32 g of CO₂ and 0.81 g of water" seconds={done ? 6 : 0} height={done ? 226 : 150} done={done} later>
      {(t) => {
        let left = 34;
        return (
          <>
            <Note x={34} y={24} at="start">{done ? "0.59 g of the amine" : "the amine: 0.59 g"}</Note>
            {done
              ? pieces.map(([name, mass, color, at]) => { const x = left; left += mass * k; return <From key={name} t={t} at={at}><rect x={x} y="34" width={mass * k - 2} height="26" rx="3" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.5" /><Note x={x + (mass * k) / 2} y={52} color={color} size={13}>{name === "H" ? "H 0.09" : `${name} ${mass.toFixed(2)} g`}</Note></From>; })
              : <><rect x="34" y="34" width={0.59 * k} height="26" rx="3" fill={LINE} fillOpacity="0.2" stroke={LINE} strokeWidth="1.5" /><Note x={34 + 0.295 * k} y={52} color={HOT}>C, H and N: how much of each?</Note></>}
            {done
              ? <><From t={t} at={2.7}><Note x={34} y={86} at="start" color={INK}>0.03 : 0.09 : 0.01 mol, so C₃H₉N</Note></From>{amines.map(([f, kind], i) => <From key={f} t={t} at={3.4 + i * 0.5}><Note x={50} y={118 + 27 * i} color={GOOD} size={16}>{i + 1}</Note><Note x={72} y={118 + 27 * i} at="start" color={INK}>{f}</Note><Note x={290} y={118 + 27 * i} at="start" size={13}>{kind}</Note></From>)}</>
              : <><Note x={34} y={94} at="start">burns to 1.32 g of CO₂ and 0.81 g of H₂O</Note><Note x={34} y={128} at="start" color={HOT}>Which amines fit?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

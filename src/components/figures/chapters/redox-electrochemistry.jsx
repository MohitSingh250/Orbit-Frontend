import { Arrow, Battery, Dot, Flow, Line, Note, Scene } from "../kit";
import { Glass } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, TAU, TEXT, part, range } from "../math";
import { Burette, Climb, Flask, Ion, Later, Level } from "./kit-chemistry-a";
import { ease, fly, rows, sway } from "./math-chemistry-a";

const WIRE = [[66, 74], [66, 30], [214, 30], [214, 74]];
/** A cell of two glasses with a salt bridge. The left one is the anode, so electrons run from left to right in the wire. `sides` are [metal, solution, how strong it looks]. */
const Cell = ({ t, sides, runs, volts, color = HOT, gas }) => (
  <g>
    <path d="M92 104V84Q92 70 106 70H174Q188 70 188 84V104" stroke={LINE} strokeWidth="11" fill="none" opacity="0.35" /><Note x={140} y={89} size={13}>salt bridge</Note>
    {sides.map(([metal, solution, deep], i) => {
      const x = i ? 214 : 66;
      return <g key={i}><Glass x={x} y={180} w={92} h={92} level={0.84} deep={deep} color={HOT} /><rect x={x - 8} y={70} width="16" height="88" rx="2" fill={i ? TEXT : LINE} stroke="var(--stage)" strokeWidth="1.5" /><Note x={x + (i ? 14 : -14)} y={76} at={i ? "start" : "end"} color={INK}>{metal}</Note><Note x={x} y={200} size={13}>{solution}</Note>{gas && range(5).map((k) => { const go = (t / 2 + k / 5) % 1; return <circle key={k} cx={x + (k % 2 ? 14 : -14) + 2 * Math.sin(t * 4 + k)} cy={158 - 52 * go} r="2.6" stroke={INK} strokeWidth="1.4" />; })}</g>;
    })}
    <Line d="M66 70V30H214V70" color={INK} />
    {runs && <Flow on={WIRE} t={t} rate={1.1} gap={26} r={3.6} color={color} />}
    <circle cx="140" cy="30" r="21" fill="var(--stage)" stroke={INK} strokeWidth="2" /><Note x={140} y={35} color={volts.includes("?") ? HOT : INK} size={12}>{volts}</Note>
  </g>
);

export function SimpleBattery({ done }) {
  return (
    <Scene label="A zinc plate in a zinc solution and a copper plate in a copper solution, joined by a wire and a salt bridge" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => (
        <>
          <Cell t={t} sides={[["Zn", "Zn²⁺, 1 M", 0.08], ["Cu", "Cu²⁺, 1 M", 0.28]]} runs={done} volts={done ? "1.10 V" : "? V"} color={GOOD} />
          {done && range(2).map((i) => { const go = (t * 0.55 + i * 0.5) % 1; const [ax, ay] = fly([76, 124 + i * 18], [100, 116 + i * 30], go); const [cx, cy] = fly([246, 112 + i * 32], [224, 126 + i * 16], go); return <g key={i}><Dot x={ax} y={ay} r={5} color={LINE} opacity={1 - go * 0.5} /><Dot x={cx} y={cy} r={5} color={HOT} /></g>; })}
          <Line d="M306 44V178" color={LINE} /><Line d="M300 60h12M300 168h12M300 126h12" w={1.6} />
          <Note x={318} y={65} at="start" color={INK} size={13}>Cu: +0.34 V</Note><Note x={318} y={130} at="start" size={13}>0</Note><Note x={318} y={173} at="start" color={INK} size={13}>Zn: −0.76 V</Note>
          {done ? <><Arrow from={[290, 168]} to={[290, 60]} color={GOOD} both />{t > 1.4 && <><Note x={318} y={98} at="start" color={GOOD} size={15}>1.10 V</Note><Note x={140} y={220} color={GOOD} size={13}>electrons run from zinc to copper</Note></>}</> : <Note x={318} y={98} at="start" color={HOT} size={16}>?</Note>}
        </>
      )}
    </Scene>
  );
}

export function LittleCopper({ done }) {
  return (
    <Scene label="A cell with 0.1 M Zn²⁺ and only 0.001 M Cu²⁺" seconds={done ? 5.5 : 4} height={214} done={done}>
      {(t) => (
        <>
          <Cell t={t} sides={[["Zn", "Zn²⁺, 0.1 M", 0.2], ["Cu", "Cu²⁺, 0.001 M", 0.05]]} runs volts={done && t > 3.6 ? "1.04 V" : "? V"} color={done ? GOOD : HOT} />
          {done
            ? <>
              <Level x={290} y={48} w={98}>1.10 V</Level><Climb x={312} from={48} to={96} share={ease(t, 0.6, 1.6)} size={13}>−0.0295 V</Climb>{t > 1.6 && <Line d="M290 96H388" color={LINE} />}<Climb x={312} from={96} to={144} share={ease(t, 2, 3)} size={13}>−0.0295 V</Climb>
              {t > 3 && <Level x={290} y={144} w={98} color={GOOD} under>1.04 V</Level>}{t > 3.6 && <><Note x={339} y={188} size={13}>one step down for</Note><Note x={339} y={204} size={13}>each factor of 10</Note></>}
            </>
            : <><Note x={336} y={72} color={INK}>With 1 M on both</Note><Note x={336} y={92} color={INK}>sides: 1.10 V</Note><Note x={336} y={128} color={HOT}>Here Cu²⁺ is</Note><Note x={336} y={146} color={HOT}>100 times rarer</Note></>}
        </>
      )}
    </Scene>
  );
}

export function MeasuresAcidity({ done }) {
  return (
    <Scene label="A cell of two hydrogen electrodes, one in the weak acid HA and one in 1 M H⁺. It gives 0.177 V." seconds={done ? 6 : 5} height={214} done={done}>
      {(t) => (
        <>
          <Cell t={t} sides={[["H₂", "HA, 0.1 M", 0.06], ["H₂", "H⁺, 1 M", 0.3]]} runs volts="0.177" color={done ? GOOD : HOT} gas />
          {done
            ? <>
              {[0, 1, 2, 3].map((pH) => t > pH * 0.9 && <g key={pH}><Line d={`M290 ${46 + pH * 34}h42`} color={pH === 3 ? GOOD : INK} /><Note x={340} y={51 + pH * 34} at="start" color={pH === 3 ? GOOD : TEXT}>pH {pH}</Note></g>)}
              {[0, 1, 2].map((i) => <Climb key={i} x={311} from={46 + i * 34} to={80 + i * 34} share={ease(t, 0.2 + i * 0.9, 0.9 + i * 0.9)} />)}
              {t > 3.2 && <Note x={328} y={172} size={13}>3 steps of 0.059 V</Note>}{t > 4 && <Note x={324} y={194} color={GOOD} size={13}>Kₐ = 10⁻⁶ / 0.1 = 10⁻⁵</Note>}
            </>
            : <><Note x={336} y={70} color={INK}>Less H⁺ on the left</Note><Note x={336} y={88} color={INK}>makes the voltage.</Note><Note x={336} y={122} color={HOT}>0.059 V for each</Note><Note x={336} y={140} color={HOT}>step of pH</Note></>}
        </>
      )}
    </Scene>
  );
}

const IONS = rows(12, 4, 96, 108, 22, 24);
export function SilverFromSolution({ done }) {
  return (
    <Scene label="A current of 9.65 A flows for 100 s through a solution with silver ions" seconds={6} height={216} done={done}>
      {(t) => {
        const s = 100 * part(t, 0.3, 5);
        return (
          <>
            <Glass x={128} y={188} w={176} h={112} level={0.86} deep={0.12} />
            <Line d="M64 82V34H192V82" color={INK} /><Battery x={128} y={34} note={[0, -14]} at="middle">{""}</Battery>
            {/* The short line of the battery is minus. It is on the right, so electrons run to the right plate. */}
            <Flow on={[[136, 34], [192, 34], [192, 90]]} t={t} rate={s > 0 && s < 100 ? 1.4 : 0} gap={22} r={3.4} color={done ? GOOD : HOT} /><Flow on={[[64, 90], [64, 34], [120, 34]]} t={t} rate={s > 0 && s < 100 ? 1.4 : 0} gap={22} r={3.4} color={done ? GOOD : HOT} />
            <rect x="57" y="82" width="14" height="88" fill={TEXT} /><rect x="185" y="82" width="14" height="88" fill={TEXT} /><rect x={185 - 8 * (s / 100)} y="96" width={8 * (s / 100)} height="74" fill={done ? GOOD : INK} />
            <Note x={48} y={78} size={16} at="end">+</Note><Note x={208} y={78} size={16} at="start">−</Note>
            {IONS.map((place, i) => { const go = part(s, i * 8, i * 8 + 12); const [x, y] = fly(place, [180, 104 + ((i * 29) % 62)], go); const [wx, wy] = sway(i, t, 3 * (1 - go)); return go < 1 && <Ion key={i} x={x + wx} y={y + wy} r={9} size={11} color={HOT}>+</Ion>; })}
            <Note x={128} y={208} size={13}>Ag⁺ goes to the minus plate</Note>
            <Note x={238} y={40} at="start" color={INK}>9.65 A for {Math.round(s)} s</Note><Note x={238} y={64} at="start" color={INK}>charge: {Math.round(9.65 * s)} C</Note>
            {done ? t > 5 && <><Note x={238} y={104} at="start" size={13}>965 / 96500 = 0.01 mol</Note><Note x={238} y={128} at="start">one e⁻ for each Ag⁺</Note><Note x={238} y={160} at="start" color={GOOD} size={15}>0.01 × 108 = 1.08 g</Note></> : <><Note x={238} y={104} at="start">one e⁻ for each Ag⁺</Note><Note x={238} y={136} at="start" color={HOT} size={16}>silver: ? g</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function PermanganateIron({ done }) {
  return (
    <Scene label="A manganese atom with the oxidation number +7 and iron ions Fe²⁺" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => {
        const got = done ? range(5).filter((i) => t > 1.2 + i * 0.7).length : 0;
        return (
          <>
            <circle cx={150} cy={106} r={38} fill={HOT} fillOpacity={0.34 - 0.06 * got} stroke={got === 5 ? GOOD : HOT} strokeWidth="2" /><Note x={150} y={102} color={INK} size={16}>Mn</Note><Note x={150} y={122} color={got === 5 ? GOOD : INK} size={15}>+{7 - got}</Note>
            {range(done ? 5 : 1).map((i) => {
              const a = (TAU * i) / 5 + 1.57;
              const [x, y] = [150 + 82 * Math.cos(a), 108 - 80 * Math.sin(a)];
              const go = done ? ease(t, 0.5 + i * 0.7, 1.2 + i * 0.7) : 0;
              const [ex, ey] = fly([x - 20 * Math.cos(a), y + 20 * Math.sin(a)], [150 + 30 * Math.cos(a), 106 - 30 * Math.sin(a)], go);
              return <g key={i}><Ion x={x} y={y} r={18} size={12} color={go === 1 ? GOOD : TEXT}>{go === 1 ? "Fe³⁺" : "Fe²⁺"}</Ion>{go < 1 && <Dot x={ex} y={ey} r={5} color={HOT} />}</g>;
            })}
            <Dot x={268} y={34} r={5} color={HOT} /><Note x={280} y={39} at="start" size={13}>one electron</Note>
            {done
              ? t > 4.4 && <><Note x={256} y={92} at="start" color={GOOD}>From +7 to +2:</Note><Note x={256} y={112} at="start" color={GOOD}>5 electrons, one</Note><Note x={256} y={132} at="start" color={GOOD}>from each Fe²⁺</Note></>
              : <><Note x={256} y={86} at="start">MnO₄⁻: Mn has +7.</Note><Note x={256} y={106} at="start">It becomes Mn²⁺.</Note><Note x={256} y={136} at="start" color={HOT}>How many Fe²⁺</Note><Note x={256} y={154} at="start" color={HOT}>does this take?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Two = ({ x, y, ions, off, color }) => <g>{ions.map(([name, plus], i) => <Ion key={i} x={x + i * 36} y={y} r={17} size={12} color={off.includes(name) ? LINE : color ?? (plus ? HOT : TEXT)} quiet={off.includes(name)}>{name}</Ion>)}</g>;
const [H, CL, NA, AC] = [["H⁺", 1], ["Cl⁻", 0], ["Na⁺", 1], ["Ac⁻", 0]];
export function AcidIonised({ done }) {
  return (
    <Scene label="The ions of HCl, sodium acetate and NaCl with their conductivities 426, 91 and 126" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => {
        const off = done ? [t > 1 && "Cl⁻", t > 2 && "Na⁺"].filter(Boolean) : [];
        const sum = done && t > 3;
        return (
          <>
            <Two x={26} y={34} ions={[H, CL]} off={off} /><Note x={94} y={40} size={18}>+</Note><Two x={126} y={34} ions={[NA, AC]} off={off} /><Note x={194} y={40} size={18}>−</Note><Two x={226} y={34} ions={[NA, CL]} off={off} /><Note x={296} y={40} size={18}>=</Note>
            {sum ? <Two x={330} y={34} ions={[H, AC]} off={[]} color={GOOD} /> : <Note x={348} y={40} color={HOT} size={18}>?</Note>}
            <Note x={44} y={74} color={INK}>426</Note><Note x={144} y={74} color={INK}>91</Note><Note x={244} y={74} color={INK}>126</Note><Note x={348} y={74} color={sum ? GOOD : HOT}>{sum ? "391" : "?"}</Note>
            {rows(50, 17, 30, 116, 21, 20).map(([x, y], i) => <Dot key={i} x={x} y={y} r={7} color={done && t > 4.2 && i === 25 ? GOOD : LINE} />)}
            {done ? t > 4.2 && <Note x={200} y={196} color={GOOD}>7.8 / 391 = 0.020: 1 of 50 molecules is ionised</Note> : <><Note x={200} y={190}>50 molecules of acetic acid (Ac⁻ is acetate)</Note><Note x={200} y={210} color={HOT}>How many are ionised at 7.8 S cm²/mol?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TitratingOxalic({ done }) {
  return (
    <Scene label="Potassium permanganate runs from a burette into 20 mL of oxalic acid" seconds={done ? 6 : 5} height={218} done={done}>
      {(t) => {
        const run = part(t, 0.3, done ? 3.4 : 4.6) * (done ? 1 : 0.55);
        const end = done && run === 1;
        return (
          <>
            <Burette x={70} left={1 - run * 0.62} t={t} runs={run > 0 && t < (done ? 3.4 : 4.6)} floor={168} /><Flask x={70} y={198} w={100} h={74} level={0.28 + run * 0.12} color={end ? HOT : LINE} deep={end ? 0.42 : 0.12} />
            <Note x={90} y={26} at="start" color={HOT} size={13}>KMnO₄, 0.02 M</Note><Note x={12} y={215} at="start" size={13}>oxalic acid: 20 mL, 0.05 M</Note>
            <Note x={238} y={64} at="start" color={INK}>MnO₄⁻ takes 5 e⁻</Note><Note x={238} y={84} at="start" color={INK}>C₂O₄²⁻ gives 2 e⁻</Note>
            {done
              ? t > 3.6 && <>
                <Note x={186} y={121} at="end" size={13}>given</Note><Note x={186} y={147} at="end" size={13}>taken</Note>{range(10).map((i) => <g key={i}><Dot x={202 + i * 16 + Math.floor(i / 2) * 3} y={117} r={5.5} color={TEXT} />{i < 10 * part(t, 3.8, 5.2) && <Dot x={202 + i * 16 + Math.floor(i / 2) * 3} y={143} r={5.5} color={GOOD} />}</g>)}
                {t > 5.2 && <><Note x={278} y={172} size={13}>5 oxalate for 2 MnO₄⁻</Note><Note x={278} y={196} color={GOOD} size={15}>0.4 mmol: 20 mL</Note></>}
              </>
              : <><Note x={238} y={124} at="start" color={HOT} size={16}>? mL</Note><Note x={238} y={148} at="start" size={13}>The colour stays when all</Note><Note x={238} y={165} at="start" size={13}>the oxalic acid is used up.</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function ScratchedLayers({ done }) {
  return (
    <Scene label="Iron with a layer of zinc and iron with a layer of tin. Both are scratched and wet." seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => (
        <>
          {[["zinc", "−0.76 V", 14], ["tin", "−0.14 V", 208]].map(([name, volts, x], k) => {
            const eaten = done ? 9 * part(t, 0.5, 5) : 0; // How deep the metal has been dissolved
            const saves = k === 0;
            return (
              <g key={name}>
                <path d={`M${x + 34} 86Q${x + 89} 34 ${x + 144} 86`} fill={LINE} fillOpacity="0.18" stroke={LINE} strokeWidth="1.6" /><Note x={x + 89} y={38} size={13}>water</Note>
                <path d={saves ? `M${x} 106V152H${x + 178}V106Z` : `M${x} 106V152H${x + 178}V106H${x + 112}Q${x + 89} ${106 + eaten * 2.6} ${x + 66} 106Z`} fill={LINE} fillOpacity="0.4" stroke={INK} strokeWidth="1.8" /><Note x={x + 89} y={saves ? 135 : 145} color={INK} size={13}>iron, −0.44 V</Note>
                {[[x, x + 66 - (saves ? eaten * 1.8 : 0)], [x + 112 + (saves ? eaten * 1.8 : 0), x + 178]].map(([a, b]) => <rect key={a} x={a} y={87} width={b - a} height="18" fill={HOT} fillOpacity="0.45" stroke={HOT} strokeWidth="1.8" />)}
                <Note x={x + 24} y={101} color={INK} size={13}>{name}</Note>
                {done && range(2).map((i) => { const go = (t * 0.45 + i * 0.5) % 1; const from = saves ? (i ? x + 124 : x + 54) : x + 89; const [px, py] = fly([from, saves ? 88 : 106], [x + 74 + i * 30, 58], go); return <Dot key={i} x={px} y={py} r={5} color={saves ? HOT : TEXT} opacity={1 - go * 0.6} />; })}
                {done && <Flow on={saves ? [[x + 40, 116], [x + 78, 116]] : [[x + 78, 114], [x + 30, 114]]} t={t} rate={1.2} gap={13} r={2.8} color={GOOD} />}
                {done ? t > 1.6 && <Note x={x + 89} y={176} color={saves ? GOOD : BAD}>{saves ? "zinc dissolves, iron stays" : "iron dissolves even faster"}</Note> : <Note x={x + 89} y={176}>{name}: {volts}</Note>}
              </g>
            );
          })}
          <Note x={200} y={204} size={13} color={done ? GOOD : HOT}>{done ? "electrons go to the metal with the higher potential" : "Which metal dissolves at the scratch?"}</Note>
        </>
      )}
    </Scene>
  );
}

export function IronThree({ done }) {
  const y = (g) => 62 - g * 118; // `g` is ΔG° / F in volts, for all the electrons of a step
  return (
    <Scene label="Fe³⁺ takes one electron to become Fe²⁺, and Fe²⁺ takes two more to become iron" seconds={done ? 6 : 0} height={218} done={done} later>
      {(t) => done
        ? <>
          <Later levels={[[104, y(-0.77), 124], [228, y(0.11), 94]]} /><Level x={24} y={y(0)} w={78}>Fe³⁺</Level><Climb x={116} from={y(0)} to={y(-0.77)} share={ease(t, 0.4, 1.7)}>1 × (−0.77)</Climb>{t > 1.7 && <Level x={104} y={y(-0.77)} w={124} under>Fe²⁺</Level>}
          <Climb x={240} from={y(-0.77)} to={y(0.11)} share={ease(t, 2.1, 3.5)}>2 × (+0.44)</Climb>{t > 3.5 && <><Level x={228} y={y(0.11)} w={94}>Fe</Level><Line d={`M102 ${y(0)}H352`} dash w={1.4} /></>}
          {t > 4.2 && <><Line d={`M346 ${y(0)}V${y(0.11)}`} color={GOOD} w={4} /><Note x={354} y={y(0.055) + 5} at="start" color={GOOD}>+0.11</Note><Note x={200} y={206} color={GOOD} size={15}>3 electrons share it: −0.11 / 3 = −0.037 V</Note></>}
          <Note x={16} y={24} at="start" size={13}>ΔG° / F</Note>
        </>
        : <>
          {[["Fe³⁺", 56], ["Fe²⁺", 200], ["Fe", 344]].map(([name, x]) => <Ion key={name} x={x} y={92} r={24} size={15} color={INK}>{name}</Ion>)}
          <Arrow from={[84, 92]} to={[172, 92]} color={LINE} /><Arrow from={[228, 92]} to={[316, 92]} color={LINE} /><Note x={128} y={80}>+0.77 V</Note><Note x={272} y={80}>−0.44 V</Note><Note x={128} y={112} size={13}>1 electron</Note><Note x={272} y={112} size={13}>2 electrons</Note>
          <path d="M56 122Q200 206 338 126" stroke={HOT} strokeWidth="2.2" strokeDasharray="4 5" /><Note x={200} y={158} color={HOT} size={16} clear>? V</Note><Note x={200} y={196} size={13}>3 electrons in all</Note>
        </>}
    </Scene>
  );
}

export function GivesAndTakes({ done }) {
  return (
    <Scene label="A zinc atom and a copper ion" seconds={done ? 5 : 0} height={196} done={done} later>
      {(t) => {
        const go = [ease(t, 0.6, 2), ease(t, 1.3, 2.7)].map((s) => (done ? s : 0));
        const over = go[1] === 1;
        return (
          <>
            <Ion x={104} y={84} r={40} size={20} color={TEXT}>{over ? "Zn²⁺" : "Zn"}</Ion><Ion x={296} y={84} r={40} size={20} color={over ? GOOD : HOT}>{over ? "Cu" : "Cu²⁺"}</Ion>
            {go.map((s, i) => { const [x, y] = fly([146, 68 + i * 32], [254, 68 + i * 32], s, 14 - i * 28); return <g key={i}><Dot x={x} y={y} r={9} color={INK} /><Note x={x} y={y + 4.5} color="var(--bg-primary)">−</Note></g>; })}
            {done ? over && <><Note x={104} y={150}>gives 2 electrons</Note><Note x={296} y={150} color={GOOD}>takes 2 electrons</Note><Note x={104} y={170} size={13}>is oxidised</Note><Note x={296} y={170} color={GOOD} size={13}>so it is the oxidising agent</Note></> : <><Note x={104} y={150}>becomes Zn²⁺</Note><Note x={296} y={150}>becomes Cu</Note><Note x={200} y={180} color={HOT}>Which way do the two electrons go?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Formula, Glass } from "../kitChem";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, mix, part, rad, range, soft, through, trace } from "../math";
import { Bend, From, Lines, Tube } from "./kit-chemistry-b";
import { dice, move, round } from "./shapes-chemistry-b";

export function QuickTest({ done }) {
  const names = ["propane", "propene", "benzene", "cyclohexane"];
  return (
    <Scene label="Four test tubes with bromine in the dark: propane, propene, benzene and cyclohexane" seconds={done ? 4 : 0} height={190} done={done} later>
      {(t) => (
        <>
          {names.map((name, i) => {
            const gone = done && i === 1 ? soft(part(t, 1, 2.2)) : 0;
            return <Tube key={name} x={56 + 96 * i} y={140} h={112} level={0.6} deep={mix(0.55, 0.03, gone)} words={gone === 1 ? GOOD : INK}>{name}</Tube>;
          })}
          {done ? <From t={t} at={2.4}><Note x={200} y={184} color={GOOD}>CH₃–CHBr–CH₂Br has no colour</Note></From> : <Note x={200} y={184} color={HOT}>Bromine is red-brown. Where does the colour go away?</Note>}
        </>
      )}
    </Scene>
  );
}

/* Propene, then the cation, then the product. H⁺ goes to the end of the double bond. */
export function WhereBromineGoes({ done }) {
  const [a, b, c] = [[62, 96], [118, 96], [174, 96]];
  return (
    <Scene label="Propene meets hydrogen bromide" seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => {
        const h = done ? move(t, 0.6, 1.8, [226, 40], [174, 54]) : [226, 40];
        const br = done ? (t < 2.8 ? move(t, 0.6, 1.8, [270, 40], [236, 150]) : move(t, 2.8, 4, [236, 150], [118, 152])) : [270, 40];
        const [joined, bound] = [done && t > 1.8, done && t > 4];
        return (
          <>
            <Formula
              atoms={[["CH₃", ...a], ["CH", ...b], ["CH₂", ...c], ["H", ...h, HOT], [done && t > 0.6 && !bound ? "Br⁻" : "Br", ...br, bound ? GOOD : INK]]}
              bonds={[[0, 1], [1, 2, joined ? 1 : 2], ...(!done || t < 0.6 ? [[3, 4]] : []), ...(joined ? [[2, 3, 1, HOT]] : []), ...(bound ? [[1, 4, 1, GOOD]] : [])]}
            />
            {!done && <><Note x={118} y={146} color={HOT} size={17}>?</Note><Note x={174} y={146} color={HOT} size={17}>?</Note><Note x={118} y={182}>H and Br add to the double bond.</Note></>}
            {done && joined && !bound && <Note x={133} y={88} color={HOT} size={17}>+</Note>}
            {done && <Lines t={t} x={244} y={82} step={22} lines={[[1.8, "+ on the middle carbon:", TEXT], [1.8, "two neighbours help it", TEXT]]} size={13} />}
            {done && <From t={t} at={4.1}><Note x={118} y={192} color={GOOD} size={15}>2-bromopropane</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* 2-Methylbutane. Carbon atoms with the same surroundings get the same number. */
export function KindsOfHydrogen({ done }) {
  const atoms = [["CH₃", 58, 52], ["CH₃", 58, 136], ["CH", 112, 94], ["CH₂", 172, 94], ["CH₃", 232, 94]];
  const kinds = [[1, [58, 22]], [1, [58, 170]], [2, [118, 64]], [3, [172, 64]], [4, [232, 64]]];
  return (
    <Scene label="2-Methylbutane with its five carbon atoms" seconds={done ? 4 : 0} height={190} done={done} later>
      {(t) => {
        const count = done ? Math.min(4, Math.floor(t / 0.8)) : 0;
        return (
          <>
            <Formula atoms={atoms.map(([w, x, y], i) => [w, x, y, kinds[i][0] <= count ? GOOD : INK])} bonds={[[0, 2], [1, 2], [2, 3], [3, 4]]} />
            {kinds.map(([n, [x, y]], i) => n <= count && <Note key={i} x={x} y={y + 5} color={GOOD} size={17}>{n}</Note>)}
            {done ? <><From t={t} at={0.9}><Note x={84} y={168} at="start" size={13}>These two CH₃ are alike.</Note></From><From t={t} at={3.3}><Note x={290} y={88} at="start" color={GOOD} size={16}>4 places</Note><Note x={290} y={110} at="start" color={GOOD} size={16}>for Cl</Note></From></> : <><Note x={278} y={88} at="start">One H</Note><Note x={278} y={110} at="start">becomes Cl.</Note><Note x={278} y={134} at="start" color={HOT}>Where?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Propanone and ethanal. Their oxygen atoms leave and the carbon atoms join. */
export function BackFromPieces({ done }) {
  return (
    <Scene label="Propanone and ethanal, the two pieces of an alkene" seconds={done ? 4.4 : 0} height={196} done={done} later>
      {(t) => {
        const near = done ? soft(part(t, 1.4, 2.6)) : 0;
        const off = done ? soft(part(t, 0.5, 1.5)) : 0;
        const [l, r] = [mix(0, 78, near), mix(0, -78, near)];
        const joined = near === 1;
        const oxygen = (x) => (off < 1 ? [["O", x, 92 - 62 * off, HOT]] : []);
        const bonds = [[0, 1], [0, 2], ...(off ? [] : [[0, 3, 2]])];
        const left = { atoms: [["C", 96 + l, 92], ["CH₃", 58 + l, 54], ["CH₃", 58 + l, 130], ...oxygen(142)], bonds };
        const right = { atoms: [["C", 304 + r, 92], ["H", 342 + r, 54], ["CH₃", 342 + r, 130], ...oxygen(258)], bonds };
        return (
          <>
            {joined
              ? <Formula atoms={[...left.atoms, ...right.atoms]} bonds={[...left.bonds, [3, 4], [3, 5], [0, 3, 2, GOOD]]} />
              : <><Formula {...left} /><Formula {...right} /></>}
            {!done && <><Note x={96} y={170} color={INK}>propanone</Note><Note x={304} y={170} color={INK}>ethanal</Note><Note x={200} y={97} color={HOT} size={18}>?</Note></>}
            {done && <From t={t} at={2.8}><Note x={200} y={172} color={GOOD} size={15}>2-methylbut-2-ene</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* But-2-yne takes up two hydrogen atoms, once from a metal under it and once from both sides. */
// `s` goes from 0 to 1. The CH₃ groups bend away from the side where hydrogen comes in: `turn` is 1 for up and −1 for down on the right.
const butyne = (x, y, s, turn) => ({
  atoms: [["C", x - 21, y], ["C", x + 21, y], ["CH₃", x - 21 - mix(46, 28, s), y - 34 * s], ["CH₃", x + 21 + mix(46, 28, s), y - 34 * s * turn]],
  bonds: [[0, 1, s === 1 ? 2 : 3], [0, 2], [1, 3]],
});
export function CisOrTrans({ done }) {
  return (
    <Scene label="But-2-yne with hydrogen on Lindlar's catalyst, and but-2-yne with sodium in liquid ammonia" seconds={done ? 4 : 0} height={208} done={done} later>
      {(t) => {
        const s = done ? soft(part(t, 0.8, 2.4)) : 0;
        const hydrogen = (x, y, from, side) => ["H", mix(x + from[0], x + side * 28, s), mix(y + from[1], y + (from[1] > 0 ? 34 : -34), s), HOT];
        const piece = (x, turn, starts) => {
          const f = butyne(x, 92, s, turn);
          return { atoms: [...f.atoms, ...starts.map(([side, dy]) => hydrogen(x + side * 21, 92, [side * 6, dy], side))], bonds: [...f.bonds, ...(s === 1 ? [[0, 4, 1, HOT], [1, 5, 1, HOT]] : [])] };
        };
        return (
          <>
            <rect x="26" y="162" width="150" height="10" rx="2" fill={LINE} fillOpacity="0.5" />
            <Formula {...piece(100, 1, [[-1, 58], [1, 58]])} />
            <Formula {...piece(300, -1, [[-1, 58], [1, -48]])} />
            <Line d="M200 20V190" color={SOFT} />
            <Note x={100} y={24}>H₂ on Lindlar's catalyst</Note><Note x={300} y={24}>Na in liquid NH₃</Note>
            {done ? <From t={t} at={2.6}><Note x={100} y={194} color={GOOD}>from one side: cis</Note><Note x={300} y={194} color={GOOD}>from both sides: trans</Note></From> : <><Note x={100} y={194} color={HOT}>?</Note><Note x={300} y={194} color={HOT}>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Butane, seen along the bond between its middle carbon atoms. */
// This sum of waves gives 0 (anti), 3.8 (gauche), 16 and 19 kJ/mol (eclipsed)
const energy = (a) => 9.767 + 2.267 * Math.cos(rad(a)) - 0.267 * Math.cos(rad(2 * a)) + 7.233 * Math.cos(rad(3 * a));
export function Newman({ done }) {
  const at = ([x, y]) => [218 + (x / 360) * 160, 160 - y * 5.2];
  return (
    <Scene label="Butane seen along its middle C–C bond. The front turns against the back." seconds={7.2} height={212} done={done}>
      {(t) => {
        const a = Math.min(360, (t / 7) * 360);
        const mid = [96, 104];
        const back = [90, 210, 330];
        const word = { 0: "both CH₃ in line", 60: "gauche", 120: "eclipsed", 180: "anti", 240: "eclipsed", 300: "gauche", 360: "both CH₃ in line" }[Math.round(a / 60) * 60];
        const near = Math.abs(a - Math.round(a / 60) * 60) < 14;
        return (
          <>
            {back.map((angle, i) => { const [p, q] = [round(mid, 40, angle), round(mid, 58, angle)]; const name = round(mid, 74, angle); return <g key={i}><Line d={through([p, q])} w={2} /><Note x={name[0]} y={name[1] + 5} color={i ? TEXT : INK}>{i ? "H" : "CH₃"}</Note></g>; })}
            <circle cx={mid[0]} cy={mid[1]} r="40" fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" />
            {[90, 210, 330].map((angle, i) => { const q = round(mid, 30, angle - a); const name = round(mid, 54, angle - a); return <g key={i}><Line d={through([mid, q])} color={HOT} w={2.4} /><Note x={name[0]} y={name[1] + 5} color={HOT} clear>{i ? "H" : "CH₃"}</Note></g>; })}
            {done ? (
              <>
                <Arrow from={[210, 164]} to={[210, 46]} color={LINE} w={1.5} /><Arrow from={[210, 164]} to={[390, 164]} color={LINE} w={1.5} />
                <Note x={218} y={40} at="start" size={13}>energy</Note><Note x={390} y={182} at="end" size={13}>angle</Note>
                <Line d={through(trace((x) => at([x, energy(x)]), 0, 360, 90))} color={INK} w={2.2} />
                <Dot x={at([a, 0])[0]} y={at([a, energy(a)])[1]} r={5.5} color={near && word === "anti" ? GOOD : HOT} />
                <Line d={`M${at([180, 0])[0]} 160v8`} w={1.6} /><Note x={at([180, 0])[0]} y={183} color={GOOD}>anti</Note>
                {near && word !== "anti" && a < 350 && <Note x={96} y={206} color={HOT}>{word}</Note>}{(a >= 350 || (near && word === "anti")) && <Note x={96} y={206} color={GOOD}>{a >= 350 ? "anti is lowest" : "anti: lowest"}</Note>}
              </>
            ) : <><Note x={226} y={86} at="start">Orange: the front.</Note><Note x={226} y={110} at="start">Grey: the back.</Note><Note x={226} y={138} at="start" color={HOT}>When is the energy low?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Two electrodes in potassium acetate. For 2 electrons there are 1 C₂H₆ and 2 CO₂ on the left and 1 H₂ on the right. */
export function KolbeCell({ done }) {
  const bubbles = [["CO₂", 0, 0], ["C₂H₆", 0, 0.33], ["CO₂", 0, 0.66], ["H₂", 1, 0.2]];
  return (
    <Scene label="Electrolysis of a concentrated solution of potassium acetate" seconds={done ? 5 : 4} height={226} done={done}>
      {(t) => (
        <>
          <Glass x={128} y={200} w={200} h={150} level={0.8} deep={0.08} />
          <Line d="M76 26V176M180 26V176" color={INK} w={6} />
          <Note x={62} y={36} at="end" size={18} color={INK}>+</Note><Note x={194} y={36} at="start" size={18} color={INK}>−</Note>
          {!done && ["CH₃COO⁻", "K⁺", "CH₃COO⁻", "K⁺"].map((name, i) => <Note key={i} x={128 + (i % 2 ? 1 : -1) * mix(-22, i % 2 ? 36 : 14, t / 4)} y={98 + 24 * i} size={13} color={i % 2 ? INK : HOT}>{name}</Note>)}
          {done && range(12).map((i) => {
            const [name, side, shift] = bubbles[i % 4];
            const share = (t / 2 + shift + Math.floor(i / 4) * 0.333) % 1;
            const x = (side ? 180 : 76) + (dice(i) > 0.5 ? 15 : -15) + 3 * Math.sin(8 * share + i);
            return share > 0.04 && <circle key={i} cx={x} cy={172 - 88 * share} r={(name === "H₂" ? 4.5 : 6) * Math.min(1, share * 5)} stroke={side ? INK : HOT} strokeWidth="1.6" fill="var(--stage)" />;
          })}
          <Note x={128} y={220}>CH₃COO⁻ K⁺ in water</Note>
          {done ? (
            <>
              <Note x={246} y={48} at="start" size={13}>for 2 mol of electrons:</Note>
              <Lines t={t} x={246} y={76} step={26} lines={[[0.6, "+  C₂H₆   1 mol", TEXT], [1.4, "+  CO₂    2 mol", TEXT], [2.2, "−  H₂     1 mol", TEXT]]} />
              <From t={t} at={3}><Line d="M246 140H384" w={1.4} /><Note x={246} y={162} at="start" color={GOOD} size={15}>4 mol of gas</Note></From>
              <From t={t} at={3.8}><Note x={246} y={188} at="start" color={GOOD} size={13}>0.10 mol e⁻: 0.20 mol</Note></From>
            </>
          ) : <><Note x={246} y={100} at="start">0.10 mol of electrons</Note><Note x={246} y={126} at="start" color={HOT}>Which gases,</Note><Note x={246} y={146} at="start" color={HOT}>and how much?</Note></>}
        </>
      )}
    </Scene>
  );
}

/* Heats of hydrogenation, to scale: 1 pixel is 2.4 kJ/mol. The ground is cyclohexane. */
export function BenzeneEnergy({ done }) {
  const [ground, scale] = [186, 0.42];
  const y = (kJ) => ground - kJ * scale;
  return (
    <Scene label="Heats of hydrogenation: 120 kJ/mol for cyclohexene and 208 kJ/mol for benzene" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => {
        const grown = done ? soft(part(t, 0.4, 2.2)) : 0;
        return (
          <>
            <Line d={`M20 ${ground}H380`} color={INK} /><Note x={200} y={208} size={13}>cyclohexane, C₆H₁₂</Note>
            <Line d={`M30 ${y(120)}H104`} color={INK} w={2.6} /><Note x={67} y={y(120) - 9} color={INK}>cyclohexene</Note><Arrow from={[67, y(120)]} to={[67, ground]} color={LINE} /><Note x={76} y={y(56)} at="start">120</Note>
            <Line d={`M286 ${y(208)}H362`} color={INK} w={2.6} /><Note x={324} y={y(208) + (done ? 20 : -9)} color={INK} clear>benzene</Note><Arrow from={[324, y(208) + (done ? 26 : 0)]} to={[324, ground]} color={HOT} /><Note x={333} y={y(80)} at="start" color={HOT}>208</Note>
            {!done && <Note x={190} y={100} color={HOT}>3 separate C=C?</Note>}
            {done && range(3).map((i) => {
              const share = part(grown * 3, i, i + 1);
              return share > 0 && <g key={i}><Arrow from={[184, y(120 * (i + share))]} to={[184, y(120 * i)]} color={LINE} />{share === 1 && <Note x={193} y={y(120 * i + 52)} at="start">120</Note>}</g>;
            })}
            {grown === 1 && <><Line d={`M142 ${y(360)}H226`} color={INK} w={2.6} /><Note x={134} y={y(360) + 5} at="end">3 separate C=C</Note><Note x={134} y={y(360) + 23} at="end">360 kJ/mol</Note></>}
            {done && <From t={t} at={3}><Line d={`M230 ${y(360)}H362`} dash w={1.4} /><Arrow from={[274, y(360)]} to={[274, y(208)]} color={GOOD} both /><Note x={284} y={y(284) + 5} at="start" color={GOOD} size={16}>152 kJ/mol</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* 3-Methylbut-1-ene with HBr: H⁺ adds, a hydrogen moves over with its electrons, Br⁻ joins. */
export function MovingCation({ done }) {
  const [c1, c2, c3, m1, m2] = [[260, 112], [200, 112], [140, 112], [80, 112], [140, 164]];
  return (
    <Scene label="3-Methylbut-1-ene meets hydrogen bromide" seconds={done ? 6.4 : 0} height={222} done={done} later>
      {(t) => {
        const added = done && t > 1.5;
        const moved = done && t > 3.5;
        const bound = done && t > 5.2;
        const h = done ? move(t, 0.5, 1.5, [300, 52], [260, 72]) : [300, 52];
        const hydride = done ? move(t, 2.4, 3.5, [140, 68], [200, 68]) : [140, 68];
        const br = done ? (t < 4.2 ? move(t, 0.5, 1.5, [342, 52], [342, 90]) : move(t, 4.2, 5.2, [342, 90], [140, 68])) : [342, 52];
        if (done) br[1] -= 46 * Math.sin(Math.PI * part(t, 4.2, 5.2)); // Over the other atoms
        return (
          <>
            {done && t > 1.9 && t < 3.5 && <Bend from={[150, 60]} to={[192, 60]} by={12} />}
            <Formula
              atoms={[["CH₂", ...c1], ["CH", ...c2], ["C", ...c3], ["CH₃", ...m1], ["CH₃", ...m2], ["H", ...h, done ? TEXT : INK], ["H", ...hydride, HOT], [done && t > 0.5 && !bound ? "Br⁻" : "Br", ...br, bound ? GOOD : INK]]}
              bonds={[[0, 1, added ? 1 : 2], [1, 2], [2, 3], [2, 4], ...(!done || t < 0.5 ? [[5, 7]] : []), ...(added ? [[0, 5]] : []), ...(!done || t < 2.4 ? [[2, 6, 1, HOT]] : moved ? [[1, 6, 1, HOT]] : []), ...(bound ? [[2, 7, 1, GOOD]] : [])]}
            />
            {added && t < 3 && <Note x={214} y={98} color={HOT} size={18}>+</Note>}
            {moved && !bound && <Note x={154} y={98} color={HOT} size={18}>+</Note>}
            {!done && <><Note x={230} y={150} color={HOT}>Where will Br go?</Note><Note x={230} y={196}>H⁺ adds first.</Note></>}
            {done && <><From t={t} at={1.5} until={3.3}><Note x={256} y={176}>a secondary cation</Note></From><From t={t} at={3.7} until={5}><Note x={256} y={176}>a tertiary cation: better</Note></From><From t={t} at={5.4}><Note x={200} y={212} color={GOOD} size={15}>2-bromo-2-methylbutane</Note></From></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Alkyl groups from both halides meet in pairs. */
export function MixedWurtz({ done }) {
  const pairs = [["CH₃–CH₃", "ethane"], ["CH₃–CH₂CH₃", "propane"], ["CH₃CH₂–CH₂CH₃", "butane"]];
  return (
    <Scene label="CH₃Br and C₂H₅Br with sodium" seconds={done ? 4.2 : 4} height={190} done={done}>
      {(t) => (
        <>
          <Glass x={104} y={164} w={164} h={128} level={0.82} deep={0.08}>Na in dry ether</Glass>
          {range(6).map((i) => {
            const small = i % 2 === 0;
            const x = 52 + 52 * (i % 3) + 8 * Math.sin(1.3 * t + 2 * i);
            const y = 92 + 40 * Math.floor(i / 3) + 6 * Math.cos(1.1 * t + 3 * i);
            return <Note key={i} x={x} y={y} color={small ? HOT : INK} size={14}>{small ? "CH₃" : "C₂H₅"}</Note>;
          })}
          {done ? pairs.map(([f, name], i) => <From key={name} t={t} at={0.5 + i * 1.1}><Note x={214} y={58 + 48 * i} at="start" color={INK} size={15}>{f}</Note><Note x={214} y={76 + 48 * i} at="start" color={GOOD}>{name}</Note></From>) : <><Note x={222} y={92} at="start">Any two groups</Note><Note x={222} y={112} at="start">can join.</Note><Note x={222} y={140} at="start" color={HOT}>Which alkanes?</Note></>}
        </>
      )}
    </Scene>
  );
}

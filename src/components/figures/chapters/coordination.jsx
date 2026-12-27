import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Formula, Glass, Molecule } from "../kitChem";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, mix, part, range, soft, through, trace } from "../math";
import { From, Lines, Orbitals, Spin } from "./kit-chemistry-b";
import { round } from "./shapes-chemistry-b";

/* Cobalt with ligands on the six axes. A ring of en goes from one axis to a neighbour over two carbon atoms. In small pictures only Co and Cl have names. */
const complex = (rings, chlorides, small) => {
  const atoms = [["Co", 0, 0, 0, small ? 15.5 : 18]];
  const bonds = [];
  const add = (atom, to) => { atoms.push(atom); bonds.push([to, atoms.length - 1]); return atoms.length - 1; };
  const at = (a, b, s, k) => a.map((v, i) => s * v + k * b[i]);
  rings.forEach(([a, b]) => {
    const [n1, n2] = [add([small ? "" : "N", ...a, small ? 7 : 12], 0), add([small ? "" : "N", ...b, small ? 7 : 12], 0)];
    const c1 = add([small ? "" : "C", ...at(a, b, 1.32, 0.6), small ? 4.5 : 9.5], n1);
    bonds.push([c1, add([small ? "" : "C", ...at(b, a, 1.32, 0.6), small ? 4.5 : 9.5], n2)]);
  });
  chlorides.forEach((a) => add(["Cl", ...a.map((v) => 1.1 * v), 14], 0));
  return { atoms, bonds };
};
const [X, Y, Z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const minus = (a) => a.map((v) => -v);

const TRIS = complex([[X, Y], [minus(X), Z], [minus(Y), minus(Z)]], []);
const EN = { atoms: [["N", -1, -0.3, 0, 13], ["C", -0.4, 0.35, 0, 12], ["C", 0.4, 0.35, 0, 12], ["N", 1, -0.3, 0, 13]], bonds: [[0, 1], [1, 2], [2, 3]] };
export function ThreeRings({ done }) {
  return (
    <Scene label={done ? "The complex [Co(en)₃]³⁺ with its three rings" : "A cobalt ion and one molecule of en"} seconds={done ? 8 : 0} height={222} done={done} later>
      {(t) => done
        ? <><Molecule {...TRIS} turn={(TAU * t) / 8 + 0.55} x={140} y={104} scale={62} /><Note x={262} y={78} at="start" color={INK}>3 molecules of en,</Note><Note x={262} y={100} at="start" color={INK}>each with 2 N atoms</Note><Note x={262} y={136} at="start" color={GOOD} size={16}>6 bonds to Co</Note></>
        : <><Dot x={90} y={98} r={24} /><Note x={90} y={103} color="var(--bg-primary)" size={15}>Co</Note><Note x={90} y={148} color={INK}>Co³⁺</Note><Note x={156} y={104} size={18}>+ 3 ×</Note><Molecule {...EN} turn={0} tilt={0} x={270} y={98} scale={62} /><Note x={270} y={148} color={INK}>en, H₂N–CH₂–CH₂–NH₂</Note><Note x={200} y={200} color={HOT}>How many atoms bind to cobalt?</Note></>}
    </Scene>
  );
}

const CIS = complex([[minus(X), Z], [minus(Y), minus(Z)]], [X, Y], true);
const MIRRORED = complex([[X, Z], [minus(Y), minus(Z)]], [minus(X), Y], true); // Left and right have changed places
const TRANS = complex([[X, Z], [minus(X), minus(Z)]], [Y, minus(Y)], true);
export function AllStereoisomers({ done }) {
  return (
    <Scene label={done ? "The trans form and the two cis forms of [Co(en)₂Cl₂]⁺" : "The parts of [Co(en)₂Cl₂]⁺"} seconds={done ? 8 : 0} height={206} done={done} later>
      {(t) => {
        const turn = (TAU * t) / 8 + 0.5;
        return done
          ? <>
            <Molecule {...TRANS} turn={turn} x={66} y={86} scale={41} /><Molecule {...CIS} turn={turn} x={204} y={86} scale={41} /><Molecule {...MIRRORED} turn={-turn} x={334} y={86} scale={41} />
            <Line d="M269 20V152" color={GOOD} dash w={1.6} />
            <Note x={66} y={174} color={INK}>trans</Note><Note x={204} y={174} color={INK}>cis</Note><Note x={334} y={174} color={INK}>cis</Note>
            <Note x={66} y={196} color={GOOD}>1 form</Note><Note x={269} y={196} color={GOOD}>2 mirror images</Note>
          </>
          : <>
            <Dot x={200} y={86} r={20} /><Note x={200} y={91} color="var(--bg-primary)">Co</Note>
            {[30, 90, 150, 210, 270, 330].map((a) => { const [x, y] = round([200, 86], 60, a); return <g key={a}><Line d={through([round([200, 86], 24, a), round([200, 86], 48, a)])} dash /><circle cx={x} cy={y} r="11" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /></g>; })}
            <Note x={64} y={70} color={INK} size={16}>2 × en</Note><Note x={64} y={92} size={13}>needs 2 places</Note><Note x={336} y={70} color={INK} size={16}>2 × Cl⁻</Note><Note x={336} y={92} size={13}>needs 1 place</Note>
            <Note x={200} y={192} color={HOT}>In how many ways can they sit?</Note>
          </>;
      }}
    </Scene>
  );
}

/* CoCl₃·5NH₃ and silver nitrate. The chloride on cobalt stays where it is. */
export function FreeChloride({ done }) {
  const c = [104, 84];
  const seats = [90, 30, 330, 270, 210, 150];
  return (
    <Scene label="0.02 mol of CoCl₃·5NH₃ in water with silver nitrate" seconds={done ? 5.4 : 0} height={214} done={done} later>
      {(t) => {
        const meet = done ? soft(part(t, 0.8, 1.8)) : 0;
        const sink = done ? soft(part(t, 2, 3.2)) : 0;
        return (
          <>
            <Glass x={118} y={196} w={216} h={184} level={0.94} color={LINE} deep={0.1} />
            {done
              ? <>
                <Formula size={13} atoms={[["Co³⁺", ...c], ...seats.map((a, i) => [i === 1 ? "Cl" : "NH₃", ...round(c, 44, a), i === 1 ? HOT : INK])]} bonds={seats.map((_, i) => [0, i + 1])} />
                <Line d="M54 30H46V138H54M154 30H162V138H154" color={INK} w={2} />
                {[0, 1].map((i) => (meet < 1
                  ? <g key={i}><Note x={184 + 24 * i} y={84 + 36 * i} color={HOT}>Cl⁻</Note><Note x={mix(191, 184, meet) + 24 * i} y={mix(16, 66 + 36 * i, meet)} size={13}>Ag⁺</Note></g>
                  : <Note key={i} x={198} y={mix(74 + 36 * i, 168 + 20 * i, sink)} color={GOOD}>AgCl</Note>))}
              </>
              : <><Note x={118} y={96} color={INK} size={16}>CoCl₃·5NH₃</Note><Note x={118} y={120} size={13}>0.02 mol</Note><Note x={118} y={166}>+ AgNO₃</Note></>}
            {done
              ? <Lines t={t} x={244} y={62} step={27} lines={[[0.4, "Co binds 6 groups:", TEXT], [0.4, "5 NH₃ and 1 Cl", TEXT], [3.2, "2 Cl⁻ are free", HOT], [3.9, "0.02 · 2 = 0.04 mol", TEXT], [4.6, "5.74 g of AgCl", GOOD]]} />
              : <><Note x={250} y={84} at="start" color={HOT}>Which chloride</Note><Note x={250} y={104} at="start" color={HOT}>meets Ag⁺?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Five d orbitals in an octahedron: three low ones and two high ones. High spin: first one electron in each. */
const LOW = [[164, 158], [204, 158], [244, 158]];
const HIGH = [[184, 82], [224, 82]];
const FILL = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4];
function CrystalField({ done, label, ion, n, wait, question, after, sum }) {
  return (
    <Scene label={label} seconds={done ? 1.4 + n * 0.55 : 0} height={206} done={done} later>
      {(t) => {
        const inside = done ? Math.min(n, Math.floor((t - 0.3) / 0.55) + 1) : 0;
        const spins = range(5).map((i) => FILL.slice(0, Math.max(0, inside)).filter((k) => k === i).length);
        const [low, high] = [spins[0] + spins[1] + spins[2], spins[3] + spins[4]];
        const end = done && inside === n && t > 0.8 + n * 0.55;
        return (
          <>
            <Orbitals places={[...LOW, ...HIGH]} spins={spins} color={HOT} />
            <Note x={272} y={163} at="start">t₂g</Note><Note x={252} y={87} at="start">eg</Note>
            <Arrow from={[132, 158]} to={[132, 82]} color={LINE} both w={1.6} /><Note x={124} y={125} at="end">Δₒ</Note>
            <Note x={16} y={28} at="start" color={INK} size={16}>{ion}</Note>
            {range(n).slice(Math.max(0, inside)).map((i) => <Spin key={i} x={22 + 15 * i} y={190} color={HOT} />)}
            {!done && <><Note x={16} y={52} at="start" size={13}>{wait}</Note><Note x={384} y={40} at="end" color={HOT}>{question}</Note></>}
            {done && sum && <><Note x={384} y={163} at="end">{low} · (−0.4)</Note><Note x={384} y={87} at="end">{high} · (+0.6)</Note></>}
            {end && after.map((words, i) => <Note key={words} x={384} y={sum ? 125 : 112 + 22 * i} at="end" color={GOOD} size={16}>{words}</Note>)}
          </>
        );
      }}
    </Scene>
  );
}
export const WeakLigand = ({ done }) => <CrystalField done={done} label="The d orbitals of Co³⁺ between six fluoride ions" ion="[CoF₆]³⁻" n={6} wait="Co³⁺ has 6 d electrons" question="Where do they go?" after={["4 single", "electrons"]} />;
export const FieldEnergy = ({ done }) => <CrystalField done={done} sum label="The d orbitals of Co²⁺ between six water molecules" ion="[Co(H₂O)₆]²⁺" n={7} wait="7 d electrons, high spin" question="What is the sum?" after={["−0.8 Δₒ"]} />;

/* The gap of each complex and the light that fits to it. Wavelengths in nm. */
const LIGHT = [["[Co(H₂O)₆]³⁺", 600], ["[Co(NH₃)₆]³⁺", 475], ["[Co(CN)₆]³⁻", 310]];
export function WavesAndGaps({ done }) {
  return (
    <Scene label="Three complexes of Co³⁺ with water, ammonia and cyanide" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => LIGHT.map(([name, nm], k) => {
        const x = 68 + 132 * k;
        const opened = done ? soft(part(t, 0.3, 1.6)) : 0;
        const gap = mix(54, 33000 / nm, opened);
        const [low, high] = [146, 146 - gap];
        const length = nm / 22;
        const start = done ? 40 + 26 * part(t, 1.6, 5) : 0;
        return (
          <g key={name}>
            <Line d={`M${x - 26} ${low}H${x + 46}M${x - 26} ${high}H${x + 46}`} color={INK} w={2.6} />
            <Arrow from={[x + 36, low]} to={[x + 36, high]} color={done ? GOOD : LINE} both w={1.8} />
            {done && t > 1.6 && <Line d={through(trace((s) => [x - 56 + s, low - gap / 2 + 9 * Math.sin((TAU * (s - 24 * (t - 1.6))) / length)], 0, start + 20, 70))} color={HOT} w={2.2} />}
            <Note x={x} y={172} color={INK}>{name}</Note>
            {done ? <From t={t} at={2.2}><Note x={x} y={194} color={k === 2 ? GOOD : TEXT}>{["longest waves", "middle", "shortest waves"][k]}</Note></From> : <Note x={x} y={low - 22} color={HOT} size={16}>?</Note>}
            {!done && k === 1 && <Note x={200} y={202} color={HOT}>Which ligand makes the largest gap?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Nickel with four ligands: in one plane or at the corners of a tetrahedron. */
const flat = (name) => ({ atoms: [["Ni", 0, 0, 0, 17], ...[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [name, 1.1 * a, 0, 1.1 * b, 15])], bonds: range(4).map((i) => [0, i + 1]) });
const tetra = (name) => ({ atoms: [["Ni", 0, 0, 0, 17], [name, 0, 1.05, 0, 15], ...range(3).map((i) => [name, Math.cos((TAU * i) / 3), -0.35, Math.sin((TAU * i) / 3), 15])], bonds: range(4).map((i) => [0, i + 1]) });
export function NickelShapes({ done }) {
  const three = [{ m: flat("CN"), name: "[Ni(CN)₄]²⁻", d: "3d⁸, all paired", n: "0 single electrons" }, { m: tetra("Cl"), name: "[NiCl₄]²⁻", d: "3d⁸, not paired", n: "2 single electrons" }, { m: tetra("CO"), name: "[Ni(CO)₄]", d: "3d¹⁰, Ni is 0", n: "0 single electrons" }];
  return (
    <Scene label={done ? "The shapes of three complexes of nickel" : "Two shapes with four ligands: a square and a tetrahedron"} seconds={8} height={212} done={done}>
      {(t) => done
        ? three.map(({ m, name, d, n }, i) => (
          <g key={name}><Molecule {...m} turn={(TAU * t) / 8 + 0.3} x={68 + 132 * i} y={74} scale={42} /><Note x={68 + 132 * i} y={150} color={INK}>{name}</Note><Note x={68 + 132 * i} y={174} size={13}>{d}</Note><Note x={68 + 132 * i} y={196} size={13} color={GOOD}>{n}</Note></g>
        ))
        : <><Molecule {...flat("")} turn={(TAU * t) / 8 + 0.3} x={104} y={76} scale={48} /><Molecule {...tetra("")} turn={(TAU * t) / 8 + 0.3} x={296} y={76} scale={48} /><Note x={104} y={154} color={INK}>square planar</Note><Note x={296} y={154} color={INK}>tetrahedral</Note><Note x={200} y={190} color={HOT}>Which ligands lead to which shape?</Note></>}
    </Scene>
  );
}

/* The same ion in both fields, to scale: 1000 cm⁻¹ is 5.6 pixels. */
export function TwoFields({ done }) {
  const [middle, k] = [102, 0.0056];
  const y = (energy) => middle - energy * k;
  return (
    <Scene label="The d levels of one metal ion in an octahedral and in a tetrahedral field" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => {
        const split = done ? soft(part(t, 0.4, 2.2)) : 0;
        const [up, down] = [y(0.4 * 8000 * split), y(-0.6 * 8000 * split)];
        return (
          <>
            <Line d={`M20 ${middle}H380`} dash w={1.2} color={SOFT} />
            <Orbitals places={[[84, y(10800)], [118, y(10800)], [66, y(-7200)], [101, y(-7200)], [136, y(-7200)]]} line={INK} w={28} />
            <Arrow from={[166, y(-7200)]} to={[166, y(10800)]} color={LINE} both w={1.7} /><Note x={101} y={24} color={INK}>octahedral</Note><Note x={101} y={172}>18000 cm⁻¹</Note>
            <Orbitals places={[[256, up], [291, up], [326, up], [274, down], [308, down]]} line={INK} w={28} />
            <Note x={291} y={24} color={INK}>tetrahedral</Note>
            {split === 1 && <Arrow from={[354, down]} to={[354, up]} color={GOOD} both w={1.7} />}
            {done ? <From t={t} at={2.4}><Note x={291} y={172} color={GOOD} size={16}>8000 cm⁻¹</Note><Note x={200} y={198} color={GOOD}>4/9 of the octahedral gap, and turned over</Note></From> : <><Note x={291} y={172} color={HOT} size={16}>Δt = ?</Note><Note x={200} y={198}>The same ion with the same ligands</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Six complexes. `gap` is drawn large for strong ligands. Lines below come first. */
const SIX = [
  { name: "[Fe(CN)₆]³⁻", d: 5, below: [2, 2, 1], above: [0, 0], gap: 38 }, { name: "[FeF₆]³⁻", d: 5, below: [1, 1, 1], above: [1, 1], gap: 24 }, { name: "[Fe(H₂O)₆]²⁺", d: 6, below: [2, 1, 1], above: [1, 1], gap: 26 },
  { name: "[Co(NH₃)₆]³⁺", d: 6, below: [2, 2, 2], above: [0, 0], gap: 36 }, { name: "[MnCl₄]²⁻", d: 5, below: [1, 1], above: [1, 1, 1], gap: 23 }, { name: "[Ni(CN)₄]²⁻", d: 8, below: [2, 2, 2, 2], above: [0], gap: 36 },
];
export function SingleElectrons({ done }) {
  const single = SIX.map(({ below, above }) => [...below, ...above].filter((n) => n === 1).length);
  return (
    <Scene label="The d levels of six complexes" seconds={done ? 6 : 0} height={238} done={done} later>
      {(t) => {
        const seen = done ? Math.min(6, Math.floor((t - 0.3) / 0.8) + 1) : 0;
        return (
          <>
            {SIX.map(({ name, below, above, gap }, k) => {
              const [x, y] = [68 + 132 * (k % 3), 76 + 108 * Math.floor(k / 3)];
              const open = k < seen;
              const row = (spins, level) => <Orbitals places={spins.map((_, i) => [x - 8 + (i - (spins.length - 1) / 2) * 24, level])} spins={open ? spins : []} w={19} color={HOT} />;
              return open
                ? <g key={name}>{row(below, y)}{row(above, y - gap)}<Note x={x} y={y + 20} size={13} color={INK}>{name}</Note><Note x={x + 54} y={y - 12} color={GOOD} size={17}>{single[k]}</Note></g>
                : <g key={name}>{!done && <><Orbitals places={range(5).map((i) => [x + (i - 2) * 22, y - 6])} w={16} /><Note x={x} y={y - 18} color={HOT} size={16}>?</Note></>}<Note x={x} y={y + 20} size={13} color={INK}>{name}</Note></g>;
            })}
            {done ? <From t={t} at={5.2}><Note x={200} y={230} color={GOOD} size={15}>1 + 5 + 4 + 0 + 5 + 0 = 15</Note></From> : <Note x={200} y={230} color={HOT}>How many single electrons has each one?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

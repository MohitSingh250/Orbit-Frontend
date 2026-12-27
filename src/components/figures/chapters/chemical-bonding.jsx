import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { Molecule } from "../kitChem";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, mix, part, rad, range, through, trace } from "../math";
import { Box, Ion, Orbitals } from "./kit-chemistry-a";
import { ease, hund } from "./math-chemistry-a";

/** Corners of a regular ring in the middle plane, and places above and under it. */
const around = (name, n, far, size, turn = 0) => range(n).map((i) => [name, far * Math.cos((TAU * i) / n + turn), 0, far * Math.sin((TAU * i) / n + turn), size]);
const ends = (name, far, size) => [[name, 0, far, 0, size], [name, 0, -far, 0, size]];
const star = (centre, others) => ({ atoms: [centre, ...others], bonds: others.map((_, i) => [0, i + 1]) });

export function XenonPairs({ done }) {
  const molecule = star(["Xe", 0, 0, 0, 20], [...ends("F", 1.2, 14), ...around("··", 3, 0.95, 16)]);
  return (
    <Scene label="A xenon atom with eight outer electrons between two fluorine atoms" seconds={done ? 8 : 0} height={222} done={done} later>
      {(t) => done
        ? <><Molecule {...molecule} turn={(TAU * t) / 8} x={130} y={106} tilt={16} scale={64} /><Note x={228} y={64} at="start" color={INK}>8 outer electrons</Note><Note x={228} y={88} at="start" color={INK}>2 are used in bonds</Note><Note x={228} y={122} at="start" color={GOOD}>6 are left: 3 lone pairs</Note><Note x={228} y={146} at="start">all in one plane, so the</Note><Note x={228} y={164} at="start">molecule is linear</Note></>
        : <>
          {range(8).map((i) => <Dot key={i} x={200 + 44 * Math.cos((TAU * i) / 8 + 0.39)} y={92 - 44 * Math.sin((TAU * i) / 8 + 0.39)} r={5} color={HOT} />)}
          <Dot x={200} y={92} r={26} /><Note x={200} y={97} color="var(--bg-primary)" size={16}>Xe</Note>
          {[78, 322].map((x) => <g key={x}><Line d={x < 200 ? "M102 92H144" : "M256 92H298"} dash /><Ion x={x} y={92} r={20} color={TEXT} size={15}>F</Ion></g>)}
          <Note x={200} y={174}>8 outer electrons</Note><Note x={200} y={198} color={HOT}>How many pairs are not used in a bond?</Note>
        </>}
    </Scene>
  );
}

/* The orbitals that oxygen atoms make from 2p, the lowest at the bottom. */
const OXYGEN = [["σ*", 1, 46, 0], ["π*", 2, 86, 2], ["π", 2, 138, 4], ["σ", 1, 178, 2]];
export function RemoveElectron({ done }) {
  return (
    <Scene label="Orbitals of the molecule O₂ made from the 2p orbitals of two oxygen atoms" seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => {
        const put = done ? Math.floor(8 * part(t, 0.2, 2.6)) : 0;
        const go = done ? ease(t, 3.2, 4.6) : 0;
        return (
          <>
            {[[88, -1], [312, 1]].map(([x, side]) => OXYGEN.map(([name, n, y]) => <Line key={`${x}${name}`} d={`M${x} 100L${200 + side * n * 13} ${y - 13}`} color={SOFT} w={1.3} dash />))}
            {[[22, 55], [312, 345]].map(([x, middle]) => <g key={x}><Orbitals x={x} y={111} side={22} spins={put ? ["", "", ""] : hund(4, 3)} color={TEXT} /><Note x={middle} y={130} size={13}>O, 2p</Note></g>)}
            {OXYGEN.map(([name, n, y, most], i) => {
              const under = OXYGEN.slice(i + 1).reduce((sum, level) => sum + level[3], 0);
              const have = Math.max(0, Math.min(most, put - under)) - (i === 1 && go > 0 ? 1 : 0);
              return <g key={name}><Orbitals x={200 - n * 13} y={y} side={26} spins={hund(have, n)} color={i < 2 ? HOT : GOOD} /><Note x={206 + n * 13} y={y - 8} at="start" clear>{name}</Note></g>;
            })}
            {!done && <Note x={200} y={210} color={HOT}>8 electrons go in. Which one leaves first?</Note>}
            {done && go > 0 && go < 1 && <g opacity={1 - go * 0.6}><Dot x={213 + 90 * go} y={73 - 50 * go} r={8} color={HOT} /><Note x={213 + 90 * go} y={77.5 - 50 * go} color="var(--bg-primary)">−</Note></g>}
            {done && t > 4.6 && <><Note x={394} y={30} at="end" color={HOT}>one antibonding</Note><Note x={394} y={48} at="end" color={HOT}>electron less</Note><Note x={200} y={210} color={GOOD}>With 1s and 2s: (10 − 5) / 2 = 2.5</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const HYDRIDES = [["CH₄", "C", 109.5, 46, 0], ["NH₃", "N", 107, 43, 1], ["H₂O", "O", 104.5, 41, 2], ["H₂S", "S", 92, 57, 2]];
export function HydrideAngles({ done }) {
  return (
    <Scene label="The angles H–X–H in CH₄, NH₃, H₂O and H₂S" seconds={done ? 5.5 : 0} height={206} done={done} later>
      {(t) => (
        <>
          {HYDRIDES.map(([name, centre, angle, bond, pairs], i) => {
            const x = 48 + i * 96;
            const go = done ? ease(t, 0.8 + i * 0.7, 1.9 + i * 0.7) : 0;
            const half = rad(mix(109.5, angle, go) / 2);
            const arc = through(trace((a) => [x + 22 * Math.sin(a), 80 + 22 * Math.cos(a)], -half, half, 16));
            return (
              <g key={name}>
                {done && range(pairs).map((k) => <ellipse key={k} cx={x} cy={57} rx="9" ry="17" transform={`rotate(${pairs === 1 ? 0 : k ? 38 : -38} ${x} 80)`} fill={HOT} fillOpacity={0.35 * go} stroke={HOT} strokeOpacity={go} strokeWidth="1.6" />)}
                {[-1, 1].map((side) => { const [hx, hy] = [x + side * bond * Math.sin(half), 80 + bond * Math.cos(half)]; return <g key={side}><Line d={`M${x} 80L${hx} ${hy}`} color={INK} w={3} dash={!done} /><Dot x={hx} y={hy} r={8.5} color={TEXT} /><Note x={hx} y={hy + 4.5} size={12} color="var(--bg-primary)">H</Note></g>; })}
                <Line d={arc} color={go === 1 ? GOOD : HOT} w={1.8} />
                <Ion x={x} y={80} r={13} size={14}>{centre}</Ion>
                <Note x={x} y={146} color={go === 1 ? GOOD : HOT}>{go === 1 ? `${angle}°` : "?"}</Note><Note x={x} y={170} color={INK} size={15}>{name}</Note>
              </g>
            );
          })}
          {done ? t > 4.2 && <Note x={200} y={198} color={GOOD}>Lone pairs push. Around S the bonds push back less</Note> : <Note x={200} y={198}>Which angle is the smallest?</Note>}
        </>
      )}
    </Scene>
  );
}

/* The highest orbitals with electrons: name, kind, electrons in it, number of boxes. */
const TOPS = [["O₂", "π*", 2, 2], ["N₂", "σ", 2, 1], ["O₂²⁻", "π*", 4, 2], ["NO", "π*", 1, 2], ["B₂", "π", 2, 2], ["C₂", "π", 4, 2]];
export function HowManyMagnetic({ done }) {
  return (
    <Scene label="Six molecules and ions: O₂, N₂, O₂²⁻, NO, B₂ and C₂" seconds={done ? 6 : 0} height={208} done={done} later>
      {(t) => (
        <>
          {TOPS.map(([name, kind, n, boxes], i) => {
            const [x, y] = [72 + (i % 3) * 128, 24 + Math.floor(i / 3) * 86];
            const on = done && t > 0.4 + i * 0.7;
            const spins = hund(n, boxes);
            const alone = spins.includes("u");
            return (
              <g key={name}>
                <Box x={x - 58} y={y - 14} w={116} h={74} color={on && alone ? GOOD : SOFT} />
                <Note x={x} y={y + 5} color={INK} size={15}>{name}</Note>
                {on ? <><Orbitals x={x - boxes * 13} y={y + 42} side={26} spins={spins} color={alone ? GOOD : TEXT} /><Note x={x - boxes * 13 - 6} y={y + 34} at="end" size={13}>{kind}</Note></> : <Note x={x} y={y + 38} color={HOT} size={17}>?</Note>}
              </g>
            );
          })}
          {done ? t > 4.8 && <Note x={200} y={200} color={GOOD}>3 of them have electrons that stand alone</Note> : <Note x={200} y={200}>Which ones have an electron without a partner?</Note>}
        </>
      )}
    </Scene>
  );
}

const RELATIVES = [["O₂⁺", 112, 1, "2.5"], ["O₂", 121, 2, "2"], ["O₂⁻", 133, 3, "1.5"], ["O₂²⁻", 149, 4, "1"]];
export function FourRelatives({ done }) {
  return (
    <Scene label="Two oxygen atoms in O₂⁺, O₂, O₂⁻ and O₂²⁻" seconds={done ? 6 : 0} height={216} done={done} later>
      {(t) => (
        <>
          <Note x={138} y={20} size={13}>distance</Note><Note x={270} y={20} size={13}>π* electrons</Note><Note x={360} y={20} size={13}>order</Note>
          {RELATIVES.map(([name, pm, n, order], i) => {
            const y = 50 + i * 43;
            const go = done ? ease(t, 0.4 + i * 1.1, 1.5 + i * 1.1) : 0;
            const far = mix(112, pm, go) * 0.36;
            return (
              <g key={name}>
                <Note x={18} y={y + 5} at="start" color={INK} size={15}>{name}</Note>
                <Line d={`M${138 - far} ${y}H${138 + far}`} color={go === 1 ? GOOD : LINE} dash={!done} /><Dot x={138 - far} y={y} r={13} color={TEXT} /><Dot x={138 + far} y={y} r={13} color={TEXT} />
                <Note x={138} y={y - 6} size={13} color={go === 1 ? GOOD : HOT}>{go === 1 ? `${pm} pm` : "?"}</Note>
                <Orbitals x={244} y={y + 13} side={26} spins={go > 0 ? hund(n, 2) : ["", ""]} />
                <Note x={360} y={y + 5} size={15} color={go === 1 ? GOOD : HOT}>{go === 1 ? order : "?"}</Note>
              </g>
            );
          })}
          {done && t > 5 && <Note x={200} y={212} color={GOOD} size={13}>Each added electron weakens the bond, so it gets longer</Note>}
        </>
      )}
    </Scene>
  );
}

const SHAPES = [
  ["XeF₄", "square planar", "8 outer electrons, 4 F", star(["Xe", 0, 0, 0, 14], [...around("F", 4, 1.15, 10), ...ends("··", 0.85, 11)])],
  ["ClF₃", "T-shape", "7 outer electrons, 3 F", star(["Cl", 0, 0, 0, 14], [...ends("F", 1.15, 10), ["F", 1.15, 0, 0, 10], ["··", -0.42, 0, 0.74, 11], ["··", -0.42, 0, -0.74, 11]])],
  ["BrF₅", "square pyramid", "7 outer electrons, 5 F", star(["Br", 0, 0, 0, 14], [...around("F", 4, 1.15, 10), ["F", 0, 1.15, 0, 10], ["··", 0, -0.85, 0, 11]])],
  ["XeF₂", "linear", "8 outer electrons, 2 F", star(["Xe", 0, 0, 0, 14], [...ends("F", 1.15, 10), ...around("··", 3, 0.8, 11)])],
];
export function FourShapes({ done }) {
  return (
    <Scene label="The molecules XeF₄, ClF₃, BrF₅ and XeF₂" seconds={done ? 8 : 0} height={232} done={done} later>
      {(t) => SHAPES.map(([name, shape, count, molecule], i) => {
        const [x, y] = [64 + (i % 2) * 196, 60 + Math.floor(i / 2) * 114];
        return (
          <g key={name}>
            {done ? <Molecule {...molecule} x={x} y={y} scale={38} turn={(TAU * t) / 8 + 0.5 + (i % 2) * Math.PI} tilt={20} /> : <><Ring x={x} y={y} r={38} dash color={SOFT} /><Note x={x} y={y + 6} color={HOT} size={18}>?</Note></>}
            <Note x={x + 58} y={y - 6} at="start" color={INK} size={16}>{name}</Note>
            {done ? <Note x={x + 58} y={y + 16} at="start" color={GOOD} size={13}>{shape.split(" ")[0]}<tspan x={x + 58} dy="16">{shape.split(" ")[1]}</tspan></Note> : <Note x={x + 58} y={y + 16} at="start" size={13}>{count.split(", ")[0].replace(" outer", "")}<tspan x={x + 58} dy="16">outside, {count.split(", ")[1]}</tspan></Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const COUNTS = [["XeF₄", 8, 4], ["ClF₃", 7, 3], ["SF₄", 6, 4], ["PCl₅", 5, 5]];
export function AddingLonePairs({ done }) {
  return (
    <Scene label="Outer electrons of the central atoms in XeF₄, ClF₃, SF₄ and PCl₅" seconds={done ? 6 : 0} height={208} done={done} later>
      {(t) => {
        const seen = COUNTS.filter((_, i) => done && t > 1.6 + i);
        return (
          <>
            {COUNTS.map(([name, outer, bonds], i) => {
              const y = 32 + i * 38;
              const used = done ? Math.floor(bonds * part(t, 0.4 + i, 1.4 + i)) : 0;
              const pairs = (outer - bonds) / 2;
              return (
                <g key={name}>
                  <Note x={18} y={y + 5} at="start" color={INK} size={15}>{name}</Note>
                  {range(outer).map((k) => <g key={k}><Dot x={92 + k * 25} y={y} r={7.5} color={k < used ? LINE : done && used === bonds ? GOOD : HOT} />{k < used && <Line d={`M${86 + k * 25} ${y + 13}h12`} color={LINE} w={1.6} />}</g>)}
                  {done && t > 1.6 + i && range(pairs).map((k) => <rect key={k} x={92 + (bonds + 2 * k) * 25 - 11} y={y - 12} width="47" height="24" rx="12" stroke={GOOD} strokeWidth="1.8" />)}
                  <Note x={330} y={y + 5} color={done && t > 1.6 + i ? GOOD : HOT}>{done && t > 1.6 + i ? (pairs === 1 ? "1 pair" : pairs ? `${pairs} pairs` : "none") : "? pairs"}</Note>
                </g>
              );
            })}
            {done ? <Note x={200} y={196} color={GOOD} size={15}>{seen.length === 4 ? "2 + 2 + 1 + 0 = 5" : ""}</Note> : <Note x={200} y={196}>Each bond uses one of these electrons</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function HowIonic({ done }) {
  return (
    <Scene label="A molecule of HCl with a distance of 1.27 Å and a dipole moment of 1.03 D" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        const [full, real] = [ease(t, 0.4, 1.8), ease(t, 2, 3)];
        return (
          <>
            <Note x={100} y={22}>as it is</Note><Note x={300} y={22}>completely ionic</Note>
            <Line d="M62 66H138" color={LINE} w={4} /><Ion x={62} y={66} r={14} color={TEXT} size={14}>H</Ion><Ion x={138} y={66} r={24} color={TEXT} size={16}>Cl</Ion>
            <Ion x={262} y={66} r={14} color={HOT} size={16}>+</Ion><Ion x={338} y={66} r={24} color={HOT} size={18}>−</Ion><Line d="M280 66H310" dash />
            {[100, 300].map((x) => <g key={x}><Line d={`M${x - 38} 96v10M${x + 38} 96v10`} w={1.4} /><Arrow from={[x - 38, 101]} to={[x + 38, 101]} color={LINE} both w={1.6} /><Note x={x} y={120} size={13}>1.27 Å</Note></g>)}
            {done
              ? <>
                <Note x={56} y={150} at="end" color={HOT} size={13}>ionic</Note><rect x="64" y="137" width={full * 250} height="18" rx="3" fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="1.6" />{full === 1 && <Note x={322} y={151} at="start" color={HOT}>6.10 D</Note>}
                <Note x={56} y={178} at="end" color={GOOD} size={13}>real</Note><rect x="64" y="165" width={(real * 250 * 1.03) / 6.1} height="18" rx="3" fill={GOOD} fillOpacity="0.5" stroke={GOOD} strokeWidth="1.6" />{real === 1 && <Note x={114} y={179} at="start" color={GOOD}>1.03 D</Note>}
                {t > 3.4 && <Note x={200} y={208} color={GOOD} size={15}>1.03 / 6.10 = 16.9%</Note>}
              </>
              : <><Note x={100} y={156} color={INK} size={16}>1.03 D</Note><Note x={300} y={156} color={HOT} size={16}>? D</Note><Note x={200} y={198}>4.8 D for each Å between full charges</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const flat = (n, from = 0) => range(n).map((i) => [Math.sin((TAU * i) / n + from), Math.cos((TAU * i) / n + from), 0]);
const hub = (points) => [[[0, 0, 0], ...points], points.map((_, i) => [0, i + 1])];
/* Atoms as [x, y, z], bonds, if the molecule is flat, and how it is drawn on paper if that looks different. The view is along z at the start. */
const EIGHT = [
  ["BF₃", ...hub(flat(3, Math.PI)), true], ["XeF₄", ...hub(flat(4, TAU / 8)), true],
  ["SF₄", ...hub([[-1, 0, 0], [1, 0, 0], [0, 0.55, 0.84], [0, 0.55, -0.84]]), false, [[0, 0, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0]]], ["ClF₃", ...hub([[-1, 0, 0], [1, 0, 0], [0, -1, 0]]), true],
  ["CH₂=C=CH₂", [[0, 0, 0], [-0.62, 0, 0], [0.62, 0, 0], [-1, 0.55, 0], [-1, -0.55, 0], [1, 0, 0.55], [1, 0, -0.55]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]], false, [[0, 0, 0], [-0.62, 0, 0], [0.62, 0, 0], [-1, 0.55, 0], [-1, -0.55, 0], [1, 0.55, 0], [1, -0.55, 0]]],
  ["C₂H₄", [[-0.4, 0, 0], [0.4, 0, 0], [-0.8, 0.65, 0], [-0.8, -0.65, 0], [0.8, 0.65, 0], [0.8, -0.65, 0]], [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]], true],
  ["NO₃⁻", ...hub(flat(3, Math.PI)), true], ["ICl₄⁻", ...hub(flat(4, TAU / 8)), true],
];
export function WhichAreFlat({ done }) {
  return (
    <Scene label="Eight molecules and ions that are turned until one looks at them from the side" seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => {
        const view = done ? mix(0.35, TAU / 4, ease(t, 0.4, 4)) : 0;
        return (
          <>
            {EIGHT.map(([name, shape, bonds, isFlat, paper], i) => {
              const [x, y] = [52 + (i % 4) * 99, 46 + Math.floor(i / 4) * 98];
              const color = done && t > 4 ? (isFlat ? GOOD : HOT) : INK;
              const atoms = done ? shape : paper ?? shape;
              const placed = atoms.map(([ax, ay, az]) => [x + ax * 30, y - (ay * Math.cos(view) - az * Math.sin(view)) * 30, ay * Math.sin(view) + az * Math.cos(view)]);
              return (
                <g key={name}>
                  <Line d={bonds.map(([a, b]) => `M${placed[a][0]} ${placed[a][1]}L${placed[b][0]} ${placed[b][1]}`).join("")} color={LINE} w={2.6} />
                  {placed.map((place, k) => [...place, k]).sort((a, b) => a[2] - b[2]).map(([px, py, pz, k]) => <circle key={k} cx={px} cy={py} r={(k ? 5 : 7) + pz} fill={k ? TEXT : color} stroke="var(--stage)" strokeWidth="1" />)}
                  <Note x={x} y={y + 48} color={color} size={13}>{name}</Note>
                </g>
              );
            })}
            {done ? t > 4.2 && <Note x={200} y={214} color={GOOD}>Seen from the side, 6 of them are a line</Note> : <Note x={200} y={212}>On paper all look flat. Which ones really are?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

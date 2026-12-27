import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Formula, Molecule } from "../kitChem";
import { GOOD, HOT, INK, LINE, TAU, TEXT, mix, part, range, soft, through } from "../math";
import { Bar, Card, From } from "./kit-chemistry-b";
import { move, round } from "./shapes-chemistry-b";

/* H₃PO₃ with NaOH. The two hydrogen atoms on oxygen leave as water, the one on phosphorus stays. */
export function PhosphorousAcid({ done }) {
  return (
    <Scene label={done ? "The structure of H₃PO₃ with two P–OH groups and one P–H bond" : "H₃PO₃ and NaOH"} seconds={done ? 5 : 0} height={212} done={done} later>
      {(t) => {
        if (!done) return <><Card x={120} y={86} w={140} h={56} size={20}>H₃PO₃</Card><Note x={120} y={138} size={13}>3 hydrogen atoms</Note><Note x={214} y={92} size={18}>+</Note><Note x={296} y={92} color={HOT} size={18}>? NaOH</Note><Note x={200} y={186} color={HOT}>Where does each hydrogen atom sit?</Note></>;
        const away = [part(t, 1.6, 2.4), part(t, 3, 3.8)];
        const hydroxide = [move(t, 0.8, 1.6, [30, 176], [64, 74]), move(t, 2.2, 3, [370, 176], [336, 74])];
        return (
          <>
            <Formula
              atoms={[["P", 200, 92], ["O", 200, 40], [away[0] ? "O⁻" : "O", 146, 92], [away[1] ? "O⁻" : "O", 254, 92], ["H", 200, 142, GOOD], ...(away[0] ? [] : [["H", 106, 92, HOT]]), ...(away[1] ? [] : [["H", 294, 92, HOT]])]}
              bonds={[[0, 1, 2], [0, 2], [0, 3], [0, 4, 1, GOOD], ...(away[0] ? [] : [[2, 5, 1, HOT]]), ...(away[1] ? [] : [[3, away[0] ? 5 : 6, 1, HOT]])]}
            />
            {[0, 1].map((i) => <Note key={i} x={hydroxide[i][0] - (i ? -1 : 1) * 14 * away[i]} y={hydroxide[i][1] - 24 * away[i]} color={HOT}>{away[i] ? "H₂O" : "OH⁻"}</Note>)}
            <Note x={214} y={147} at="start" size={13} color={GOOD}>stays on P</Note>
            <From t={t} at={4}><Note x={200} y={196} color={GOOD} size={15}>2 mol of NaOH</Note></From>
          </>
        );
      }}
    </Scene>
  );
}

/* Bond lengths in pm and bond energies in kJ/mol. */
const HX = [["HF", 92, 574, 15], ["HCl", 127, 432, 20], ["HBr", 141, 363, 23], ["HI", 161, 295, 26]];
export function HydrogenHalides({ done }) {
  return (
    <Scene label="The molecules HF, HCl, HBr and HI with their bond lengths to scale" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => HX.map(([name, length, energy, r], i) => {
        const y = 32 + 48 * i;
        const gap = length * 0.42;
        const off = done ? soft(part(t, 3.9 - 0.75 * i, 4.9 - 0.75 * i)) * (i ? 1 : 0.12) : 0;
        const x = 44 + r / 2;
        return (
          <g key={name}>
            <Line d={`M${x + r - 4} ${y}H${x + gap}`} color={INK} w={off > 0 && i ? 0 : 3} opacity={off > 0.2 ? 0 : 1} />
            <circle cx={x} cy={y} r={r * 0.86} fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" /><Note x={x} y={y + 5} color={INK}>{off > 0.4 ? `${name.slice(1)}⁻` : name.slice(1)}</Note>
            <circle cx={x + gap + 26 * off} cy={y} r="10" fill={HOT} /><Note x={x + gap + 26 * off} y={y + 4.5} size={12} color="var(--bg-primary)">{off > 0.4 ? "H⁺" : "H"}</Note>
            {done && <Bar x={190} y={y} w={(energy / 574) * 98 * soft(part(t, 0.3, 1.4))} color={i === 3 ? GOOD : LINE} words={i === 3 ? GOOD : TEXT}>{t > 1.4 ? `${energy}` : ""}</Bar>}
            {done && i === 0 && <Note x={392} y={12} at="end" size={12}>bond energy in kJ/mol</Note>}
            {done && (i === 0 || i === 3) && <From t={t} at={i ? 2.8 : 4.6}><Note x={392} y={y + 5} at="end" size={13} color={i ? GOOD : TEXT}>{i ? "strongest acid" : "weak acid"}</Note></From>}
            {!done && i === 1 && <Note x={214} y={y + 30} at="start" color={HOT}>Which one lets H⁺ go</Note>}{!done && i === 2 && <Note x={214} y={y + 2} at="start" color={HOT}>most easily?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const CORNERS = [[0, 1, 0], ...range(3).map((i) => [0.943 * Math.cos((TAU * i) / 3), -0.333, 0.943 * Math.sin((TAU * i) / 3)])];
const EDGES = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]];
export function WhitePhosphorus({ done }) {
  return (
    <Scene label={done ? "The molecule P₄: four atoms at the corners of a tetrahedron" : "Four phosphorus atoms"} seconds={8} height={216} done={done}>
      {(t) => {
        const n = done ? Math.min(6, Math.floor((t - 0.2) / 0.8)) : 0;
        return (
          <>
            <Molecule atoms={CORNERS.map(([x, y, z]) => ["P", x, y, z, 18])} bonds={EDGES.slice(0, Math.max(0, n))} turn={(TAU * t) / 8 + 0.4} x={136} y={118} scale={72} />
            {done ? <><Note x={300} y={104} color={GOOD} size={28}>{Math.max(0, n)}</Note><Note x={300} y={128}>P–P bonds</Note>{t > 6 && <Note x={300} y={160} size={13}>each atom has 3</Note>}</> : <><Note x={300} y={100}>4 atoms, each</Note><Note x={300} y={120}>bound to all others</Note><Note x={300} y={152} color={HOT}>How many bonds?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Boiling points in °C. */
const HYDRIDES = [["NH₃", -33], ["PH₃", -88], ["AsH₃", -62], ["SbH₃", -18]];
export function HydrideBoiling({ done }) {
  const at = (i, c) => [104 + 80 * i, 34 - c * 1.2];
  return (
    <Scene label="Boiling points of the hydrides of group 15" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => {
        const lift = done ? soft(part(t, 2.4, 3.8)) : 0;
        const y = mix(at(0, -112)[1], at(0, -33)[1], lift);
        return (
          <>
            <Arrow from={[62, 186]} to={[62, 14]} color={LINE} w={1.5} /><Arrow from={[62, 186]} to={[392, 186]} color={LINE} w={1.5} />
            <Note x={70} y={20} at="start" size={13}>boiling point in °C</Note>
            {HYDRIDES.map(([name], i) => <Note key={name} x={at(i, 0)[0]} y={206} color={INK}>{name}</Note>)}
            {[0, -50, -100].map((c) => <g key={c}><Line d={`M58 ${at(0, c)[1]}h8`} w={1.5} /><Note x={52} y={at(0, c)[1] + 5} at="end" size={13}>{c ? `−${-c}` : "0"}</Note></g>)}
            {done ? (
              <>
                <Line d={through(HYDRIDES.slice(1).map(([, c], i) => at(i + 1, c)))} color={INK} w={2} />
                {HYDRIDES.slice(1).map(([name, c], i) => t > 0.3 + 0.5 * i && <g key={name}><Dot x={at(i + 1, c)[0]} y={at(i + 1, c)[1]} r={5.5} color={INK} /><Note x={at(i + 1, c)[0] + 10} y={at(i + 1, c)[1] + 18} at="start" size={13}>{`−${-c}`}</Note></g>)}
                {t > 1.9 && <><Line d={through([at(1, -88), at(0, -112)])} dash w={1.6} /><Dot x={at(0, 0)[0]} y={y} r={6} color={lift === 1 ? GOOD : HOT} />{lift > 0.05 && <Arrow from={[at(0, 0)[0], at(0, -112)[1]]} to={[at(0, 0)[0], y + 8]} color={HOT} w={1.8} />}</>}
                {lift === 1 && <><Note x={at(0, 0)[0] + 12} y={y + 3} at="start" color={GOOD}>−33</Note><Note x={at(0, 0)[0] + 12} y={y + 34} at="start" color={HOT} size={13}>hydrogen bonds</Note></>}
                {t > 4.2 && <Note x={384} y={36} at="end" size={13} color={GOOD}>SbH₃ is still higher</Note>}
              </>
            ) : <><Note x={224} y={90}>size grows from left to right</Note><Note x={224} y={120} color={HOT}>What do hydrogen bonds change?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Six chlorine atoms from 3 Cl₂. One of them gives five electrons, one to each of the others. */
export function HotAlkali({ done }) {
  const one = [94, 104];
  const others = range(5).map((i) => round([94, 104], 134, 38 - 19 * i));
  return (
    <Scene label="Six chlorine atoms from three molecules of Cl₂ in hot alkali" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const spread = done ? soft(part(t, 0.3, 1.2)) : 0;
        const pairs = range(6).map((i) => [80 + 110 * Math.floor(i / 2) + 34 * (i % 2), 90]);
        const spots = pairs.map((p, i) => { const to = i ? others[i - 1] : one; return [mix(p[0], to[0], spread), mix(p[1], to[1], spread)]; });
        const got = range(5).map((i) => done && t > 2.1 + 0.35 * i);
        return (
          <>
            {spread === 0 && range(3).map((i) => <Line key={i} d={`M${98 + 110 * i} 90h-2`} color={INK} w={3} />)}
            {spots.map(([x, y], i) => {
              const color = !done || spread < 1 ? INK : i ? (got[i - 1] ? GOOD : INK) : HOT;
              return <g key={i}><circle cx={x} cy={y} r={i || !done ? 17 : 20} stroke={color} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={x} y={y + 5} color={INK}>{i && got[i - 1] ? "Cl⁻" : "Cl"}</Note></g>;
            })}
            {done && t > 1.2 && range(5).map((i) => { const [tx, ty] = others[i]; const a = Math.atan2(ty - one[1], tx - one[0]); const [x, y] = move(t, 1.4 + 0.35 * i, 2.1 + 0.35 * i, [one[0] + 28 * Math.cos(a), one[1] + 28 * Math.sin(a)], [tx - 24 * Math.cos(a), ty - 24 * Math.sin(a)]); return !got[i] && <Dot key={i} x={x} y={y} r={5} color={HOT} />; })}
            {done
              ? <><From t={t} at={3.8}><Note x={62} y={152} color={HOT}>gave 5 e⁻: +5</Note><Note x={62} y={172} color={HOT}>1 NaClO₃</Note><Note x={272} y={92} at="start" color={GOOD}>took 1 e⁻ each</Note><Note x={272} y={116} at="start" color={GOOD} size={16}>5 NaCl</Note></From></>
              : <><Note x={200} y={44} color={INK}>3 Cl₂ + hot concentrated NaOH</Note><Note x={200} y={146}>One kind of atom goes up to +5,</Note><Note x={200} y={166}>the other goes down to −1.</Note><Note x={200} y={196} color={HOT}>How many of each?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Four acids of sulfur. The part that makes each of them special is orange. */
const OXO = [["O", 0, -30, 2], ["O", 0, 30, 2]];
const acid = (centres, links) => {
  const atoms = [];
  const bonds = [];
  centres.forEach(([x, y, ends]) => { atoms.push(["S", x, y]); const s = atoms.length - 1; ends.forEach(([w, dx, dy, order = 1, color = INK]) => { atoms.push([w, x + dx, y + dy, color]); bonds.push([s, atoms.length - 1, order, color]); }); });
  links(atoms, bonds);
  return { atoms, bonds };
};
const second = (atoms) => atoms.map(([w], i) => (w === "S" ? i : -1)).filter((i) => i >= 0)[1];
const bridge = (atoms, bonds, spots) => {
  let last = 0;
  spots.forEach(([x, y]) => { atoms.push(["O", x, y, HOT]); bonds.push([last, atoms.length - 1, 1, HOT]); last = atoms.length - 1; });
  bonds.push([last, second(atoms), 1, HOT]);
};
const ACIDS = [
  { name: "H₂S₂O₇", x: 104, y: 48, what: "S–O–S", f: acid([[70, 48, [["HO", -34, 0], ...OXO]], [138, 48, [["OH", 34, 0], ...OXO]]], (a, b) => bridge(a, b, [[104, 48]])) },
  { name: "H₂S₂O₃", x: 296, y: 48, what: "S–S", f: acid([[296, 48, [["HO", -34, 0], ["OH", 34, 0], ["O", 0, 30, 2], ["S", 0, -30, 2, HOT]]]], () => {}) },
  { name: "H₂S₂O₈", x: 104, y: 158, what: "S–O–O–S", f: acid([[54, 158, [["HO", -30, 0], ...OXO]], [154, 158, [["OH", 30, 0], ...OXO]]], (a, b) => bridge(a, b, [[87, 158], [121, 158]])) },
  { name: "H₂SO₅", x: 296, y: 158, what: "S–O–O–H", f: acid([[270, 158, [["HO", -34, 0], ...OXO]]], (a, b) => { a.push(["O", 304, 158, HOT], ["OH", 340, 158, HOT]); b.push([0, a.length - 2, 1, HOT], [a.length - 2, a.length - 1, 1, HOT]); }) },
];
export function SulfurAcids({ done }) {
  return (
    <Scene label={done ? "The structures of four acids of sulfur" : "The formulas of four acids of sulfur"} seconds={done ? 4.6 : 0} height={done ? 232 : 176} done={done} later>
      {(t) => done
        ? ACIDS.map(({ name, x, y, what, f }, i) => <From key={name} t={t} at={0.3 + i}><Formula {...f} size={14} /><Note x={x} y={y + 60} color={INK}>{name}: <tspan fill={GOOD}>{what}</tspan></Note></From>)
        : <>{ACIDS.map(({ name, x }, i) => <Card key={name} x={x} y={42 + 52 * Math.floor(i / 2)} w={130} h={38} size={16}>{name}</Card>)}<Note x={200} y={156} color={HOT}>How do the atoms hang together?</Note></>}
    </Scene>
  );
}

/* Boron has an empty 2p orbital. The lone pair of fluorine fits to it, the larger one of chlorine does not. */
const lobe = (x, y, h, w) => `M${x} ${y}C${x - w} ${y - h * 0.5} ${x - w} ${y - h} ${x} ${y - h}C${x + w} ${y - h} ${x + w} ${y - h * 0.5} ${x} ${y}Z`;
export function BackBonding({ done }) {
  const items = [{ x: 60, name: "BF₃", other: "F", p: "2p", h: 46, w: 21, gap: 60, share: 0.85 }, { x: 246, name: "BCl₃", other: "Cl", p: "3p", h: 66, w: 32, gap: 86, share: 0.3 }];
  return (
    <Scene label="An empty 2p orbital of boron beside a filled orbital of fluorine and of chlorine" seconds={done ? 4.6 : 0} height={224} done={done} later>
      {(t) => items.map(({ x, name, other, p, h, w, gap, share }, i) => {
        const y = 92;
        const flow = done ? soft(part(t, 0.6, 2.4)) * share : 0;
        return (
          <g key={name}>
            <Line d={`M${x} ${y}H${x + gap}`} color={INK} w={3} />
            {[1, -1].map((side) => <g key={side} transform={`translate(0 ${y}) scale(1 ${side}) translate(0 ${-y})`}><path d={lobe(x, y, 46, 21)} fill={HOT} fillOpacity={0.45 * flow} stroke={INK} strokeWidth="1.8" strokeDasharray="4 5" /><path d={lobe(x + gap, y, h, w)} fill={HOT} fillOpacity={0.5 - 0.2 * flow} stroke={HOT} strokeWidth="1.8" /></g>)}
            {done && flow > 0.02 && [-1, 1].map((side) => <Arrow key={side} from={[x + gap - 14, y + side * 30]} to={[x + gap - 14 - (gap - 28) * Math.min(1, flow / share), y + side * 30]} color={i ? LINE : GOOD} w={i ? 1.4 : 3.2} />)}
            <Dot x={x} y={y} r={10} color={INK} /><Note x={x} y={y + 4.5} size={13} color="var(--bg-primary)">B</Note><Dot x={x + gap} y={y} r={11} color={INK} /><Note x={x + gap} y={y + 4.5} size={13} color="var(--bg-primary)">{other}</Note>
            <Note x={x} y={y + 64} size={13}>2p, empty</Note><Note x={x + gap + (i ? 6 : 8)} y={y + (i ? 84 : 64)} size={13} color={HOT}>{p}, filled</Note>
            <Note x={x + gap / 2} y={20} color={INK} size={16}>{name}</Note>
            {done ? <From t={t} at={2.6}><Note x={x + gap / 2 + (i ? 10 : 14)} y={198} color={i ? GOOD : TEXT}>{i ? "little flows to B:" : "much flows to B:"}</Note><Note x={x + gap / 2 + (i ? 10 : 14)} y={216} color={i ? GOOD : TEXT}>{i ? "stronger Lewis acid" : "weaker Lewis acid"}</Note></From> : i === 0 && <Note x={200} y={212} color={HOT}>Which orbital fits better to the 2p orbital of B?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* One of the four phosphorus atoms becomes PH₃. Two PH₃ make one Cu₃P₂. */
export function ToPhosphide({ done }) {
  const p4 = [[66, 44], [40, 88], [92, 88], [66, 72]];
  return (
    <Scene label="0.1 mol of P₄ reacts with NaOH, and the phosphine reacts with copper sulfate" seconds={done ? 5.6 : 0} height={216} done={done} later>
      {(t) => {
        const to = [[196, 44], [180, 110], [212, 110], [244, 110]];
        const go = done ? soft(part(t, 0.5, 1.8)) : 0;
        return (
          <>
            {(!done || go === 0) && [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]].map(([a, b]) => <Line key={`${a}${b}`} d={through([p4[a], p4[b]])} />)}
            {p4.map((p, i) => { const [x, y] = [mix(p[0], to[i][0], go), mix(p[1], to[i][1], go)]; return <g key={i}><Dot x={x} y={y} r={12} color={i || !done ? INK : HOT} /><Note x={x} y={y + 5} color="var(--bg-primary)">P</Note></g>; })}
            <Note x={66} y={124} color={INK}>0.1 mol of P₄</Note><Note x={66} y={142} size={13}>12.4 g</Note>
            <Arrow from={[108, 70]} to={[156, 70]} color={LINE} w={1.8} /><Note x={132} y={60} size={13}>NaOH</Note>
            {done ? (
              <>
                <From t={t} at={1.8}><Note x={216} y={49} at="start" color={HOT}>PH₃</Note><Note x={212} y={142}>3 NaH₂PO₂</Note></From>
                <From t={t} at={2.6}><Arrow from={[254, 44]} to={[296, 44]} color={HOT} w={1.8} /><Note x={275} y={34} size={13}>CuSO₄</Note><Note x={304} y={49} at="start" color={INK} size={15}>½ Cu₃P₂</Note></From>
                <From t={t} at={3.6}><Note x={200} y={178}>0.1 mol of PH₃ gives 0.05 mol of Cu₃P₂</Note></From><From t={t} at={4.4}><Note x={200} y={204} color={GOOD} size={15}>0.05 · 252.5 g = 12.6 g</Note></From>
              </>
            ) : <><Note x={166} y={62} at="start" color={HOT}>PH₃: how many P?</Note><Note x={166} y={94} at="start">NaH₂PO₂: the others</Note><Note x={200} y={186}>Only PH₃ goes on to Cu₃P₂.</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

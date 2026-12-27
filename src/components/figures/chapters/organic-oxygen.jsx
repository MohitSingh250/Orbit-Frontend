import { Line, Note, Scene } from "../kit";
import { Formula } from "../kitChem";
import { BAD, GOOD, HOT, INK, SOFT, TEXT, part, soft } from "../math";
import { Bend, Card, From, Lines, Step, Tube } from "./kit-chemistry-b";
import { chain, join, move, ring, round } from "./shapes-chemistry-b";

export function LucasTest({ done }) {
  const tubes = [["butan-1-ol", "", 9, "clear"], ["2-methyl-", "propan-1-ol", 9, "clear"], ["butan-2-ol", "", 2.6, "5 minutes"], ["2-methyl-", "propan-2-ol", 0.6, "at once"]];
  return (
    <Scene label="Lucas reagent with four alcohols" seconds={done ? 4.6 : 0} height={206} done={done} later>
      {(t) => tubes.map(([a, b, at, after], i) => {
        const x = 54 + 97 * i;
        const cloud = done ? soft(part(t, at, at + 0.6)) : 0;
        const first = i === 3;
        return (
          <g key={x}>
            <Tube x={x} y={132} h={112} color={INK} deep={0.05 + 0.4 * cloud} solid={cloud * 0.5} grains={18} grain={INK} />
            <Note x={x} y={154} color={INK} size={13}>{a}</Note><Note x={x} y={170} color={INK} size={13}>{b}</Note>
            {done ? <From t={t} at={at > 5 ? 3.6 : at + 0.5}><Note x={x} y={196} color={first ? GOOD : TEXT}>{after}</Note></From> : i === 0 && <Note x={200} y={198} color={HOT}>Which one becomes cloudy at once?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

const CARBONYLS = [["methanal", "H", "H"], ["ethanal", "CH₃", "H"], ["propanone", "CH₃", "CH₃"], ["benzaldehyde", "C₆H₅", "H"], ["acetophenone", "C₆H₅", "CH₃"], ["methanoic acid", "HO", "H"]];
export function SilverMirror({ done }) {
  let n = 0;
  const items = CARBONYLS.map(([name, l, r], i) => ({ name, l, r, x: 74 + 126 * (i % 3), y: 60 + 104 * Math.floor(i / 3), count: r === "H" ? ++n : 0, at: 0.4 + i * 0.6 }));
  return (
    <Scene label="Six compounds with a C=O group" seconds={done ? 4.8 : 0} height={226} done={done} later>
      {(t) => items.map(({ name, l, r, x, y, count, at }) => {
        const lit = done && t > at && count > 0;
        return (
          <g key={name}>
            <Formula atoms={[["C", x, y, lit ? GOOD : INK], ["O", x, y - 38], [l, x - 34, y + 20], [r, x + 34, y + 20, lit ? GOOD : INK]]} bonds={[[0, 1, 2], [0, 2], [0, 3, 1, lit ? GOOD : INK]]} />
            <Note x={x} y={y + 46} size={13}>{name}</Note>
            {lit && <Note x={x + 36} y={y - 20} color={GOOD} size={18}>{count}</Note>}
            {done && t > at && !count && <Note x={x + 36} y={y - 20} color={BAD} size={13}>no H</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Four aldehydes with all H atoms on the carbon beside –CHO. */
const ALDEHYDES = [["ethanal", "H", ["H", "H"]], ["benzaldehyde", null, []], ["propanal", "CH₃", ["H", "H"]], ["phenylethanal", "C₆H₅", ["H", "H"]]];
export function NoHydrogen({ done }) {
  return (
    <Scene label="Ethanal, benzaldehyde, propanal and phenylethanal" seconds={done ? 4 : 0} height={218} done={done} later>
      {(t) => ALDEHYDES.map(([name, end, hydrogens], i) => {
        const [x, y] = [86 + 200 * (i % 2), 50 + 108 * Math.floor(i / 2)];
        const lit = done && t > 0.4 + i * 0.7;
        const color = lit ? HOT : INK;
        const f = end
          ? { atoms: [["C", x, y], ["CHO", x + 44, y], [end, x - 42, y, end === "H" ? color : INK], ["H", x, y - 30, color], ["H", x, y + 30, color]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] }
          : join({ atoms: [["CHO", x + 44, y]], bonds: [[1, 0]] }, ring(x - 12, y, { r: 25, first: 1, turn: 0 }));
        return (
          <g key={name}>
            <Formula {...f} />
            <Note x={x} y={y + 52} size={13}>{name}</Note>
            {lit && <Note x={x + 104} y={y - 20} at="end" color={hydrogens.length ? TEXT : GOOD} size={13}>{hydrogens.length ? "aldol" : "no H here"}</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Two molecules of benzaldehyde. One gives a hydrogen with its electrons to the other. */
export function Cannizzaro({ done }) {
  const [a, b] = [[118, 74], [262, 74]];
  return (
    <Scene label="Two molecules of benzaldehyde and OH⁻" seconds={done ? 5.6 : 0} height={206} done={done} later>
      {(t) => {
        const joined = done && t > 1.4;
        const gone = done && t > 2.8;
        const oh = done ? move(t, 0.4, 1.4, [118, 160], [118, 116]) : [118, 160];
        const h = done ? move(t, 1.8, 2.8, [160, 74], [222, 74]) : [160, 74];
        const base = ring(66, 74, { r: 25, first: 4, turn: 0 });
        const other = ring(314, 74, { r: 25, first: 3, turn: 180 });
        return (
          <>
            {done && t > 1.6 && t < 2.8 && <Bend from={[166, 62]} to={[238, 62]} by={14} />}
            <Formula
              atoms={[["C", ...a], [joined && !gone ? "O⁻" : "O", 118, 32], ["H", ...h, HOT], [joined ? "OH" : "OH⁻", ...oh, INK], ...base.atoms]}
              bonds={[[0, 1, joined && !gone ? 1 : 2], ...(!done || t < 1.8 ? [[0, 2, 1, HOT]] : []), ...(joined ? [[0, 3]] : []), [4, 0], ...base.bonds]}
            />
            <Formula atoms={[["C", ...b], [gone ? "O⁻" : "O", 262, 32], ["H", 262, 116], ...other.atoms]} bonds={[[0, 1, gone ? 1 : 2], [0, 2], [3, 0], ...other.bonds]} />
            {gone && <Line d="M233 74H251" color={HOT} />}
            {done
              ? <><From t={t} at={3.2}><Note x={92} y={146} color={GOOD}>becomes the acid</Note><Note x={290} y={146}>becomes the alcohol</Note></From><From t={t} at={4.2}><Note x={200} y={192} color={GOOD}>0.20 mol gives 0.10 mol of acid: 12.2 g</Note></From></>
              : <><Note x={156} y={165} at="start">from the base</Note><Note x={200} y={198} color={HOT}>What does each of the two become?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Each aldehyde can be attacked (white) and each can give the enolate (orange). */
export function AldolTable({ done }) {
  const attacked = [["ethanal", "CH₃–CH(OH)–"], ["propanal", "C₂H₅–CH(OH)–"]];
  const enolates = [["ethanal", "CH₂–CHO"], ["propanal", "CH(CH₃)–CHO"]];
  return (
    <Scene label="A table: which aldehyde is attacked, and which one gives the enolate" seconds={done ? 4.4 : 0} height={212} done={done} later>
      {(t) => (
        <>
          <Note x={250} y={20} size={13}>attacked at C=O</Note>
          <Note x={14} y={62} at="start" size={13}>gives the</Note><Note x={14} y={78} at="start" size={13}>enolate</Note>
          {attacked.map(([name], c) => <Note key={name} x={184 + 134 * c} y={42} color={INK}>{name}</Note>)}
          {enolates.map(([name, tail], r) => (
            <g key={name}>
              <Note x={14} y={108 + 72 * r} at="start" color={HOT}>{name}</Note>
              {attacked.map(([other, head], c) => {
                const [x, y] = [184 + 134 * c, 88 + 72 * r];
                const at = 0.4 + (2 * r + c) * 0.8;
                return (
                  <g key={other}>
                    <rect x={x - 62} y={y - 32} width="124" height="62" rx="6" fill="var(--bg-hover)" stroke={SOFT} strokeWidth="1.5" />
                    {done ? <From t={t} at={at}><Note x={x} y={y - 11} color={INK} size={13}>{head}</Note><Note x={x} y={y + 7} color={HOT} size={13}>{tail}</Note><Note x={x + 52} y={y + 25} color={GOOD} size={15}>{2 * r + c + 1}</Note></From> : <Note x={x} y={y + 5} color={HOT} size={16}>?</Note>}
                  </g>
                );
              })}
            </g>
          ))}
          {done && <From t={t} at={3.6}><Note x={250} y={206} color={GOOD} size={15}>4 products</Note></From>}
        </>
      )}
    </Scene>
  );
}

/* Methoxybenzene with HI. The iodide ion attacks the CH₃ group from the back. */
export function EtherCleavage({ done }) {
  return (
    <Scene label="Methoxybenzene and hydrogen iodide" seconds={done ? 5 : 0} height={196} done={done} later>
      {(t) => {
        const held = done && t > 1.4;
        const apart = done ? soft(part(t, 2.6, 3.4)) : 0;
        const h = done ? move(t, 0.4, 1.4, [262, 40], [150, 52]) : [262, 40];
        const i = done ? (t < 1.8 ? move(t, 0.4, 1.4, [302, 40], [352, 96]) : t < 2.6 ? move(t, 1.8, 2.6, [352, 96], [254, 96]) : [254 + 48 * apart, 96]) : [302, 40];
        const c = 206 + 48 * apart;
        const base = ring(72, 96, { r: 30, first: 4, turn: 0 });
        return (
          <>
            <Formula
              atoms={[["O", 150, 96, INK], ["CH₃", c, 96], ["H", ...h, HOT], [held && !apart ? "I⁻" : "I", ...i, apart ? GOOD : HOT], ...base.atoms]}
              bonds={[[4, 0], ...(apart ? [] : [[0, 1]]), ...(!done || t < 0.4 ? [[2, 3]] : []), ...(held ? [[0, 2, 1, HOT]] : []), ...(apart ? [[1, 3, 1, GOOD]] : []), ...base.bonds]}
            />
            {held && !apart && <Note x={164} y={86} color={HOT} size={16}>+</Note>}
            {done
              ? <><From t={t} at={1.5} until={3.2}><Note x={122} y={150} size={13}>This bond is strong</Note></From><From t={t} at={3.6}><Note x={112} y={150} color={GOOD} size={15}>phenol</Note><Note x={280} y={150} color={GOOD} size={15}>iodomethane</Note><Note x={200} y={186} size={13}>The bond from the ring to O stays</Note></From></>
              : <><Note x={126} y={124} color={HOT} size={17}>?</Note><Note x={176} y={124} color={HOT} size={17}>?</Note><Note x={200} y={172}>Which bond of the oxygen atom breaks?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Two molecules of ethanoic acid that come face to face. */
export function AcidPair({ done }) {
  return (
    <Scene label="Two molecules of ethanoic acid face to face" seconds={done ? 3.8 : 0} height={186} done={done} later>
      {(t) => {
        const away = done ? 34 * (1 - soft(part(t, 0.4, 2))) : 34;
        const [l, r] = [-away, away];
        const held = done && t > 2;
        return (
          <>
            {held && [[172, 58, 206], [194, 112, 228]].map(([x1, y1, x2]) => <Line key={y1} d={`M${x1} ${y1}H${x2}`} color={GOOD} w={2.6} dash />)}
            <Formula atoms={[["CH₃", 82 + l, 85], ["C", 128 + l, 85], ["O", 160 + l, 58], ["O", 152 + l, 112], ["H", 184 + l, 112, HOT]]} bonds={[[0, 1], [1, 2, 2], [1, 3], [3, 4]]} />
            <Formula atoms={[["CH₃", 318 + r, 85], ["C", 272 + r, 85], ["O", 240 + r, 112], ["O", 248 + r, 58], ["H", 216 + r, 58, HOT]]} bonds={[[0, 1], [1, 2, 2], [1, 3], [3, 4]]} />
            {done ? <From t={t} at={2.2}><Note x={200} y={152} color={GOOD}>2 hydrogen bonds hold the pair together</Note><Note x={200} y={176}>propan-1-ol: 370 K, the acid: 391 K</Note></From> : <Note x={200} y={160} color={HOT}>Do they hold each other?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* A ring, a C=O group and one more carbon atom. */
const shown = (x, y, groups) => join(ring(x, y, { r: 22 }), { atoms: groups.map(([at, words, far = 40]) => [words, ...round([x, y], far, 90 - 60 * at)]), bonds: groups.map(([at], i) => [at, 6 + i]) });
const AROMATIC = [
  { x: 52, y: 78, groups: [[0, "CO–CH₃", 42]], name: "ketone" },
  { x: 152, y: 78, groups: [[0, "CH₂–CHO", 42]], name: "side chain" },
  { x: 58, y: 176, groups: [[0, "CHO"], [1, "CH₃", 44]], name: "ortho" },
  { x: 190, y: 176, groups: [[0, "CHO"], [2, "CH₃", 44]], name: "meta" },
  { x: 318, y: 164, groups: [[0, "CHO"], [3, "CH₃"]], name: "para" },
];
export function AromaticCarbonyl({ done }) {
  return (
    <Scene label="The formula C₈H₈O with a benzene ring" seconds={done ? 4.8 : 0} height={done ? 226 : 170} done={done} later>
      {(t) => done
        ? <>
          {AROMATIC.map(({ x, y, groups, name }, i) => <From key={name} t={t} at={0.3 + i * 0.75}><Formula {...shown(x, y, groups)} size={14} /><Note x={x} y={y + 5} color={GOOD} size={16}>{i + 1}</Note>{i > 1 && <Note x={x + (i < 4 ? -6 : 30)} y={y + (i < 4 ? 42 : 5)} at={i < 4 ? "middle" : "start"} size={13}>{name}</Note>}</From>)}
          <From t={t} at={4.2}><Note x={252} y={62} at="start" color={GOOD} size={15}>5 compounds</Note></From>
        </>
        : <>
          <Formula {...ring(70, 74, { r: 30 })} /><Note x={70} y={134}>C₆</Note><Note x={128} y={80} size={18}>+</Note>
          <Formula atoms={[["C", 176, 92], ["O", 176, 54]]} bonds={[[0, 1, 2]]} /><Note x={176} y={134}>C=O</Note><Note x={226} y={80} size={18}>+</Note>
          <Note x={272} y={80} color={HOT} size={16}>1 more C</Note><Note x={200} y={162} color={HOT}>Where can the last carbon atom go?</Note>
        </>}
    </Scene>
  );
}

/* 3,3-Dimethylbutan-2-ol: water leaves, a CH₃ group moves over, H⁺ leaves. */
export function MovingMethyl({ done }) {
  const [c3, c2] = [[150, 104], [222, 104]];
  return (
    <Scene label="3,3-Dimethylbutan-2-ol with an acid" seconds={done ? 7 : 0} height={216} done={done} later>
      {(t) => {
        const water = done ? move(t, 0.6, 1.6, [222, 58], [306, 24]) : [222, 58];
        const methyl = done ? move(t, 2.6, 3.8, [150, 58], [222, 58]) : [150, 58];
        const proton = done ? move(t, 4.8, 5.8, [222, 150], [312, 176]) : [222, 150];
        const [left, moved, final] = [done && t > 0.6, done && t > 3.8, done && t > 5.8];
        return (
          <>
            {done && t > 2 && t < 3.8 && <Bend from={[162, 48]} to={[212, 48]} by={10} />}
            <Formula
              atoms={[["C", ...c3], ["C", ...c2], ["CH₃", 100, 104], ["CH₃", 150, 150], ["CH₃", ...methyl, HOT], ["CH₃", 274, 104], [left ? "H₂O" : "OH", ...water, left ? TEXT : INK], [final || (done && t > 4.8) ? "H⁺" : "H", ...proton, TEXT]]}
              bonds={[[0, 1, final ? 2 : 1, final ? GOOD : INK], [0, 2], [0, 3], [1, 5], ...(left ? [] : [[1, 6]]), ...(!done || t < 2.6 ? [[0, 4, 1, HOT]] : moved ? [[1, 4, 1, HOT]] : []), ...(!done || t < 4.8 ? [[1, 7]] : [])]}
            />
            {left && t < 3.2 && <Note x={236} y={94} color={HOT} size={18}>+</Note>}
            {moved && !final && <Note x={162} y={94} color={HOT} size={18}>+</Note>}
            {!done && <><Note x={200} y={186}>H₂SO₄ takes water away.</Note><Note x={200} y={208} color={HOT}>What does the cation do then?</Note></>}
            {done && <><From t={t} at={1.6} until={3.3}><Note x={180} y={200}>+ on a secondary carbon</Note></From><From t={t} at={3.9} until={5.5}><Note x={180} y={200}>+ on a tertiary carbon: better</Note></From><From t={t} at={6}><Note x={190} y={204} color={GOOD} size={15}>2,3-dimethylbut-2-ene</Note></From></>}
          </>
        );
      }}
    </Scene>
  );
}

/* The ester breaks into the acid and the alcohol. Each clue shows one of them. */
export function EsterClues({ done }) {
  const f = chain("H CO O CH C₂H₅", 58, 38, { gap: 58, colors: [HOT, INK, INK, INK, INK] });
  return (
    <Scene label="An ester C₅H₁₀O₂ gives an acid and an alcohol with water" seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => {
        const cut = done ? 16 * soft(part(t, 3, 3.8)) : 0;
        const shift = (i) => (i < 2 ? -cut : cut);
        return (
          <>
            {done
              ? <From t={t} at={0.3}><Formula atoms={[...f.atoms.map(([w, x, y, c], i) => [cut > 8 ? (["H", "COOH", "HO"][i] ?? w) : w, x + shift(i), y, c]), ["CH₃", 232 + cut, 76]]} bonds={[...f.bonds.filter((_, i) => i !== 1 || !cut), [3, 5]]} /></From>
              : <Card x={200} y={36} w={230} h={34}>10.2 g of the ester C₅H₁₀O₂</Card>}
            <Step from={[120, done ? 72 : 60]} to={[86, 106]} /><Step from={[280, done ? 72 : 60]} to={[314, 106]} />
            <Card x={88} y={126} w={150}>{done && t > 1.2 ? "methanoic acid" : "the acid"}</Card><Note x={88} y={162} color={HOT}>silver mirror</Note>
            <Card x={312} y={126} w={150}>{done && t > 2.2 ? "butan-2-ol" : "the alcohol"}</Card><Note x={312} y={162} color={HOT}>yellow solid, CHI₃</Note>
            {done ? <Lines t={t} x={200} y={190} at="middle" step={22} lines={[[4.2, "0.10 mol of the alcohol gives 0.10 mol of CHI₃", TEXT], [5, "0.10 · 394 g = 39.4 g", GOOD]]} /> : <Note x={200} y={200}>What are they, and how much CHI₃ forms?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

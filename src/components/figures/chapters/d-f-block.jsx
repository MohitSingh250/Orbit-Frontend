import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, TEXT, part, range, soft, through } from "../math";
import { From, Lines, Spin, Titration } from "./kit-chemistry-b";
import { move, round } from "./shapes-chemistry-b";

/* Boxes for the outer electrons of an atom. The electrons that leave first are in the rows with `goes`. */
function Boxes({ done, label, atom, ion, rows, before, after }) {
  return (
    <Scene label={label} seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => {
        const out = done ? soft(part(t, 1, 2.2)) : 0;
        return (
          <>
            <Note x={16} y={28} at="start" color={INK} size={16}>{done && t > 2.2 ? ion : atom}</Note>
            {rows.map(({ name, n, e, goes, y }) => (
              <g key={name}>
                <Note x={40} y={y + 5} at="end" color={INK}>{name}</Note>
                {range(n).map((i) => {
                  const count = Math.floor(e / n) + (i < e % n ? 1 : 0);
                  const x = 66 + 32 * i;
                  return (
                    <g key={i}>
                      <rect x={x - 14} y={y - 15} width="28" height="30" rx="3" stroke={LINE} strokeWidth="1.8" />
                      {done && (goes ? out < 1 : true) && range(count).map((k) => { const single = !goes && count === 1 && t > 2.8; return <g key={k} opacity={goes ? 1 - out : 1}><Spin x={x + (count > 1 ? (k ? 5 : -5) : 0) + (goes ? 90 * out : 0)} y={y - (goes ? 26 * out : 0)} down={k === 1} color={goes ? HOT : single ? GOOD : INK} /></g>; })}
                    </g>
                  );
                })}
              </g>
            ))}
            {done
              ? <><From t={t} at={0.9} until={2.4}><Note x={384} y={28} at="end" color={HOT}>the outer electrons leave first</Note></From>{after.map((words, i) => <From key={words} t={t} at={3 + i * 0.9}><Note x={200} y={174 + 24 * i} color={GOOD} size={15}>{words}</Note></From>)}</>
              : <><Note x={384} y={28} at="end">{before}</Note><Note x={200} y={186} color={HOT}>How do the electrons sit in the ion?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
export const IronMoment = ({ done }) => <Boxes done={done} label="The 3d and 4s boxes of iron" atom="Fe" ion="Fe²⁺" before="Fe → Fe²⁺ + 2e⁻" rows={[{ name: "4s", n: 1, e: 2, goes: true, y: 72 }, { name: "3d", n: 5, e: 6, y: 122 }]} after={["4 single electrons", "√(4 · 6) = 4.90"]} />;
export const HalfShell = ({ done }) => <Boxes done={done} label="The 4f, 5d and 6s boxes of gadolinium" atom="Gd, Z = 64" ion="Gd³⁺" before="Gd → Gd³⁺ + 3e⁻" rows={[{ name: "6s", n: 1, e: 2, goes: true, y: 58 }, { name: "5d", n: 5, e: 1, goes: true, y: 96 }, { name: "4f", n: 7, e: 7, y: 134 }]} after={["7 single electrons are left"]} />;

/* Radii in pm: metals of group 4, and the ions M³⁺ of the lanthanoids. */
const GROUP = [["Ti", 147], ["Zr", 160], ["Hf", 159]];
const LANTHANOIDS = [106, 103, 101, 99, 98, 96, 95, 94, 92, 91, 89, 88, 87, 86, 85];
export function Twins({ done }) {
  const at = (i, r) => [172 + 15 * i, 166 - (r - 80) * 3.6];
  return (
    <Scene label="Titanium, zirconium and hafnium, with the lanthanoids before hafnium" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => {
        const seen = done ? Math.min(15, Math.floor((t - 0.4) / 0.17)) : 0;
        return (
          <>
            {GROUP.map(([name, r], i) => {
              const y = 36 + 68 * i;
              const known = done || i < 2;
              return <g key={name}><circle cx={48} cy={y} r={r * 0.185} stroke={known ? (i && done && t > 3.4 ? GOOD : INK) : HOT} strokeWidth="2.2" strokeDasharray={known && !(done && i === 2 && t < 3) ? undefined : "4 5"} fill="var(--bg-tertiary)" /><Note x={48} y={y + 5} color={INK} size={15}>{name}</Note>{(i < 2 || (done && t > 3)) && <Note x={84} y={y + 5} at="start" size={13} color={i && done && t > 3.4 ? GOOD : TEXT}>{r} pm</Note>}</g>;
            })}
            {done ? (
              <>
                <Arrow from={[160, 166]} to={[394, 166]} color={LINE} w={1.5} /><Arrow from={[160, 166]} to={[160, 40]} color={LINE} w={1.5} />
                <Note x={168} y={48} at="start" size={13}>size of M³⁺ in pm</Note><Note x={172} y={184} size={13}>La</Note><Note x={382} y={184} size={13}>Lu</Note>
                {seen > 1 && <Line d={through(LANTHANOIDS.slice(0, seen).map((r, i) => at(i, r)))} color={HOT} w={1.8} />}
                {LANTHANOIDS.slice(0, seen).map((r, i) => <Dot key={i} x={at(i, r)[0]} y={at(i, r)[1]} r={4} color={HOT} />)}
                {seen > 0 && <Note x={at(0, 106)[0] + 10} y={at(0, 106)[1] - 1} at="start" size={13} color={HOT}>106</Note>}{seen === 15 && <Note x={at(14, 85)[0] - 2} y={at(14, 85)[1] - 10} size={13} color={HOT}>85</Note>}
                <From t={t} at={3.6}><Note x={270} y={208} color={GOOD}>The shrinking makes Hf as small as Zr</Note></From>
              </>
            ) : (
              <>
                <Note x={148} y={62} at="start" size={13}>Between the rows of Zr and Hf stand</Note><Note x={148} y={80} at="start" size={13}>14 elements that fill the 4f shell:</Note>
                {range(14).map((i) => <rect key={i} x={148 + 17 * i} y="92" width="14" height="20" rx="2" stroke={LINE} strokeWidth="1.5" />)}
                <Note x={148} y={146} at="start" color={HOT}>What do they do to the size of Hf?</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

/* From the solid metal to the ion in water, in kJ/mol. 1 pixel is 20 kJ/mol. */
const METALS = [{ x: 96, name: "copper", costs: [339, 745, 1960], back: 2121 }, { x: 292, name: "zinc", costs: [130, 906, 1736], back: 2059 }];
export function CopperLadder({ done }) {
  const [ground, k] = [182, 0.05];
  return (
    <Scene label="The way from solid copper to copper ions in water, as steps of energy" seconds={done ? 5.6 : 0} height={218} done={done} later>
      {(t) => (
        <>
          <Line d={`M20 ${ground}H380`} dash w={1.4} />
          {(done ? METALS : [{ ...METALS[0], x: 170 }]).map(({ x, name, costs, back }) => {
            let sum = 0;
            const top = costs.reduce((a, b) => a + b, 0);
            const down = done ? soft(part(t, 2.6, 3.8)) : 1;
            const names = ["to gas atoms", "1st electron", "2nd electron"];
            return (
              <g key={name}>
                <Note x={x} y={204} color={INK} size={15}>{done ? name : "solid copper"}</Note>
                {costs.map((cost, i) => {
                  const from = sum;
                  sum += cost;
                  const share = done ? soft(part(t, 0.3 + 0.7 * i, 0.9 + 0.7 * i)) : 1;
                  const [y1, y2] = [ground - from * k, ground - (from + cost * share) * k];
                  return share > 0 && <g key={i}><Arrow from={[x - 24, y1]} to={[x - 24, y2]} color={HOT} w={3} /><Line d={`M${x - 34} ${y2}H${x - 14}`} color={INK} w={1.6} />{share === 1 && <Note x={x - 40} y={(y1 + y2) / 2 + 5} at="end" size={13} clear>{done ? cost : names[i]}</Note>}</g>;
                })}
                {down > 0 && <Arrow from={[x + 16, ground - top * k]} to={[x + 16, ground - (top - (done ? back : 1500) * down) * k]} color={LINE} w={3} />}
                {down === 1 && (done ? <Note x={x + 26} y={ground - (top - back / 2) * k + 5} at="start" size={13}>{back}</Note> : <><Note x={x + 28} y={66} at="start" size={13}>the ions go into water</Note><Note x={x + 28} y={90} at="start" color={HOT}>How much comes back?</Note></>)}
                {done && t > 4 && <><Line d={`M${x + 4} ${ground - (top - back) * k}H${x + 48}`} color={GOOD} w={2.4} /><Arrow from={[x + 34, ground]} to={[x + 34, ground - (top - back) * k]} color={GOOD} both w={1.8} /><Note x={x + 44} y={ground - ((top - back) * k) / 2 + 5} at="start" color={GOOD} size={15}>{top - back}</Note></>}
              </g>
            );
          })}
          {done && <Note x={200} y={20} size={13}>kJ/mol: up costs energy, down gives it back</Note>}
        </>
      )}
    </Scene>
  );
}

export const IronOre = ({ done }) => (
  <Scene label="Dichromate runs into the solution of 0.50 g of an iron ore" seconds={done ? 5.6 : 4.4} height={226} done={done}>
    {(t) => (
      <>
        <Titration t={t} used={25 * (done ? 1 : part(t, 0.3, 3.4))} full={25} most={30} over={done ? 1 : part(t, 3.35, 3.7)} below="Fe²⁺ from 0.50 g ore" above="0.020 M K₂Cr₂O₇" />
        {done ? <Lines t={t} x={210} y={36} step={26} lines={[[0.4, "25 · 0.020 = 0.50 mmol", TEXT], [1.6, "1 Cr₂O₇²⁻ needs 6 Fe²⁺", HOT], [2.8, "3.0 mmol · 56 = 168 mg", TEXT], [4.2, "168 of 500 mg = 33.6%", GOOD]]} /> : <Note x={210} y={62} at="start" color={HOT}>{t > 3.7 ? "How much is iron?" : ""}</Note>}
      </>
    )}
  </Scene>
);

/* One iodide ion gives electrons. Each permanganate ion can take three. */
export function IodideElectrons({ done }) {
  const spots = [[296, 58], [296, 146]];
  return (
    <Scene label="An iodide ion becomes iodate, and permanganate becomes manganese dioxide" seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => {
        const passed = done ? range(6).filter((i) => t > 1.1 + i * 0.5).length : 0;
        return (
          <>
            <circle cx="98" cy="102" r="34" stroke={HOT} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={98} y={107} color={INK} size={16}>{passed === 6 ? "IO₃⁻" : "I⁻"}</Note>
            <Note x={98} y={174} size={13}>I⁻ goes to IO₃⁻</Note>
            {(done ? spots : spots.slice(0, 1)).map(([x, y], k) => (
              <g key={y}>
                {(k === 0 || passed > 2) && <><circle cx={x} cy={done ? y : 102} r="32" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={x} y={(done ? y : 102) + 5} color={INK} size={15}>{passed >= 3 * k + 3 ? "MnO₂" : "MnO₄⁻"}</Note></>}
                {done && passed >= 3 * k + 3 && <Note x={x + 42} y={y + 5} at="start" color={GOOD}>took 3 e⁻</Note>}
              </g>
            ))}
            {done && range(6).map((i) => {
              const [tx, ty] = spots[Math.floor(i / 3)];
              const start = round([98, 102], 46, 75 - 30 * i);
              const [x, y] = move(t, 0.5 + i * 0.5, 1.1 + i * 0.5, start, [tx - 40, ty + 15 * ((i % 3) - 1)]);
              return <g key={i}><Dot x={x} y={y} r={6.5} color={HOT} /><Note x={x} y={y + 4.5} size={13} color="var(--bg-primary)">−</Note></g>;
            })}
            {done
              ? <From t={t} at={4.2}><Note x={98} y={36} color={HOT}>gave 6 e⁻</Note><Note x={200} y={198} color={GOOD} size={15}>6 / 3 = 2 MnO₄⁻ for one I⁻</Note></From>
              : <><Note x={296} y={174} size={13}>MnO₄⁻ goes to MnO₂</Note><Arrow from={[142, 102]} to={[252, 102]} /><Note x={197} y={90} color={HOT}>? e⁻</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* One circle is 0.10 mol. Three manganate ions give two permanganate ions and one MnO₂. */
export function FollowManganese({ done }) {
  return (
    <Scene label="0.30 mol of manganate, MnO₄²⁻, in acid" seconds={done ? 6.4 : 0} height={222} done={done} later>
      {(t) => {
        const changed = done && t > 1.2;
        return (
          <>
            {range(3).map((i) => {
              const solid = i === 2;
              const [x, y] = done ? move(t, 1.4, 2.4, [66 + 68 * i, 56], solid ? [202, 180] : [66 + 68 * i, 56]) : [66 + 68 * i, 56];
              return <g key={i}><circle cx={x} cy={y} r="29" stroke={changed ? (solid ? LINE : HOT) : INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><Note x={x} y={y + 5} color={INK}>{changed ? (solid ? "MnO₂" : "MnO₄⁻") : "MnO₄²⁻"}</Note></g>;
            })}
            <Note x={250} y={50} at="start" size={13}>one circle: 0.10 mol</Note>
            {done ? (
              <>
                <From t={t} at={2.4}><Note x={240} y={185} at="start" size={13}>filtered off</Note></From>
                {t > 2.8 && [0, 1].map((k) => <g key={k}><Arrow from={[66 + 68 * k, 90]} to={[66 + 68 * k, 114]} color={HOT} w={1.8} />{range(5).map((i) => t > 3 + 0.22 * (5 * k + i) && <g key={i}><circle cx={48 + 36 * (i % 2) + 72 * k} cy={128 + 22 * Math.floor(i / 2)} r="9" fill={GOOD} fillOpacity="0.35" stroke={GOOD} strokeWidth="1.6" /></g>)}</g>)}
                <From t={t} at={3}><Note x={250} y={88} at="start" color={HOT}>+ oxalic acid:</Note><Note x={250} y={108} at="start" color={HOT}>1 MnO₄⁻ gives 5 CO₂</Note></From>
                <From t={t} at={5.4}><Note x={250} y={140} at="start" color={GOOD} size={15}>10 · 0.10 = 1.0 mol</Note><Note x={92} y={204} color={GOOD}>10 CO₂</Note></From>
              </>
            ) : <><Note x={134} y={122} color={INK}>+ acid</Note><Note x={250} y={76} at="start" color={HOT}>What does each</Note><Note x={250} y={96} at="start" color={HOT}>circle become?</Note><Note x={200} y={176}>Then MnO₂ is filtered off and oxalic acid is added.</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

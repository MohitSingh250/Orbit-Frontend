import { Dot, Line, Note, Scene } from "../kit";
import { Formula } from "../kitChem";
import { GOOD, HOT, INK, LINE, TEXT, mix, part, range, soft } from "../math";
import { Bar, Bend, From, Solid, Step, Tube } from "./kit-chemistry-b";
import { move, ring, round } from "./shapes-chemistry-b";

/* Methanamine. Three CH₃ groups come one after another, the last one to the lone pair. */
const COMES = [0.6, 2, 3.4];
const SEATS = [[128, 54], [128, 150], [180, 102]];
export function ToTheSalt({ done }) {
  return (
    <Scene label="Methanamine and iodomethane" seconds={done ? 5.6 : 0} height={206} done={done} later>
      {(t) => {
        const n = done ? COMES.filter((s) => t > s + 0.9).length : 0;
        const methyl = SEATS.map((seat, i) => (done ? move(t, COMES[i], COMES[i] + 0.9, [262, 40 + 40 * i], seat) : [262, 40 + 40 * i]));
        const on = (i) => done && t > COMES[i] + 0.9;
        return (
          <>
            <Formula
              atoms={[[n === 3 ? "N⁺" : "N", 128, 102, INK], ["CH₃", 72, 102], ...methyl.map(([x, y], i) => ["CH₃", x, y, on(i) ? GOOD : HOT]), ...range(3).map((i) => [on(i) || (done && t > COMES[i] + 0.5) ? "I⁻" : "I", 300, 40 + 40 * i, TEXT]), ...[[128, 54], [128, 150]].map(([x, y], i) => [on(i) || (done && t > COMES[i] + 0.5) ? "" : "H", x, y])]}
              bonds={[[0, 1], ...range(3).flatMap((i) => (on(i) ? [[0, 2 + i, 1, GOOD]] : [])), ...range(3).flatMap((i) => (!done || t < COMES[i] ? [[2 + i, 5 + i]] : [])), ...[0, 1].flatMap((i) => (done && t > COMES[i] + 0.5 ? [] : [[0, 8 + i]]))]}
            />
            {!on(2) && <><Dot x={146} y={97} r={2.6} color={HOT} /><Dot x={146} y={107} r={2.6} color={HOT} /></>}
            {done ? <><Note x={352} y={94} color={GOOD} size={24}>{n}</Note><Note x={352} y={116} size={13}>mol of CH₃I</Note><From t={t} at={4.6}><Note x={200} y={196} color={GOOD}>(CH₃)₄N⁺ I⁻: one CH₃ was there already</Note></From></> : <><Note x={352} y={86} color={HOT} size={18}>?</Note><Note x={200} y={196}>When does nitrogen have four CH₃ groups?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Propanamide with bromine and NaOH: the ethyl group goes over to nitrogen and the C=O carbon leaves. */
export function CarbonLess({ done }) {
  return (
    <Scene label="Propanamide, CH₃–CH₂–CO–NH₂" seconds={done ? 5 : 0} height={202} done={done} later>
      {(t) => {
        const over = done ? soft(part(t, 0.9, 2.2)) : 0;
        const away = done ? soft(part(t, 2.5, 3.6)) : 0;
        const [x, y] = [mix(0, 60, over), mix(0, -52, over)];
        return (
          <>
            {done && t > 0.4 && t < 2.2 && <Bend from={[150, 74]} to={[238, 60]} by={12} />}
            <Formula
              atoms={[["CH₃", 80 + x, 100 + y], ["CH₂", 136 + x, 100 + y], ["NH₂", 252, 100 - 52 * over], ["C", 194 + 8 * away, 100 + 32 * away, HOT], ["O", 194 + 8 * away, 146 + 12 * away, HOT]]}
              bonds={[[0, 1], ...(over ? [] : [[1, 3]]), ...(over < 1 ? [[3, 2]] : [[1, 2, 1, GOOD]]), [3, 4, 2, HOT]]}
            />
            {!done && [1, 2, 3].map((n, i) => <Note key={n} x={[80, 136, 194][i]} y={76} size={13}>{n}</Note>)}
            {done
              ? <><From t={t} at={3.6}><Note x={232} y={154} at="start">leaves as CO₃²⁻</Note></From><From t={t} at={4}><Note x={200} y={194} color={GOOD} size={15}>ethanamine: 2 carbon atoms are left</Note></From></>
              : <><Note x={300} y={92} at="start">with Br₂</Note><Note x={300} y={112} at="start">and NaOH</Note><Note x={200} y={186} color={HOT}>Which atoms are still there in the amine?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* The four ions. Each N–H bond holds a water molecule (orange). */
const AMINES = [{ name: "NH₃", ion: "NH₄⁺", h: 4, pk: 4.75 }, { name: "(CH₃)₃N", ion: "(CH₃)₃NH⁺", h: 1, pk: 4.22 }, { name: "CH₃NH₂", ion: "CH₃NH₃⁺", h: 3, pk: 3.38 }, { name: "(CH₃)₂NH", ion: "(CH₃)₂NH₂⁺", h: 2, pk: 3.27 }];
export function AminesInWater({ done }) {
  return (
    <Scene label="Ammonia and the three methylamines in water" seconds={done ? 4.6 : 0} height={222} done={done} later>
      {(t) => AMINES.map(({ name, ion, h, pk }, k) => {
        const c = [54 + 97 * k, 62];
        const hydrogens = done ? h : h - 1;
        const seats = [45, 135, 225, 315].map((a, i) => [a, i < hydrogens]);
        const water = done ? soft(part(t, 0.4, 1.4)) : 0;
        const grown = done ? soft(part(t, 2, 3.2)) : 0;
        return (
          <g key={name}>
            <Formula size={13} atoms={[["N", ...c], ...seats.map(([a, isH], i) => [isH ? "H" : !done && i === 3 ? "" : "CH₃", ...round(c, 27, a), isH ? INK : TEXT])]} bonds={seats.flatMap((_, i) => (!done && i === 3 ? [] : [[0, i + 1]]))} />
            {!done && <><Dot x={c[0] + 10} y={c[1] + 15} r={2.5} color={HOT} /><Dot x={c[0] + 15} y={c[1] + 10} r={2.5} color={HOT} /></>}
            {done && seats.filter(([, isH]) => isH).map(([a]) => { const [x, y] = round(c, mix(70, 47, water), a); const near = round(c, 35, a); return <g key={a} opacity={water}>{water === 1 && <Line d={`M${near[0]} ${near[1]}L${x} ${y}`} color={HOT} w={1.8} dash />}<Dot x={x} y={y} r={5} color={HOT} /></g>; })}
            <Note x={c[0]} y={122} color={INK} size={13}>{done ? ion : name}</Note>
            {done && grown > 0 && <><rect x={c[0] - 18} y={196 - 24 * (5.3 - pk) * grown} width="36" height={24 * (5.3 - pk) * grown} rx="3" fill={GOOD} fillOpacity="0.35" stroke={GOOD} strokeWidth="1.5" />{grown === 1 && <Note x={c[0]} y={214} color={GOOD} size={13}>{pk.toFixed(2)}</Note>}</>}
            {done && k === 0 && <From t={t} at={1.8}><Note x={14} y={150} at="start" size={13}>strength as a base (pKb)</Note></From>}
            {!done && k === 0 && <Note x={200} y={172} color={HOT}>Each takes up H⁺. How well does water hold the ion?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Aniline in strong acid. Nitrogen takes up H⁺, and then the group sends NO₂ to the meta place. */
export function NitrationSurprise({ done }) {
  const bars = [["ortho", 2], ["meta", 47], ["para", 51]];
  return (
    <Scene label="Aniline in concentrated nitric and sulfuric acid" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const h = done ? move(t, 0.4, 1.4, [168, 28], [104, 42]) : [168, 28];
        const ion = done && t > 1.4;
        const f = ring(96, 118, { r: 32 });
        const meta = round([96, 118], 60, -30);
        const no2 = done ? move(t, 1.9, 2.9, [196, 190], [meta[0] + 6, meta[1]]) : [196, 176];
        const bound = done && t > 2.9;
        return (
          <>
            <Formula atoms={[...f.atoms, [ion ? "NH₃⁺" : "NH₂", 96, 54, ion ? HOT : INK], [bound ? "NO₂" : "NO₂⁺", ...no2, HOT]]} bonds={[...f.bonds, [0, 6], ...(bound ? [[2, 7, 1, HOT]] : [])]} />
            {!ion && <><Dot x={91} y={40} r={2.6} color={HOT} /><Dot x={101} y={40} r={2.6} color={HOT} /><Note x={h[0]} y={h[1] + 5} color={HOT}>H⁺</Note></>}
            {done
              ? <><From t={t} at={1.6}><Note x={222} y={34} at="start">–NH₃⁺ sends NO₂</Note><Note x={222} y={52} at="start">to the meta place</Note></From>{bars.map(([name, p], i) => t > 3 && <g key={name}><Note x={264} y={92 + 34 * i} at="end">{name}</Note><Bar x={274} y={87 + 34 * i} w={1.5 * p * soft(part(t, 3, 4.2))} color={i === 1 ? GOOD : LINE} words={i === 1 ? GOOD : TEXT}>{`${p}%`}</Bar></g>)}<From t={t} at={4.3}><Note x={300} y={200} color={GOOD}>close to half is meta</Note></From></>
              : <><Note x={226} y={78} at="start">In the flask:</Note><Note x={226} y={100} at="start">HNO₃ and H₂SO₄</Note><Note x={226} y={134} at="start" color={HOT}>Where does NO₂ go?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* The ring keeps its place in every step, only the group on it changes. */
const CHAIN = [["", "NO₂", 60, 74], ["P", "NH₂", 200, 74], ["Q", "N₂⁺", 340, 74], ["R", "CN", 130, 178], ["S", "COOH", 290, 178]];
export function FiveInARow({ done }) {
  const steps = [[[86, 74], [172, 74], "Sn, HCl", "then base"], [[228, 74], [312, 74], "NaNO₂, HCl", "273 K"], [[316, 98], [168, 168], "", ""], [[158, 182], [262, 182], "hot dilute", "acid"]];
  return (
    <Scene label="A chain of four reactions that starts from nitrobenzene" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => (
        <>
          {steps.map(([from, to, above, below], i) => <Step key={i} from={from} to={to} above={above} below={below} />)}
          <Note x={228} y={122} at="end" size={13} clear>CuCN, KCN</Note>
          {CHAIN.map(([letter, group, x, y], i) => {
            const at = 0.3 + i * 0.95;
            const open = i === 0 || (done && t > at);
            const f = ring(x, y, { r: 20 });
            const color = i === 4 ? GOOD : HOT;
            return (
              <g key={group}>
                <Formula {...f} />
                <Line d={`M${x} ${y - 20}v-9`} color={INK} />
                {open ? <Note x={x} y={y - 34} color={i ? color : INK} size={15}>{group}</Note> : <Note x={x} y={y - 34} color={HOT} size={16}>?</Note>}
                {letter && <Note x={x} y={y + 5} color={INK} size={15}>{letter}</Note>}
              </g>
            );
          })}
          {done && <From t={t} at={4.4}><Note x={322} y={170} at="start" color={GOOD}>benzoic</Note><Note x={322} y={190} at="start" color={GOOD}>acid</Note></From>}
        </>
      )}
    </Scene>
  );
}

/* All primary amines C₄H₁₁N. Butan-2-amine and its mirror image count as two. */
const FORMS = [
  { at: [30, 58], points: [[0, 0], [22, -13], [44, 0], [66, -13]], n: [92, 0], from: 3, name: "butan-1-amine" },
  { at: [176, 58], points: [[0, 0], [22, -13], [44, 0], [66, -13]], n: [22, -42], from: 1, kind: "wedge", name: "(R)-butan-2-amine" },
  { at: [298, 58], points: [[0, 0], [22, -13], [44, 0], [66, -13]], n: [22, -42], from: 1, kind: "dash", name: "(S)-butan-2-amine" },
  { at: [66, 156], points: [[0, 0], [22, -13], [44, 0], [22, -40]], bonds: [[0, 1], [1, 2], [1, 3]], n: [70, -13], from: 2, name: "2-methylpropan-1-amine" },
  { at: [264, 156], points: [[0, 0], [24, -13], [48, 0], [24, -40]], bonds: [[0, 1], [1, 2], [1, 3]], n: [24, 16], from: 1, name: "2-methylpropan-2-amine" },
];
export function PrimaryAmines({ done }) {
  return (
    <Scene label="Carbon skeletons with four atoms and one NH₂ group" seconds={done ? 5 : 0} height={done ? 216 : 170} done={done} later>
      {(t) => done
        ? <>
          {FORMS.map(({ at: [x, y], points, bonds, n, from, kind, name }, i) => (
            <From key={name} t={t} at={0.3 + i * 0.8}>
              <Formula size={14} atoms={[...points.map(([a, b]) => ["", x + a, y + b]), ["NH₂", x + n[0], y + n[1], HOT]]} bonds={[...(bonds ?? points.slice(1).map((_, k) => [k, k + 1])), [from, 4, kind ?? 1, HOT]]} />
              <Note x={x + 33} y={y + (i > 2 ? 40 : 28)} size={12}>{name}</Note><Note x={x - 14} y={y - 22} color={GOOD} size={16}>{i + 1}</Note>
            </From>
          ))}
          {t > 1.9 && <Line d="M271 14V70" color={GOOD} dash w={1.5} />}
        </>
        : <>
          <Formula atoms={[["", 60, 74], ["", 88, 58], ["", 116, 74], ["", 144, 58]]} bonds={[[0, 1], [1, 2], [2, 3]]} /><Formula atoms={[["", 250, 80], ["", 278, 64], ["", 306, 80], ["", 278, 32]]} bonds={[[0, 1], [1, 2], [1, 3]]} />
          <Note x={200} y={120} color={HOT} size={16}>+ NH₂</Note><Note x={200} y={152}>How many places, and which are chiral?</Note>
        </>}
    </Scene>
  );
}

/* Amounts along the chain from the amide to the dye. */
export function AmideToDye({ done }) {
  const rows = [["C₆H₅–CO–NH₂", "0.10 mol", 1, 42], ["C₆H₅–NH₂", "0.075 mol", 0.75, 98], ["C₆H₅–N=N–C₆H₄–OH", "0.060 mol", 0.6, 154]];
  return (
    <Scene label="A compound C₇H₇NO becomes an amine and then a dye" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => (
        <>
          {rows.map(([name, amount, share, y], i) => {
            const at = 0.3 + i * 1.5;
            const known = done && t > at;
            return (
              <g key={name}>
                <Note x={16} y={y - 14} at="start" color={INK} size={15}>{known ? name : ["C₇H₇NO, 12.1 g", "an amine", "an orange dye"][i]}</Note>
                <Bar x={16} y={y + 2} w={known ? 190 * mix(i ? rows[i - 1][2] : 1, share, soft(part(t, at, at + 0.8))) : [190, 0, 0][i]} color={i === 2 ? GOOD : HOT}>{known && t > at + 0.8 ? amount : ""}</Bar>
                {i < 2 && <Step from={[330, y - 4]} to={[330, y + 38]} />}
              </g>
            );
          })}
          <Note x={342} y={64} at="start">75%</Note><Note x={342} y={120} at="start">80%</Note>
          {!done && <><Note x={120} y={104} color={HOT} size={17}>?</Note><Note x={120} y={160} color={HOT} size={17}>?</Note><Note x={200} y={206}>With hot NaOH the first compound gives NH₃.</Note></>}
          {done && <From t={t} at={4.3}><Note x={16} y={202} at="start" color={GOOD} size={15}>0.060 · 198 g = 11.9 g</Note></From>}
        </>
      )}
    </Scene>
  );
}

/* The Hinsberg test with the three classes of amines: first the reagent, then KOH. */
export function Hinsberg({ done }) {
  const tubes = [["primary", "one H on N:", "it dissolves"], ["secondary", "no H on N:", "it stays solid"], ["tertiary", "no reaction", "at all"]];
  return (
    <Scene label="Three amines with benzenesulfonyl chloride and KOH" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const made = done ? part(t, 0.3, 2) : 0;
        const gone = done ? part(t, 2.8, 4) : 0;
        return (
          <>
            {done
              ? tubes.map(([name, a, b], i) => {
                const x = 74 + 126 * i;
                return (
                  <g key={name}>
                    <Tube x={x} y={136} w={40} h={96} level={0.66} color={LINE} deep={0.16} words={INK}>{name}</Tube>
                    {i < 2 && <g opacity={i === 0 ? 1 - gone : 1}><Solid x={x} y={135} w={40} h={58} r={19} share={made} n={30} color={i ? GOOD : INK} /></g>}
                    <From t={t} at={4}><Note x={x} y={180} size={13} color={i === 1 ? GOOD : TEXT}>{a}</Note><Note x={x} y={197} size={13} color={i === 1 ? GOOD : TEXT}>{b}</Note></From>
                  </g>
                );
              })
              : <><Tube x={96} y={158} w={52} h={128} level={0.62} color={LINE} deep={0.16} solid={1} grains={46} grain={HOT}>a solid in KOH</Tube><Note x={180} y={76} at="start">amine + C₆H₅SO₂Cl:</Note><Note x={180} y={98} at="start">a solid forms.</Note><Note x={180} y={132} at="start" color={HOT}>It does not dissolve in KOH.</Note></>}
            {done && <Note x={200} y={22}>{t < 2.6 ? "with C₆H₅SO₂Cl" : "then with KOH"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

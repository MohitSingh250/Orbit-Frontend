import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { Formula } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TEXT, mix, part, range, soft, through, trace } from "../math";
import { Card, From, Lines, Step } from "./kit-chemistry-b";
import { chain, join, move, ring, round } from "./shapes-chemistry-b";

/* A halide with OH⁻ behind it. `big` says which of its three groups are CH₃. `share` is how far OH⁻ has come. */
function BackAttack({ x, y, big, share, stop, name, after, color, done }) {
  const flip = stop ? 0 : soft(part(share, 0.55, 1));
  const angles = [mix(104, 76, flip), mix(262, 278, flip), mix(200, 340, flip)];
  const oh = x - mix(72, stop ? 62 : 32, soft(part(share, 0, 0.7)));
  return (
    <g>
      <Line d={`M${x} ${y}H${x + 24 + 34 * flip}`} color={INK} opacity={1 - flip} />
      {flip > 0.5 && <Line d={`M${oh + 12} ${y}H${x}`} color={INK} opacity={2 * flip - 1} />}
      {angles.map((a, i) => {
        const [gx, gy] = round([x, y], (i === 2 ? 25 : 29) + (big[i] ? 4 : 0), a);
        return <g key={i}><Line d={through([[x, y], [gx, gy]])} color={INK} w={2} /><circle cx={gx} cy={gy} r={big[i] ? 16 : 9} fill="var(--bg-tertiary)" stroke={big[i] ? INK : LINE} strokeWidth="1.6" /><Note x={gx} y={gy + 4.5} size={big[i] ? 13 : 12} color={INK}>{big[i] ? "CH₃" : "H"}</Note></g>;
      })}
      <Dot x={x} y={y} r={4} />
      <Note x={x + 36 + 34 * flip} y={y + 5} color={INK}>{flip > 0.5 ? "Br⁻" : "Br"}</Note>
      <Note x={oh} y={y + 5} color={HOT} size={15}>{flip > 0.5 ? "HO" : "OH⁻"}</Note>
      <Note x={x + 104} y={y - 26} at="end" size={13}>{name}</Note>
      {done && <Note x={x + 104} y={y + 36} at="end" color={color} size={13}>{after}</Note>}
    </g>
  );
}
const HALIDES = [
  { name: "methyl", big: [0, 0, 0], from: 0.3, to: 1.7, after: "speed 30", color: GOOD },
  { name: "primary", big: [1, 0, 0], from: 0.3, to: 3.6, after: "speed 1", color: TEXT },
  { name: "secondary", big: [1, 1, 0], from: 0.3, to: 9.4, after: "speed 0.02", color: TEXT },
  { name: "tertiary", big: [1, 1, 1], from: 0.3, to: 3, stop: true, after: "almost 0", color: BAD },
];
export function RoomForAttack({ done }) {
  return (
    <Scene label="OH⁻ behind four halides: methyl, primary, secondary and tertiary" seconds={done ? 4.6 : 0} height={222} done={done} later>
      {(t) => HALIDES.map((h, i) => <BackAttack key={h.name} {...h} x={90 + 194 * (i % 2)} y={56 + 110 * Math.floor(i / 2)} share={done ? part(t, h.from, h.to) : 0} done={done && t > 0.3} />)}
    </Scene>
  );
}

/* The ways in which one particle of each kind can meet. */
export function TwiceAsMuch({ done }) {
  const boxes = [{ x: 20, n: 1, words: "both once" }, { x: 210, n: 2, words: "both doubled" }];
  return (
    <Scene label="A small volume with one R–X and one OH⁻, and the same volume with two of each" seconds={done ? 4.4 : 0} height={206} done={done} later>
      {(t) => boxes.map(({ x, n, words }) => {
        const left = range(n).map((i) => [x + 44, n === 1 ? 82 : 52 + 60 * i]);
        const right = range(n).map((i) => [x + 126, n === 1 ? 82 : 52 + 60 * i]);
        const ways = left.flatMap((a) => right.map((b) => [a, b]));
        const seen = done ? ways.filter((_, i) => t > (n === 1 ? 0.4 : 1.2 + i * 0.6)).length : 0;
        return (
          <g key={x}>
            <rect x={x} y="20" width="170" height="124" rx="8" stroke={LINE} strokeWidth="2" />
            {ways.slice(0, seen).map(([a, b], i) => <Line key={i} d={through([[a[0] + 22, a[1]], [b[0] - 20, b[1]]])} color={GOOD} w={2} dash />)}
            {left.map(([px, py]) => <Note key={py} x={px} y={py + 5} color={INK} size={15}>R–X</Note>)}
            {right.map(([px, py]) => <Note key={py} x={px} y={py + 5} color={HOT} size={15}>OH⁻</Note>)}
            <Note x={x + 85} y={166}>{words}</Note>
            <Note x={x + 85} y={190} color={done ? GOOD : HOT} size={15}>{done ? `${seen} ${seen === 1 ? "way" : "ways"} to meet` : n === 1 ? "rate: 1" : "rate: ?"}</Note>
          </g>
        );
      })}
    </Scene>
  );
}

/* Skeletons of alkenes: points and the number of the double bond. `side` is one more CH₃ or a longer branch. */
const skeleton = (x, y, points, double, side = []) => ({
  base: y,
  atoms: points.map(([px, py]) => ["", x + px * 0.8, y + py * 0.8]),
  bonds: [...points.slice(1).map((_, i) => i + 1).filter((i) => !side.some(([, to]) => to === i)).map((i) => [i - 1, i, i - 1 === double ? 2 : 1]), ...side.map(([a, b, n]) => [a, b, n ?? 1])],
});
const ZIG = range(6).map((i) => [20 * i, i % 2 ? -12 : 0]);

const PENTENES = [
  { from: "H from carbon 1", forms: [[skeleton(158, 120, ZIG.slice(0, 5), 0), ""]] },
  { from: "H from carbon 3", forms: [[skeleton(158, 166, [[0, 12], [14, -10], [40, -10], [54, 12], [80, 12]], 1), "cis"], [skeleton(284, 166, ZIG.slice(0, 5), 1), "trans"]] },
];
const HEXENES = [
  { from: "H from CH₃", forms: [[skeleton(158, 116, [[0, 0], [20, 12], [40, 0], [60, 12], [80, 0], [100, 12], [40, -24]], -1, [[2, 6, 2]]), ""]] },
  { from: "H from carbon 2", forms: [[skeleton(158, 152, [...ZIG, [40, 24]], 1, [[2, 6]]), "E"], [skeleton(284, 152, [[0, 0], [20, -12], [40, 0], [60, -12], [40, 24], [60, 36], [80, 24]], 1, [[2, 4], [4, 5], [5, 6]]), "Z"]] },
  { from: "H from carbon 4", forms: [[skeleton(158, 199, [...ZIG, [40, 24]], 2, [[2, 6]]), "E"], [skeleton(284, 199, [[20, 36], [40, 24], [40, 0], [60, -12], [80, 0], [100, -12], [20, -12]], 2, [[2, 6]]), "Z"]] },
];
function Elimination({ label, halide, places, rows, done, after, height, before }) {
  const count = rows.flatMap((r) => r.forms).length;
  return (
    <Scene label={label} seconds={done ? 1.4 + count * 0.8 : 0} height={done ? height : before} done={done} later>
      {(t) => {
        const seen = done ? Math.floor((t - 0.2) / 0.8) : 0;
        let n = 0;
        return (
          <>
            <Formula {...halide} />
            {places.map(([x, y, words]) => <Note key={words} x={x} y={y} size={13}>{words}</Note>)}
            {!done && <Note x={200} y={before - 10} color={HOT}>Which H can leave together with Br?</Note>}
            {done && rows.map(({ from, forms }) => (
              <g key={from}>
                {seen > n && <Note x={20} y={forms[0][0].base + 5} at="start">{from}</Note>}
                {forms.map(([f, name], i) => { const x = i ? 284 : 158; n += 1; return seen >= n && <g key={name}><Formula {...f} /><Note x={x - 13} y={f.base + 3} color={GOOD} size={16}>{n}</Note>{name && <Note x={x + (f.atoms.length > 5 ? 86 : 72)} y={f.base + 5} at="start" size={13}>{name}</Note>}</g>; })}
              </g>
            ))}
            {done && <From t={t} at={0.6 + count * 0.8}><Note x={388} y={after[1]} at="end" color={GOOD} size={15}>{after[0]}</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}
const pentyl = chain("CH₃ CHBr CH₂ CH₂ CH₃", 80, 40, { gap: 60, colors: [INK, HOT] });
export const AllAlkenes = ({ done }) => <Elimination done={done} label="2-Bromopentane" halide={pentyl} places={[[80, 66, "1"], [140, 66, "2"], [200, 66, "3"]]} rows={PENTENES} height={196} before={112} after={["3 alkenes", 122]} />;
const hexyl = chain("CH₃ CH₂ C CH₂ CH₂ CH₃", 50, 46, { gap: 60 });
const TERTIARY = { atoms: [...hexyl.atoms, ["Br", 170, 14, HOT], ["CH₃", 170, 80]], bonds: [...hexyl.bonds, [2, 6, 1, HOT], [2, 7]] };
export const EveryAlkene = ({ done }) => <Elimination done={done} label="3-Bromo-3-methylhexane" halide={TERTIARY} places={[[50, 72, "1"], [110, 72, "2"], [230, 72, "4"]]} rows={HEXENES} height={238} before={130} after={["5 alkenes", 114]} />;

/* The four chlorides. Each ring on the carbon atom helps the cation, so Cl⁻ leaves earlier. */
const CHLORIDES = [
  { name: "C₆H₅CH₂Cl", sides: [270], leaves: 3.4, rings: 1 },
  { name: "(C₆H₅)₃CCl", sides: [180, 270, 0], leaves: 0.4, rings: 3 },
  { name: "C₂H₅Cl", sides: [], leaves: null, rings: 0 },
  { name: "(C₆H₅)₂CHCl", sides: [180, 0], leaves: 1.7, rings: 2 },
];
export function FallsApart({ done }) {
  return (
    <Scene label="Four chlorides with one, three, no and two benzene rings on the carbon atom" seconds={done ? 5 : 0} height={210} done={done} later>
      {(t) => CHLORIDES.map(({ name, sides, leaves, rings }, k) => {
        const c = [53 + 98 * k, 92];
        const off = done && leaves !== null ? soft(part(t, leaves, leaves + 0.9)) : 0;
        const groups = sides.map((a, i) => ring(...round(c, 29, a), { r: 13, first: 1 + 6 * i, turn: a + 180 }));
        const f = join({ atoms: [["", ...c]], bonds: sides.map((_, i) => [0, 1 + 6 * i]) }, ...groups);
        return (
          <g key={name}>
            <Formula {...f} />
            {!sides.length && <Formula atoms={[["CH₂", ...c], ["CH₃", c[0], c[1] + 44]]} bonds={[[0, 1]]} />}
            {off === 0 && <Line d={`M${c[0]} ${c[1] - (sides.length ? 0 : 11)}V${c[1] - 26}`} color={INK} />}
            <Note x={c[0]} y={c[1] - 32 - 30 * off} color={HOT}>{off > 0 ? "Cl⁻" : "Cl"}</Note>
            {off > 0.4 && <Note x={c[0] + 11} y={c[1] - 8} color={GOOD} size={16}>+</Note>}
            <Note x={c[0]} y={166} size={13} color={INK}>{name}</Note>
            {done && <From t={t} at={leaves === null ? 4.2 : leaves + 0.6}><Note x={c[0]} y={188} color={rings ? GOOD : BAD} size={13}>{rings ? ["3rd", "2nd", "1st"][rings - 1] : "hardly at all"}</Note></From>}
            {!done && k === 0 && <Note x={200} y={196} color={HOT}>Where does Cl⁻ leave most easily?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Ten molecules of the alcohol: 6 inverted, 4 with the old arrangement. Four pairs are racemic. */
export function Racemisation({ done }) {
  const start = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1];
  let [a, b] = [0, 0];
  const spots = start.map((old, i) => ({ old, from: [62 + 62 * (i % 5) + 14, 50 + 46 * Math.floor(i / 5)], to: old ? [62 + 52 * b++, 96] : [a < 4 ? 62 + 52 * a++ : 290 + 40 * (a++ - 4), 50] }));
  return (
    <Scene label="Ten molecules: six are inverted and four have the original arrangement" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => {
        const paired = done && t > 2;
        return (
          <>
            {paired && range(4).map((i) => <rect key={i} x={42 + 52 * i} y="30" width="40" height="86" rx="20" stroke={GOOD} strokeWidth="1.8" />)}
            {spots.map(({ old, from, to }, i) => {
              const [x, y] = done ? move(t, 0.5 + 0.06 * i, 1.4 + 0.06 * i, from, to) : from;
              return old ? <Ring key={i} x={x} y={y} r={11} color={INK} w={2.4} /> : <Dot key={i} x={x} y={y} r={12} color={HOT} />;
            })}
            {paired
              ? <><Note x={140} y={142} color={GOOD} size={16}>8 of 10 are racemic: 80%</Note><Note x={310} y={84} size={13}>2 of 10 are left</Note></>
              : <><Note x={200} y={142}>{done ? "" : "How many of them make a racemic mixture?"}</Note></>}
            <Dot x={74} y={180} r={8} color={HOT} /><Note x={90} y={185} at="start">inverted, 60%</Note><Ring x={224} y={180} r={7} color={INK} w={2.2} /><Note x={240} y={185} at="start">as before, 40%</Note>
          </>
        );
      }}
    </Scene>
  );
}

/* The share of the SN1 path: k₁ / (k₁ + k₂[OH⁻]) with k₂ = 4 k₁. */
export function TwoPaths({ done }) {
  const at = ([x, y]) => [226 + x * 78, 172 - y * 1.3];
  const share = (x) => 100 / (1 + 4 * x);
  return (
    <Scene label="A halide reacts by two paths, SN1 and SN2" seconds={done ? 4.6 : 0} height={222} done={done} later>
      {(t) => {
        const x = done ? soft(part(t, 0.4, 3.2)) : 1;
        const one = share(x) * 1.4;
        const color = done && x === 1 ? GOOD : HOT;
        return (
          <>
            <rect x="42" y={172 - one} width="54" height={one} fill={color} fillOpacity="0.45" stroke={color} strokeWidth="1.6" />
            <rect x="42" y="32" width="54" height={140 - one} fill={LINE} fillOpacity="0.2" stroke={LINE} strokeWidth="1.6" />
            <Note x={106} y={172 - one / 2 + 5} at="start" color={color}>SN1: {Math.round(share(x))}%</Note>{one < 118 && <Note x={106} y={32 + (140 - one) / 2 + 5} at="start">SN2: {100 - Math.round(share(x))}%</Note>}
            <Note x={69} y={196} size={13}>all of the halide</Note>
            {done ? (
              <>
                <Arrow from={[226, 172]} to={[392, 172]} color={LINE} w={1.5} /><Arrow from={[226, 172]} to={[226, 26]} color={LINE} w={1.5} />
                <Note x={392} y={212} at="end" size={13}>[OH⁻] in mol/L</Note><Note x={234} y={34} at="start" size={13}>% by SN1</Note>
                <Line d={through(trace((v) => at([v, share(v)]), 0.0, 2, 70))} color={INK} />
                <Line d={`M226 ${at([0, 20])[1]}H${at([1, 20])[0]}V172`} dash w={1.4} /><Note x={232} y={at([0, 20])[1] - 6} at="start" size={13} clear>20</Note>
                <Line d={`M${at([1, 0])[0]} 168v8`} w={1.6} /><Note x={at([1, 0])[0]} y={192} size={13} color={x === 1 ? GOOD : TEXT}>1.0</Note>
                <Dot x={at([x, 0])[0]} y={at([0, share(x)])[1]} r={5.5} color={color} />
              </>
            ) : <><Note x={226} y={66} at="start" color={INK}>rate by SN1: k₁[RX]</Note><Note x={226} y={94} at="start" color={INK}>rate by SN2: k₂[RX][OH⁻]</Note><Note x={226} y={132} at="start" color={HOT}>Which [OH⁻] gives</Note><Note x={226} y={150} at="start" color={HOT}>this share?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* (R)-2-Bromooctane. OH⁻ comes from the back and the three other groups turn over like an umbrella. */
export function Umbrella({ done }) {
  const c = [196, 100];
  return (
    <Scene label="OH⁻ behind (R)-2-bromooctane" seconds={done ? 4.6 : 0} height={208} done={done} later>
      {(t) => {
        const flip = done ? soft(part(t, 1.2, 2.6)) : 0;
        const near = done ? soft(part(t, 0.3, 1.9)) : 0;
        const [ch3, hexyl2, h] = [mix(112, 68, flip), mix(236, 304, flip), mix(196, 344, flip)];
        const oh = c[0] - mix(130, 54, near);
        const br = c[0] + 54 + 74 * soft(part(t, 1.4, 2.8)) * (done ? 1 : 0);
        return (
          <>
            <Formula
              atoms={[["C", ...c], ["CH₃", ...round(c, 50, ch3)], ["C₆H₁₃", ...round(c, 56, hexyl2)], ["H", ...round(c, 48, h)], [flip === 1 ? "Br⁻" : "Br", br, c[1], INK], [flip === 1 ? "HO" : "OH⁻", oh, c[1], HOT]]}
              bonds={[[0, 1], [0, 2, "wedge"], [0, 3, "dash"], ...(flip < 0.5 ? [[0, 4]] : []), ...(flip > 0.5 ? [[5, 0, 1, HOT]] : [])]}
            />
            {flip === 0 && <Note x={318} y={52} color={INK} size={16}>(R)</Note>}
            {!done && <><Arrow from={[oh + 20, 124]} to={[oh + 54, 124]} /><Note x={200} y={200} color={HOT}>What happens to the other three groups?</Note></>}
            {flip === 1 && <Note x={318} y={52} color={GOOD} size={16}>(S)</Note>}
            {done && <From t={t} at={3}><Note x={200} y={200} color={GOOD}>The attack from the back turns them over</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* From X to Z. The bromine ends on another carbon atom. */
export function OneAlkene({ done }) {
  const x0 = { atoms: [["Br", 30, 76, HOT], ["", 54, 62], ["", 76, 76], ["", 98, 62], ["", 120, 76], ["", 76, 102]], bonds: [[0, 1, 1, HOT], [1, 2], [2, 3], [3, 4], [2, 5]] };
  const y0 = { atoms: [["", 178, 62], ["", 200, 76], ["", 222, 62], ["", 244, 76], ["", 200, 102]], bonds: [[0, 1, 2, HOT], [1, 2], [2, 3], [1, 4]] };
  const z0 = { atoms: [["", 302, 62], ["", 324, 76], ["", 346, 62], ["", 368, 76], ["", 310, 102], ["Br", 342, 102, GOOD]], bonds: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5, 1, GOOD]] };
  return (
    <Scene label="A chiral halide X gives one alkene Y, and Y gives Z with HBr" seconds={done ? 5 : 0} height={200} done={done} later>
      {(t) => (
        <>
          {[["X", 76, x0, 0.3], ["Y", 210, y0, 1.7], ["Z", 334, z0, 3.1]].map(([name, x, f, at]) => (
            <g key={name}>
              <Note x={x} y={26} color={name === "Z" ? HOT : INK} size={16}>{name}</Note>
              {done ? <From t={t} at={at}><Formula {...f} /></From> : <Card x={x} y={78} w={92} h={40} words={name === "X" ? INK : HOT}>{name === "X" ? "C₅H₁₁Br" : "?"}</Card>}
            </g>
          ))}
          <Step from={[92, 21]} to={[194, 21]} below="strong base" /><Step from={[226, 21]} to={[318, 21]} below="HBr" />
          {done
            ? <><Lines t={t} x={76} y={130} step={18} at="middle" size={13} lines={[[0.6, "chiral, only one", TEXT], [0.6, "H beside CH₂Br", TEXT]]} /><Lines t={t} x={210} y={130} step={18} at="middle" size={13} lines={[[2, "no cis or trans", TEXT]]} /><Lines t={t} x={334} y={130} step={18} at="middle" size={13} lines={[[3.4, "Br on the", TEXT], [3.4, "tertiary carbon", TEXT]]} /><From t={t} at={4}><Note x={200} y={184} color={GOOD} size={15}>Z = 2-bromo-2-methylbutane</Note></From></>
            : <><Note x={76} y={118} size={13}>chiral</Note><Note x={210} y={118} size={13}>the only alkene</Note><Line d="M20 140H380" color={SOFT} /><Note x={200} y={170}>Which X has only one H that can leave?</Note></>}
        </>
      )}
    </Scene>
  );
}

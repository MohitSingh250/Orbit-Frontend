import { Dot, Line, Note, Scene } from "../kit";
import { Formula } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, TEXT, mix, part, rad, range, soft } from "../math";
import { Card, From, Lines } from "./kit-chemistry-b";
import { chain, join, move, ring, round } from "./shapes-chemistry-b";

/* C₆H₁₄, bent round so that its ends can meet. Each pair of hydrogen atoms that leaves makes room for one more bond. */
const HEX = range(6).map((i) => round([112, 112], 50, 120 + 60 * i));
const HYDROGENS = [
  ...HEX.flatMap((c, i) => [-1, 1].map((side) => ({ at: round(c, 24, 120 + 60 * i + side * 27), pair: (side > 0) === (i % 2 === 0) && i < 6 ? Math.floor(i / 2) : null }))),
  { at: [HEX[0][0] + 17, HEX[0][1]], pair: 3 }, { at: [HEX[5][0] - 17, HEX[5][1]], pair: 3 },
];
const LEAVE = [0.6, 1.7, 2.8, 3.9];
export function RingsAndDoubleBonds({ done }) {
  return (
    <Scene label="The open chain C₆H₁₄ and the formula C₆H₆" seconds={done ? 5.6 : 0} height={222} done={done} later>
      {(t) => {
        const gone = LEAVE.map((s) => (done ? part(t, s, s + 0.7) : 0));
        const bonds = [...range(5).map((i) => [i, i + 1, i % 2 === 0 && gone[i / 2] === 1 ? 2 : 1, i % 2 === 0 && gone[i / 2] === 1 ? GOOD : INK]), ...(gone[3] === 1 ? [[5, 0, 1, GOOD]] : [])];
        return (
          <>
            {HYDROGENS.map(({ at, pair }, i) => {
              const s = pair === null ? 0 : gone[pair];
              const [x, y] = round(at, 26 * s, 90);
              const near = HEX.reduce((a, b) => (Math.hypot(a[0] - at[0], a[1] - at[1]) < Math.hypot(b[0] - at[0], b[1] - at[1]) ? a : b));
              return s < 1 && <g key={i} opacity={1 - s}>{s === 0 && <Line d={`M${mix(near[0], at[0], 0.36)} ${mix(near[1], at[1], 0.36)}L${mix(near[0], at[0], 0.66)} ${mix(near[1], at[1], 0.66)}`} w={1.5} />}<Note x={x} y={y + 4.5} size={13} color={s ? HOT : TEXT}>H</Note></g>;
            })}
            <Formula atoms={HEX.map(([x, y]) => ["C", x, y])} bonds={bonds} />
            <Note x={112} y={216} size={13}>{done && gone[3] === 1 ? "C₆H₆" : done && gone[0] ? `C₆H${["₁₄", "₁₂", "₁₀", "₈"][gone.filter((g) => g === 1).length]}` : "C₆H₁₄, an open chain"}</Note>
            {done
              ? <><Lines t={t} x={232} y={58} step={26} lines={[[1.3, "− H₂: 1st C=C", TEXT], [2.4, "− H₂: 2nd C=C", TEXT], [3.5, "− H₂: 3rd C=C", TEXT], [4.6, "− H₂: the ring closes", TEXT]]} /><From t={t} at={5}><Note x={232} y={172} at="start" color={GOOD} size={16}>4 in all</Note></From></>
              : <><Note x={232} y={92} at="start" color={INK} size={16}>C₆H₆</Note><Note x={232} y={118} at="start">has far less hydrogen.</Note><Note x={232} y={142} at="start" color={HOT}>What takes its place?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Name = ({ y, n, children }) => <><Note x={222} y={y} color={GOOD} size={17}>{n}</Note><Note x={240} y={y} at="start">{children}</Note></>;
/* Five carbon atoms: the last one leaves the end of the chain and sits down in the middle. */
export function ChainsOfFive({ done }) {
  const x = (i) => 34 + 38 * i;
  return (
    <Scene label="A chain of five carbon atoms" seconds={done ? 5 : 0} height={done ? 226 : 130} done={done} later>
      {(t) => {
        const [a, b] = [part(t, 0.6, 1), part(t, 2.6, 3)];
        const fifth = move(t, 1, 2, [x(4), 98], [x(1), 60]);
        const fourth = move(t, 3, 4, [x(3), 178], [x(1), 214]);
        return (
          <>
            <Formula atoms={range(5).map((i) => ["C", x(i), 26 + (done ? 0 : 34)])} bonds={range(4).map((i) => [i, i + 1])} />
            {!done && <Note x={34} y={104} at="start" color={HOT}>Which other skeletons are there?</Note>}
            {!done && <Note x={x(4) + 34} y={65} at="start">C₅H₁₂</Note>}
            {done && <Name y={31} n="1">pentane</Name>}
            {a > 0 && done && <g opacity={a}><Formula atoms={[...range(4).map((i) => ["C", x(i), 98]), ["C", ...fifth, HOT]]} bonds={[[0, 1], [1, 2], [2, 3], ...(t > 1.9 ? [[1, 4]] : t < 1.1 ? [[3, 4]] : [])]} /></g>}
            {done && <From t={t} at={2}><Name y={103} n="2">2-methylbutane</Name></From>}
            {b > 0 && done && <g opacity={b}><Formula atoms={[...range(3).map((i) => ["C", x(i), 178]), ["C", x(1), 142, HOT], ["C", ...fourth, HOT]]} bonds={[[0, 1], [1, 2], [1, 3], ...(t > 3.9 ? [[1, 4]] : t < 3.1 ? [[2, 4]] : [])]} /></g>}
            {done && <From t={t} at={4}><Name y={183} n="3">2,2-dimethylpropane</Name></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* Four cations. `share` lists the atoms that carry a part of the charge, as resonance structures show it. */
const ALLYL = { atoms: [["", 158, 62], ["", 190, 44], ["", 222, 62]], bonds: [[0, 1, 2], [1, 2]] };
const BUTYL = { atoms: [["", 62, 46], ...[90, 210, 330].map((a) => ["", ...round([62, 46], 30, a)])], bonds: [[0, 1], [0, 2], [0, 3]] };
const BENZYL = join({ atoms: [["", 172, 142]], bonds: [[0, 1]] }, ring(112, 142, { r: 28, first: 1, turn: 0 }));
const TRITYL = join(
  { atoms: [["", 314, 108]], bonds: [[0, 1], [0, 7], [0, 13]] },
  ...[90, 210, 330].map((a, i) => ring(...round([314, 108], 54, a), { r: 24, first: 1 + 6 * i, turn: a + 180 })),
);
const IONS = [
  { f: BUTYL, share: [0], plus: [76, 36], name: "(CH₃)₃C⁺", at: [62, 88], after: "1 atom" },
  { f: ALLYL, share: [0, 2], plus: [234, 58], name: "CH₂=CH–CH₂⁺", at: [190, 88], after: "2 atoms" },
  { f: BENZYL, share: [0, 2, 4, 6], plus: [185, 138], name: "C₆H₅CH₂⁺", at: [128, 198], after: "4 atoms" },
  { f: TRITYL, share: [0, ...[1, 7, 13].flatMap((i) => [i + 1, i + 3, i + 5])], plus: [330, 102], name: "(C₆H₅)₃C⁺", at: [314, 186], after: "10 atoms" },
];
export function StableCation({ done }) {
  return (
    <Scene label="The four cations: tertiary butyl, allyl, benzyl and triphenylmethyl" seconds={done ? 4.6 : 0} height={224} done={done} later>
      {(t) => IONS.map(({ f, share, plus, name, at, after }, k) => {
        const best = k === 3;
        const seen = done ? share.filter((_, i) => t > 0.4 + i * 0.36) : [];
        return (
          <g key={name}>
            {seen.map((i) => <circle key={i} cx={f.atoms[i][1]} cy={f.atoms[i][2]} r={13 - share.length * 0.4} fill={best ? GOOD : HOT} fillOpacity={0.3} />)}
            <Formula {...f} />
            {!seen.length && <Note x={plus[0]} y={plus[1]} color={HOT} size={17}>+</Note>}
            {seen.map((i) => <Note key={i} x={f.atoms[i][1]} y={f.atoms[i][2] + 5} color={best ? GOOD : HOT} size={15} clear>+</Note>)}
            <Note x={at[0]} y={at[1]} size={13}>{name}</Note>
            {done && <From t={t} at={0.4 + share.length * 0.36}><Note x={at[0]} y={at[1] + 18} color={best ? GOOD : TEXT}>{`+ on ${after}`}</Note></From>}
          </g>
        );
      })}
    </Scene>
  );
}

/* 2,3-Dichlorobutane in Fischer projection. `left` says for both centres if Cl is on the left. */
const fischer = (x, y, left, turn = 0) => {
  const size = 1 - 0.28 * Math.sin(rad(turn)); // It gets narrower while it turns, so it does not touch its neighbour
  const [c, s] = [size * Math.cos(rad(turn)), size * Math.sin(rad(turn))];
  const spots = [["CH₃", 0, -62], ["", 0, -20], ["", 0, 20], ["CH₃", 0, 62], ...left.flatMap((l, i) => [["Cl", l ? -30 : 30, i ? 20 : -20, HOT], ["H", l ? 28 : -28, i ? 20 : -20]])];
  return { atoms: spots.map(([w, dx, dy, color]) => [w, x + dx * c - dy * s, y + dx * s + dy * c, color]), bonds: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [2, 6], [2, 7]] };
};
export function AlikeCentres({ done }) {
  return (
    <Scene label="The four ways to put Cl and H on the two centres of 2,3-dichlorobutane" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const turned = 180 * soft(part(t, 0.5, 2.2));
        const over = soft(part(t, 2.5, 3.6));
        const same = done && t > 3.6;
        return (
          <>
            {[["R, R", [true, false]], ["S, S", [false, true]], ["R, S", [true, true]]].map(([name, left], i) => (
              <g key={name}><Formula {...fischer(48 + i * 91, 84, left)} size={14} /><Note x={48 + i * 91} y={174} color={INK}>{name}</Note></g>
            ))}
            {!same && <Formula {...fischer(322 - 92 * over, 84, [false, false], done ? turned : 0)} size={14} />}
            <Note x={336} y={174} color={same ? TEXT : INK}>{same ? "" : "S, R"}</Note>
            {same && <><Note x={336} y={80} color={BAD}>S, R is</Note><Note x={336} y={98} color={BAD}>the same as</Note><Note x={336} y={116} color={BAD}>R, S</Note></>}
            {!done && <Note x={200} y={204} color={HOT}>Are they four different molecules?</Note>}
            {same && <><Note x={94} y={204} color={GOOD}>two mirror images</Note><Note x={230} y={204} color={GOOD}>meso</Note><Note x={336} y={204} color={GOOD} size={15}>3 in all</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Four rings. The π electrons run round where the ring is flat and their number fits. */
const RINGS = [
  { n: 5, doubles: [0, 2], sign: "−", name: "C₅H₅⁻", count: 6 },
  { n: 7, doubles: [0, 2, 4], sign: "+", name: "C₇H₇⁺", count: 6 },
  { n: 6, doubles: [0, 2, 4], names: { 3: "N" }, name: "C₅H₅N", count: 6 },
  { n: 8, doubles: [0, 2, 4, 6], name: "C₈H₈", count: 8 },
];
export function OddRing({ done }) {
  return (
    <Scene label="The rings of C₅H₅⁻, C₇H₇⁺, pyridine and cyclooctatetraene" seconds={done ? 6 : 0} height={176} done={done} later>
      {(t) => RINGS.map(({ n, doubles, names, sign, name, count }, k) => {
        const x = 54 + k * 97;
        const odd = k === 3;
        const f = ring(x, 62, { n, doubles, names, r: 35, turn: n === 8 ? 67.5 : 90 });
        return (
          <g key={name}>
            <Formula {...f} />
            {!done && sign && <Note x={x} y={68} color={HOT} size={18}>{sign}</Note>}
            {done && range(count).map((i) => {
              const at = odd ? 45 - 90 * Math.floor(i / 2) + (i % 2 ? 9 : -9) : (360 / count) * i - 90 * t * 0.67;
              const [ex, ey] = round([x, 62], 19, at);
              return <Dot key={i} x={ex} y={ey} r={3.6} color={odd ? BAD : GOOD} />;
            })}
            <Note x={x} y={124} color={INK}>{name}</Note>
            {done ? <><Note x={x} y={146} color={odd ? BAD : GOOD}>{count} π electrons</Note><Note x={x} y={166} color={odd ? BAD : GOOD}>{odd ? "not flat" : "4 · 1 + 2"}</Note></> : <Note x={x} y={148} size={13}>π electrons: ?</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

/* Methylcyclohexane from above. Chlorine visits the places one after another. */
const SPOTS = range(6).map((i) => round([130, 118], 44, 90 - 60 * i));
const OUT = range(6).map((i) => round([130, 118], 70, 90 - 60 * i));
const VISITS = [[166, 24], [168, 62], OUT[1], OUT[2], OUT[3], OUT[4], OUT[5]];
export function EveryPlace({ done }) {
  const counts = [["on CH₃", 1, [150, 28]], ["on carbon 1", 1, [152, 66]], ["on carbon 2", 4, OUT[1]], ["on carbon 3", 4, OUT[2]], ["on carbon 4", 2, OUT[3]]];
  return (
    <Scene label="Methylcyclohexane with its ring atoms 1 to 6" seconds={done ? 5 : 5.6} height={224} done={done}>
      {(t) => {
        const at = Math.min(6, Math.floor(t / 0.8));
        return (
          <>
            {done && <Line d="M130 6V15M130 98V138M130 168V216" color={GOOD} dash w={1.8} />}
            <Formula atoms={[...SPOTS.map(([x, y]) => ["", x, y]), ["CH₃", 130, 28]]} bonds={[...range(6).map((i) => [i, (i + 1) % 6]), [0, 6]]} />
            {SPOTS.map((_, i) => { const [x, y] = round([130, 118], 29, 90 - 60 * i); return <Note key={i} x={x} y={y + 4.5} size={13} clear>{i + 1}</Note>; })}
            {done
              ? <>
                {counts.map(([words, n], i) => <From key={words} t={t} at={0.3 + i * 0.75}><Note x={236} y={48 + i * 26} at="start">{words}</Note><Note x={366} y={48 + i * 26} color={GOOD} size={16}>{n}</Note></From>)}
                <From t={t} at={4.2}><Line d="M236 164H380" w={1.4} /><Note x={236} y={186} at="start" color={GOOD} size={15}>products</Note><Note x={366} y={186} color={GOOD} size={16}>12</Note><Note x={144} y={220} at="start" size={13}>mirror plane</Note></From>
              </>
              : <><Note x={VISITS[at][0]} y={VISITS[at][1] + 5} color={HOT} size={16}>Cl</Note><Note x={236} y={106} at="start">One H becomes Cl.</Note><Note x={236} y={130} at="start" color={HOT}>How many products?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* 2-Methylbut-2-ene with all of its hydrogen atoms. */
const CARBONS = [[160, 108], [218, 108], [128, 58], [128, 158], [250, 58]];
const METHYLS = [[2, 122], [3, 238], [4, 58]].flatMap(([c, out]) => [-72, 0, 72].map((d) => round(CARBONS[c], 28, out + d)));
export function CountingHydrogen({ done }) {
  return (
    <Scene label="2-Methylbut-2-ene with all its hydrogen atoms" seconds={done ? 4.4 : 0} height={216} done={done} later>
      {(t) => {
        const lit = done ? Math.min(9, Math.floor(part(t, 0.3, 3.7) * 9)) : 0;
        return (
          <>
            <Formula
              atoms={[...CARBONS.map(([x, y]) => ["C", x, y]), ...METHYLS.map(([x, y], i) => ["H", x, y, i < lit ? GOOD : TEXT]), ["H", 246, 152, TEXT]]}
              bonds={[[0, 1, 2, HOT], [0, 2], [0, 3], [1, 4], ...METHYLS.map((_, i) => [2 + Math.floor(i / 3), 5 + i, 1, i < lit ? GOOD : LINE]), [1, 14, 1, LINE]]}
            />
            {done ? <><Note x={318} y={104} color={GOOD} size={26}>{lit}</Note><From t={t} at={3.8}><Note x={266} y={170} at="start" size={13}>This H sits on C=C</Note><Note x={266} y={188} at="start" size={13}>and does not count.</Note></From></> : <Note x={190} y={210} color={HOT}>Which H atoms take part?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* A table of all arrangements of CH₃–CHBr–CH=CH–CHBr–CH₃. */
export function DoubleBondAndCentres({ done }) {
  const columns = [["R, R", 150], ["S, S", 226], ["R, S", 302]];
  const f = chain("CH₃ CHBr CH CH CHBr CH₃", 50, 30, { gap: 60, orders: [1, 1, 2, 1, 1], colors: [INK, HOT, INK, INK, HOT, INK] });
  return (
    <Scene label="2,5-Dibromohex-3-ene with its double bond and its two stereocentres" seconds={done ? 5 : 0} height={done ? 220 : 120} done={done} later>
      {(t) => (
        <>
          <Formula {...f} />
          <Note x={110} y={62} color={HOT} size={13}>R or S</Note><Note x={200} y={62} size={13}>cis or trans</Note><Note x={290} y={62} color={HOT} size={13}>R or S</Note>
          {!done && <Note x={200} y={102}>Read it from the left and from the right.</Note>}
          {done && (
            <>
              {columns.map(([name, x], i) => <From key={name} t={t} at={0.3 + i * 0.3}><Note x={x} y={100} color={INK}>{name}</Note></From>)}
              {["cis", "trans"].map((name, row) => <g key={name}><Note x={100} y={134 + row * 36} at="end" color={INK}>{name}</Note>{columns.map(([, x], i) => <From key={x} t={t} at={1.3 + (row * 3 + i) * 0.4}><Card x={x} y={129 + row * 36} w={60} h={26} color={GOOD} words={GOOD}>{row * 3 + i + 1}</Card></From>)}</g>)}
              <From t={t} at={4}><Note x={200} y={212} color={GOOD}>S, R read from the other end is R, S again</Note></From>
            </>
          )}
        </>
      )}
    </Scene>
  );
}

import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { Formula } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TEXT, mix, part, range, rad, soft, through, trace } from "../math";
import { Bar, From } from "./kit-chemistry-b";
import { dice, move } from "./shapes-chemistry-b";

/* Five amino acids join one after another. Each link sets one molecule of water free. */
export function LinksInAChain({ done }) {
  return (
    <Scene label="Five amino acids in a row" seconds={done ? 5 : 0} height={176} done={done} later>
      {(t) => (
        <>
          {range(4).map((i) => {
            const at = 0.5 + i;
            const x = 40 + 80 * i;
            if (!done || t < at) return !done && <Note key={i} x={x + 40} y={93} color={HOT} size={16}>?</Note>;
            const [wx, wy] = move(t, at, at + 0.9, [x + 40, 84], [x + 40, 34]);
            return (
              <g key={i}>
                <Line d={`M${x + 22} 88H${x + 58}`} color={GOOD} w={2.6} />
                <Note x={wx} y={wy} size={13}>H₂O</Note>
                {t > at + 0.5 && <><Note x={x + 40} y={116} color={INK} size={13}>CO–NH</Note><Note x={x + 40} y={134} color={GOOD} size={17}>{i + 1}</Note></>}
              </g>
            );
          })}
          {range(5).map((i) => <g key={i}><Ring x={40 + 80 * i} y={88} r={21} color={INK} /><Note x={40 + 80 * i} y={93} color={INK} size={15}>{i + 1}</Note></g>)}
          <Note x={200} y={166} color={done ? GOOD : TEXT}>{done ? (t > 4.4 ? "4 peptide bonds" : "") : "5 amino acids. How many links?"}</Note>
        </>
      )}
    </Scene>
  );
}

/* The mean charge of glycine at each pH, from its two pKₐ values. */
const charge = (pH) => {
  const [a, b] = [10 ** (2.34 - pH), 10 ** (pH - 9.6)];
  return (a - b) / (1 + a + b);
};
export function NoCharge({ done }) {
  const at = ([pH, q]) => [44 + pH * 24, 108 - 40 * q];
  return (
    <Scene label="Glycine from low to high pH, with its two steps at 2.34 and 9.60" seconds={done ? 4.6 : 0} height={206} done={done} later>
      {(t) => {
        const pH = mix(0, 5.97, soft(part(t, 0.5, 3.2)));
        const there = done && pH > 5.96;
        return (
          <>
            <Note x={62} y={24} size={13} color={INK}>⁺H₃N–CH₂–COOH</Note><Note x={194} y={24} size={13} color={INK}>⁺H₃N–CH₂–COO⁻</Note><Note x={330} y={24} size={13} color={INK}>H₂N–CH₂–COO⁻</Note>
            <Note x={62} y={44} size={13}>charge +1</Note><Note x={194} y={44} size={13}>charge 0</Note><Note x={330} y={44} size={13}>charge −1</Note>
            <Arrow from={[44, 160]} to={[388, 160]} color={LINE} w={1.6} /><Note x={390} y={180} at="end">pH</Note>
            {[[2.34, "2.34"], [9.6, "9.60"]].map(([v, words]) => <g key={words}><Line d={`M${at([v, 0])[0]} 60V164`} dash w={1.4} /><Note x={at([v, 0])[0]} y={180}>{words}</Note></g>)}
            {done ? (
              <>
                <Line d="M44 108H380" w={1.2} color={SOFT} /><Note x={34} y={113}>0</Note><Note x={30} y={73}>+1</Note><Note x={30} y={153}>−1</Note>
                <Line d={through(trace((v) => at([v, charge(v)]), 0, 14, 110))} color={INK} w={2.4} />
                <Dot x={at([pH, 0])[0]} y={at([0, charge(pH)])[1]} r={6} color={there ? GOOD : HOT} />
                {there && <><Line d={`M${at([5.97, 0])[0]} 116V164`} color={GOOD} w={1.8} /><Note x={at([5.97, 0])[0]} y={180} color={GOOD} size={15}>5.97</Note><Note x={at([5.97, 0])[0]} y={200} color={GOOD} size={13}>half way between both steps</Note></>}
              </>
            ) : <Note x={188} y={116} color={HOT} clear>Where is the charge 0?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Ten pairs of bases. Six of them are A with T, four are G with C. */
const TOP = "AGTACTGACT".split("");
const PARTNER = { A: "T", T: "A", G: "C", C: "G" };
export function BasePairs({ done }) {
  const x = (i) => 38 + 36 * i;
  return (
    <Scene label="A piece of double-stranded DNA: 30% of the bases are adenine" seconds={done ? 5.4 : 0} height={218} done={done} later>
      {(t) => {
        const show = (base) => done && t > { A: 0.3, T: 1.2, G: 2.8, C: 2.8 }[base];
        const shares = [["A", 30, true, HOT], ["T", 30, show("T") && t > 1.8, HOT], ["G", 20, show("G") && t > 3.6, LINE], ["C", 20, show("C") && t > 3.6, GOOD]];
        const letter = (base, i, y) => show(base) && <Note x={x(i)} y={y} color={base === "C" ? GOOD : "AT".includes(base) ? HOT : TEXT} size={16}>{base}</Note>;
        return (
          <>
            <Line d="M16 24H384" color={INK} w={4} /><Line d="M16 104H384" color={INK} w={4} />
            {TOP.map((base, i) => (
              <g key={i}>
                <Line d={`M${x(i)} 28V34M${x(i)} 94V100`} w={2.4} />
                {done ? <>{letter(base, i, 51)}{letter(PARTNER[base], i, 89)}{show(base) && show(PARTNER[base]) && <Line d={`M${x(i)} 57V71`} dash w={1.8} />}</> : <Line d={`M${x(i)} 34V94`} w={2.4} />}
              </g>
            ))}
            {shares.map(([base, percent, known, color], i) => (
              <g key={base}><Note x={58} y={139 + 24 * i} at="end" color={INK} size={15}>{base}</Note>{known ? <Bar x={70} y={134 + 24 * i} w={percent * 6} color={color} words={color === LINE ? TEXT : color}>{`${percent}%`}</Bar> : <Note x={78} y={139 + 24 * i} color={HOT} size={15}>?</Note>}</g>
            ))}
            {done && <From t={t} at={1.8} until={3}><Note x={384} y={190} at="end">A and T: 60%, so 40% is left</Note></From>}
            {done && <From t={t} at={4.2}><Note x={384} y={198} at="end" color={GOOD}>half of 40%</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* Glucose as a ring. It opens at carbon 1 and closes again with –OH on the other side. */
const SUGAR = [[246, 100], [204, 142], [122, 142], [80, 100], [118, 62], [204, 62]];
export function TwoAnomers({ done }) {
  return (
    <Scene label="The ring of α-D-glucose with its carbon atoms 1 to 6" seconds={done ? 5.4 : 0} height={214} done={done} later>
      {(t) => {
        const open = done && t > 1 && t < 2.8;
        const beta = done && t >= 2.8;
        const oh = done ? (t < 1 ? [246, 136] : t < 2.8 ? move(t, 1, 1.8, [246, 136], [284, 100]) : move(t, 2.8, 3.6, [284, 100], [246, 64])) : [246, 136];
        const numbers = [[230, 104], [196, 130], [130, 130], [96, 104], [126, 78]];
        return (
          <>
            <Formula
              atoms={[...SUGAR.map(([x, y], i) => [i < 5 ? "" : open ? "OH" : "O", x, y]), ["OH", 204, 176], ["OH", 122, 110], ["OH", 80, 134], ["CH₂OH", 118, 28], [open ? "O" : "OH", ...oh, done ? (beta ? GOOD : HOT) : INK]]}
              bonds={[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], ...(open ? [] : [[5, 0]]), [1, 6], [2, 7], [3, 8], [4, 9], [0, 10, open ? 2 : 1, done ? (beta ? GOOD : HOT) : INK]]}
            />
            {numbers.map(([x, y], i) => <Note key={i} x={x} y={y + 4} size={12}>{i + 1}</Note>)}
            <Note x={330} y={44} color={beta ? GOOD : INK} size={22}>{open ? "" : beta ? "β" : "α"}</Note>
            {!done && <><Note x={330} y={104} color={HOT} size={22}>β = ?</Note><Note x={200} y={206}>Which part of the ring is different in the β form?</Note></>}
            {done && <><From t={t} at={1.1} until={2.5}><Note x={330} y={140}>the ring opens</Note></From><From t={t} at={3.7}><Note x={290} y={140} at="start" color={GOOD}>–OH up: β</Note><Note x={200} y={206} color={GOOD}>Only carbon 1 has changed</Note></From></>}
          </>
        );
      }}
    </Scene>
  );
}

/* All orders of three amino acids. The end with –NH₂ is on the left. */
const ORDERS = [["Gly", "Ala", "Val"], ["Gly", "Val", "Ala"], ["Ala", "Gly", "Val"], ["Ala", "Val", "Gly"], ["Val", "Gly", "Ala"], ["Val", "Ala", "Gly"]];
const TINT = { Gly: HOT, Ala: INK, Val: LINE };
const Peptide = ({ x, y, names }) => names.map((name, i) => (
  <g key={i}>
    {i > 0 && <Line d={`M${x + 48 * i - 30} ${y}h12`} w={2} />}
    <circle cx={x + 48 * i} cy={y} r="17" stroke={name ? TINT[name] : LINE} strokeWidth="2" strokeDasharray={name ? undefined : "4 5"} /><Note x={x + 48 * i} y={y + 4.5} size={12} color={name ? INK : HOT}>{name || "?"}</Note>
  </g>
));
export function Tripeptides({ done }) {
  return (
    <Scene label="Three places in a peptide for glycine, alanine and valine" seconds={done ? 4.4 : 0} height={done ? 200 : 160} done={done} later>
      {(t) => done
        ? <>
          {ORDERS.map((names, i) => { const [x, y] = [60 + 190 * (i % 2), 32 + 52 * Math.floor(i / 2)]; return <From key={i} t={t} at={0.3 + i * 0.55}><Note x={x - 34} y={y + 6} color={GOOD} size={16}>{i + 1}</Note><Peptide x={x} y={y} names={names} /></From>; })}
          <From t={t} at={3.8}><Note x={200} y={190} color={GOOD} size={15}>3 · 2 · 1 = 6 orders</Note></From>
        </>
        : <><Note x={92} y={55} at="end">H₂N –</Note><Peptide x={152} y={50} names={["", "", ""]} /><Note x={274} y={55} at="start">– COOH</Note><Note x={200} y={112} color={INK} size={15}>Gly, Ala, Val, each once</Note><Note x={200} y={144} color={HOT}>The two ends are different.</Note></>}
    </Scene>
  );
}

/* Both forms change into each other until the rotation is the same. */
export function Mutarotation({ done }) {
  const y = (r) => 176 - r * 1.25;
  const alpha = (s) => 52.5 + 59.5 * Math.exp(-s);
  const beta = (s) => 52.5 - 33.5 * Math.exp(-s);
  return (
    <Scene label="The rotation of α-D-glucose and of β-D-glucose in water, against time" seconds={done ? 5 : 4} height={206} done={done}>
      {(t) => {
        const s = 4.6 * part(t, 0.2, 3.6);
        const x = (v) => 52 + v * 42;
        const mixed = done ? soft(part(t, 3.2, 4.2)) : 0;
        return (
          <>
            <Arrow from={[52, 176]} to={[262, 176]} color={LINE} w={1.6} /><Arrow from={[52, 176]} to={[52, 14]} color={LINE} w={1.6} />
            <Note x={60} y={22} at="start" size={13}>rotation in degrees</Note><Note x={262} y={194} at="end" size={13}>time in water</Note>
            {[[112, "112"], [52.5, "52.5"], [19, "19"]].map(([v, words]) => <Note key={words} x={46} y={y(v) + 5} at="end" size={13}>{words}</Note>)}
            <Line d={`M52 ${y(52.5)}H250`} dash w={1.3} color={SOFT} />
            <Line d={through(trace((v) => [x(v), y(alpha(v))], 0, Math.max(s, 0.01), 50))} color={HOT} w={2.6} /><Line d={through(trace((v) => [x(v), y(beta(v))], 0, Math.max(s, 0.01), 50))} color={INK} w={2.6} />
            <Dot x={x(s)} y={y(alpha(s))} r={5} color={HOT} /><Dot x={x(s)} y={y(beta(s))} r={5} color={INK} />
            <Note x={92} y={y(100)} at="start" color={HOT}>pure α</Note><Note x={92} y={y(22)} at="start" color={INK}>pure β</Note>
            <Note x={326} y={24}>at the end</Note>
            {mixed > 0
              ? <><rect x="300" y="34" width="52" height={130 * mix(1, 0.36, mixed)} fill={HOT} fillOpacity="0.45" stroke={HOT} strokeWidth="1.6" /><rect x="300" y={34 + 130 * mix(1, 0.36, mixed)} width="52" height={130 * mix(0, 0.64, mixed)} fill={INK} fillOpacity="0.2" stroke={INK} strokeWidth="1.6" />{mixed === 1 && <><Note x={326} y={62} color={GOOD} size={15}>36%</Note><Note x={326} y={128} size={15} color={INK}>64%</Note><Note x={360} y={62} at="start" color={HOT}>α</Note><Note x={360} y={128} at="start" color={INK}>β</Note><Note x={326} y={188} size={12} color={GOOD}>112·0.36 + 19·0.64</Note></>}</>
              : <><rect x="300" y="34" width="52" height="130" stroke={LINE} strokeWidth="1.6" strokeDasharray="4 5" />{!done && <Note x={326} y={104} color={HOT}>α = ?</Note>}</>}
          </>
        );
      }}
    </Scene>
  );
}

/* The rotation while sucrose breaks up: 66.5·342(1−x) + 180x(52.5−92.4), given as a part of its first value. */
const turning = (x) => 66.5 * (1 - x) + (180 / 342) * x * (52.5 - 92.4);
export function SugarStops({ done }) {
  const at = ([x, r]) => [196 + x * 172, 128 - r * 1.35];
  const c = [82, 96];
  return (
    <Scene label="Light that a sucrose solution turns, and the rotation against the part that has reacted" seconds={done ? 5 : 0} height={204} done={done} later>
      {(t) => {
        const x = done ? 0.76 * soft(part(t, 0.4, 3.4)) : 0;
        const r = turning(x);
        const zero = done && x > 0.7599;
        const tip = [c[0] + 50 * Math.sin(rad(r)), c[1] - 50 * Math.cos(rad(r))];
        return (
          <>
            <Ring x={c[0]} y={c[1]} r={56} w={2} /><Line d={`M${c[0]} 32V160`} dash w={1.4} />
            <Line d={through([[2 * c[0] - tip[0], 2 * c[1] - tip[1]], tip])} color={zero ? GOOD : HOT} w={4} />
            <Note x={82} y={180} color={zero ? GOOD : HOT} size={15}>{zero ? "0°" : `+${r.toFixed(1)}°`}</Note><Note x={82} y={24} size={13}>direction of the light</Note>
            <Axes x={196} y={128} right={190} up={104} down={44} yName="rotation" /><Note x={388} y={176} at="end" size={13}>% reacted</Note>
            <Note x={188} y={at([0, 66.5])[1] + 5} at="end" size={13}>66.5</Note><Note x={188} y={133} at="end" size={13}>0</Note>
            {done ? (
              <>
                <Line d={through([at([0, 66.5]), at([1, turning(1)])])} color={INK} w={2.2} /><Dot x={at([x, 0])[0]} y={at([0, r])[1]} r={5.5} color={zero ? GOOD : HOT} />
                {zero && <><Note x={at([0.76, 0])[0] - 8} y={150} at="end" color={GOOD} size={16}>76%</Note><Note x={290} y={198} color={GOOD} size={13}>after this it turns to the left</Note></>}
              </>
            ) : <><Dot x={196} y={at([0, 66.5])[1]} r={5.5} color={HOT} /><Note x={286} y={72} color={HOT}>When is it 0?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* A chain of 15 amino acids. Heat breaks the hydrogen bonds between its folds, but not the chain. */
const FOLDED = range(15).map((i) => { const row = Math.floor(i / 5); const k = i % 5; return [104 + 42 * (row % 2 ? 4 - k : k), 44 + 40 * row]; });
const LOOSE = range(15).map((i) => [30 + 24 * i, 92 + 44 * Math.sin(1.05 * i + 0.4) + 14 * (dice(i) - 0.5)]);
const KINDS = range(15).map((i) => [HOT, INK, LINE, INK, HOT, LINE, INK][i % 7]);
export function BoiledEgg({ done }) {
  return (
    <Scene label="A folded chain of amino acids that hydrogen bonds hold together" seconds={done ? 4.8 : 0} height={196} done={done} later>
      {(t) => {
        const heat = done ? part(t, 0.4, 1.4) : 0;
        const apart = done ? soft(part(t, 1.4, 3.6)) : 0;
        const beads = FOLDED.map(([x, y], i) => [mix(x, LOOSE[i][0], apart) + (heat && !apart ? 1.6 * Math.sin(22 * t + i) : 0), mix(y, LOOSE[i][1], apart)]);
        const links = range(2).flatMap((row) => range(5).map((k) => [5 * row + k, 5 * row + 9 - k])).filter(([a, b]) => b - a > 1);
        return (
          <>
            {apart < 0.12 && links.map(([a, b], i) => <Line key={i} d={through([beads[a], beads[b]])} color={heat > 0.2 + 0.09 * i ? BAD : TEXT} opacity={heat > 0.2 + 0.09 * i ? 0.35 : 1} dash w={1.8} />)}
            <Line d={through(beads)} color={INK} w={3} />
            {beads.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={KINDS[i]} stroke="var(--stage)" strokeWidth="1.5" />)}
            {done
              ? <From t={t} at={3.8}><Note x={200} y={168} color={GOOD}>The hydrogen bonds are gone, the shape is lost.</Note><Note x={200} y={188} color={GOOD}>The order of the beads is the same.</Note></From>
              : <><Note x={200} y={160}>dashed: hydrogen bonds, thick: peptide bonds</Note><Note x={200} y={184} color={HOT}>What does heat change?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

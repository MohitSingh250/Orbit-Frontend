import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, grid, mix, part, range, through, trace } from "../math";
import { Box, Climb, Curve, Level, Orbitals } from "./kit-chemistry-a";
import { ease, hund } from "./math-chemistry-a";

export function RoomInAShell({ done }) {
  const shells = [[2, 30], [8, 58], [done ? 18 : 0, 88]];
  return (
    <Scene label="An atom with the shells n = 1, 2 and 3" seconds={6} height={212} done={done}>
      {(t) => {
        const filled = done ? Math.floor(18 * part(t, 0.4, 4.6)) : 0;
        return (
          <>
            {shells.map(([n, r], i) => (
              <g key={r}>
                <Ring x={104} y={106} r={r} color={i === 2 ? HOT : LINE} w={1.6} dash={i === 2 && !done} />
                {range(i === 2 ? filled : n).map((k) => { const a = (TAU * k) / n + (t * TAU) / 6 / (i + 1) ; return <Dot key={k} x={104 + r * Math.cos(a)} y={106 - r * Math.sin(a)} r={4.5} color={i === 2 ? GOOD : TEXT} />; })}
              </g>
            ))}
            <Dot x={104} y={106} r={8} />
            {done
              ? <>
                <Orbitals x={222} y={62} spins={hund(Math.min(2, filled), 1)} color={GOOD} side={27} /><Note x={214} y={54} at="end">3s</Note>
                <Orbitals x={222} y={108} spins={hund(Math.min(6, Math.max(0, filled - 2)), 3)} color={GOOD} side={27} /><Note x={214} y={100} at="end">3p</Note>
                <Orbitals x={222} y={154} spins={hund(Math.max(0, filled - 8), 5)} color={GOOD} side={27} /><Note x={214} y={146} at="end">3d</Note>
                <Note x={290} y={192} color={GOOD} size={15}>{filled === 18 ? "2 + 6 + 10 = 18" : filled}</Note>
              </>
              : <><Note x={222} y={62} at="start">n = 1: 2 electrons</Note><Note x={222} y={94} at="start">n = 2: 8 electrons</Note><Note x={222} y={126} at="start" color={HOT} >n = 3: how many fit?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* A cut through a p orbital. The dots lie thick where ψ² is large. `radial` is the part of ψ that depends on r, in units of a₀. */
const cloud = (radial, reach, n) => {
  const grain = (i, seed) => { const s = Math.sin(i * 12.9898 + seed) * 43758.5453; return s - Math.floor(s); }; // Looks like chance, but is the same every time
  const f = (x, y) => (radial(Math.hypot(x, y)) * y) ** 2;
  const top = Math.max(...trace((y) => [0, f(0, y) * y], 0, reach, 300).map((p) => p[1]));
  const dots = [];
  for (let i = 1; dots.length < n && i < 60000; i++) {
    const [r, a, luck] = [grain(i, 1.7) * reach, grain(i, 39.2) * TAU, grain(i, 71.3)];
    const [x, y] = [r * Math.sin(a), r * Math.cos(a)];
    if (f(x, y) * r > luck * top) dots.push([x / reach, y / reach]);
  }
  return dots;
};
const TWO_P = cloud((r) => Math.exp(-r / 2), 15, 420);
const THREE_P = cloud((r) => (6 - r) * Math.exp(-r / 3), 23, 700);
const FOUR_P = cloud((r) => (80 - 20 * r + r * r) * Math.exp(-r / 4), 38, 900);
const Cloud = ({ dots, x, y, r, share, color = HOT }) => <path d={dots.slice(0, Math.floor(dots.length * share)).map(([a, b]) => `M${(x + a * r).toFixed(1)} ${(y - b * r).toFixed(1)}h.01`).join("")} stroke={color} strokeWidth="2.4" />;

export function WhereItNeverIs({ done }) {
  return (
    <Scene label="The electron cloud of a 2p orbital beside the wanted 3p orbital" seconds={5} height={222} done={done}>
      {(t) => (
        <>
          <Cloud dots={TWO_P} x={104} y={96} r={84} share={part(t, -0.6, 3)} color={LINE} /><Dot x={104} y={96} r={3} /><Note x={104} y={196} color={INK}>2p</Note><Note x={104} y={214} size={13}>no radial node</Note>
          {done
            ? <><Cloud dots={THREE_P} x={284} y={96} r={92} share={part(t, -0.6, 3)} />{t > 3.2 && <Ring x={284} y={96} r={(6 / 23) * 92} color={GOOD} dash />}</>
            : <><Box x={204} y={16} w={160} h={160} color={SOFT} dash /><Note x={284} y={76} color={HOT} size={22}>?</Note></>}
          <Dot x={284} y={96} r={3} /><Note x={284} y={196} color={INK}>3p</Note>
          {done && t > 3.2 ? <><Arrow from={[352, 146]} to={[303, 116]} color={GOOD} /><Note x={284} y={214} color={GOOD}>1 radial node, a sphere</Note></> : <Note x={284} y={214} size={13}>n = 3 and l = 1</Note>}
        </>
      )}
    </Scene>
  );
}

const NODES_4P = [10 - Math.sqrt(20), 10 + Math.sqrt(20)].map((r) => (r / 38) * 98);
export function OrbitalFromNodes({ done }) {
  return (
    <Scene label="An orbital with two round nodes and one flat node" seconds={5} height={222} done={done}>
      {(t) => {
        const turn = done ? 1 : part(t, 0.3, 3);
        return (
          <>
            {done && <Cloud dots={FOUR_P} x={130} y={111} r={98} share={part(t, -0.6, 3)} />}
            {NODES_4P.map((r) => <path key={r} d={through(trace((a) => [130 + r * Math.cos(a), 111 - r * Math.sin(a)], 0, TAU * turn || 0.01, 60))} stroke={INK} strokeWidth="2" strokeDasharray="4 5" />)}
            <Line d={`M${130 - 104 * turn} 111H${130 + 104 * turn}`} color={INK} dash /><Dot x={130} y={111} r={3.5} />
            <Note x={258} y={62} at="start" color={INK}>2 round nodes</Note><Note x={258} y={84} at="start" color={INK}>1 flat node</Note>
            {done
              ? t > 3 && <><Note x={258} y={122} at="start" color={GOOD}>flat: l = 1, a p orbital</Note><Note x={258} y={144} at="start" color={GOOD}>3 in all: n = 4</Note><Note x={258} y={172} at="start" color={GOOD} size={17}>4p</Note></>
              : <><Note x={258} y={122} at="start">Which letter?</Note><Note x={258} y={144} at="start">Which n?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function IronIon({ done }) {
  return (
    <Scene label="The iron atom has six electrons in 3d and two in 4s" seconds={done ? 6 : 0} height={184} done={done} later>
      {(t) => {
        const gone = done ? [0.6, 1.6, 2.6].filter((at) => t >= at).length : 0;
        const away = [[326, 70], [342, 70], [101, 70]]; // Where the three electrons sat
        return (
          <>
            <Note x={18} y={26} at="start" color={INK} size={15}>{gone === 0 ? "Fe" : gone === 3 ? "Fe³⁺" : gone === 2 ? "Fe²⁺" : "Fe⁺"}</Note><Note x={62} y={26} at="start">[Ar] and these outer electrons</Note>
            <Orbitals x={86} y={86} side={32} spins={hund(gone > 2 ? 5 : 6, 5)} name="3d" under color={gone > 2 ? GOOD : HOT} />
            <Orbitals x={318} y={86} side={32} spins={[["ud", "d", "", ""][gone]]} name="4s" under />
            {done && [0.6, 1.6, 2.6].map((at, i) => { const go = part(t, at, at + 1.1); const [x, y] = away[i]; return go > 0 && go < 1 && <g key={at}><Dot x={x + 20 * go} y={y - 66 * go} r={8} color={INK} /><Note x={x + 20 * go} y={y - 66 * go + 4.5} color="var(--bg-primary)">−</Note></g>; })}
            {done
              ? <><Note x={200} y={140}>{t < 2.6 ? "First the two 4s electrons leave" : "Then one 3d electron leaves"}</Note>{t > 4 && <Note x={200} y={166} color={GOOD} size={15}>5 electrons, each alone in its orbital</Note>}</>
              : <><Note x={200} y={140} color={HOT}>Three electrons leave. Which ones?</Note><Note x={200} y={162}>How many are then alone in a box?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Columns are l, rows are n. The energy grows along the slanting lines. */
const CELLS = [["1s", 0, 0], ["2s", 0, 1], ["2p", 1, 1], ["3s", 0, 2], ["3p", 1, 2], ["3d", 2, 2], ["4s", 0, 3], ["4p", 1, 3], ["4d", 2, 3], ["4f", 3, 3]];
const WAY = [["3p", 4, "S"], ["4s", 4, "Q"], ["3d", 5, "R"], ["4p", 5, "P"]];
const ASKED = ["P: n = 4, l = 1", "Q: n = 4, l = 0", "R: n = 3, l = 2", "S: n = 3, l = 1"];
const cell = (name) => { const [, l, n] = CELLS.find((c) => c[0] === name); return [38 + l * 48, 40 + n * 44]; };
export function OrderOfEnergies({ done }) {
  return (
    <Scene label="A table with the orbitals 1s to 4f. The rows are n and the columns are l." seconds={done ? 6 : 0} height={216} done={done} later>
      {(t) => {
        const step = done ? Math.floor((t - 0.4) / 1.1) : -1;
        return (
          <>
            {CELLS.map(([name]) => { const [x, y] = cell(name); const i = WAY.findIndex((w) => w[0] === name); const on = done && i >= 0 && i <= step; return <g key={name}><rect x={x - 20} y={y - 15} width="40" height="30" rx="6" stroke={on ? GOOD : SOFT} strokeWidth="2" /><Note x={x} y={y + 5} color={on ? GOOD : TEXT}>{name}</Note></g>; })}
            {range(4).map((l) => <Note key={l} x={38 + l * 48} y={210} size={13}>l = {l}</Note>)}
            {done && [["3p", "4s"], ["3d", "4p"]].map(([a, b], i) => { const [[x1, y1], [x2, y2]] = [cell(a), cell(b)]; const go = part(t, 0.4 + i * 2.2, 1.7 + i * 2.2); const [sx, sy] = [x1 - 14, y1 + 17]; return go > 0 && <Arrow key={a} from={[sx, sy]} to={[mix(sx, x2 + 16, go), mix(sy, y2 - 15, go)]} color={GOOD} />; })}
            {!done && <>{ASKED.map((words, i) => <Note key={words} x={262} y={62 + i * 28} at="start" color={HOT}>{words}</Note>)}<Note x={262} y={182} at="start" size={13}>Where are they?</Note></>}
            {done && WAY.map(([name, sum, letter], i) => i <= step && <g key={name}><Level x={248} y={172 - i * 38} w={32} color={GOOD} /><Note x={287} y={177 - i * 38} at="start" color={GOOD}>{letter}: {name}, n + l = {sum}</Note></g>)}
            {done && <><Arrow from={[232, 188]} to={[232, 34]} color={LINE} /><Note x={240} y={38} at="start" size={13}>energy</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function LithiumIon({ done }) {
  const place = (e) => 36 + (e / 122.4) * 160; // `e` is how far below zero, in eV
  return (
    <Scene label="Energy levels of the ion Li²⁺ with its only electron in the first excited state" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const go = done ? ease(t, 0.6, 2.8) : 0;
        return (
          <>
            <Line d="M150 36H330" dash color={INK} /><Note x={338} y={41} at="start">free</Note>
            {[1, 2, 3].map((n) => <g key={n}><Line d={`M150 ${place(122.4 / n / n)}H330`} color={INK} /><Note x={338} y={place(122.4 / n / n) + 6} at="start">n = {n}</Note></g>)}
            <Dot x={64} y={106} r={16} /><Note x={64} y={111} color="var(--bg-primary)">3+</Note>
            <Ring x={64} y={106} r={38} dash w={1.4} /><Ring x={64} y={106} r={50} w={1.4} /><Note x={64} y={178}>Li²⁺, Z = 3</Note>
            {(!done || go < 0.02) && <Dot x={64 + 50 * Math.cos(0.8)} y={106 - 50 * Math.sin(0.8)} r={6} color={HOT} />}
            <Dot x={200} y={mix(place(30.6), 36, go) - (go < 1 ? 0 : 8)} r={7} color={HOT} />
            {done ? <Climb x={240} from={place(30.6)} to={36} share={go} color={GOOD} /> : <><Line d={`M240 ${place(30.6)}V36`} color={HOT} dash /><Note x={250} y={71} at="start" color={HOT} size={16}>?</Note></>}
            {done && t > 2.2 && <Note x={250} y={71} at="start" color={GOOD}>30.6 eV</Note>}{done && t > 3 && <Note x={240} y={130} color={GOOD}>13.6 eV × 9 / 4</Note>}{!done && <Note x={240} y={130}>hydrogen: 13.6 eV from n = 1</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function HydrogenIsSpecial({ done }) {
  return (
    <Scene label="A hydrogen atom with one electron and a lithium atom with three electrons" seconds={done ? 5 : 6} height={222} done={done}>
      {(t) => {
        const split = done ? ease(t, 0.8, 2.6) : 0;
        const spin = t * 1.05;
        return (
          <>
            {[[100, 1], [300, 3]].map(([x, z]) => (
              <g key={z}>
                <Ring x={x} y={64} r={24} w={1.4} color={z === 3 ? LINE : SOFT} /><Ring x={x} y={64} r={46} w={1.4} color={z === 3 ? LINE : SOFT} dash={z === 1} />
                <Dot x={x} y={64} r={11} /><Note x={x} y={68.5} size={12} color="var(--bg-primary)">{z}+</Note>
                {z === 3 ? <>{[0, Math.PI].map((a) => <Dot key={a} x={x + 24 * Math.cos(spin + a)} y={64 - 24 * Math.sin(spin + a)} r={5} color={TEXT} />)}<Dot x={x + 46 * Math.cos(spin * 0.5 + 1)} y={64 - 46 * Math.sin(spin * 0.5 + 1)} r={5} color={HOT} /></> : <Dot x={x + 24 * Math.cos(spin)} y={64 - 24 * Math.sin(spin)} r={5} color={HOT} />}
                <Note x={x} y={130} color={INK}>{z === 1 ? "hydrogen" : "lithium"}</Note>
                {done
                  ? <><Level x={x - 78} y={164 + (z === 3 ? 10 * split : 0)} w={62} color={GOOD} under>2s</Level><Level x={x + 10} y={164 - (z === 3 ? 12 * split : 0)} w={62} color={GOOD} under>2p</Level></>
                  : <Note x={x} y={176} color={HOT}>2s and 2p: equal?</Note>}
              </g>
            ))}
            {done && t > 2.8 && <><Note x={100} y={216} color={GOOD} size={13}>the same: nothing screens</Note><Note x={300} y={216} color={GOOD} size={13}>2s is lower: screened less</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* How likely it is to find the 1s electron at the distance x (in a₀), for each step of x. */
const HOW_LIKELY = (x) => 4 * x * x * Math.exp(-2 * x);
export function InsideBohrRadius({ done }) {
  const at = grid(52, 178, 78, 250);
  return (
    <Scene label="How likely it is to find the 1s electron of hydrogen at each distance from the nucleus" seconds={5} height={214} done={done}>
      {(t) => {
        const now = done ? ease(t, 0.3, 2.6) : 1;
        const fill = trace((x) => at([x, HOW_LIKELY(x)]), 0, now || 0.01, 40);
        const rest = done ? ease(t, 3, 4.4) : 0;
        return (
          <>
            {rest > 0 && <path d={through([...trace((x) => at([x, HOW_LIKELY(x)]), 1, 1 + 3 * rest, 60), at([1 + 3 * rest, 0]), at([1, 0])], true)} fill={INK} fillOpacity="0.1" />}
            <path d={through([...fill, at([now, 0])], true)} fill={done ? GOOD : HOT} fillOpacity="0.3" />
            <Axes x={52} y={178} right={334} up={160} yName="how likely" xTicks={[[130, "a₀"], [208, "2a₀"], [286, "3a₀"]]} /><Note x={392} y={195} at="end" size={13}>distance r</Note>
            <Curve f={HOW_LIKELY} at={at} to={done ? 4 : mix(1, 4, part(t, 0.2, 3.4))} color={HOT} /><Line d={`M130 178V${at([1, HOW_LIKELY(1)])[1]}`} dash color={INK} w={1.6} />
            {done ? <>{t > 2.4 && <Note x={104} y={158} color={GOOD} size={15} clear>32%</Note>}{t > 4.2 && <><Note x={176} y={158} color={INK} size={15}>68%</Note><Note x={394} y={46} at="end" color={GOOD}>Inside a₀: 32.3%</Note><Note x={394} y={68} at="end">Outside: two thirds of the time</Note></>}</> : <Note x={106} y={160} color={HOT} size={18}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

import { Arrow, Dot, Line, Note, Ring, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, follow, part, rad, range, through, trace } from "./math";

/* Alpha particles that a nucleus pushes away. `b` is how far beside the nucleus one of them aims. */
const flight = (b, push, from = -190) => follow([from, b, 100, 0], ([x, y, vx, vy], dt) => {
  const cube = Math.max(6, Math.hypot(x, y)) ** 3;
  const [ax, ay] = [(push * x) / cube, (push * y) / cube];
  return [x + vx * dt, y + vy * dt, vx + ax * dt, vy + ay * dt];
}, 5, 0.004);
const BEAMS = [-88, -66, -44, -24, -5, 14, 34, 56, 78].map((b) => flight(b, 60000));

export function GoldFoil({ done }) {
  return (
    <Scene label="Alpha particles fly towards a gold atom with its small nucleus" seconds={5} height={242} done={done}>
      {(t) => (
        <g transform="translate(200 113)">
          <Ring x={0} y={0} r={104} dash w={1.4} /><Note x={-62} y={106} at="end" size={13}>gold atom</Note>
          {BEAMS.map((at, i) => {
            const time = Math.max(0, t - (i * 0.37) % 0.9);
            const [x, y] = at(time);
            return <g key={i}><Line d={through(range(Math.floor(time / 0.05) + 1).map((n) => at(n * 0.05)))} color={HOT} w={1.6} opacity="0.75" /><Dot x={x} y={y} r={4} color={HOT} /></g>;
          })}
          <Dot x={0} y={0} r={6} />
          {done && <Note x={0} y={124} color={GOOD} clear>Most of the atom is empty</Note>}
        </g>
      )}
    </Scene>
  );
}

const HEAD_ON = flight(0.01, 280000, -230);
const TURN = range(1250).reduce((best, i) => (HEAD_ON(i * 0.004)[0] > HEAD_ON(best * 0.004)[0] ? i : best), 0) * 0.004;
export function ClosestApproach({ done }) {
  const stop = done ? 4.6 : TURN * 0.62;
  return (
    <Scene label="An alpha particle flies straight at a gold nucleus" seconds={stop + 0.7} height={150} done={done}>
      {(t) => {
        const time = Math.min(t, stop);
        const x = 330 + HEAD_ON(time)[0];
        const v = HEAD_ON(time)[2];
        const near = 330 + HEAD_ON(TURN)[0];
        return (
          <>
            <Line d="M20 76H380" dash w={1.4} color={SOFT} />
            {[34, 46, 58].map((r) => <Ring key={r} x={330} y={76} r={r} w={1.3} color={SOFT} />)}
            <Dot x={330} y={76} r={20} color={INK} /><Note x={330} y={81} color="var(--bg-primary)" size={13}>Au</Note><Note x={330} y={36} clear>Z = 79</Note>
            <Dot x={x} y={76} r={8} color={HOT} /><Note x={x} y={102} color={HOT} clear>α</Note>
            {Math.abs(v) > 8 && <Arrow from={[x, 50]} to={[x + v * 0.5, 50]} />}{t < 0.8 && <Note x={x + 28} y={36} color={HOT}>7.7 MeV</Note>}
            {done && time > TURN && <><Line d={`M${near} 90V136M330 98V136`} color={GOOD} w={1.4} /><Arrow from={[near, 134]} to={[330, 134]} color={GOOD} both w={1.8} /><Note x={near - 10} y={139} at="end" color={GOOD}>29.5 fm</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Energy levels of hydrogen. The gaps are drawn narrower than they are at the bottom, so all lines can be seen. */
const LEVELS = { 1: 200, 2: 112, 3: 66, 4: 34 };
const JUMPS = [[4, 3], [4, 2], [4, 1], [3, 2], [3, 1], [2, 1]];
function Levels({ label, done, up, after, balmer }) {
  return (
    <Scene label={label} seconds={done ? 5.4 : up ? 2.6 : 0} height={224} done={done} later={!up}>
      {(t) => {
        const lift = up ? part(t, 0.4, 1.2) : 1;
        const start = up ? 1.5 : 0.3;
        return (
          <>
            {Object.entries(LEVELS).map(([n, y]) => <g key={n}><Line d={`M70 ${y}H330`} color={INK} /><Note x={58} y={y + 5} at="end">n = {n}</Note></g>)}
            {up && <><Arrow from={[92, 200]} to={[92, 200 - 166 * (lift || 0.001)]} />{t < 1.5 && <Note x={104} y={150} at="start" color={HOT}>12.75 eV</Note>}</>}
            {(!done || t < start) && range(up ? 3 : 5).map((i) => <Dot key={i} x={up ? 92 + i * 90 : 100 + i * 50} y={(up && i ? 200 : 200 - 166 * lift) - 1} r={6} color={HOT} />)}
            {done && JUMPS.map(([a, b], i) => {
              const share = part(t, start + i * 0.5, start + 0.4 + i * 0.5);
              const x = 130 + i * 36;
              return share > 0 && <g key={i}><Arrow from={[x, LEVELS[a]]} to={[x, LEVELS[a] + (LEVELS[b] - LEVELS[a]) * share]} color={balmer && b === 2 ? HOT : GOOD} /><Dot x={x} y={LEVELS[a]} r={3} color={GOOD} /></g>;
            })}
            {done && t > start + 3 && <Note x={394} y={150} at="end" color={GOOD} size={15}>{after}</Note>}{done && balmer && t > start + 3 && <Note x={394} y={172} at="end" color={HOT}>2 to n = 2</Note>}
          </>
        );
      }}
    </Scene>
  );
}
export const HowManyLines = ({ done }) => <Levels done={done} balmer label="The energy levels of hydrogen with atoms in the state n = 4" after="6 lines" />;
export const OnePhoton = ({ done }) => <Levels done={done} up label="Hydrogen atoms in the ground state take in photons of 12.75 eV" after="6 lines" />;

export function ElectronWave({ done }) {
  const r = 82;
  return (
    <Scene label="An electron on the third Bohr orbit of hydrogen" seconds={6} height={226} done={done}>
      {(t) => {
        const swing = Math.cos(TAU * t / 1.5);
        const at = (a) => [200 + (r + 15 * Math.sin(3 * a) * swing) * Math.cos(a), 113 - (r + 15 * Math.sin(3 * a) * swing) * Math.sin(a)];
        return (
          <>
            {[1, 2, 3].map((n) => <Ring key={n} x={200} y={113} r={(r * n * n) / 9} dash={n === 3} w={1.4} color={n === 3 ? LINE : SOFT} />)}
            <Dot x={200} y={113} r={5} />
            {done
              ? <><Line d={through(trace(at, 0, TAU, 160))} color={GOOD} w={2.6} /><Note x={394} y={30} at="end" color={GOOD}>3 waves fit</Note><Note x={394} y={50} at="end" color={GOOD}>on the orbit</Note></>
              : <><Dot x={200 + r * Math.cos(TAU * t / 6)} y={113 - r * Math.sin(TAU * t / 6)} r={7} color={HOT} /><Note x={296} y={113} at="start">n = 3</Note></>}
            <Line d={`M200 113L${200 + r * 0.7} ${113 + r * 0.71}`} w={1.3} color={SOFT} /><Note x={236} y={138} at="start" size={13}>9 a₀</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function BrighterLight({ done }) {
  const beams = done ? 8 : 4;
  const time = 1.1; // Of a photon on its way
  return (
    <Scene label="Light frees electrons from a metal" seconds={done ? 6.6 : 5.5} height={210} done={done}>
      {(t) => (
        <>
          <rect x="60" y="150" width="280" height="38" rx="4" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><Note x={200} y={174} color={INK}>metal</Note>
          {range(beams).map((i) => {
            const x = 112 + i * (176 / (beams - 1));
            const start = (i * 0.43) % 1.1;
            const local = (t + 2.2 - start) % 2.2;
            const share = local / time;
            const [px, py] = [x - 62 * (1 - share), 14 + 136 * share];
            const fly = (local - time) / time;
            return share < 1
              ? <path key={i} d={through(range(15).map((n) => { const s = n / 14 - 0.5; return [px + s * 14 + 4 * Math.sin(s * 19), py + s * 30 - 1.8 * Math.sin(s * 19)]; }))} stroke={HOT} strokeWidth="2.2" />
              : <g key={i}><Dot x={x + 34 * fly} y={148 - 120 * fly} r={5.5} color={done ? GOOD : INK} /><Note x={x + 34 * fly} y={152 - 120 * fly} color="var(--bg-primary)" size={11}>−</Note></g>;
          })}
          {done && <Note x={200} y={206} color={GOOD}>Twice the electrons, each as fast as before</Note>}
        </>
      )}
    </Scene>
  );
}

/* Molecules that turn. Atoms are [name, x, y, z, size], bonds are [from, to, how many]. */
function Molecule({ atoms, bonds, turn, x = 200, y = 108, scale = 58, tilt = 18 }) {
  const placed = atoms.map(([name, ax, ay, az, size], i) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [rx, rz] = [ax * c + az * s, -ax * s + az * c];
    const [ct, st] = [Math.cos(rad(tilt)), Math.sin(rad(tilt))];
    return { name, size, i, x: x + rx * scale, y: y - (ay * ct - rz * st) * scale, z: ay * st + rz * ct };
  });
  const parts = [
    ...bonds.map(([a, b, n = 1], i) => ({ key: `b${i}`, z: (placed[a].z + placed[b].z) / 2 - 0.05, n, a: placed[a], b: placed[b] })),
    ...placed.map((atom) => ({ key: `a${atom.i}`, ...atom })),
  ].sort((p, q) => p.z - q.z);
  return parts.map((part) => {
    if (part.a) {
      // A bond begins at the skin of its atoms, so it does not cover their letters
      const [a, b] = [part.a, part.b];
      const far = Math.hypot(b.x - a.x, b.y - a.y, (b.z - a.z) * scale);
      const skin = (from, to) => [from.x + ((to.x - from.x) * from.size) / far, from.y + ((to.y - from.y) * from.size) / far];
      const [[x1, y1], [x2, y2]] = [skin(a, b), skin(b, a)];
      const length = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [nx, ny] = [(y1 - y2) / length, (x2 - x1) / length];
      return <path key={part.key} d={range(part.n).map((k) => (k - (part.n - 1) / 2) * 7).map((d) => `M${x1 + nx * d} ${y1 + ny * d}L${x2 + nx * d} ${y2 + ny * d}`).join("")} stroke={LINE} strokeWidth="4" />;
    }
    const pair = part.name === "··";
    return (
      <g key={part.key}>
        <circle cx={part.x} cy={part.y} r={part.size * (1 + part.z * 0.1)} fill={pair ? HOT : part.size > 15 ? INK : "var(--text-secondary)"} fillOpacity={pair ? 0.3 : 1} stroke={pair ? HOT : "var(--stage)"} strokeWidth="1.5" />
        <Note x={part.x} y={part.y + 4.5} color={pair ? INK : "var(--bg-primary)"} size={13}>{part.name}</Note>
      </g>
    );
  });
}

const cos30 = Math.cos(rad(30));
const SF4 = {
  atoms: [["S", 0, 0, 0, 19], ["F", 0.08, 1.15, 0, 14], ["F", 0.08, -1.15, 0, 14], ["F", 0.62, 0, 0.95, 14], ["F", 0.62, 0, -0.95, 14], ["··", -0.85, 0, 0, 16]],
  bonds: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]],
};
export function SulfurTetrafluoride({ done }) {
  return (
    <Scene label="Sulfur with four fluorine atoms" seconds={done ? 8 : 0} height={218} done={done} later>
      {(t) => done
        ? <><Molecule {...SF4} turn={(TAU * t) / 8} /><Note x={392} y={24} at="end" color={GOOD}>4 bonds and 1 lone pair:</Note><Note x={392} y={44} at="end" color={GOOD}>a see-saw</Note></>
        : <>{[[110, 60], [290, 60], [110, 156], [290, 156]].map(([x, y]) => <g key={`${x}${y}`}><Line d={`M200 108L${x} ${y}`} dash w={1.5} /><Dot x={x} y={y} r={16} color="var(--text-secondary)" /><Note x={x} y={y + 5} color="var(--bg-primary)">F</Note></g>)}<Dot x={200} y={108} r={22} /><Note x={200} y={113} color="var(--bg-primary)" size={15}>S</Note><Note x={200} y={196} color={HOT}>6 outer electrons on S. Which shape?</Note></>}
    </Scene>
  );
}

const pyramid = (name) => ({
  atoms: [["N", 0, 0.12, 0, 18], ["··", 0, 0.95, 0, 16], ...range(3).map((i) => [name, 0.95 * Math.cos((TAU * i) / 3), -0.32, 0.95 * Math.sin((TAU * i) / 3), 13])],
  bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
});
const [NH3, NF3] = [pyramid("H"), pyramid("F")];
export function TwoPyramids({ done }) {
  return (
    <Scene label="The molecules NH₃ and NF₃, each a pyramid with a lone pair on top" seconds={8} height={225} done={done}>
      {(t) => (
        <>
          <Molecule {...NH3} x={110} y={102} turn={(TAU * t) / 8} /><Molecule {...NF3} x={290} y={102} turn={(TAU * t) / 8} />
          <Note x={110} y={176} color={INK} size={15}>NH₃</Note><Note x={290} y={176} color={INK} size={15}>NF₃</Note>
          {done && (
            <>
              <Arrow from={[28, 130]} to={[28, 78]} color={GOOD} /><Arrow from={[44, 130]} to={[44, 92]} color={GOOD} /><Note x={110} y={200} color={GOOD}>bonds and lone pair</Note><Note x={110} y={217} color={GOOD}>pull the same way</Note>
              <Arrow from={[208, 130]} to={[208, 92]} color={GOOD} /><Arrow from={[224, 86]} to={[224, 128]} /><Note x={290} y={200}>the bonds pull against</Note><Note x={290} y={217}>the lone pair</Note>
            </>
          )}
        </>
      )}
    </Scene>
  );
}

const ALLENE = {
  atoms: [["C", 0, 0, 0, 16], ["C", -1.2, 0, 0, 16], ["C", 1.2, 0, 0, 16], ["H", -1.8, cos30, 0, 11], ["H", -1.8, -cos30, 0, 11], ["H", 1.8, 0, cos30, 11], ["H", 1.8, 0, -cos30, 11]],
  bonds: [[0, 1, 2], [0, 2, 2], [1, 3], [1, 4], [2, 5], [2, 6]],
};
export function Allene({ done }) {
  return (
    <Scene label="The molecule CH₂=C=CH₂. Its two ends are turned by 90 degrees against each other." seconds={8} height={210} done={done}>
      {(t) => (
        <>
          <Molecule {...ALLENE} scale={64} y={100} turn={(TAU * t) / 8} />
          {done && <Note x={200} y={200} color={GOOD}>4 C–H and one in each C=C: 6 σ bonds</Note>}
        </>
      )}
    </Scene>
  );
}

import { Arrow, Dot, Floor, Line, Note, Scene, Wheel } from "../kit";
import { GraphRun } from "../kitGraph";
import { GOOD, HOT, INK, LINE, SOFT, TAU, part } from "../math";

/** A round body seen from the side. `kind` is ring, disc, solid (sphere) or hollow (sphere). */
const Body = ({ kind, x, y, r, turn }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    {kind === "ring" && <circle r={r - 3} stroke={HOT} strokeWidth="6" />}
    {kind === "disc" && <><circle r={r} fill={HOT} fillOpacity="0.45" stroke={HOT} strokeWidth="2" /><circle r="2.5" fill={INK} /></>}
    {kind === "solid" && <><circle r={r} fill={HOT} fillOpacity="0.7" stroke={HOT} strokeWidth="2" /><path d={`M${-r} 0Q0 ${r * 0.6} ${r} 0`} stroke={INK} strokeWidth="1.6" /></>}
    {kind === "hollow" && <><circle r={r - 1.5} stroke={HOT} strokeWidth="3.4" fill={HOT} fillOpacity="0.1" /><path d={`M${-r} 0Q0 ${r * 0.6} ${r} 0`} stroke={INK} strokeWidth="1.6" /></>}
    <path d={`M0 ${-r + 1}V${-r * 0.55}`} stroke={INK} strokeWidth="3" />
  </g>
);

export function HardestToSpin({ done }) {
  const bodies = [["ring", "ring", 1, "1"], ["disc", "disc", 1 / 2, "1/2"], ["solid", "solid sphere", 2 / 5, "2/5"], ["hollow", "hollow sphere", 2 / 3, "2/3"]];
  return (
    <Scene label="A ring, a disc, a solid sphere and a hollow sphere with equal masses and radii" seconds={done ? 4 : 0} height={done ? 222 : 140} done={done} later>
      {(t) => (
        <>
          {bodies.map(([kind, words, I, value], i) => {
            const x = 56 + i * 96;
            const best = done && i === 0;
            return (
              <g key={kind}>
                <Body kind={kind} x={x} y={52} r={32} turn={(26 * t * t) / I} />
                <Note x={x} y={108} color={INK} size={13}>{words}</Note>
                {!done && <Note x={x} y={130} size={13}>M, R</Note>}
                {done && <><rect x={x - 13} y={184 - 54 * I * part(t, 0.4, 1.6)} width="26" height={54 * I * part(t, 0.4, 1.6)} rx="2" fill={best ? GOOD : LINE} /><Note x={x + 20} y={182} at="start" size={13} color={best ? GOOD : undefined}>{value}</Note></>}
              </g>
            );
          })}
          {done && <><Line d="M16 184H384" color={SOFT} /><Note x={200} y={212} color={GOOD}>The same torque: the ring is the slowest to start</Note></>}
        </>
      )}
    </Scene>
  );
}

export function TwoTangentAxes({ done }) {
  const [R, y] = [46, 92];
  return (
    <Scene label="A solid sphere and a thin disc turn about a line that touches their edge" seconds={5} height={done ? 226 : 196} done={done}>
      {(t) => {
        const c = Math.cos((TAU * t) / 5);
        const [ball, disc] = [104, 296];
        return (
          <>
            {c < 0 && <><Line d={`M${ball} 22V162M${disc} 22V162`} color={INK} w={2.4} /></>}
            <circle cx={ball + R * c} cy={y} r={R} fill={HOT} fillOpacity="0.4" stroke={HOT} strokeWidth="2.2" />
            <ellipse cx={disc + R * c} cy={y} rx={Math.max(1.5, R * Math.abs(c))} ry={R} fill={HOT} fillOpacity="0.4" stroke={HOT} strokeWidth="2.2" />
            <Dot x={ball + R * c} y={y} r={3} /><Dot x={disc + R * c} y={y} r={3} />
            {c >= 0 && <Line d={`M${ball} 22V162M${disc} 22V162`} color={INK} w={2.4} />}
            <Note x={ball} y={14} color={INK} size={13}>solid sphere</Note><Note x={disc} y={14} color={INK} size={13}>thin disc</Note>
            {done
              ? <><Note x={ball} y={182}>k² = (2/5 + 1) R²</Note><Note x={disc} y={182}>k² = (1/4 + 1) R²</Note><Note x={200} y={214} color={GOOD} size={15}>k₁/k₂ = √(7/5 ÷ 5/4) = √(28/25) = 2√7/5</Note></>
              : <><Note x={ball} y={184} color={HOT}>k₁ = ?</Note><Note x={disc} y={184} color={HOT}>k₂ = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const ROLLERS = [["P", "ring", "ring", 1 / 2, "1/2"], ["Q", "disc", "disc", 2 / 3, "2/3"], ["R", "solid", "solid sphere", 5 / 7, "5/7"], ["S", "hollow", "hollow sphere", 3 / 5, "3/5"]];
export function RollingEnergy({ done }) {
  return (
    <Scene label="A ring, a disc, a solid sphere and a hollow sphere roll without slipping" seconds={4.4} height={238} done={done}>
      {(t) => {
        const way = done ? 0 : 34 * Math.min(t, 4.2);
        const grow = part(t, 0.4, 2);
        return ROLLERS.map(([name, kind, words, share, value], i) => {
          const y = 28 + i * 54;
          const x = done ? 40 : 44 + way;
          return (
            <g key={name}>
              <Floor y={y + 20} from={14} to={done ? 74 : 232} />
              <Body kind={kind} x={x} y={y} r={19} turn={done ? 100 * t : (way / 19) * 57.3} />
              {done ? (
                <>
                  <Note x={84} y={y + 5} at="start" color={INK} size={13}>{name} {words}</Note>
                  <rect x="190" y={y - 8} width={150 * grow} height="17" rx="3" fill={LINE} fillOpacity="0.6" /><rect x="190" y={y - 8} width={150 * share * grow} height="17" rx="3" fill={GOOD} />
                  {grow === 1 && <Note x={350} y={y + 5} at="start" color={GOOD} size={15}>{value}</Note>}
                </>
              ) : <Note x={250} y={y + 5} at="start" color={INK}>{name} {words}</Note>}
              {done && i === 3 && <><Note x={194} y={y + 28} at="start" color={GOOD} size={13}>moving on</Note><Note x={340} y={y + 28} at="end" size={13}>turning</Note></>}
            </g>
          );
        });
      }}
    </Scene>
  );
}

const SPEEDING = [[0, 10], [4, 30]];
// The wheel turns 10 times slower than the real one, so that the eye can follow
const speedingWheel = (x) => <><Wheel x={195} y={212} r={36} spokes={3} turn={((10 * x + 2.5 * x * x) * 57.3) / 10} /><Dot x={195} y={212} r={3.5} /><Arrow from={[246, 200]} to={[246, 232]} color={HOT} /><Note x={256} y={221} at="start" size={13}>10 times slower</Note></>;
export const SpeedingWheel = ({ done }) => (
  <GraphRun done={done} label="Angular speed against time: from 10 to 30 rad/s in 4 s" points={SPEEDING} names={["t in s", "ω in rad/s"]} xTicks={[4]} yTicks={[10, 30]} seconds={4.6} at={(t) => t} body={speedingWheel} after="Area: 80 rad" />
);

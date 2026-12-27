import { Arrow, Axes, Block, Dot, Floor, Line, Note, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, mix, onLines, part, range, soft, through } from "./math";

/** A cylinder with gas and a piston. `volume` is in litres and the gas grows darker with the pressure. */
const Cylinder = ({ y, volume, pressure }) => (
  <g>
    <rect x="60" y={y} width={volume * 70} height="34" fill={HOT} opacity={0.12 + pressure * 0.12} />
    <Line d={`M290 ${y - 2}H60V${y + 36}H290`} color={INK} w={2.4} />
    <path d={`M${60 + volume * 70} ${y}V${y + 34}`} stroke={INK} strokeWidth="7" strokeLinecap="butt" /><Line d={`M${64 + volume * 70} ${y + 17}H${64 + volume * 70 + 70}`} color={INK} w={3} />
  </g>
);
const PV = { x: 60, y: 168 };
const onPv = ([v, p]) => [PV.x + v * 70, PV.y - p * 44];

export function Cycle({ done, picture }) {
  const [A, B, C] = [[1, 1], [3, 3], [3, 1]];
  return (
    <Scene label={picture?.alt} seconds={7.5} height={245} done={done}>
      {(t) => {
        const [first, second, third] = [part(t, 0, 3), part(t, 3, 5), part(t, 5, 7)];
        const now = [third ? mix(3, 1, third) : mix(1, 3, first), second ? mix(3, 1, second) : mix(1, 3, first)];
        const [x, y] = onPv(now);
        return (
          <>
            {done && <path d={through([A, B, C].map(onPv), true)} fill={GOOD} fillOpacity="0.2" />}
            <Line d={`M${PV.x} ${onPv(B)[1]}H${onPv(B)[0]}M${PV.x} ${onPv(A)[1]}H${onPv(A)[0]}`} dash w={1.4} color={SOFT} />
            <Axes x={PV.x} y={PV.y} right={290} up={158} xName="V in L" yName="P in 10⁵ Pa" xTicks={[[onPv(A)[0], "1"], [onPv(C)[0], "3"]]} yTicks={[[onPv(A)[1], "1"], [onPv(B)[1], "3"]]} />
            <Arrow from={onPv(A)} to={onPv([2.1, 2.1])} /><Arrow from={onPv(B)} to={onPv([3, 1.8])} /><Arrow from={onPv(C)} to={onPv([1.9, 1])} />
            <Line d={through([A, B, C].map(onPv), true)} color={HOT} w={2.6} />
            <Note x={118} y={118} at="end">A</Note><Note x={282} y={34} at="start">B</Note><Note x={282} y={136} at="start">C</Note>
            <Dot x={x} y={y} r={7} />
            <Cylinder y={202} volume={now[0]} pressure={now[1]} />
            {done && <><Note x={398} y={60} at="end" color={GOOD}>work 200 J</Note><Note x={398} y={80} at="end" color={GOOD}>heat in 1600 J</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function StraightLine({ done }) {
  return (
    <Scene label="A gas expands from 1 L to 3 L while its pressure falls along a straight line from 3 to 1" seconds={5} height={245} done={done}>
      {(t) => {
        const v = mix(1, 3, part(t, 0.2, 4.4));
        const [x, y] = onPv([v, 4 - v]);
        const turn = onPv([2.5, 1.5]);
        return (
          <>
            <Axes x={PV.x} y={PV.y} right={290} up={158} xName="V in L" yName="P in 10⁵ Pa" xTicks={[[130, "1"], [270, "3"]]} yTicks={[[onPv([0, 1])[1], "1"], [onPv([0, 3])[1], "3"]]} />
            <Line d={`M60 36H130V168M60 124H270V168`} dash w={1.4} color={SOFT} />
            <Line d={through([[1, 3], [3, 1]].map(onPv))} color={HOT} w={2.6} />
            {done && <><Line d={through([onPv([1, 3]), turn])} color={GOOD} w={4} /><Dot x={turn[0]} y={turn[1]} r={5} color={GOOD} /><Note x={206} y={56} at="start" color={GOOD}>takes in 450 J</Note><Note x={286} y={112} at="start">gives heat out</Note></>}
            <Dot x={x} y={y} r={7} /><Cylinder y={202} volume={v} pressure={4 - v} />
          </>
        );
      }}
    </Scene>
  );
}

const GAS = range(26).map((i) => ({ x: (i * 0.618) % 1, y: (i * 0.383 + 0.1) % 1, vx: (i % 2 ? 1 : -1) * (0.35 + ((i * 7) % 10) / 22), vy: (i % 3 ? 1 : -1) * (0.4 + ((i * 3) % 10) / 20) }));
const bounce = (value) => 1 - Math.abs((((value % 2) + 2) % 2) - 1); // Runs from 0 to 1 and back again
export function FreeExpansion({ done }) {
  const open = 1.6;
  return (
    <Scene label="A gas fills one half of an insulated box. The wall in the middle is taken away." seconds={6} height={195} done={done}>
      {(t) => (
        <>
          <rect x="44" y="24" width="312" height="130" rx="4" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="4" />
          {t < open + 0.25 && <Line d={`M200 26V${152 - 126 * part(t, open, open + 0.25)}`} color={HOT} w={4} />}
          {GAS.map((g, i) => {
            // Each molecule keeps its speed. Without the wall it only has more room.
            const way = g.x + g.vx * Math.min(t, open);
            const turned = ((way % 2) + 2) % 2 < 1 ? 1 : -1; // Which way it goes after its last bounce
            const x = t < open ? bounce(way) / 2 : bounce((bounce(way) + turned * g.vx * (t - open)) / 2);
            return <Dot key={i} x={52 + x * 296} y={32 + bounce(g.y + g.vy * t) * 114} r={4} color={HOT} />;
          })}
          {t < open && <><Note x={122} y={178}>gas</Note><Note x={278} y={178}>vacuum</Note></>}
          {done && t > open + 0.5 && <Note x={200} y={178} color={GOOD}>No work, no heat: the same speeds, the same T</Note>}
        </>
      )}
    </Scene>
  );
}

export function HeatedSide({ done }) {
  return (
    <Scene label="An insulated cylinder with a piston in the middle. The gas on the left is heated." seconds={4.4} height={185} done={done}>
      {(t) => {
        const share = soft(part(t, 0.5, 3.6));
        const right = mix(0.5, 2 / 9, share); // (8/27)^(2/3) = 4/9 of its first volume
        const wall = 340 - 280 * right;
        return (
          <>
            <rect x="60" y="34" width={wall - 60} height="92" fill={HOT} opacity={0.1 + 0.35 * share} /><rect x={wall} y="34" width={340 - wall} height="92" fill={HOT} opacity={0.1 + 0.12 * share} />
            <rect x="60" y="34" width="280" height="92" rx="4" stroke={INK} strokeWidth="4" /><path d={`M${wall} 36V124`} stroke={INK} strokeWidth="8" strokeLinecap="butt" />
            <path d={`M78 104q8 -8 0 -16t0 -16M94 104q8 -8 0 -16t0 -16`} stroke={HOT} strokeWidth="2.6" opacity={t < 3.6 ? 1 : 0.4} />
            <Note x={(wall + 100) / 2} y={62}>{share < 0.05 ? "300 K" : done && share === 1 ? "1575 K" : "heated"}</Note><Note x={(wall + 344) / 2} y={62} size={13}>{share < 0.05 ? "300 K" : done && share === 1 ? "450 K" : ""}</Note>
            <Note x={200} y={156}>{share === 1 ? "Pressure on both sides: 27/8 of the first one" : "The same amount of gas on both sides"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function TankHoles({ done }) {
  const [top, ground, wall] = [24, 184, 110];
  const H = ground - top;
  const jet = (depth, share) => {
    const height = H - depth;
    const far = 2 * Math.sqrt(depth * height);
    return range(25).map((i) => (i / 24) * share).map((s) => [wall + far * s, top + depth + height * s * s]);
  };
  const jets = done ? [[0.2, INK], [0.5, GOOD], [0.8, INK]] : [[0.32, HOT]];
  return (
    <Scene label="A liquid flows out of small holes in the side of a tall tank" seconds={4} height={222} done={done}>
      {(t) => (
        <>
          <Floor y={184} />
          <rect x="30" y={top} width={wall - 30} height={H} fill={HOT} opacity="0.16" /><Line d={`M30 10V${ground}H${wall}V10`} color={INK} w={3} /><Line d={`M30 ${top}H${wall}`} color={HOT} />
          <Line d={`M18 ${top}V${ground}`} w={1.4} /><Note x={12} y={108} at="end">H</Note>
          {jets.map(([share, color], i) => {
            const points = jet(share * H, part(t, 0.2 + i * 0.7, 1.4 + i * 0.7));
            return (
              <g key={share}>
                <Dot x={wall} y={top + share * H} r={4} color="var(--stage)" /><Line d={through(points)} color={color} w={3} strokeDasharray="7 5" strokeDashoffset={-t * 60} />
                {done && t > 2.8 && <Note x={wall + 8} y={top + share * H - 7} at="start" color={color} size={13}>{["h", "H/2", "H − h"][i]}</Note>}
              </g>
            );
          })}
          {done && t > 2.8 && <><Note x={wall + 0.8 * H} y={212} color={INK}>same place</Note><Note x={wall + H + 12} y={176} at="start" color={GOOD}>farthest: H</Note></>}
        </>
      )}
    </Scene>
  );
}

export function ThinTube({ done }) {
  const tubes = done ? [[130, 9, 110, "r", "h"], [270, 18, 55, "2r", "h/2"]] : [[200, 9, 110, "r", "h"]];
  return (
    <Scene label="Water rises in a thin glass tube" seconds={3} height={215} done={done}>
      {(t) => {
        const share = 1 - (1 - part(t, 0.2, 2.4)) ** 3;
        return (
          <>
            <path d="M40 160H360V206H40Z" fill={HOT} opacity="0.16" /><Line d="M40 120V206H360V120" color={INK} w={3} /><Line d="M40 160H360" color={HOT} />
            {tubes.map(([x, r, height, name, h]) => (
              <g key={name}>
                <path d={`M${x - r} 186V${160 - height * share}Q${x} ${160 - height * share + r * 1.3} ${x + r} ${160 - height * share}V186Z`} fill={HOT} opacity="0.45" />
                <Line d={`M${x - r} 24V186M${x + r} 24V186`} color={INK} w={2.4} />
                <Arrow from={[x + r + 14, 160]} to={[x + r + 14, 160 - height * share + 4]} color={LINE} both w={1.5} /><Note x={x + r + 24} y={160 - (height * share) / 2 + 5} at="start" color={r > 9 ? GOOD : undefined}>{h}</Note>
                <Note x={x} y={16}>{name}</Note>
              </g>
            ))}
            {done && <Note x={270} y={200} color={GOOD}>4 × ½: mass 2m</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Floating({ done }) {
  return (
    <Scene label="The same block of wood floats in water with 3/5 and in oil with 3/4 of its volume under the surface" seconds={4} height={190} done={done}>
      {(t) => [[110, 3 / 5, "water", "3/5 under", "1000 kg/m³"], [290, 3 / 4, "oil", "3/4 under", done ? "800 kg/m³" : "?"]].map(([x, under, name, words, density], i) => {
        const move = 2.5 * Math.sin(Math.PI * t + i);
        return (
          <g key={name}>
            <rect x={x - 66} y="80" width="132" height="76" fill={HOT} opacity={i ? 0.3 : 0.14} />
            <Block x={x} y={80 - 26 + 52 * under + move} w={62} h={52} color={INK} />
            <Line d={`M${x - 66} 80H${x + 66}`} color={HOT} /><Line d={`M${x - 66} 34V156H${x + 66}V34`} color={INK} w={3} />
            <Note x={x} y={150}>{words}</Note><Note x={x} y={18} color={INK}>{name}</Note><Note x={x} y={178} color={i ? (done ? GOOD : HOT) : undefined}>{density}</Note>
          </g>
        );
      })}
    </Scene>
  );
}

// How wide the pipe is at each x. A drop needs a time that goes with the square of it, so it is 4 times as fast in the narrow part.
const width = [[0, 1], [140, 1], [185, 0.5], [400, 0.5]];
const times = [0];
for (let x = 1; x <= 400; x++) times.push(times[x - 1] + onLines(width, x) ** 2);
const at = (share) => times.findIndex((time) => time >= share * times[400]);
export function NarrowPipe({ done }) {
  return (
    <Scene label="Water flows from a wide pipe into one with half the radius" seconds={6} height={165} done={done}>
      {(t) => (
        <>
          <path d="M0 26H140L185 53H400V107H185L140 134H0Z" fill={HOT} opacity="0.14" /><Line d="M0 26H140L185 53H400M0 134H140L185 107H400" color={INK} w={2.6} />
          {[-0.7, -0.25, 0.25, 0.7].map((lane, i) => range(done ? 14 : 5).map((n) => {
            const x = done ? at(((n + i * 0.3) / 14 + t / 6) % 1) : ((n * 28 + i * 9 + t * 21) % 126);
            return <Dot key={`${lane}${n}`} x={x} y={80 + lane * 54 * onLines(width, x)} r={3} color={HOT} />;
          }))}
          <Arrow from={[40, 150]} to={[72, 150]} color={INK} /><Note x={80} y={155} at="start">1.5 m/s</Note>
          {done ? <><Arrow from={[222, 128]} to={[350, 128]} color={GOOD} /><Note x={286} y={150} color={GOOD}>6 m/s</Note></> : <Note x={290} y={132} color={HOT}>? m/s</Note>}
          <Line d="M22 80V28" w={1.4} dash /><Note x={22} y={17}>r</Note><Line d="M384 80V55" w={1.4} dash /><Note x={384} y={44}>r/2</Note>
        </>
      )}
    </Scene>
  );
}

import { Arrow, Block, Dot, Floor, Line, Note, Ring, Scene, Wheel } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, part, rad, range } from "./math";

export function Lift({ done }) {
  return (
    <Scene label="A student stands on a scale in a lift that speeds up downwards" seconds={3} height={250} done={done}>
      {(t) => {
        const y = 24 + 10 * Math.min(t, 2.6) ** 2;
        return (
          <>
            <Line d="M130 6V244M270 6V244" color={SOFT} />
            <Line d={`M200 0V${y}`} w={3} />
            <g transform={`translate(0 ${y})`}>
              <rect x="146" width="108" height="146" rx="6" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />
              <circle cx="200" cy="52" r="10" fill={INK} /><path d="M200 62V96M200 70L184 88M200 70L216 88M200 96L189 124M200 96L211 124" stroke={INK} strokeWidth="4" />
              <rect x="172" y="125" width="56" height="17" rx="4" fill="var(--stage)" stroke={done ? GOOD : HOT} strokeWidth="2" />
              <Note x={200} y={138} size={12} color={done ? GOOD : HOT}>{done ? "400 N" : "? N"}</Note>
            </g>
            <Arrow from={[300, 80]} to={[300, 140]} /><Note x={310} y={115} at="start" color={HOT}>2 m/s²</Note>
            <Note x={62} y={115}>50 kg</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function OnePush({ done }) {
  return (
    <Scene label="A force of 20 N pushes a block of 3 kg, which pushes a block of 2 kg" seconds={3} height={165} done={done}>
      {(t) => {
        const x = 108 + 7 * t * t;
        return (
          <>
            <Floor y={125} />
            <Arrow from={[x - 88, 95]} to={[x - 32, 95]} /><Note x={x - 62} y={84} color={HOT}>20 N</Note>
            <Block x={x} y={95} w={62} h={58} color={LINE}>3 kg</Block>
            <Block x={x + 54} y={102} w={46} h={44} color={LINE}>2 kg</Block>
            {done && <><Arrow from={[x + 33, 62]} to={[x + 72, 62]} color={GOOD} /><Note x={x + 80} y={67} at="start" color={GOOD}>8 N on the 2 kg block</Note><Note x={200} y={24} color={GOOD}>Together 5 kg, so a = 4 m/s²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Pulley = ({ x, y, r, turn = 0 }) => <><Wheel x={x} y={y} r={r} turn={turn} color={LINE} /><Dot x={x} y={y} r={3} color={LINE} /></>;

export function MovablePulley({ done }) {
  return (
    <Scene label="A string with a 4 kg block runs over a fixed pulley and round a movable pulley that carries 6 kg" seconds={3.2} height={256} done={done}>
      {(t) => {
        const s = 9 * Math.min(2.9, t) ** 2; // The way of the 4 kg block. The movable pulley goes up by half of it.
        const up = s / 2;
        return (
          <>
            <Line d="M90 14H310" w={3} /><Line d={range(12).map((i) => `M${98 + i * 18} 11l7 -7`).join("")} color={SOFT} w={1.5} />
            <Line d="M160 14V48" />
            <Line d={`M140 48V${92 + s}M180 48V${166 - up}M220 14V${166 - up}`} color={HOT} />
            <Pulley x={160} y={48} r={20} turn={(-s / 20) * 57} />
            <Pulley x={200} y={166 - up} r={20} turn={(-s / 40) * 57} />
            <Line d={`M200 ${166 - up}V${206 - up}`} />
            <Block x={140} y={108 + s} w={46} h={32}>4 kg</Block>
            <Block x={200} y={222 - up} w={50} h={34}>6 kg</Block>
            {done && <><Arrow from={[104, 100 + s]} to={[104, 136 + s]} color={GOOD} /><Note x={96} y={122 + s} at="end" color={GOOD}>1.82 m/s²</Note><Arrow from={[240, 230 - up]} to={[240, 212 - up]} color={GOOD} /><Note x={250} y={226 - up} at="start" color={GOOD}>half as much</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlopeAndLoad({ done, picture }) {
  const [cos, sin] = [0.8, 0.6];
  const at = (s, off = 0) => [40 + cos * s - sin * off, 218 - sin * s - cos * off]; // A place on the slope, `off` away from it
  return (
    <Scene label={picture?.alt} seconds={3.2} height={245} done={done}>
      {(t) => {
        const s = 6 * Math.min(2.9, t) ** 2;
        const [x, y] = at(120 + s, 18);
        const wheel = at(288, 18);
        return (
          <>
            <path d={`M40 218L${at(275).join(" ")}V218Z`} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Line d="M84 218A44 44 0 0 0 75 192" w={1.6} /><Note x={104} y={209}>37°</Note>
            <Line d={`M${at(275).join(" ")}L${wheel.join(" ")}`} />
            <Line d={`M${at(140 + s, 18 + 14).join(" ")}L${wheel[0] - sin * 14} ${wheel[1] - cos * 14}M${wheel[0] + 14} ${wheel[1]}V${108 + s}`} color={INK} w={1.8} />
            <Pulley x={wheel[0]} y={wheel[1]} r={14} turn={(s / 14) * 57} />
            <Block x={x} y={y} w={50} h={34} turn={-36.87}>A</Block>
            <Note x={x - 34} y={y - 22}>5 kg</Note>
            <Block x={wheel[0] + 14} y={126 + s} w={40} h={38}>B</Block>
            <Note x={wheel[0] + 42} y={131 + s} at="start">5 kg</Note>
            {done && <><Arrow from={[wheel[0] + 48, 146 + s]} to={[wheel[0] + 48, 176 + s]} color={GOOD} /><Note x={wheel[0] + 58} y={168 + s} at="start" color={GOOD}>1 m/s²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function BlockOnBlock({ done }) {
  return (
    <Scene label="A 2 kg block lies on a 4 kg block, and a force pulls the lower one" seconds={3} height={170} done={done}>
      {(t) => {
        const x = 95 + 9 * t * t;
        return (
          <>
            <Floor y={138} />
            <Block x={x} y={113} w={110} h={48} color={LINE}>4 kg</Block>
            <Block x={x - 10} y={71} w={58} h={34} color={LINE}>2 kg</Block>
            <Arrow from={[x + 56, 113]} to={[x + 112, 113]} /><Note x={x + 120} y={118} at="start" color={HOT}>{done ? "24 N" : "F"}</Note>
            {done && <><Arrow from={[x + 22, 94]} to={[x + 58, 94]} color={GOOD} /><Note x={x + 26} y={78} at="start" color={GOOD}>friction, at most 8 N</Note><Note x={200} y={26} color={GOOD}>Both speed up by at most 4 m/s²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function PushedWedge({ done }) {
  return (
    <Scene label="A wedge speeds up to the left, and a small block on its slope does not slide" seconds={3} height={210} done={done}>
      {(t) => (
        <g>
          <Floor y={180} />
          <g transform={`translate(${-9 * t * t} 0)`}>
            <path d="M170 180L330 80V180Z" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Line d="M212 180A42 42 0 0 0 206 158" w={1.6} /><Note x={228} y={173}>θ</Note>
            <Block x={245} y={119} w={36} h={26} turn={-32}>m</Block>
            {done ? (
              <><Arrow from={[245, 119]} to={[245, 175]} color={LINE} /><Note x={256} y={168} at="start">mg</Note><Arrow from={[245, 119]} to={[210, 63]} color={GOOD} /><Note x={202} y={56} at="end" color={GOOD}>N = mg / cos θ</Note></>
            ) : null}
            <Arrow from={[372, 140]} to={[336, 140]} /><Note x={378} y={145} at="start" color={HOT}>a</Note>
          </g>
          {done && <Note x={200} y={24} color={GOOD} size={15}>a = g tan θ</Note>}
        </g>
      )}
    </Scene>
  );
}

export function Turntable({ done }) {
  const slip = 2.4; // seconds in the drawing, 0.47 s in the question
  return (
    <Scene label="A coin on a table that turns faster and faster, seen from above" seconds={done ? 3.6 : 2.3} height={220} done={done}>
      {(t) => {
        const angle = -(2.67 / 4) * (Math.min(t, slip) / slip) ** 2 + rad(35);
        const table = -(2.67 / 4) * (t / slip) ** 2 + rad(35);
        const away = 80 * part(t, slip, slip + 1.2);
        const [x, y] = [180 + 66 * Math.cos(angle) + away * Math.sin(angle) + away * 0.35 * Math.cos(angle), 112 + 66 * Math.sin(angle) - away * Math.cos(angle) + away * 0.35 * Math.sin(angle)];
        return (
          <>
            <Ring x={180} y={112} r={96} fill="var(--bg-tertiary)" />
            {range(12).map((i) => <Line key={i} d={`M${180 + 84 * Math.cos(table + (i * TAU) / 12)} ${112 + 84 * Math.sin(table + (i * TAU) / 12)}L${180 + 95 * Math.cos(table + (i * TAU) / 12)} ${112 + 95 * Math.sin(table + (i * TAU) / 12)}`} w={1.6} />)}
            <Dot x={180} y={112} r={3.5} color={LINE} />
            <Line d={`M180 112L${180 + 66 * Math.cos(angle)} ${112 + 66 * Math.sin(angle)}`} dash w={1.5} /><Note x={174} y={92}>0.2 m</Note>
            <Dot x={x} y={y} r={8} color={HOT} />
            <Note x={292} y={36} at="start" color={HOT}>6 rad/s²</Note>
            {done && <Note x={292} y={204} at="start" color={GOOD}>{t < slip ? `ω = ${(2.83 * clamp(t / slip)).toFixed(1)} rad/s` : "Slips at 2.83"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

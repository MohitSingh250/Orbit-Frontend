import { Arrow, Dot, Line, Ring, Spring } from "../figures/kit";
import { HOT, INK, SOFT, range, through, trace } from "../figures/math";

const BLUE = "var(--accent-blue)";
const PURPLE = "var(--accent-purple)";
const cylinder = (px, dots) => (
  <>
    <Line d="M196 22H52V90H196" color={INK} />
    <Line d={`M${px} 24V88M${px} 56H${px + 26}M${px + 26} 46V66`} color={HOT} w={5} />
    {dots}
  </>
);

/** One small picture for each experiment, 240 wide and 112 high. */
const SKETCHES = {
  throw: () => <><Line d="M20 92H220" /><Line d={through(trace((x) => [x, 92 - 0.013 * (x - 34) * (190 - x)], 34, 190))} color={HOT} w={2.6} /><Line d={through(trace((x) => [x, 92 - 0.0062 * (x - 34) * (190 - x)], 34, 190))} dash w={1.6} /><Dot x={34} y={92} r={5} /><Dot x={150} y={92 - 0.013 * 116 * 40} r={6} color={HOT} /></>,
  slope: () => <><path d="M44 94H200V26Z" fill="var(--bg-hover)" /><Line d="M44 94L200 26" color={INK} w={2.6} /><Line d="M28 94H212" /><g transform="translate(130 56.5) rotate(-23.5)"><rect x="-15" y="-30" width="30" height="30" rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Arrow from={[17, -14]} to={[50, -14]} /></g></>,
  spring: () => <><Line d="M34 26V88" color={INK} w={3} /><Line d="M34 88H214" /><Spring from={[34, 68]} to={[138, 68]} coils={9} r={9} /><rect x="138" y="48" width="40" height="40" rx="6" fill={HOT} /><Line d="M196 50v36" dash /></>,
  orbit: () => <><ellipse cx="112" cy="56" rx="78" ry="40" stroke={HOT} strokeWidth="2.4" /><Dot x={146} y={56} r={14} color={BLUE} /><Dot x={60} y={26} r={6} /><Arrow from={[60, 26]} to={[34, 42]} color={PURPLE} /></>,
  gas: () => cylinder(142, [[70, 40], [96, 66], [118, 34], [84, 80], [126, 74], [108, 50], [64, 62]].map(([x, y]) => <Dot key={x} x={x} y={y} r={3.6} />)),
  lens: () => <><Line d="M20 60H220" w={1.5} /><path d="M120 12Q136 60 120 104Q104 60 120 12Z" stroke={INK} strokeWidth="2" fill={BLUE} fillOpacity="0.2" /><Arrow from={[58, 60]} to={[58, 30]} color={INK} w={3} /><Line d="M58 30H120L196 98M58 30L196 96" color={HOT} w={1.8} /><Arrow from={[190, 60]} to={[190, 93]} color={PURPLE} w={3} /></>,
  slits: () => <><Line d="M56 14V40M56 50V62M56 72V98" color={INK} w={3.4} /><Line d="M56 45L176 34M56 67L176 34" color={HOT} w={1.6} />{range(8).map((i) => <rect key={i} x="178" y={14 + i * 10.8} width="26" height="6.6" rx="2" fill={HOT} opacity={1 - Math.abs(i - 3.5) * 0.18} />)}</>,
  magnet: () => <>{range(24).map((i) => <circle key={i} cx={36 + (i % 8) * 24} cy={26 + Math.floor(i / 8) * 30} r="2" fill={BLUE} />)}<path d="M120 20A36 36 0 1 1 84.1 53" stroke={HOT} strokeWidth="2.6" /><Dot x={120} y={20} r={7} /><Arrow from={[128, 20]} to={[162, 20]} color={INK} /></>,
  resonance: () => <><Line d="M28 98H212" /><Line d={through(trace((x) => [x, 98 - 82 / Math.sqrt(1 + ((x - 120) / 15) ** 2)], 30, 210, 120))} color={HOT} w={2.6} /><Line d={through(trace((x) => [x, 98 - 40 / Math.sqrt(1 + ((x - 120) / 34) ** 2)], 30, 210, 120))} dash w={1.6} /><Dot x={120} y={16} r={6} color={HOT} /></>,
  hydrogen: () => <>{[94, 56, 38, 28, 22].map((y, i) => <Line key={y} d={`M52 ${y}H150`} color={i === 1 ? HOT : undefined} />)}<Arrow from={[92, 38]} to={[92, 55]} color={INK} /><Dot x={118} y={56} r={6} color={HOT} /><Line d={through(trace((x) => [x, 47 + Math.sin((x - 160) / 4) * 6], 160, 206, 60))} color="var(--color-error)" w={2.4} /></>,
  titration: () => <><Line d="M114 8V38L118 46M126 8V38L122 46" color={INK} /><path d="M97.5 80H142.5L152 98H88Z" fill={PURPLE} fillOpacity="0.8" /><Line d="M112 56V62L88 98H152L128 62V56" color={INK} w={2.2} /><Dot x={120} y={54} r={3} color={BLUE} /><Line d="M166 94C196 90 190 84 194 58S196 26 220 22" color={HOT} w={2.4} /></>,
  balance: () => cylinder(150, <>{[[70, 38], [98, 74], [124, 44]].map(([x, y]) => <g key={x}><Dot x={x} y={y} r={5} color={BLUE} /><Dot x={x + 9} y={y} r={5} color={BLUE} /></g>)}{[[100, 44], [72, 72], [130, 74]].map(([x, y]) => <Dot key={x} x={x} y={y} r={5} color={HOT} />)}</>),
  circle: () => <><Line d="M60 56H180M120 6V106" w={1.4} /><Ring x={120} y={56} r={42} color={INK} /><Line d="M120 56L150 26.6" color={INK} /><Line d="M150 56V27" color={HOT} w={4} /><Line d="M120 56H150" color={BLUE} w={4} /><Dot x={150} y={26.6} r={5.5} color={HOT} /></>,
  tangent: () => <><Line d="M24 92H216" w={1.4} /><Line d={through(trace((x) => [x, 60 - 30 * Math.sin((x - 60) / 26)], 26, 214))} color={INK} w={2.4} /><Line d="M58 30H144" color={HOT} w={2.6} /><Dot x={100.8} y={30} r={6} color={HOT} /></>,
  area: () => <><path d={through([[62, 92], ...trace((x) => [x, 92 - 0.0125 * (x - 20) * (220 - x) * 0.55], 62, 166), [166, 92]], true)} fill={HOT} fillOpacity="0.45" /><Line d="M14 92H226" color={SOFT} /><Line d={through(trace((x) => [x, 92 - 0.0125 * (x - 20) * (220 - x) * 0.55], 20, 220))} color={INK} w={2.4} /><Dot x={62} y={92} r={5.5} color={HOT} /><Dot x={166} y={92} r={5.5} color={HOT} /></>,
  conic: () => <><Line d="M58 10V102" color={BLUE} w={2.4} />{[0.45, 1, 1.7].map((e) => <Line key={e} d={through(trace((d) => { const r = 30 / (1 - e * Math.cos(d)); return [98 + r * Math.cos(d), 56 - r * Math.sin(d)]; }, e < 1 ? 0 : Math.acos(1 / e) + 0.42, e < 1 ? 2 * Math.PI : 2 * Math.PI - Math.acos(1 / e) - 0.42, 90))} color={e === 1 ? HOT : INK} w={e === 1 ? 2.8 : 1.8} />)}<Dot x={98} y={56} r={4.5} /></>,
};

export default function Sketch({ id }) {
  return (
    <svg viewBox="0 0 240 112" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block w-full h-[132px] bg-fill/60 border-b border-line-soft" style={{ "--stage": "var(--bg-secondary)" }}>
      {SKETCHES[id]()}
    </svg>
  );
}

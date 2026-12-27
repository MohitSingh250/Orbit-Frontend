import { range, through, trace } from "../figures/math";

const oval = (r) => `M${330 - r} 230a${r} ${r * 0.36} 0 1 0 ${2 * r} 0a${r} ${r * 0.36} 0 1 0 ${-2 * r} 0`;
const wave = (height, shift) => through(trace((x) => [x, 235 - height * Math.exp(-(((x - 330) / 190) ** 2)) * Math.cos((x - 330) / 34 + shift)], 20, 520, 160));

const SIDE = 44;
const corner = ([x, y], i) => [x + SIDE * Math.cos((Math.PI * i) / 3 + Math.PI / 6), y + SIDE * Math.sin((Math.PI * i) / 3 + Math.PI / 6)];
const cell = ([q, r]) => [330 + SIDE * Math.sqrt(3) * (q + r / 2), 215 + SIDE * 1.5 * r];
const CELLS = [[0, 0], [1, 0], [-1, 0], [2, 0], [0, 1], [1, 1], [-1, 1], [0, -1], [1, -1], [2, -1], [0, 2], [2, -2]].map(cell);
const ring = (middle) => through(range(6).map((i) => corner(middle, i)), true);

/** For each subject: thin lines, and the way of the small planet among them. */
const ART = {
  Physics: { lines: [70, 125, 185, 250].map(oval), way: oval(185), more: <><circle cx="330" cy="230" r="17" /><circle cx="205" cy="230" r="6" /><circle cx="330" cy="140" r="9" /><circle cx="330" cy="255.2" r="4.5" /></> },
  Chemistry: { lines: CELLS.map(ring), way: ring(CELLS[0]), more: [CELLS[1], CELLS[4], CELLS[7]].map((middle) => <circle key={middle[0]} cx={middle[0]} cy={middle[1]} r="25" />) },
  Maths: { lines: [150, 105, 60, 20].map((height, i) => wave(height, i * 0.25)), way: wave(150, 0), back: true, more: <path d="M20 235H520M330 40V400" strokeDasharray="3 7" /> },
};
ART.Mathematics = ART.Maths;

/** A quiet drawing of the subject for the room under a short question. It says nothing about the question itself. */
export default function SubjectArt({ subject }) {
  const { lines, way, back, more } = ART[subject] || ART.Physics;
  return (
    <div aria-hidden="true" className="subject-art">
      <svg viewBox="0 0 520 400" preserveAspectRatio="xMaxYMax" fill="none">
        <g stroke="var(--border-primary)" strokeWidth="1.4">{lines.map((d) => <path key={d} d={d} />)}{more}</g>
        <circle r="5.5" fill="var(--brand-orange)" className="subject-planet" style={{ offsetPath: `path("${way}")`, animationDirection: back && "alternate" }} />
      </svg>
    </div>
  );
}

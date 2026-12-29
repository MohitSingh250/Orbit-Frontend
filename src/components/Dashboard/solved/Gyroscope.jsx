import { along, seen } from "../../../utils/solved";
import Lit from "./Lit";
import { Beside, Subjects } from "./Parts";

const VIEW = [-106, -76, 212, 152];
// How each ring hangs in the picture: its radius, where its own two axes point (to the right, down and away from the reader),
// how far from its left end the light begins, so that no other ring hides it, and the pieces of its way that can be seen.
const RINGS = {
  easy: [57, [-0.9113, -0.1635, 0.3778], [-0.2391, -0.537, -0.809], 1.15, [[0, 0.28], [0.65, 0.76]]],
  medium: [77.5, [0.9135, -0.4067, 0], [-0.2391, -0.537, -0.809], 0.35, [[0, 0.37], [0.44, 0.5], [0.79, 0.84], [0.91, 0.99]]],
  hard: [98, [0.9135, -0.4067, 0], [-0.1783, -0.4005, 0.8988], 0.25, [[0, 0.47], [0.52, 0.62], [0.86, 0.94]]],
};
const WIDE = 9; // half of how wide a ring is
const RIBS = 120;

/** The lit part of a ring, as ribs across it. It runs from the left over the side that is near the reader. */
function ribs(id, share) {
  const [r, u, v, begin, parts] = RINGS[id];
  const lit = along(parts, share);
  const [ax, ay] = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2]].map((d) => d * WIDE);
  const end = Math.atan2(v[0], u[0]) + Math.PI;
  const way = u[2] * Math.cos(end + Math.PI / 2) + v[2] * Math.sin(end + Math.PI / 2) < 0 ? 1 : -1;
  return Array.from({ length: RIBS + 1 }, (_, i) => {
    const angle = end + way * (begin + (lit * 2 * Math.PI * i) / RIBS);
    const [x, y] = [0, 1].map((axis) => r * (u[axis] * Math.cos(angle) + v[axis] * Math.sin(angle)));
    return `M${(x - ax).toFixed(1)} ${(y - ay).toFixed(1)}L${(x + ax).toFixed(1)} ${(y + ay).toFixed(1)}`;
  }).join("");
}

/** Friday, the day of Venus: three rings that hang in each other around a small sun. Each lights up as far as its level is solved. */
export default function Gyroscope({ levels, subjects, grown, toneOf, mine, ...rest }) {
  // Each ring has its own lit picture with nothing else on it, because the rings cross each other.
  const layers = levels.map((l) => ({
    src: `gyro-${l.id}`,
    hole: l.share > 0 && <path d={ribs(l.id, seen(l.share) * grown)} stroke={toneOf(l.id)} strokeWidth="7" className="transition-[stroke]" />,
  }));
  return (
    <>
      <Beside levels={levels} {...rest}><div className="max-w-[360px] mx-auto"><Lit view={VIEW} dull="gyro" layers={layers} /></div></Beside>
      <Subjects subjects={subjects} mine={mine} />
    </>
  );
}

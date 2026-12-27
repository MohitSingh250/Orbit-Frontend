import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, soft, through } from "../math";
import { cross, plus, scaled, space, unit } from "./kit-maths-b-space";

/** Words that are raised, as in e to the power of 2. What follows needs `<tspan dy="5">`. */
export const Raised = ({ children }) => <tspan dy="-5" fontSize="11">{children}</tspan>;

/** The three axes of space, each with its length. `at` comes from `space`. */
export const Room = ({ at, long: [x, y, z], names = ["x", "y", "z"] }) => {
  const zero = at([0, 0, 0]);
  return [[x, 0, 0], [0, y, 0], [0, 0, z]].map((tip, i) => {
    const [px, py] = at(tip);
    const far = Math.hypot(px - zero[0], py - zero[1]) || 1;
    return <g key={i}><Arrow from={zero} to={[px, py]} color={LINE} w={1.4} /><Note x={px + (11 * (px - zero[0])) / far} y={py + (11 * (py - zero[1])) / far + 4.5} size={13}>{names[i]}</Note></g>;
  });
};

/** The mark of a right angle at `p` between the directions `u` and `v`. */
export const Right = ({ at, p, u, v, r = 0.3, color = INK }) => {
  const [a, b] = [scaled(unit(u), r), scaled(unit(v), r)];
  return <Line d={through([plus(p, a), plus(plus(p, a), b), plus(p, b)].map(at))} color={color} w={1.6} />;
};

/** The edges of a box whose corner is at 0. Its sides are the three vectors. */
export const BoxEdges = ({ at, sides: [a, b, c], color = SOFT, w = 1.5 }) => {
  const corners = [[0, 0, 0], a, b, plus(a, b)];
  return <Line d={corners.map((p) => through([at(p), at(plus(p, c))])).join("") + [[0, 0, 0], c].map((p) => through([p, plus(p, a), plus(plus(p, a), b), plus(p, b)].map(at), true)).join("")} color={color} w={w} />;
};

/** A box with the sides a, b, c and its long diagonal: Pythagoras in the floor, then upwards. `ends` are the words at 0 and at the far corner. */
export function BoxDiagonal({ label, size: [a, b, c], names = [a, b, c], px, y0, ends = [], floor, sums, result, chain, done }) {
  return (
    <Scene label={label} seconds={done ? 6 : 8} height={234} done={done}>
      {(t) => {
        const at = space(150, y0, px, 33 + (done ? 0 : 13 * Math.sin((TAU * t) / 8)), 20);
        const [low, up] = [soft(part(t, 0.5, 1.8)), soft(part(t, 2.4, 3.9))];
        const [far, foot] = [[a, b, c], [a, b, 0]];
        const [fx, fy] = at(far);
        return (
          <>
            {(done || !chain) && <BoxEdges at={at} sides={[[a, 0, 0], [0, b, 0], [0, 0, c]]} color={LINE} w={1.3} />}
            <Arrow from={at([0, 0, 0])} to={at(far)} color={done && up === 1 ? GOOD : HOT} w={2.6} />
            {chain && <><Arrow from={at([0, 0, 0])} to={at([a, 0, 0])} color={INK} /><Arrow from={at([a, 0, 0])} to={at(foot)} color={INK} /><Arrow from={at(foot)} to={at(far)} color={INK} /></>}
            {done && low > 0 && <Line d={through([at([0, 0, 0]), at(scaled(foot, low))])} color={GOOD} w={2.4} />}
            {done && low === 1 && <Right at={at} p={foot} u={[-a, -b, 0]} v={[0, 0, 1]} r={14 / px} />}{done && up > 0 && <Line d={through([at(foot), at([a, b, c * up])])} color={INK} w={2.4} />}
            {!chain && <><Dot x={at([0, 0, 0])[0]} y={at([0, 0, 0])[1]} r={4} /><Dot x={fx} y={fy} r={4.5} color={done && up === 1 ? GOOD : HOT} /></>}
            {(chain ? [[a / 2, 0, 0], [a, b / 2, 0], [a, b, c / 2]] : [[a / 2, b, 0], [a, b / 2, 0], [a, b, c / 2]]).map((p, i) => { const [x, y] = at(p); return <Note key={i} x={x + (i === 0 ? (chain ? -10 : 12) : i === 1 ? -4 : 9)} y={y + (i === 0 && chain ? -4 : i === 2 ? 5 : 17)} at={i === 2 ? "start" : i === 0 && chain ? "end" : "middle"} color={INK}>{names[i]}</Note>; })}
            {ends[0] && <Note x={at([0, 0, 0])[0] - 30} y={at([0, 0, 0])[1] - 6} at="end">{ends[0]}</Note>}{ends[1] && <Note x={fx + 33} y={fy + 4} at="start">{ends[1]}</Note>}
            {!done && <Note x={270} y={120} at="start" color={HOT} size={15}>{ends[0] ? "distance" : "length"} = ?</Note>}
            {done && low === 1 && <Note x={262} y={150} at="start" color={INK}>{floor}</Note>}{done && up === 1 && <><Note x={262} y={176} at="start" color={INK}>{sums}</Note><Note x={262} y={204} at="start" color={GOOD} size={16}>{result}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** A flat shape in space with the sides `a` and `b`. With the solution the view turns until we look straight at it. `half` draws a triangle. */
export function SeenFromTheFront({ label, a, b, names, corners, half, after, sum, done }) {
  const n = unit(cross(a, b));
  const front = [(Math.atan2(n[1], n[0]) * 180) / Math.PI, (Math.asin(n[2]) * 180) / Math.PI];
  const middle = scaled(plus(a, b), half ? 1 / 3 : 1 / 2);
  return (
    <Scene label={label} seconds={done ? 6 : 8} height={210} done={done}>
      {(t) => {
        const share = done ? soft(part(t, 0.5, 3.6)) : 0;
        const sway = done ? 0 : 14 * Math.sin((TAU * t) / 8);
        const view = space(150, 104, mix(38, 44, share) * (half ? 0.85 : 1), mix(front[0] + 62, front[0], share) + sway, mix(front[1] + 4, front[1], share));
        const at = (p) => view(plus(p, middle, -1));
        const shape = half ? [[0, 0, 0], a, b] : [[0, 0, 0], a, plus(a, b), b];
        const color = share === 1 ? GOOD : HOT;
        const label3 = (p, words, far) => { const [x, y] = at(p); const [mx, my] = [150, 104]; const d = Math.hypot(x - mx, y - my) || 1; return <Note key={words} x={x + (far * (x - mx)) / d} y={y + (far * (y - my)) / d + 5} color={INK}>{words}</Note>; };
        return (
          <>
            {share === 1 && half && <path d={through([a, plus(a, b), b].map(at))} stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />}
            <path d={through(shape.map(at), true)} fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
            <Arrow from={at([0, 0, 0])} to={at(a)} color={INK} w={2.4} /><Arrow from={at([0, 0, 0])} to={at(b)} color={INK} w={2.4} />
            {share === 1 && <Right at={at} p={[0, 0, 0]} u={a} v={b} r={0.35} />}
            {corners ? [[0, 0, 0], a, b].map((p, i) => label3(p, corners[i], 17)) : [scaled(a, 0.5), scaled(b, 0.5)].map((p, i) => label3(p, names[i], 15))}
            {share === 1 ? <><Note x={256} y={76} at="start" color={INK}>both sides are 3</Note><Note x={256} y={100} at="start" color={INK}>at a right angle</Note><Note x={256} y={132} at="start" color={GOOD} size={15}>{sum}</Note></> : <Note x={270} y={100} at="start" color={HOT} size={15}>{after}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

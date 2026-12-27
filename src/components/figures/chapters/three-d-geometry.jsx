import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, TAU, mix, part, rad, soft, through, trace } from "../math";
import { BoxDiagonal, BoxEdges, Right, Room, SeenFromTheFront } from "./kit-maths-b";
import { bend, cross, dot, plus, scaled, space, unit } from "./kit-maths-b-space";

const number = (x, digits = 1) => x.toFixed(digits).replace("-", "−");
const words = (p) => `(${p.map((v) => String(v).replace("-", "−")).join(", ")})`;
/** A point in space with words beside it. */
const Point = ({ at, p, color = INK, dx = 9, dy = 5, side = "start", r = 5, children }) => {
  const [x, y] = at(p);
  return <><Dot x={x} y={y} r={r} color={color} />{children && <Note x={x + dx} y={y + dy} at={side} color={color}>{children}</Note>}</>;
};
/** A straight line through `p` along `way`, between two values of its parameter. */
const Ray = ({ at, p, way, from, to, ...props }) => <Line d={through([at(plus(p, way, from)), at(plus(p, way, to))])} {...props} />;

export const DistanceInSpace = ({ done }) => (
  <BoxDiagonal done={done} label="The points (1, 2, 3) and (4, 6, 15) as opposite corners of a box" size={[3, 4, 12]} px={13.6} y0={184} ends={["(1, 2, 3)", "(4, 6, 15)"]} names={["3", "4", "12"]} floor="floor: √(3² + 4²) = 5" sums="then: √(5² + 12²)" result="= 13" />
);
export const TriangleInSpace = ({ done }) => (
  <SeenFromTheFront done={done} half label="The triangle with the corners (1, 1, 1), (2, 3, 3) and (3, 2, −1), seen from a slant" a={[1, 2, 2]} b={[2, 1, -2]} corners={["A", "B", "C"]} after="area = ?" sum="area ½ · 3 · 3 = 4.5" />
);

export function ThirdAngle({ done }) {
  const way = [0.5, 0.5, Math.SQRT1_2];
  return (
    <Scene label="A line that makes 60 degrees with the x-axis and with the y-axis" seconds={8} height={226} done={done}>
      {(t) => {
        const at = space(120, 150, 150, -28 + 9 * Math.sin((TAU * t) / 8), 22);
        const O = [0, 0, 0];
        const share = done ? soft(part(t, 0.6, 2)) : 0;
        const beside = (axis, r) => at(scaled(unit(plus(axis, way)), r)); // Beside the middle of an arc
        const mid = beside([0, 0, 1], 0.6);
        return (
          <>
            <Room at={at} long={[1.1, 1.3, 0.86]} />
            <Line d={through([at(scaled(way, 1)), at([0.5, 0.5, 0]), at([0.5, 0, 0])]) + through([at([0.5, 0.5, 0]), at([0, 0.5, 0])])} dash w={1.4} />
            <Line d={through(bend(O, [1, 0, 0], way, 0.32).map(at))} color={INK} /><Line d={through(bend(O, [0, 1, 0], way, 0.6).map(at))} color={INK} />
            <Line d={through(bend(O, [0, 0, 1], way, 0.46, done ? share || 0.01 : 1).map(at))} color={done ? GOOD : HOT} w={2.6} /><Arrow from={at(O)} to={at(way)} color={HOT} w={2.8} />
            {[[[1, 0, 0], 0.46], [[0, 1, 0], 0.74]].map(([axis, r], i) => <Note key={i} x={beside(axis, r)[0]} y={beside(axis, r)[1] + 5} color={INK} clear>60°</Note>)}
            <Note x={mid[0]} y={mid[1] + 4} color={done ? GOOD : HOT} size={15} clear>{done ? (share === 1 ? "45°" : "") : "?"}</Note>
            {done && share === 1 && <><Note x={392} y={60} at="end">¼ + ¼ + cos² γ = 1</Note><Note x={392} y={84} at="end" color={GOOD}>cos² γ = ½</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoFaceDiagonals({ done }) {
  const [P, Q] = [[1, 1, 0], [0, 1, 1]];
  return (
    <Scene label="A cube with the directions (1, 1, 0) and (0, 1, 1) from one corner" seconds={8} height={226} done={done}>
      {(t) => {
        const at = space(110, 148, 118, 26 + 14 * Math.sin((TAU * t) / 8), 20);
        const close = done ? soft(part(t, 0.8, 2.4)) : 0;
        const color = close === 1 ? GOOD : HOT;
        const O = [0, 0, 0];
        const mid = at(scaled(unit(plus(P, Q)), 0.46));
        return (
          <>
            <BoxEdges at={at} sides={[[1, 0, 0], [0, 1, 0], [0, 0, 1]]} color={LINE} w={1.3} />
            {close === 1 && <path d={through([O, P, Q].map(at), true)} fill={GOOD} fillOpacity="0.2" />}
            {close > 0 && <Line d={through([at(P), at(plus(P, plus(Q, P, -1), close))])} color={color} w={2.4} />}
            <Arrow from={at(O)} to={at(P)} color={INK} w={2.6} /><Arrow from={at(O)} to={at(Q)} color={INK} w={2.6} /><Line d={through(bend(O, P, Q, 0.32).map(at))} color={color} w={2.2} />
            <Note x={mid[0] + 6} y={mid[1] + 5} color={color} size={15}>{close === 1 ? "60°" : "?"}</Note><Note x={at(P)[0] + 8} y={at(P)[1] + 14} at="start" color={INK}>(1, 1, 0)</Note><Note x={at(Q)[0] + 8} y={at(Q)[1] - 4} at="start" color={INK}>(0, 1, 1)</Note>
            {close === 1 && <><Note x={392} y={116} at="end" color={GOOD}>three face diagonals:</Note><Note x={392} y={136} at="end" color={GOOD}>all sides are equal</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** The shortest way from a point to a line, and the image on the other side with `image`. */
function PointAndLine({ label, q, start, way, best, reach, swing, view, spot, zero, image, notes, after, done }) {
  return (
    <Scene label={label} seconds={done ? 6 : 6} height={216} done={done}>
      {(t) => {
        const s = done ? mix(swing[0], best, soft(part(t, 0.4, 2.6))) : (swing[0] + swing[1]) / 2 + ((swing[0] - swing[1]) / 2) * Math.cos((TAU * t) / 6);
        const base = space(...view);
        const at = (p) => base(plus(p, zero, -1));
        const p = plus(start, way, s);
        const end = done && t > 2.6;
        const over = image && done ? soft(part(t, 3, 4.6)) : 0;
        const far = plus(p, plus(p, q, -1), over);
        return (
          <>
            <Ray at={at} p={start} way={way} from={reach[0]} to={reach[1]} color={INK} w={2.4} />
            <Line d={through([at(q), at(p)])} color={end ? GOOD : HOT} w={2.8} />{over > 0 && <Line d={through([at(p), at(far)])} color={GOOD} w={2.8} dash />}
            {end && <Right at={at} p={p} u={plus(q, p, -1)} v={way} r={0.42} />}
            <Point at={at} p={q} color={HOT} {...spot}>{words(q)}</Point><Point at={at} p={p} color={end ? GOOD : INK} {...notes.foot}>{end ? words(p.map((v) => Math.round(v))) : ""}</Point>
            {over === 1 && <Point at={at} p={far} color={GOOD} {...notes.image}>{words(far.map((v) => Math.round(v)))}</Point>}
            {done ? <><Note x={392} y={30} at="end" color={end ? GOOD : HOT}>distance² = {number(dot(plus(q, p, -1), plus(q, p, -1)))}</Note>{t > (image ? 4.6 : 2.6) && after.map((line, i) => <Note key={line} x={392} y={52 + i * 20} at="end" color={GOOD}>{line}</Note>)}</>
              : <Note x={392} y={30} at="end" color={HOT}>{image ? "Where is the image?" : "Where is it shortest?"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}
export const FootOnLine = ({ done }) => (
  <PointAndLine done={done} label="The point (1, 2, −3) and the line through (−1, 3, 0) with the direction (2, −2, −1)" q={[1, 2, -3]} start={[-1, 3, 0]} way={[2, -2, -1]} best={1} reach={[-0.6, 2.4]} swing={[-0.2, 0.75]}
    view={[190, 96, 30, 62, 16]} zero={[1, 1, -1]} spot={{ dx: 0, dy: 20, side: "middle" }} notes={{ foot: { dx: -4, dy: -12, side: "end" } }} after={["0 + 1 + 4 = 5"]} />
);
export const ImageInLine = ({ done }) => (
  <PointAndLine done={done} image label="The point (4, 1, 2) and the line through (1, 0, 0) with the direction (1, 1, 1)" q={[4, 1, 2]} start={[1, 0, 0]} way={[1, 1, 1]} best={2} reach={[0.35, 3.5]} swing={[0.6, 1.6]}
    view={[170, 112, 54, 2, 9]} zero={[3, 2, 2]} spot={{ dx: -10, dy: 5, side: "end" }} notes={{ foot: { dx: 12, dy: 17 }, image: { dx: 10, dy: 4 } }} after={["foot = the middle"]} />
);

export function DoTheyMeet({ done }) {
  const meet = [5, 4, 7];
  return (
    <Scene label="Two lines in space, seen from one side" seconds={done ? 8 : 0} height={214} done={done} later>
      {(t) => {
        const base = space(190, 108, 27, 30 + (done ? 32 * Math.sin((TAU * t) / 8) : 0), 18);
        const at = (p) => base(plus(p, meet, -1));
        return (
          <>
            <Ray at={at} p={[1, 2, 3]} way={[2, 1, 2]} from={-0.4} to={2.8} color={INK} w={2.6} /><Ray at={at} p={[4, 1, 5]} way={[1, 3, 2]} from={-0.6} to={1.5} color={HOT} w={2.6} />
            <Point at={at} p={[1, 2, 3]} dx={11} dy={8}>(1, 2, 3)</Point><Point at={at} p={[4, 1, 5]} color={HOT} dx={-10} side="end">(4, 1, 5)</Point>
            {done ? <><Point at={at} p={meet} color={GOOD} dx={12} dy={14}>{t > 1 ? "(5, 4, 7)" : ""}</Point>{t > 1 && <><Note x={392} y={24} at="end">From every side</Note><Note x={392} y={43} at="end">they cross in the same point</Note></>}</>
              : <><Note x={392} y={24} at="end">From one side you cannot see</Note><Note x={392} y={43} at="end">if they really meet</Note><Note x={at(meet)[0] + 14} y={at(meet)[1] + 16} at="start" color={HOT} size={16}>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function PassingLines({ done }) {
  const [b1, b2, a2] = [[1, 2, 2], [2, 1, -2], [3, 6, 0]];
  const [best1, best2] = [5 / 3, -4 / 3];
  return (
    <Scene label="Two lines that pass each other in space, with a connection between them" seconds={done ? 7 : 6} height={222} done={done}>
      {(t) => {
        const share = done ? soft(part(t, 0.4, 3)) : 0;
        const swing = done ? 0 : Math.sin((TAU * t) / 6);
        const [s, u] = [mix(0.55, best1, share) + 0.45 * swing, mix(0.05, best2, share) - 0.4 * swing];
        const base = space(140, 106, 30, 22 + (done && t > 3 ? 14 * Math.sin((TAU * (t - 3)) / 4) : 0), 5);
        const at = (p) => base(plus(p, [1, 2.9, 2.6], -1));
        const [p, q] = [scaled(b1, s), plus(a2, b2, u)];
        const d = Math.hypot(...plus(p, q, -1));
        const end = done && share === 1;
        return (
          <>
            <Ray at={at} p={[0, 0, 0]} way={b1} from={-0.2} to={2.9} color={INK} w={2.5} /><Ray at={at} p={a2} way={b2} from={-2.4} to={0.25} color={LINE} w={2.5} />
            <Line d={through([at(p), at(q)])} color={end ? GOOD : HOT} w={2.8} /><Point at={at} p={p} color={end ? GOOD : HOT} r={4.5} /><Point at={at} p={q} color={end ? GOOD : HOT} r={4.5} />
            {end && <><Right at={at} p={p} u={plus(q, p, -1)} v={b1} r={0.45} /><Right at={at} p={q} u={plus(p, q, -1)} v={b2} r={0.45} /></>}
            <Point at={at} p={[0, 0, 0]} r={3.5} dx={-9} dy={4} side="end">0</Point><Point at={at} p={a2} r={3.5} dx={11} dy={5} color={LINE}>(3, 6, 0)</Point>
            {done ? <Note x={392} y={84} at="end" color={end ? GOOD : HOT} size={15}>{end ? "18/9 = 2" : `distance ${number(d)}`}</Note> : <Note x={392} y={84} at="end" color={HOT}>shortest distance: ?</Note>}{end && <Note x={392} y={108} at="end" color={GOOD}>at 90° to both lines</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TurnToMeet({ done }) {
  const start = [1, 1, 1];
  return (
    <Scene label="A line through (1, 1, 1) with the direction (1, 2, k) and the line x = y − 1 = z" seconds={6} height={216} done={done}>
      {(t) => {
        const k = done ? mix(3, 1, soft(part(t, 0.4, 3))) : 3 + 0.9 * Math.sin((TAU * t) / 6);
        const turn = -20 + (done && t > 3.2 ? 24 * Math.sin((TAU * (t - 3.2)) / 2.8) : 0);
        const base = space(170, 116, 44, turn, 10);
        const at = (p) => base(plus(p, [1.5, 2, 1.6], -1));
        const way = scaled(unit([1, 2, k]), Math.sqrt(6));
        const end = done && k === 1;
        return (
          <>
            <Room at={(p) => { const o = [340, 186]; const c = space(0, 0, 26, turn, 10)(p); return [o[0] + c[0], o[1] + c[1]]; }} long={[1, 1, 1]} />
            <Ray at={at} p={[0, 1, 0]} way={[1, 1, 1]} from={0} to={3.3} color={INK} w={2.5} /><Ray at={at} p={start} way={way} from={-0.5} to={1.75} color={end ? GOOD : HOT} w={2.7} />
            <Point at={at} p={start} color={end ? GOOD : HOT} dx={-10} side="end">(1, 1, 1)</Point><Point at={at} p={[0, 1, 0]} dx={11}>(0, 1, 0)</Point>
            {end && <Point at={at} p={[2, 3, 2]} color={GOOD} dx={12} dy={12}>(2, 3, 2)</Point>}
            <Note x={16} y={28} at="start" color={end ? GOOD : HOT} size={15}>k = {number(k)}</Note>{done && <Note x={16} y={50} at="start">k − 1 = {number(k - 1)}</Note>}{!done && <Note x={16} y={50} at="start">direction (1, 2, k)</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function CubeDiagonals({ done }) {
  const [M, u, v] = [[0.5, 0.5, 0.5], [1, 1, 1], [1, 1, -1]];
  return (
    <Scene label="A cube with two of its space diagonals" seconds={8} height={226} done={done}>
      {(t) => {
        const share = done ? soft(part(t, 0.4, 3)) : 0;
        // With the solution we look straight at the plane of both diagonals: along (1, −1, 0)
        const base = space(150, 112, 118, mix(14, -45, share) + (done ? 0 : 13 * Math.sin((TAU * t) / 8)), mix(18, 0, share));
        const at = (p) => base(plus(p, M, -1));
        const end = share === 1;
        const lines = [[[0, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 0]]];
        return (
          <>
            <BoxEdges at={at} sides={[[1, 0, 0], [0, 1, 0], [0, 0, 1]]} color={LINE} w={1.4} />
            {lines.map((pair, i) => <Line key={i} d={through(pair.map(at))} color={i ? INK : HOT} w={2.8} />)}<Line d={through(bend(M, u, v, 0.26).map(at))} color={done ? GOOD : HOT} w={2.4} />
            {end ? <><Note x={at(M)[0] + 40} y={117} at="start" color={GOOD} size={15}>70.5°</Note><Note x={at([0.5, 0.5, 0])[0]} y={at([0, 0, 0])[1] + 19} color={INK}>√2</Note><Note x={at([0, 0, 0])[0] - 9} y={117} at="end" color={INK}>1</Note><Note x={256} y={88} at="start">both diagonals: √3</Note><Note x={256} y={132} at="start" color={GOOD} size={15}>cos θ = 1/3</Note></>
              : <Note x={272} y={108} at="start" color={HOT}>{done ? "" : "angle = ?"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** A piece of a plane around `middle`. `u` is one direction in it and `n` its normal. */
const Sheet = ({ at, middle, u, n, wide, high, color = LINE }) => {
  const [a, b] = [scaled(unit(u), wide), scaled(unit(cross(n, u)), high)];
  return <path d={through([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([s, r]) => at(plus(plus(middle, a, s), b, r))), true)} fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.6" />;
};
export function MirrorPlane({ done }) {
  const [n, foot] = [[1, 2, 2], [1, 2, 2]];
  return (
    <Scene label="The plane x + 2y + 2z = 9 and the origin" seconds={done ? 6 : 8} height={226} done={done}>
      {(t) => {
        const at = space(118, 150, 33, -14 + (done ? 0 : 9 * Math.sin((TAU * t) / 8)), 20);
        const [go, over, line] = [soft(part(t, 0.4, 1.8)), soft(part(t, 2, 3.2)), part(t, 3.6, 4.4)];
        const O = [0, 0, 0];
        return (
          <>
            {done && over > 0 && <Line d={through([at(foot), at(plus(foot, foot, over))])} color={GOOD} w={2.8} dash />}
            <Room at={at} long={[3, 6.4, 4.3]} /><Sheet at={at} middle={foot} u={[2, -1, 0]} n={n} wide={2.6} high={2.3} color={HOT} />
            {!done && <Note x={at([0, 2, 2.5])[0] + 90} y={26} at="start" color={HOT}>x + 2y + 2z = 9</Note>}
            {done && go > 0 && <Line d={through([at(O), at(scaled(foot, go))])} color={GOOD} w={2.8} />}{done && go === 1 && <><Right at={at} p={foot} u={[-1, -2, -2]} v={[2, -1, 0]} r={0.4} /><Point at={at} p={foot} color={GOOD} dx={11} dy={14}>(1, 2, 2)</Point></>}
            {done && over === 1 && <Point at={at} p={[2, 4, 4]} color={GOOD} dx={10} dy={2}>(2, 4, 4)</Point>}<Point at={at} p={O} dx={-9} dy={14} side="end">0</Point>
            {done && line > 0 && <g opacity={line}><Ray at={at} p={[0, 0, 1]} way={[2, -1, 0]} from={-1.6} to={1.4} color={INK} w={2.2} /><Point at={at} p={[0, 0, 1]} r={3.5} /><Note x={16} y={218} at="start" color={INK}>C: the line is only parallel</Note></g>}
            {done && over === 1 && <Note x={392} y={218} at="end" color={GOOD} size={15}>distance 9/3 = 3</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function PlaneThroughLine({ done }) {
  const [start, way, second, p, foot, n] = [[1, 0, 0], [1, 2, 2], [2, 1, -2], [3, 0, 5], [1, 2, 4], [2, -2, 1]];
  return (
    <Scene label="A plane through a line and parallel to a second direction, and the point (3, 0, 5)" seconds={done ? 6 : 8} height={226} done={done}>
      {(t) => {
        const base = space(166, 104, 24, 28 + (done ? 0 : 9 * Math.sin((TAU * t) / 8)), 20);
        const at = (q) => base(plus(q, [1.8, 1.6, 2.2], -1));
        const [normal, drop] = [soft(part(t, 0.5, 1.7)), soft(part(t, 2.2, 3.6))];
        const end = done && drop === 1;
        return (
          <>
            <Sheet at={at} middle={[2.2, 2.2, 2]} u={way} n={n} wide={4} high={2.9} />
            <Ray at={at} p={start} way={way} from={-0.55} to={2.1} color={INK} w={2.6} /><Point at={at} p={start} r={4} dx={-9} dy={5} side="end">(1, 0, 0)</Point>
            <Arrow from={at(plus(start, way, 0.35))} to={at(plus(plus(start, way, 0.35), second))} color={INK} /><Note x={at(plus(plus(start, way, 0.35), second))[0] + 9} y={at(plus(plus(start, way, 0.35), second))[1] + 6} at="start" color={INK} clear>(2, 1, −2)</Note>
            {done && normal > 0 && <Arrow from={at(plus(start, way, 0.35))} to={at(plus(plus(start, way, 0.35), unit(n), 2 * normal))} color={LINE} w={2.4} />}{done && normal === 1 && <Note x={at(plus(plus(start, way, 0.35), unit(n), 2))[0] - 6} y={at(plus(plus(start, way, 0.35), unit(n), 2))[1] - 8} at="end">normal</Note>}
            {done && drop > 0 && <Line d={through([at(p), at(plus(p, plus(foot, p, -1), drop))])} color={end ? GOOD : HOT} w={2.8} />}{end && <><Point at={at} p={foot} r={4.5} color={GOOD} /><Right at={at} p={foot} u={plus(p, foot, -1)} v={way} r={0.5} /></>}
            <Point at={at} p={p} color={HOT} dx={-4} dy={-11} side="middle">(3, 0, 5)</Point>
            {done ? end && <><Note x={392} y={176} at="end">2x − 2y + z = 2</Note><Note x={392} y={200} at="end" color={GOOD} size={15}>distance 9/3 = 3</Note></> : <Note x={392} y={200} at="end" color={HOT}>distance to the plane: ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function OverTheAxis({ done }) {
  const A = [3, 0, 0];
  return (
    <Scene label="A point P on the z-axis with the ways to A(3, 0, 0) and B(0, 4, 7)" seconds={done ? 7 : 6} height={232} done={done}>
      {(t) => {
        const turn = done ? soft(part(t, 0.5, 2.8)) : 0;
        const at = space(190, 196, 22, mix(-52, -90, turn), mix(14, 4, turn));
        // B goes around the z-axis until it is opposite to A
        const angle = mix(90, 180, turn);
        const B = [4 * Math.cos(rad(angle)), 4 * Math.sin(rad(angle)), 7];
        const p = [0, 0, done ? mix(5.2, 3, soft(part(t, 3.2, 5))) : 3.6 + 2.1 * Math.cos((TAU * t) / 6)];
        const sum = Math.hypot(3, p[2]) + Math.hypot(4, 7 - p[2]);
        const end = done && t >= 5;
        return (
          <>
            <Room at={at} long={[4.6, turn > 0.6 ? 0.01 : 5, 7.9]} names={["x", turn > 0.6 ? "" : "y", "z"]} />
            {done && <Line d={through(trace((a) => at([4 * Math.cos(rad(a)), 4 * Math.sin(rad(a)), 7]), 90, angle, 40))} dash w={1.6} />}<Line d={through([at([0, 0, 7]), at(B)])} w={1.6} />
            <Line d={through([at(A), at(p), at(B)])} color={end ? GOOD : HOT} w={2.8} />
            <Point at={at} p={A} dx={0} dy={20} side="middle">A</Point><Point at={at} p={B} dx={turn > 0.5 ? -9 : 9} dy={-6} side={turn > 0.5 ? "end" : "start"}>B</Point><Point at={at} p={p} color={end ? GOOD : HOT} dx={turn > 0.5 ? 12 : -12} dy={turn > 0.5 ? -4 : 6} side={turn > 0.5 ? "start" : "end"}>P</Point>
            <Note x={(at([0, 0, 7])[0] + at(B)[0]) / 2} y={(at([0, 0, 7])[1] + at(B)[1]) / 2 - 8} color={INK}>4</Note><Note x={(at([0, 0, 0])[0] + at(A)[0]) / 2} y={(at([0, 0, 0])[1] + at(A)[1]) / 2 + 17} color={INK}>3</Note>
            {done ? <><Note x={286} y={92} at="start" color={end ? GOOD : HOT} size={15}>PA + PB = {number(sum, 2)}</Note>{end && <Note x={286} y={118} at="start" color={GOOD}>√(7² + 7²)</Note>}{t < 3 && <Note x={286} y={118} at="start">B turns round z</Note>}</> : <Note x={286} y={150} at="start" color={HOT}>PA + PB = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, TAU, grid, mix, part, rad, range, soft, through } from "../math";
import { BoxDiagonal, BoxEdges, Right, Room, SeenFromTheFront } from "./kit-maths-b";
import { bend, plus, scaled, space } from "./kit-maths-b-space";

const minus = (x, digits = 1) => x.toFixed(digits).replace("-", "−");
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

export const LengthInSpace = ({ done }) => (
  <BoxDiagonal done={done} label="The vector 3i + 4j + 12k as the diagonal of a box" size={[3, 4, 12]} px={13.6} y0={184} floor="floor: √(3² + 4²) = 5" sums="then: √(5² + 12²)" result="= 13" />
);
export const ThreePerpendicular = ({ done }) => (
  <BoxDiagonal done={done} chain label="Three vectors with the lengths 2, 3 and 6, one after the other, and their sum" size={[2, 3, 6]} names={["a: 2", "b: 3", "c: 6"]} px={25} y0={178} floor="all at right angles" sums="√(2² + 3² + 6²)" result="= 7" />
);
export const Parallelogram = ({ done }) => (
  <SeenFromTheFront done={done} label="The parallelogram with the sides i + 2j + 2k and 2i + j − 2k, seen from a slant" a={[1, 2, 2]} b={[2, 1, -2]} names={["a", "b"]} after="area = ?" sum="area 3 · 3 = 9" />
);

export function RightAngleFor({ done }) {
  const at = grid(150, 160, 33);
  return (
    <Scene label="The vectors a = 2i + λj + k and b = i − 2j + 3k with the angle between them" seconds={5} height={196} done={done}>
      {(t) => {
        const l = done ? mix(0, 2.5, soft(part(t, 0.3, 3.4))) : 0.9 - 0.9 * Math.cos((TAU * t) / 5);
        const [long, product] = [Math.sqrt(5 + l * l), 5 - 2 * l];
        const angle = Math.acos(product / (long * Math.sqrt(14)));
        const [a, b] = [polar(long, angle), [Math.sqrt(14), 0]];
        const end = done && l === 2.5;
        return (
          <>
            {end ? <Right at={at} p={[0, 0]} u={a} v={b} r={0.45} color={GOOD} /> : <Line d={through(bend([0, 0], b, a, 0.9).map(at))} color={HOT} />}
            <Arrow from={at([0, 0])} to={at(b)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(a)} color={end ? GOOD : HOT} w={2.6} />
            <Note x={at(b)[0] + 8} y={165} at="start" color={INK}>b</Note><Note x={at(a)[0] + 10} y={at(a)[1] + 2} at="start" color={end ? GOOD : HOT}>a</Note>
            <Note x={16} y={28} at="start" color={end ? GOOD : HOT} size={15}>λ = {minus(l)}</Note><Note x={384} y={28} at="end">{done ? `a · b = 5 − 2λ = ${minus(product)}` : "a = (2, λ, 1), b = (1, −2, 3)"}</Note>
            <Note x={200} y={188} size={13}>We look straight at the plane of a and b</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function EqualDiagonals({ done }) {
  const at = grid(56, 172, 40);
  return (
    <Scene label="A parallelogram with the sides a and b and its two diagonals" seconds={5} height={200} done={done}>
      {(t) => {
        const angle = rad(done ? mix(52, 90, soft(part(t, 0.3, 3.2))) : 58 + 11 * Math.sin((TAU * t) / 5));
        const [a, b] = [[4.2, 0], polar(3.2, angle)];
        const sum = plus(a, b);
        const end = done && t > 3.2;
        return (
          <>
            <Line d={through([a, sum, b].map(at))} dash w={1.6} /><Line d={through([at(b), at(a)])} color={end ? GOOD : INK} w={2.4} />
            <Arrow from={at([0, 0])} to={at(sum)} color={end ? GOOD : HOT} w={2.4} /><Arrow from={at([0, 0])} to={at(a)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(b)} color={INK} w={2.6} />
            <Note x={at([2.1, 0])[0]} y={191} color={INK}>a</Note><Note x={at(scaled(b, 0.5))[0] - 11} y={at(scaled(b, 0.5))[1]} at="end" color={INK}>b</Note>
            {end && <Right at={at} p={[0, 0]} u={a} v={b} r={0.4} color={GOOD} />}
            <Note x={394} y={62} at="end" color={end ? GOOD : HOT}>{done ? `|a + b| = ${Math.hypot(...sum).toFixed(1)}` : "|a + b|"}</Note><Note x={394} y={86} at="end" color={end ? GOOD : INK}>{done ? `|a − b| = ${Math.hypot(...plus(a, b, -1)).toFixed(1)}` : "|a − b|"}</Note>
            {end && <Note x={394} y={118} at="end" color={GOOD} size={15}>90°</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Shadow({ done }) {
  const at = grid(80, 160, 41);
  // Both vectors lie in the plane of the picture: |b| = 3, and a reaches 4 along b
  const [a, b] = [[4, Math.sqrt(10)], [3, 0]];
  return (
    <Scene label="Light falls on the vector a and makes a shadow on the line of b" seconds={4} height={200} done={done}>
      {(t) => (
        <>
          {range(9).map((i) => { const x = 0.25 + i * 0.47; const fall = ((t / 1.33 + i * 0.29) % 1) * 1.1; const top = 3.7 - fall; const end = Math.max(top - 0.5, x < 4 ? (x * a[1]) / 4 : 0); return top > end && <Line key={i} d={through([at([x, top]), at([x, end])])} w={1.6} />; })}
          <Line d={through([at([-0.8, 0]), at([7, 0])])} dash w={1.5} /><Line d={through([at(a), at([4, 0])])} dash w={1.5} color={done ? GOOD : HOT} /><Right at={at} p={[4, 0]} u={[-1, 0]} v={[0, 1]} r={0.3} />
          <Line d={through([at([0, 0]), at([4, 0])])} color={done ? GOOD : HOT} w={8} opacity="0.5" /><Arrow from={at([0, 0])} to={at(a)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(b)} color={INK} w={2.6} />
          <Note x={at(a)[0] + 9} y={at(a)[1] + 5} at="start" color={INK}>a = (4, 1, 3)</Note><Note x={at([5.6, 0])[0]} y={150} color={INK}>b = (1, 2, 2)</Note>
          <Note x={at([2, 0])[0]} y={186} color={done ? GOOD : HOT} size={15}>{done ? "a · b / |b| = 12/3 = 4" : "shadow = ?"}</Note>
        </>
      )}
    </Scene>
  );
}

export function LineOfAnswers({ done }) {
  const [a, b, c] = [[1, 1, 0], [2, 0, 1], [1, 2, 1]];
  return (
    <Scene label="The vectors r = b + ta all end on one line. One of them is perpendicular to c." seconds={done ? 5 : 6} height={220} done={done}>
      {(t) => {
        const s = done ? mix(0.8, -1, soft(part(t, 0.4, 3.4))) : 0.45 + 0.55 * Math.sin((TAU * t) / 6);
        const at = space(236, 108, 62, 75, 45);
        const r = plus(b, a, s);
        const end = done && s === -1;
        return (
          <>
            <Room at={at} long={[3.1, 1.95, 1.75]} />
            <Line d={through([at(plus(b, a, -1.6)), at(plus(b, a, 1.4))])} color={INK} w={2} dash /><Note x={at(plus(b, a, 1.4))[0]} y={at(plus(b, a, 1.4))[1] + 18}>b + ta</Note>
            <Arrow from={at([0, 0, 0])} to={at(b)} color={LINE} w={2.2} /><Note x={at(b)[0] + 26} y={at(b)[1] - 7}>b</Note><Arrow from={at([0, 0, 0])} to={at(c)} color={INK} w={2.4} /><Note x={at(c)[0] - 6} y={at(c)[1] + 14} color={INK}>c</Note>
            <Arrow from={at([0, 0, 0])} to={at(r)} color={end ? GOOD : HOT} w={2.8} /><Note x={at(r)[0] - 10} y={at(r)[1] - 4} at="end" color={end ? GOOD : HOT} size={15}>r</Note>
            {end && <Right at={at} p={[0, 0, 0]} u={r} v={c} r={0.32} color={GOOD} />}
            {done ? <Note x={392} y={26} at="end" color={end ? GOOD : HOT}>r · c = 3 + 3t = {minus(3 + 3 * s)}</Note> : <Note x={392} y={26} at="end" color={HOT}>When is r · c = 0?</Note>}{end && <Note x={392} y={48} at="end" color={GOOD}>r = (1, −1, 1), |r|² = 3</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function BoxGoesFlat({ done }) {
  return (
    <Scene label="The box of the vectors (1, 1, λ), (1, λ, 1) and (λ, 1, 1)" seconds={done ? 6 : 8} height={222} done={done}>
      {(t) => {
        const l = done ? mix(0, -2, soft(part(t, 0.4, 3.2))) : -0.35 + 0.55 * Math.sin((TAU * t) / 8);
        const view = space(150, 112, 46, -60, 10); // Almost along the plane in which the three vectors end up
        const sides = [[1, 1, l], [1, l, 1], [l, 1, 1]];
        const middle = scaled([1, 1, 1], (2 + l) / 2);
        const at = (p) => view(plus(p, middle, -1));
        const volume = (l - 1) ** 2 * (l + 2);
        const flat = done && t > 3.2;
        const corner = (...on) => sides.reduce((sum, side, i) => (on[i] ? plus(sum, side) : sum), [0, 0, 0]);
        const faces = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]];
        return (
          <>
            {faces.flatMap((face, i) => [0, 1].map((far) => <path key={`${i}${far}`} d={through(face.map((on) => at(corner(...on.map((v, n) => (n === 2 - i || (i === 1 && n === 0) || (i === 2 && n === 1) ? v || (n === [2, 0, 1][i] ? far : 0) : v))))), true)} fill={flat ? GOOD : HOT} fillOpacity="0.08" />))}
            <BoxEdges at={at} sides={sides} color={LINE} w={1.4} />
            {sides.map((side, i) => <Arrow key={i} from={at([0, 0, 0])} to={at(side)} color={flat ? GOOD : HOT} w={2.6} />)}<Dot x={at([0, 0, 0])[0]} y={at([0, 0, 0])[1]} r={4} />
            <Note x={280} y={40} at="start" color={flat ? GOOD : HOT} size={15}>λ = {minus(l)}</Note>
            {done ? <><Note x={280} y={64} at="start">volume {minus(volume)}</Note>{flat && <Note x={280} y={90} at="start" color={GOOD}>all in one plane</Note>}</> : <Note x={280} y={64} at="start">When is it flat?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FromLengths({ done }) {
  const at = grid(70, 150, 60);
  const [a, b] = [polar(2, rad(60)), [3, 0]];
  return (
    <Scene label="A triangle with the sides |a| = 2, |b| = 3 and |a − b| = √7" seconds={done ? 5 : 0} height={184} done={done} later>
      {(t) => {
        const [fill, tall] = [part(t, 2, 2.8), part(t, 1, 1.8)];
        const mid = [(a[0] + b[0]) / 2, a[1] / 2];
        return (
          <>
            {done && <path d={through([[0, 0], b, plus(a, b), a].map(at), true)} fill={GOOD} fillOpacity={0.24 * fill} stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" strokeOpacity={fill} />}
            <Line d={through([at(b), at(a)])} color={HOT} w={2.4} /><Arrow from={at([0, 0])} to={at(a)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(b)} color={INK} w={2.6} />
            <Note x={at([0.5, 0])[0] - 12} y={at([0, 0.95])[1]} at="end" color={INK}>a: 2</Note><Note x={at([1.5, 0])[0]} y={170} color={INK}>b: 3</Note><Note x={at(mid)[0] + 10} y={at(mid)[1] - 4} at="start" color={HOT}>a − b: √7</Note>
            <Line d={through(bend([0, 0], b, a, 0.42).map(at))} color={done ? GOOD : HOT} /><Note x={99} y={140} at="start" color={done ? GOOD : HOT}>{done ? "60°" : "?"}</Note>
            {done && tall > 0 && <><Line d={through([at(a), at([1, a[1] * (1 - tall)])])} color={GOOD} dash w={2} />{tall === 1 && <Note x={at([1, 0])[0] + 8} y={at([0, 0.85])[1]} at="start" color={GOOD} clear>√3</Note>}</>}
            {done && t > 3 && <><Note x={300} y={110} at="start">3 · √3 = √27</Note><Note x={300} y={136} at="start" color={GOOD} size={15}>√27² = 27</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function PartAcross({ done }) {
  const at = grid(96, 164, 146);
  const [a, b] = [[1, 0], polar(1, rad(60))];
  return (
    <Scene label="Two unit vectors a and b with 60 degrees between them" seconds={done ? 5 : 0} height={194} done={done} later>
      {(t) => {
        const [half, rise] = [soft(part(t, 0.4, 1.4)), soft(part(t, 1.6, 3))];
        return (
          <>
            <Arrow from={at([0, 0])} to={at(a)} color={INK} w={2.6} /><Arrow from={at([0, 0])} to={at(b)} color={INK} w={2.6} /><Line d={through(bend([0, 0], a, b, 0.17).map(at))} color={HOT} /><Note x={126} y={150} at="start" color={HOT}>60°</Note>
            <Note x={at(a)[0] + 9} y={169} at="start" color={INK}>a</Note><Note x={at(b)[0] - 4} y={at(b)[1] - 9} color={INK}>b</Note>
            {done && half > 0 && <><Line d={through([at([0, 0]), at([half / 2, 0])])} color={LINE} w={5} />{half === 1 && <Note x={at([0.25, 0])[0]} y={184}>½ a</Note>}</>}
            {done && rise > 0 && <Arrow from={at([0.5, 0])} to={at([0.5, b[1] * rise])} color={GOOD} w={2.8} />}
            {done && rise === 1 && <><Right at={at} p={[0.5, 0]} u={[1, 0]} v={[0, 1]} r={0.08} color={GOOD} /><Note x={186} y={92} at="start" color={GOOD} size={15}>b − ½ a, at a right angle to a</Note><Note x={186} y={116} at="start" color={GOOD}>length √3/2</Note></>}
            {!done && <Note x={262} y={70} at="start">|a| = |b| = 1</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FarApart({ done }) {
  const at = grid(130, 108, 88);
  return (
    <Scene label="Three unit vectors and the triangle of their tips" seconds={done ? 5 : 6} height={216} done={done}>
      {(t) => {
        const share = done ? soft(part(t, 0.4, 3.4)) : 0;
        const swing = done ? 0 : Math.sin((TAU * t) / 6);
        const angles = [mix(80, 90, share) + 6 * swing, mix(160, 210, share) + 14 * swing, mix(10, -30, share) - 18 * swing];
        const tips = angles.map((a) => polar(1, rad(a)));
        const squares = tips.map((p, i) => Math.hypot(...plus(p, tips[(i + 1) % 3], -1)) ** 2);
        const end = done && share === 1;
        return (
          <>
            <Ring x={130} y={108} r={88} dash w={1.4} /><path d={through(tips.map(at), true)} fill={end ? GOOD : HOT} fillOpacity="0.16" stroke={end ? GOOD : HOT} strokeWidth="2.6" />
            {tips.map((p, i) => <g key={i}><Arrow from={at([0, 0])} to={at(p)} color={INK} w={2.4} /><Note x={at(scaled(p, 1.14))[0]} y={at(scaled(p, 1.14))[1] + 5} color={INK}>{["a", "b", "c"][i]}</Note></g>)}
            {done ? <>{["a − b", "b − c", "c − a"].map((name, i) => <Note key={name} x={262} y={62 + i * 24} at="start">|{name}|² = {squares[i].toFixed(1)}</Note>)}<Line d="M262 120H372" w={1.4} /><Note x={262} y={142} at="start" color={end ? GOOD : HOT} size={15}>sum {(squares[0] + squares[1] + squares[2]).toFixed(1)}</Note>{end && <Note x={262} y={170} at="start" color={GOOD}>120° between them</Note>}</>
              : <Note x={256} y={104} at="start" color={HOT}>sum of the squares?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Tetrahedron({ done }) {
  // Four corners of a cube with the side 1/√2 make a regular tetrahedron with edges of length 1
  const [O, A, B, C] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
  return (
    <Scene label="A regular tetrahedron OABC with the edges OA and BC marked" seconds={8} height={226} done={done}>
      {(t) => {
        const view = space(136, 112, 128, 24 + 22 * Math.sin((TAU * t) / 8), 19);
        const at = (p) => view(plus(p, [0.5, 0.5, 0.5], -1));
        const [low, high] = [[0.5, 0.5, 0], [0.5, 0.5, 1]];
        const [cube, link] = [part(t, 0.8, 1.8), soft(part(t, 2.2, 3.4))];
        const name = (p, words) => { const [x, y] = at(p); return <Note key={words} x={x + (x < 136 ? -12 : 12)} y={y + (y < 112 ? -4 : 14)} color={INK}>{words}</Note>; };
        return (
          <>
            {done && cube > 0 && <g opacity={cube}><BoxEdges at={at} sides={[[1, 0, 0], [0, 1, 0], [0, 0, 1]]} color={LINE} w={1.2} /></g>}
            <Line d={[[O, B], [O, C], [A, B], [A, C]].map((e) => through(e.map(at))).join("")} color={INK} w={1.8} /><Line d={[[O, A], [B, C]].map((e) => through(e.map(at))).join("")} color={HOT} w={3.4} />
            {done && link > 0 && <><Line d={through([at(low), at([0.5, 0.5, link])])} color={GOOD} w={3} />{[low, high].map((p) => <Dot key={p[2]} x={at(p)[0]} y={at(p)[1]} r={4.5} color={GOOD} />)}</>}
            {[[O, "O"], [A, "A"], [B, "B"], [C, "C"]].map(([p, words]) => name(p, words))}
            {done ? link === 1 && <><Note x={262} y={92} at="start" color={GOOD}>middle to middle:</Note><Note x={262} y={114} at="start" color={GOOD}>a side of the cube</Note><Note x={262} y={140} at="start" color={GOOD} size={15}>1/√2 = 0.707</Note></> : <><Note x={266} y={96} at="start">all edges are 1</Note><Note x={266} y={120} at="start" color={HOT}>from OA to BC: ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

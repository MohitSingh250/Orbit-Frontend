import { Dot, Line, Note, Ring, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { GOOD, HOT, INK, LINE, TAU, grid, mix, part, soft, through, trace } from "../math";
import { Right } from "./kit-maths-b";
import { plus } from "./kit-maths-b-space";

export function OriginToLine({ done }) {
  const at = grid(60, 182, 23);
  return (
    <Scene label="The line 3x + 4y = 25 and a way from the origin to it" seconds={5} height={206} done={done}>
      {(t) => {
        const s = done ? 4.2 * (1 - soft(part(t, 0.3, 3))) : 3.1 + 1.6 * Math.cos((TAU * t) / 5); // How far beside the foot (3, 4)
        const p = [3 + 0.8 * s, 4 - 0.6 * s];
        const end = done && s === 0;
        return (
          <>
            <Cross at={at} box={[-1.6, 13.4, -0.9, 7.6]} /><Line d={through([at([-1.4, 7.3]), at([9.6, -0.95])])} color={INK} w={2.4} /><Note x={at([6, 0])[0]} y={at([0, 3])[1]} at="start">3x + 4y = 25</Note>
            <Line d={through([at([0, 0]), at(p)])} color={end ? GOOD : HOT} w={2.8} /><Dot x={at(p)[0]} y={at(p)[1]} r={5} color={end ? GOOD : HOT} />
            {!done && <Note x={at(p)[0] / 2 + 30} y={at(p)[1] / 2 + 80} color={HOT} size={15} clear>?</Note>}
            {end && <><Right at={at} p={[3, 4]} u={[-3, -4]} v={[4, -3]} r={0.55} /><Note x={at([3, 0])[0] + 10} y={at([0, 4])[1] - 6} at="start" color={GOOD}>(3, 4)</Note><Note x={at([1.2, 0])[0]} y={at([0, 2.5])[1]} at="end" color={GOOD} size={16}>5</Note><Note x={390} y={62} at="end">25 / √(3² + 4²) = 5</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TurnedSlope({ done }) {
  const at = grid(160, 176, 29);
  const p = [0.5, 2];
  return (
    <Scene label="The line 2x − 3y + 5 = 0 and a second line through one of its points" seconds={5} height={206} done={done}>
      {(t) => {
        const base = Math.atan2(2, 3);
        const turn = done ? (Math.PI / 2) * soft(part(t, 0.6, 3)) : 1.05 + 0.3 * Math.sin((TAU * t) / 5);
        const way = (x, y, a) => plus(p, [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
        const line = (a, from, to) => through([from, to].map((s) => at(plus(p, [s * Math.cos(a), s * Math.sin(a)]))));
        const end = done && t > 3;
        return (
          <>
            <Cross at={at} box={[-4.6, 7.4, -0.8, 5.9]} /><Line d={line(base, -4.3, 5.4)} color={INK} w={2.4} /><Note x={at([4, 0])[0]} y={at([0, 3.3])[1]} at="start">2x − 3y + 5 = 0</Note>
            <Line d={line(base + turn, -2.6, 3.62)} color={end ? GOOD : HOT} w={2.6} />
            {done && <><path d={through([p, way(3, 0, 0), way(3, 2, 0)].map(at), true)} fill={LINE} fillOpacity="0.2" stroke={LINE} strokeWidth="1.6" /><path d={through([p, way(3, 0, turn), way(3, 2, turn)].map(at), true)} fill={end ? GOOD : HOT} fillOpacity="0.2" stroke={end ? GOOD : HOT} strokeWidth="1.8" />
              <Note x={at([2, 0])[0]} y={at([0, 2])[1] + 17}>3</Note><Note x={at([3.5, 0])[0] + 8} y={at([0, 2.7])[1]} at="start">2</Note></>}
            {end && <><Note x={at([0.5, 0])[0] + 8} y={at([0, 3.9])[1]} at="start" color={GOOD}>3 up</Note><Note x={133} y={at([0, 5])[1] - 7} color={GOOD}>2 back</Note><Note x={16} y={at([0, 4.4])[1]} at="start" color={GOOD} size={15}>slope −3/2</Note><Note x={16} y={at([0, 4.4])[1] + 22} at="start" color={GOOD}>3x + 2y = 7</Note></>}
            <Dot x={at(p)[0]} y={at(p)[1]} r={5} />
          </>
        );
      }}
    </Scene>
  );
}

export function FlatEllipse({ done }) {
  const at = grid(200, 108, 23);
  return (
    <Scene label="The ellipse 16x² + 25y² = 400" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        // A length of 5 swings from the top down to the long axis: there is the focus
        const a = mix(0, -Math.acos(0.6), soft(part(t, 1, 3)));
        const end = done && t > 3;
        const tip = [5 * Math.cos(a), 4 + 5 * Math.sin(a)];
        return (
          <>
            <Cross at={at} box={[-7, 7.2, -4.4, 4.6]} /><ellipse cx="200" cy="108" rx="115" ry="92" stroke={INK} strokeWidth="2.4" />
            {!done && <><Note x={392} y={24} at="end">16x² + 25y² = 400</Note><Note x={at([2.5, 0])[0]} y={126} color={HOT}>a = ?</Note><Note x={190} y={at([0, 2])[1]} at="end" color={HOT}>b = ?</Note></>}
            {done && <>
              <Line d={through([at([0, 0]), at([0, 4])])} color={HOT} w={2.8} /><Note x={190} y={at([0, 2])[1]} at="end" color={HOT}>4</Note><Line d={through([at([0, 4]), at(tip)])} color={end ? GOOD : HOT} w={2.8} /><Dot x={at(tip)[0]} y={at(tip)[1]} r={5} color={end ? GOOD : HOT} />
              <Note x={at([tip[0] / 2, 0])[0] + 12} y={at([0, (4 + tip[1]) / 2])[1] + mix(18, -6, part(t, 1, 2.4))} at="start" color={end ? GOOD : HOT}>5</Note>
              {end && <><Line d={through([at([0, 0]), at([3, 0])])} color={GOOD} w={2.8} /><Note x={at([1.5, 0])[0]} y={126} color={GOOD}>3</Note><Note x={at([3, 0])[0] + 5} y={126}>focus</Note><Note x={392} y={24} at="end" color={GOOD} size={15}>e = 3/5 = 0.6</Note></>}
            </>}
          </>
        );
      }}
    </Scene>
  );
}

export function MirrorPoint({ done }) {
  const at = grid(60, 330, 120);
  const [from, foot, to] = [[1, 2], [1.1, 1.7], [1.2, 1.4]];
  return (
    <Scene label="The point (1, 2) and the line x − 3y + 4 = 0" seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => {
        const share = soft(part(t, 0.4, 2.8));
        const now = [mix(1, 1.2, share), mix(2, 1.4, share)];
        const end = done && share === 1;
        return (
          <>
            <Line d="M40 202H392M40 202V20" w={1.5} />{[[180, "1"], [300, "2"]].map(([x, words]) => <g key={x}><Line d={`M${x} 198v8`} w={1.5} /><Note x={x} y={219} size={13}>{words}</Note></g>)}<Line d="M36 90h8" w={1.5} /><Note x={30} y={95} at="end" size={13}>2</Note><Note x={392} y={194} at="end" size={13}>x</Note><Note x={50} y={26} at="start" size={13}>y</Note>
            <Line d={through([at([-0.12, 3.88 / 3]), at([2.6, 2.2])])} color={INK} w={2.6} /><Note x={290} y={64} at="end">x − 3y + 4 = 0</Note>
            <Mark at={at} p={from} dx={-10} dy={-8} side="end">(1, 2)</Mark>
            {done && <><Line d={through([at(from), at(now)])} color={end ? GOOD : HOT} dash w={2} /><Dot x={at(now)[0]} y={at(now)[1]} r={5.5} color={end ? GOOD : HOT} /></>}
            {share > 0.5 && <Right at={at} p={foot} u={[3, 1]} v={[1, -3]} r={0.09} />}
            {end && <><Mark at={at} p={to} dx={12} dy={8} color={GOOD}>(6/5, 7/5)</Mark><Line d={[[from, foot], [foot, to]].map(([a, b]) => { const [x, y] = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); return `M${x - 7} ${y - 2}l14 5`; }).join("")} color={GOOD} w={2} /><Note x={250} y={128} at="start">the same distance</Note><Note x={250} y={146} at="start">on both sides</Note></>}
            {!done && <Note x={214} y={152} color={HOT} size={16}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LatusRectum({ done }) {
  const at = grid(160, 104, 25);
  return (
    <Scene label="An ellipse with its minor axis and its latus rectum" seconds={5} height={208} done={done}>
      {(t) => {
        const b = done ? mix(3.7, 2.5, soft(part(t, 0.3, 3))) : 3.5 + 0.35 * Math.sin((TAU * t) / 5);
        const c = Math.sqrt(25 - b * b);
        const h = (b * b) / 5;
        const end = done && b === 2.5;
        return (
          <>
            <Cross at={at} box={[-6, 6, -4.05, 4.05]} names={["", ""]} /><ellipse cx="160" cy="104" rx="125" ry={b * 25} stroke={INK} strokeWidth="2.4" />
            <Line d={through([at([0, -b]), at([0, b])])} color={HOT} w={3.4} /><Line d={through([at([c, -h]), at([c, h])])} color={end ? GOOD : INK} w={3.4} /><Dot x={at([c, 0])[0]} y={104} r={4} />
            <Note x={150} y={at([0, 1])[1]} at="end" color={HOT}>minor axis</Note><Note x={at([c, 0])[0] - 8} y={at([0, 0])[1] - 9} at="end">{end ? "" : "focus"}</Note>
            <Note x={312} y={30} at="start" color={end ? GOOD : INK}>latus</Note><Note x={312} y={47} at="start" color={end ? GOOD : INK}>rectum</Note><Line d={`M306 36L${at([c, 0])[0] + 5} ${at([0, h * 0.7])[1]}`} w={1.3} />
            {end && <><Line d={through([[0.35, 1.25], [0.35, -1.25]].map(at)) + "M" + at([0.12, 1.25]).join(" ") + "h12M" + at([0.12, -1.25]).join(" ") + "h12"} color={GOOD} w={1.8} /><Note x={182} y={127} at="start" color={GOOD}>half of it</Note><Note x={306} y={150} at="start" color={GOOD}>b = a/2</Note><Note x={306} y={174} at="start" color={GOOD} size={15}>e = √3/2</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SameFoci({ done }) {
  const at = grid(180, 112, 24);
  const arm = (s, side) => [side * 1.8 * Math.cosh(s), 2.4 * Math.sinh(s)];
  return (
    <Scene label="The ellipse x²/25 + y²/16 = 1 with its foci" seconds={done ? 5 : 0} height={224} done={done} later>
      {(t) => {
        const reach = 1.3 * soft(part(t, 0.3, 2.6));
        const h = 3.2 * part(t, 2.8, 3.6);
        return (
          <>
            <Cross at={at} box={[-6.4, 7.4, -4.4, 4.45]} /><ellipse cx="180" cy="112" rx="120" ry="96" stroke={INK} strokeWidth="2.4" />
            {reach > 0 && [1, -1].map((side) => <Line key={side} d={through(trace((s) => at(arm(s, side)), -reach, reach, 60))} color={HOT} w={2.6} />)}
            {h > 0 && <Line d={through([at([3, -h]), at([3, h])])} color={GOOD} w={3.4} />}
            {[3, -3].map((x) => <Dot key={x} x={at([x, 0])[0]} y={112} r={5} />)}{!done && <><Note x={252} y={131}>F₁</Note><Note x={108} y={131}>F₂</Note><Note x={390} y={26} at="end" color={HOT}>hyperbola with</Note><Note x={390} y={44} at="end" color={HOT}>the same foci: ?</Note></>}
            {done && <><Note x={392} y={26} at="end">ellipse 3/5</Note><Note x={392} y={46} at="end" color={HOT}>hyperbola 5/3</Note>{t > 3.7 && <><Note x={312} y={92} at="start" color={GOOD} size={15}>6.4</Note><Line d={`M306 88L${at([3, 0])[0] + 5} ${at([0, 1.4])[1]}`} w={1.3} color={GOOD} /></>}</>}
          </>
        );
      }}
    </Scene>
  );
}

export function ParabolaToCircle({ done }) {
  const at = grid(56, 110, 23);
  return (
    <Scene label="A point of the parabola y² = 4x and the circle of radius 1 round (6, 0)" seconds={5} height={214} done={done}>
      {(t) => {
        const s = done ? 2 * soft(part(t, 0.4, 3.2)) : 0.85 + 0.6 * Math.sin((TAU * t) / 5);
        const p = [s * s, 2 * s];
        const d = Math.hypot(p[0] - 6, p[1]);
        const edge = [6 + (p[0] - 6) / d, p[1] / d];
        const end = done && s === 2;
        return (
          <>
            <Cross at={at} box={[-1.4, 14.4, -4.4, 4.6]} /><Line d={through(trace((v) => at([v * v, 2 * v]), -2.12, 2.2, 60))} color={INK} w={2.4} />
            <Ring x={at([6, 0])[0]} y={110} r={23} color={INK} w={2.4} /><Line d={through([at([6, 0]), at(edge)])} w={1.6} dash /><Dot x={at([6, 0])[0]} y={110} r={3.5} />
            <Line d={through([at(p), at(edge)])} color={end ? GOOD : HOT} w={2.8} /><Dot x={at(p)[0]} y={at(p)[1]} r={5.5} color={end ? GOOD : HOT} />
            <Note x={at([7.3, 0])[0]} y={at([0, -1.2])[1]} at="start">(6, 0), r = 1</Note><Note x={390} y={26} at="end">y² = 4x</Note>
            {done && <Note x={250} y={62} at="start" color={end ? GOOD : HOT} size={15}>{end ? "2√5 − 1 = 3.47" : (d - 1).toFixed(2)}</Note>}{end && <><Note x={at([4, 0])[0] + 26} y={at([0, 4])[1] + 8} at="start" color={GOOD}>(4, 4)</Note><Right at={at} p={[4, 4]} u={[2, 1]} v={[1, -2]} r={0.5} /></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TouchingBothAxes({ done }) {
  const at = grid(96, 188, 16.4);
  return (
    <Scene label="A circle that touches both axes, and the point (2, 1)" seconds={done ? 6 : 5} height={208} done={done}>
      {(t) => {
        const r = done ? (t < 2.2 ? mix(0.5, 1, soft(part(t, 0.3, 1.4))) : mix(1, 5, soft(part(t, 2.2, 5)))) : 3 - 1.1 * Math.cos((TAU * t) / 5);
        const hit = done && (r === 1 || r === 5);
        const circle = (v, color, dash) => <Ring x={at([v, 0])[0]} y={at([0, v])[1]} r={v * 16.4} color={color} w={2.6} dash={dash} />;
        return (
          <>
            <Cross at={at} box={[-1.4, 12.4, -1.1, 10.9]} /><Line d={through([at([0, 0]), at([7.4, 7.4])])} dash w={1.4} />
            {done && r > 1 && circle(1, GOOD)}{circle(r, hit ? GOOD : HOT)}<Dot x={at([r, 0])[0]} y={at([0, r])[1]} r={3.5} color={hit ? GOOD : HOT} />
            <Mark at={at} p={[2, 1]} dx={9} dy={5}>(2, 1)</Mark>
            {done ? <Note x={290} y={64} at="start" color={hit ? GOOD : HOT} size={15}>r = {hit ? r : r.toFixed(1)}</Note> : <Note x={290} y={64} at="start" color={HOT}>centre (r, r)</Note>}
            {done && r === 5 && <Note x={290} y={90} at="start" color={GOOD} size={15}>1 + 5 = 6</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function RightCorner({ done }) {
  const at = grid(168, 114, 21);
  return (
    <Scene label={done ? "Two perpendicular tangents of the ellipse x²/16 + y²/9 = 1 and their corner" : "The ellipse x²/16 + y²/9 = 1 with its foci and a point P"} seconds={6} height={228} done={done}>
      {(t) => {
        const a = 0.35 + (TAU * t) / 6;
        const c = Math.sqrt(7);
        const p = [4 * Math.cos(a), 3 * Math.sin(a)];
        // The tangent whose normal has the direction a: x cos a + y sin a = the root
        const [u, v] = [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]];
        const [m, n] = [Math.sqrt(16 * u[0] ** 2 + 9 * u[1] ** 2), Math.sqrt(16 * v[0] ** 2 + 9 * v[1] ** 2)];
        const corner = plus([u[0] * m, u[1] * m], v, n);
        const touch = [[(16 * u[0]) / m, (9 * u[1]) / m], [(16 * v[0]) / n, (9 * v[1]) / n]];
        return (
          <>
            <Cross at={at} box={[-6.2, 6.4, -5.2, 5.3]} /><ellipse cx="168" cy="114" rx="84" ry="63" stroke={INK} strokeWidth="2.4" />
            {done ? <>
              <Line d={through(trace((s) => at([5 * Math.cos(s), 5 * Math.sin(s)]), Math.atan2(corner[1], corner[0]) - (TAU * t) / 6, Math.atan2(corner[1], corner[0]), 90))} color={GOOD} w={2.4} />
              {touch.map((q, i) => <g key={i}><Line d={through([at(corner), at(plus(q, plus(q, corner, -1), 0.35))])} color={HOT} w={2.4} /><Dot x={at(q)[0]} y={at(q)[1]} r={4} color={HOT} /></g>)}
              <Right at={at} p={corner} u={plus(touch[0], corner, -1)} v={plus(touch[1], corner, -1)} r={0.5} /><Dot x={at(corner)[0]} y={at(corner)[1]} r={5.5} color={GOOD} />
              {t > 5 && <><Note x={392} y={34} at="end" color={GOOD}>all corners on</Note><Note x={392} y={54} at="end" color={GOOD}>x² + y² = 25</Note></>}
            </> : <>
              {[[c, "F₁"], [-c, "F₂"]].map(([x, name]) => <g key={name}><Line d={through([at([x, 0]), at(p)])} color={HOT} w={2.4} /><Dot x={at([x, 0])[0]} y={114} r={4.5} /><Note x={at([x, 0])[0]} y={p[1] < 0 ? 104 : 132}>{name}</Note></g>)}
              <Dot x={at(p)[0]} y={at(p)[1]} r={5.5} color={HOT} /><Note x={at(p)[0] + 16 * u[0]} y={at(p)[1] - 14 * u[1] + 5} color={HOT}>P</Note><Note x={392} y={34} at="end">x²/16 + y²/9 = 1</Note>
            </>}
          </>
        );
      }}
    </Scene>
  );
}

/* A conic with a focus F and a line: PF is always e times the distance of P from the line. */
const KINDS = [["(P)", 0.8, "4/5", "ellipse"], ["(R)", 1, "1", "parabola"], ["(S)", 1.25, "5/4", "hyperbola"], ["(Q)", Math.SQRT2, "√2", "hyperbola xy = 4"]];
export function FocusAndLine({ done }) {
  const [fx, fy, k] = [132, 108, 58];
  return (
    <Scene label="A conic, its focus F and its directrix. PF is e times the distance from P to the line." seconds={8} height={216} done={done}>
      {(t) => {
        const now = Math.min(3, Math.floor(t / 2));
        const there = !now || t >= now * 2 + 0.7;
        const e = done ? mix(KINDS[Math.max(0, now - 1)][1], KINDS[now][1], soft(part(t, now * 2, now * 2 + 0.7))) : 1.05 - 0.55 * Math.cos((TAU * t) / 8);
        const point = (a) => { const r = (e * k) / (1 - e * Math.cos(a)); return [fx + r * Math.cos(a), fy - r * Math.sin(a), r]; };
        const fits = ([x, y]) => x > 8 && x < 392 && y > 8 && y < 208;
        // Where 1 − e cos a is 0 the curve goes to infinity, so its two arms are drawn alone
        const open = e < 1 ? 0.0001 : Math.acos(1 / e) + 0.0001;
        const right = trace(point, open, TAU - open, 400).filter(fits);
        const left = e > 1.001 ? trace(point, -open + 0.0004, open - 0.0004, 400).filter((q) => q[2] < 0 && fits(q)) : [];
        const p = point(1.9);
        const main = done && there ? GOOD : HOT;
        return (
          <>
            <Line d={through(right, e < 0.995 && right.length > 399)} color={INK} w={2.6} />{left.length > 1 && <Line d={through(left)} color={INK} w={2.6} />}
            <Line d={`M${fx - k} 10V206`} dash w={1.8} /><Dot x={fx} y={fy} r={5} /><Note x={fx + 10} y={fy + 16} at="start">F</Note>
            <Line d={through([[fx, fy], p])} color={HOT} w={2.4} /><Line d={through([[fx - k, p[1]], p])} color={LINE} w={2.4} /><Dot x={p[0]} y={p[1]} r={5} color={HOT} /><Note x={p[0] - 5} y={p[1] - 8} at="end" color={HOT}>P</Note>
            {done ? <><Note x={392} y={30} at="end" color={main} size={15} clear>{there ? `${KINDS[now][0]} e = ${KINDS[now][2]}` : `e = ${e.toFixed(2)}`}</Note><Note x={392} y={50} at="end" clear>{there ? KINDS[now][3] : ""}</Note>{t > 7 && KINDS.map(([name, , words], i) => <Note key={name} x={300} y={106 + i * 24} at="start" color={GOOD}>{name} e = {words}</Note>)}</>
              : <><Note x={392} y={30} at="end" color={main} size={15} clear>e = {e.toFixed(2)}</Note><Note x={392} y={50} at="end" clear>PF = e · distance to the line</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TangentTriangle({ done }) {
  const at = grid(120, 128, 26);
  const [P, A, B] = [[-2, 1], [4, 4], [1, -2]];
  return (
    <Scene label="Two tangents from (−2, 1) to the parabola y² = 4x and the chord between the points of contact" seconds={4} height={204} done={done}>
      {(t) => {
        const [grow, close] = [soft(part(t, 0.3, 1.8)), soft(part(t, 1.9, 2.7))];
        const color = done && close === 1 ? GOOD : HOT;
        const reach = (to, share) => [mix(P[0], to[0], share), mix(P[1], to[1], share)];
        return (
          <>
            {close === 1 && <path d={through([P, A, B].map(at), true)} fill={color} fillOpacity="0.22" />}
            <Cross at={at} box={[-4, 9.4, -1.75, 4.6]} /><Line d={through(trace((y) => at([(y * y) / 4, y]), -2.7, 4.6, 60))} color={INK} w={2.4} /><Note x={278} y={26} at="start">y² = 4x</Note>
            {[A, B].map((q) => <Line key={q[0]} d={through([at(P), at(reach(q, grow))])} color={color} w={2.6} />)}{close > 0 && <Line d={through([at(A), at([mix(4, 1, close), mix(4, -2, close)])])} color={color} w={2.6} />}
            <Mark at={at} p={P} dx={-8} dy={-9} side="middle">(−2, 1)</Mark>{grow === 1 && [A, B].map((q) => <Dot key={q[0]} x={at(q)[0]} y={at(q)[1]} r={5} color={color} />)}
            {close === 1 && !done && <Note x={at([1.6, 0])[0]} y={at([0, 1.3])[1]} color={HOT} size={16}>?</Note>}
            {done && close === 1 && <><Note x={at(A)[0] + 9} y={at(A)[1] + 14} at="start" color={GOOD}>(4, 4)</Note><Note x={at(B)[0] - 9} y={at(B)[1] + 13} at="end" color={GOOD}>(1, −2)</Note><Note x={262} y={104} at="start">½ · |6 · (−3) − 3 · 3|</Note><Note x={262} y={152} at="start" color={GOOD} size={15}>= 27/2 = 13.5</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SameArea({ done }) {
  const at = grid(64, 108, 21);
  return (
    <Scene label="A tangent slides along the hyperbola x²/9 − y²/4 = 1 and cuts a triangle from the asymptotes" seconds={6} height={216} done={done}>
      {(t) => {
        const s = 0.82 * Math.sin((TAU * t) / 6) + (done ? 0 : 0.3 * Math.cos((TAU * t) / 6)); // The point (3 cosh s, 2 sinh s)
        const [up, down] = [[3 * Math.exp(s), 2 * Math.exp(s)], [3 * Math.exp(-s), -2 * Math.exp(-s)]];
        const over = (q, p) => plus(q, plus(q, p, -1), 0.12);
        const rest = done && t === 6;
        return (
          <>
            <path d={through([[0, 0], up, down].map(at), true)} fill={done ? GOOD : HOT} fillOpacity="0.24" />
            <Cross at={at} box={[-2.2, 15, -4.9, 4.9]} /><Line d={through([at([-1.5, -1]), at([7.2, 4.8])]) + through([at([-1.5, 1]), at([7.2, -4.8])])} dash w={1.7} />
            <Line d={through(trace((v) => at([3 * Math.cosh(v), 2 * Math.sinh(v)]), -1.6, 1.6, 60))} color={INK} w={2.5} />
            <Line d={through([at(over(up, down)), at(over(down, up))])} color={HOT} w={2.6} /><Dot x={at([3 * Math.cosh(s), 0])[0]} y={at([0, 2 * Math.sinh(s)])[1]} r={5} color={HOT} />
            {done && <><Note x={272} y={84} at="start" color={GOOD} size={15}>area = 6, always</Note>{rest && <Note x={272} y={138} at="start">here ½ · 4 · 3 = 6</Note>}</>}
            {!done && <Note x={272} y={138} at="start" color={HOT}>area = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

import { Arrow, Dot, Line, Note, Ring, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, range, soft, through, trace } from "./math";

/** A place in a coordinate system. `unit` is the length of 1 in pixels. */
const grid = (x0, y0, unit, unitY = unit) => ([x, y]) => [x0 + x * unit, y0 - y * unitY];
const Cross = ({ at, box: [left, right, bottom, top], names = ["x", "y"] }) => {
  const [[x1, y0], [x2], [x0, y1], [, y2]] = [at([left, 0]), at([right, 0]), at([0, bottom]), at([0, top])];
  return <><Arrow from={[x1, y0]} to={[x2, y0]} color={LINE} w={1.5} /><Arrow from={[x0, y1]} to={[x0, y2]} color={LINE} w={1.5} /><Note x={x2 - 2} y={y0 - 8} at="end" size={13}>{names[0]}</Note><Note x={x0 + 9} y={y2 + 9} at="start" size={13}>{names[1]}</Note></>;
};
const Mark = ({ at, p, children, dx = 8, dy = -8, color = INK, side = "start" }) => {
  const [x, y] = at(p);
  return <><Dot x={x} y={y} r={4.5} color={color} /><Note x={x + dx} y={y + dy} at={side} color={color} size={13}>{children}</Note></>;
};

export function TangentLength({ done }) {
  const at = grid(215, 130, 20);
  const [cx, cy] = at([-3, 2]);
  // Both tangents from P touch the circle where the radius is at a right angle
  const toward = Math.atan2(-1, 8);
  const open = Math.acos(4 / Math.sqrt(65));
  const touch = [1, -1].map((side) => [-3 + 4 * Math.cos(toward + side * open), 2 + 4 * Math.sin(toward + side * open)]);
  return (
    <Scene label="A circle and the tangent from the point (5, 1)" seconds={3} height={205} done={done}>
      {(t) => {
        const share = part(t, 0.3, 2.2);
        const end = [mix(5, touch[1][0], share), mix(1, touch[1][1], share)];
        return (
          <>
            <Cross at={at} box={[-9, 8, -3.4, 6.2]} /><Ring x={cx} y={cy} r={80} color={INK} /><Dot x={cx} y={cy} r={3.5} color={LINE} />
            <Line d={through([at([5, 1]), at(end)])} color={done ? GOOD : HOT} w={2.8} /><Mark at={at} p={[5, 1]} dy={-10}>(5, 1)</Mark>
            {done && share === 1 && <><Line d={through([at([5, 1]), [cx, cy], at(touch[1])])} dash w={1.6} /><Note x={at([2.8, 0])[0]} y={at([0, 1.7])[1]} size={13}>√65</Note><Note x={at([-2.9, 0])[0]} y={at([0, 0.7])[1]} at="end" size={13}>r = 4</Note><Note x={at([2.2, -1])[0]} y={at([2.2, -1])[1] + 20} color={GOOD} size={15}>7</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SharedChord({ done }) {
  const at = grid(140, 108, 18);
  return (
    <Scene label="Two circles of radius 5 whose centres are 6 apart" seconds={3} height={216} done={done}>
      {(t) => {
        const share = soft(part(t, 0.2, 1.6));
        const x = mix(11, 6, share); // The second circle comes in from the right
        const half = share === 1 ? 4 * soft(part(t, 1.6, 2.4)) : 0;
        return (
          <>
            <Cross at={at} box={[-7, 13.5, -5.8, 5.8]} />
            <Ring x={at([0, 0])[0]} y={108} r={90} color={INK} /><Ring x={at([x, 0])[0]} y={108} r={90} color={INK} />
            <Line d={through([at([3, half]), at([3, -half])])} color={done ? GOOD : HOT} w={3.4} />
            <Dot x={at([0, 0])[0]} y={108} r={4} /><Dot x={at([x, 0])[0]} y={108} r={4} /><Note x={at([x, 0])[0] + 4} y={126} at="start" size={13}>{share === 1 ? "(6, 0)" : ""}</Note>
            {done && half === 4 && <><Line d={through([at([0, 0]), at([3, 4]), at([3, 0])])} dash w={1.6} /><Note x={158} y={66} at="end" size={13}>5</Note><Note x={166} y={100} size={13}>3</Note><Note x={392} y={24} at="end" color={GOOD} size={15}>4 + 4 = 8</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function MiddlesOfChords({ done }) {
  const at = grid(200, 114, 22);
  const chord = (a) => {
    // The middle of the chord is the foot of the perpendicular from the centre
    const d = 2 * Math.sin(a);
    const middle = [d * Math.sin(a), -d * Math.cos(a)];
    const half = Math.sqrt(16 - d * d);
    return { middle, ends: [1, -1].map((side) => [middle[0] + side * half * Math.cos(a), middle[1] + side * half * Math.sin(a)]) };
  };
  return (
    <Scene label="Chords of a circle that all pass through the point (2, 0), with their middle points" seconds={7} height={220} done={done}>
      {(t) => {
        const a = 0.25 + (Math.PI * t) / 7;
        const { middle, ends } = chord(a);
        return (
          <>
            <Cross at={at} box={[-6, 6, -4.6, 5]} /><Ring x={200} y={114} r={88} color={INK} />
            {!done && range(6).map((i) => chord(0.25 + (i * Math.PI) / 6)).map((c, i) => <Line key={i} d={through(c.ends.map(at))} color={SOFT} w={1.4} />)}
            {done && <Line d={through(trace((s) => at(chord(s).middle), 0.25, a, 60))} color={GOOD} w={3} />}
            <Line d={through(ends.map(at))} color={HOT} w={2.4} /><Dot x={at(middle)[0]} y={at(middle)[1]} r={6} color={done ? GOOD : HOT} />
            <Mark at={at} p={[2, 0]} dy={18}>(2, 0)</Mark>
            {done && t > 6 && <Note x={394} y={24} at="end" color={GOOD}>x² + y² − 2x = 0</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FocalChord({ done }) {
  const at = grid(120, 128, 24);
  const parabola = (y) => at([(y * y) / 4, y]);
  return (
    <Scene label="The parabola y² = 4x with a chord from (4, 4) through the focus" seconds={3} height={200} done={done}>
      {(t) => {
        const share = part(t, 0.3, 2.2);
        const end = [mix(4, 0.25, share), mix(4, -1, share)];
        return (
          <>
            <Cross at={at} box={[-3, 11, -2.8, 5]} /><Line d={through(trace(parabola, -2.7, 5, 60))} color={INK} w={2.4} />
            <Line d={through([at([4, 4]), at(end)])} color={done ? GOOD : HOT} w={2.8} /><Mark at={at} p={[4, 4]} dy={16}>(4, 4)</Mark><Mark at={at} p={[1, 0]} dy={18} color={HOT}>focus</Mark>
            {done && <Line d={through([at([-1, -2.8]), at([-1, 4.8])])} dash w={1.5} />}
            {done && share === 1 && <><Mark at={at} p={[0.25, -1]} dy={17} dx={26}>(¼, −1)</Mark><Line d={through([at([4, 4]), at([-1, 4])]) + through([at([0.25, -1]), at([-1, -1])])} color={GOOD} dash w={1.6} /><Note x={at([5.4, 2])[0]} y={at([0, 2])[1]} at="start" color={GOOD} size={15}>5 + 5/4 = 25/4</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function LineCutInHalf({ done }) {
  const at = grid(70, 190, 20);
  return (
    <Scene label="Lines through P(3, 4) that meet both axes. P is the middle for only one of them." seconds={6} height={215} done={done}>
      {(t) => {
        const a = 6 + 1.7 * Math.sin((TAU * t) / 6) * (done ? Math.max(0, 1 - t / 5) : 1); // Where the line meets the x-axis
        const b = (4 * a) / (a - 3);
        const middle = done && Math.abs(a - 6) < 0.06;
        return (
          <>
            {middle && <path d={through([at([0, 0]), at([a, 0]), at([0, b])], true)} fill={GOOD} fillOpacity="0.2" />}
            <Cross at={at} box={[-1.5, 14, -1, 9.4]} />
            <Line d={through([at([a, 0]), at([0, b])])} color={middle ? GOOD : HOT} w={2.6} /><Dot x={at([a, 0])[0]} y={190} r={4.5} /><Dot x={70} y={Math.max(4, at([0, b])[1])} r={4.5} />
            <Note x={at([a, 0])[0]} y={210}>A</Note><Note x={56} y={Math.max(16, at([0, b])[1] + 4)} at="end">B</Note><Note x={58} y={206} at="end">O</Note>
            <Mark at={at} p={[3, 4]} dy={-6} dx={10}>P (3, 4)</Mark>
            {middle && <Note x={220} y={70} at="start" color={GOOD} size={15}>½ · 6 · 8 = 24</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function CircleInside({ done }) {
  const at = grid(200, 113, 30);
  const most = Math.sqrt(27 / 4); // The largest radius: it touches where x = 25/8
  return (
    <Scene label="A circle round (2, 0) grows inside an ellipse" seconds={4} height={208} done={done}>
      {(t) => {
        const r = most * (done ? soft(part(t, 0.2, 2.8)) : 0.45 + 0.3 * Math.sin((TAU * t) / 4));
        const touch = [25 / 8, 3 * Math.sqrt(1 - 25 / 64)];
        return (
          <>
            <Cross at={at} box={[-6.2, 6.2, -3.2, 3.65]} /><ellipse cx="200" cy="113" rx="150" ry="90" stroke={INK} strokeWidth="2.4" />
            <Ring x={at([2, 0])[0]} y={113} r={r * 30} color={done && r === most ? GOOD : HOT} w={2.6} fill="var(--bg-hover)" fillOpacity="0.5" /><Mark at={at} p={[2, 0]} dy={18}>(2, 0)</Mark>
            {done && r === most && <><Line d={through([at([2, 0]), at(touch)])} color={GOOD} /><Dot x={at(touch)[0]} y={at(touch)[1]} r={4.5} color={GOOD} /><Dot x={at(touch)[0]} y={226 - at(touch)[1]} r={4.5} color={GOOD} /><Note x={at([2, 0])[0] + 27} y={84} at="start" color={GOOD} size={15}>2.60</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** The area between two curves. A line sweeps over it. `along` goes with x, or with y if `sideways`. */
function Area({ label, at, box, from, to, low, high, draw, sideways, done, after, note, marks = [], names, height = 215 }) {
  const place = (f) => (s) => at(sideways ? [f(s), s] : [s, f(s)]);
  return (
    <Scene label={label} seconds={4} height={height} done={done}>
      {(t) => {
        const now = mix(from, to, soft(part(t, 0.3, 3)));
        return (
          <>
            {now > from && <path d={through([...trace(place(low), from, now, 60), ...trace(place(high), from, now, 60).reverse()], true)} fill={done ? GOOD : HOT} fillOpacity="0.24" />}
            <Cross at={at} box={box} names={names} />
            {draw.map(([f, a, b, color], i) => <Line key={i} d={through(trace(f, a, b, 80).map(at))} color={color ?? INK} w={2.4} />)}
            <Line d={through([place(low)(now), place(high)(now)])} color={done ? GOOD : HOT} w={2.4} />
            {marks.map(([p, words, rest]) => <Mark key={words} at={at} p={p} {...rest}>{words}</Mark>)}
            {note}
            {done && t > 3 && <Note x={after[1]} y={after[2]} at="start" color={GOOD} size={15}>{after[0]}</Note>}
          </>
        );
      }}
    </Scene>
  );
}
export const UnderParabola = ({ done }) => (
  <Area done={done} label="The area under y = x² from 0 to 3" at={grid(120, 190, 50, 18)} box={[-1.6, 5, -1, 10]} from={0} to={3} low={() => 0} high={(x) => x * x} draw={[[(x) => [x, x * x], -1, 3.15]]} marks={[[[3, 0], "3", { dy: 18, dx: -4 }]]} note={<Note x={286} y={70} at="start">y = x²</Note>} after={["Area 9", 290, 130]} />
);
export const LineAndParabola = ({ done }) => (
  <Area done={done} label="The area between y = x² and y = 6x" at={grid(80, 194, 38, 4.8)} box={[-1.2, 7.6, -2, 39]} from={0} to={6} low={(x) => x * x} high={(x) => 6 * x} draw={[[(x) => [x, x * x], -1.2, 6.2], [(x) => [x, 6 * x], -0.6, 6.4]]} marks={[[[6, 36], "(6, 36)", { dy: 6, dx: 10 }]]} note={<><Note x={186} y={82} at="end">y = 6x</Note><Note x={268} y={134} at="start">y = x²</Note></>} after={["Area 36", 290, 172]} />
);
export const LineAcross = ({ done }) => (
  <Area done={done} label="The area between the parabola y² = 4x and the line y = 2x − 4" at={grid(110, 128, 40, 22)} box={[-1.8, 6.6, -3.6, 5.4]} from={-2} to={4} sideways low={(y) => (y * y) / 4} high={(y) => (y + 4) / 2} draw={[[(y) => [(y * y) / 4, y], -3.3, 5], [(y) => [(y + 4) / 2, y], -3.3, 5]]} marks={[[[4, 4], "(4, 4)", { dy: 18, dx: 6 }], [[1, -2], "(1, −2)", { dy: -3, dx: 15 }]]} note={<Note x={306} y={100} at="start">y² = 4x</Note>} after={["Area 9", 290, 160]} />
);
const roof = (x) => Math.abs(x * x - 1);
export const UnderRoof = ({ done }) => (
  <Area done={done} label="The area between the line y = 3 and the curve y = |x² − 1|" at={grid(200, 184, 62, 46)} box={[-3, 3, -0.4, 3.8]} from={-2} to={2} low={roof} high={() => 3} draw={[[(x) => [x, roof(x)], -2.12, 2.12], [(x) => [x, 3], -2.8, 2.8]]} note={<><Note x={376} y={36} at="end">y = 3</Note><Note x={396} y={150} at="end">y = |x² − 1|</Note></>} after={["Area 8", 20, 120]} height={210} />
);

export function HoleInGraph({ done }) {
  const at = grid(110, 186, 46, 19);
  return (
    <Scene label="The graph of (x² − 9)/(x − 3) with a hole at x = 3. Two points run towards the hole." seconds={4} height={214} done={done}>
      {(t) => {
        const near = 2.2 * (1 - soft(part(t, 0.2, 3)));
        return (
          <>
            <Cross at={at} box={[-1.9, 6, -1, 9.4]} />
            <Line d={through([at([-1.6, 1.4]), at([5.6, 8.6])])} color={INK} w={2.4} />
            <Line d={through([at([3, 0]), at([3, 6])])} dash w={1.5} /><Note x={at([3, 0])[0]} y={205}>3</Note>
            {[-1, 1].map((side) => near > 0.02 && <g key={side}><Dot x={at([3 + side * near, 0])[0]} y={at([3 + side * near, 6 + side * near])[1]} r={5.5} color={HOT} /><Line d={through([at([3 + side * near, 0]), at([3 + side * near, 6 + side * near])])} color={HOT} w={1.4} opacity="0.5" /></g>)}
            <circle cx={at([3, 0])[0]} cy={at([3, 6])[1]} r="6" fill="var(--stage)" stroke={done && near === 0 ? GOOD : HOT} strokeWidth="2.4" />
            {done && near === 0 && <><Line d={through([at([0, 6]), at([2.85, 6])])} color={GOOD} dash w={1.6} /><Note x={100} y={at([0, 6])[1] + 5} at="end" color={GOOD} size={15}>6</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TopOfCubic({ done }) {
  const at = grid(100, 178, 62, 25);
  const f = (x) => x ** 3 - 6 * x * x + 9 * x + 1;
  return (
    <Scene label="The curve y = x³ − 6x² + 9x + 1 with its tangent" seconds={5} height={212} done={done}>
      {(t) => {
        const x = done ? mix(-0.05, 1, soft(part(t, 0.2, 2.8))) : 2 - 1.9 * Math.cos((TAU * t) / 5);
        const slope = 3 * x * x - 12 * x + 9;
        const wide = 0.95 / Math.hypot(1, slope * 0.4);
        const top = done && x === 1;
        return (
          <>
            <Cross at={at} box={[-1, 4.7, -1, 6.4]} /><Line d={through(trace((s) => at([s, f(s)]), -0.15, 4.12, 90))} color={INK} w={2.4} />
            <Line d={through([at([x - wide, f(x) - wide * slope]), at([x + wide, f(x) + wide * slope])])} color={top ? GOOD : HOT} w={2.6} /><Dot x={at([x, 0])[0]} y={at([0, f(x)])[1]} r={6} color={top ? GOOD : HOT} />
            {!done && <Note x={392} y={202} at="end">f(x) = x³ − 6x² + 9x + 1</Note>}
            {top && <><Line d={through([at([0, 5]), at([1, 5])]) + through([at([1, 0]), at([1, 5])])} color={GOOD} dash w={1.5} /><Note x={90} y={at([0, 5])[1] + 5} at="end" color={GOOD} size={15}>5</Note><Note x={at([1, 0])[0]} y={197}>1</Note><Note x={at([0.7, 0])[0]} y={at([0, 5])[1] - 15} at="start" color={GOOD}>flat, and then it falls</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function OpenBox({ done }) {
  return (
    <Scene label="Squares are cut from the corners of a square sheet and the sides are folded up to a box" seconds={6} height={220} done={done}>
      {(t) => {
        // First the size of the squares changes, then the sides go up
        const x = done ? mix(1.2, 3, soft(part(t, 0.2, 2.4))) : 3.6 + 2 * Math.sin((TAU * t) / 6);
        const fold = done ? soft(part(t, 3, 4.6)) : 0;
        const s = 9 - x; // Half of the side of the bottom
        const k = 8.4;
        // Seen from above at a slant: y is pressed together and height goes up
        const put = (a, b, h = 0) => [140 + (a + 0.35 * b * fold) * k, 106 + b * k * (1 - 0.45 * fold) - h * k];
        const [lift, out] = [x * Math.sin((fold * Math.PI) / 2), x * Math.cos((fold * Math.PI) / 2)];
        const sides = [
          [[-s, -s], [s, -s], [s, -s - out, lift], [-s, -s - out, lift]],
          [[-s, -s], [-s, s], [-s - out, s, lift], [-s - out, -s, lift]],
          [[s, -s], [s, s], [s + out, s, lift], [s + out, -s, lift]],
          [[-s, s], [s, s], [s, s + out, lift], [-s, s + out, lift]],
        ];
        return (
          <>
            {fold < 0.02 && [[-9, -9], [9 - x, -9], [-9, 9 - x], [9 - x, 9 - x]].map(([a, b]) => <rect key={`${a > 0}${b > 0}`} x={put(a, b)[0]} y={put(a, b)[1]} width={x * k} height={x * k} stroke={LINE} strokeWidth="1.4" strokeDasharray="4 4" />)}
            <path d={through([[-s, -s], [s, -s], [s, s], [-s, s]].map((p) => put(...p)), true)} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
            {sides.map((side, i) => <path key={i} d={through(side.map((p) => put(...p)), true)} fill={HOT} fillOpacity={0.14 + 0.1 * fold} stroke={HOT} strokeWidth="2" />)}
            <Note x={262} y={70} at="start">sheet 18 cm × 18 cm</Note><Note x={262} y={94} at="start" color={HOT}>{done ? `squares of ${x.toFixed(1)} cm` : "squares of x cm"}</Note>
            <Note x={262} y={122} at="start" color={done ? GOOD : INK} size={15}>{done ? `V = ${Math.round(x * (18 - 2 * x) ** 2)} cm³` : "V = x (18 − 2x)²"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function TwoCircles({ done }) {
  const at = grid(84, 176, 15);
  return (
    <Scene label="z runs on a circle of radius 2 round 0 and w on a circle of radius 3 round 6 + 8i" seconds={8} height={215} done={done}>
      {(t) => {
        const line = Math.atan2(8, 6);
        const [a, b] = done ? (Math.floor(t / 4) ? [line + Math.PI, line] : [line, line + Math.PI]) : [(TAU * t) / 8, 2 - (TAU * 2 * t) / 8];
        const [z, w] = [[2 * Math.cos(a), 2 * Math.sin(a)], [6 + 3 * Math.cos(b), 8 + 3 * Math.sin(b)]];
        return (
          <>
            <Cross at={at} box={[-3.6, 19, -2.6, 11.4]} names={["Re", "Im"]} />
            <Ring x={84} y={176} r={30} color={INK} /><Ring x={at([6, 8])[0]} y={at([6, 8])[1]} r={45} color={INK} /><Mark at={at} p={[6, 8]} dy={20} dx={-3}>6 + 8i</Mark>
            <Line d={through([at(z), at(w)])} color={done ? GOOD : HOT} w={2.8} /><Dot x={at(z)[0]} y={at(z)[1]} r={5.5} color={HOT} /><Dot x={at(w)[0]} y={at(w)[1]} r={5.5} color={HOT} />
            {!done && <Note x={300} y={120} at="start" color={HOT}>|z − w|</Note>}{done && <Note x={250} y={120} at="start" color={GOOD} size={15}>{Math.floor(t / 4) ? "largest: 10 + 5 = 15" : "smallest: 10 − 5 = 5"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwiceAsFar({ done }) {
  const at = grid(180, 108, 34);
  return (
    <Scene label="A point z that is twice as far from 3 as from 0" seconds={6} height={216} done={done}>
      {(t) => {
        const a = (TAU * t) / 6 + 1;
        const z = done ? [-1 + 2 * Math.cos(a), 2 * Math.sin(a)] : [-1 + 2 * Math.cos(1), 2 * Math.sin(1)];
        const [near, far] = [Math.hypot(...z), Math.hypot(z[0] - 3, z[1])];
        return (
          <>
            <Cross at={at} box={[-5, 6, -3, 3]} names={["Re", "Im"]} />
            {done && <Line d={through(trace((s) => at([-1 + 2 * Math.cos(s), 2 * Math.sin(s)]), 1, a + 0.001, 80))} color={GOOD} w={2.8} />}
            <Line d={through([at([0, 0]), at(z)])} color={HOT} w={2.6} /><Line d={through([at([3, 0]), at(z)])} color={INK} w={2.6} />
            <Mark at={at} p={[0, 0]} dy={18}>0</Mark><Mark at={at} p={[3, 0]} dy={18}>3</Mark><Mark at={at} p={z} dx={14 * Math.cos(a)} dy={4 - 14 * Math.sin(a)} side="middle" color={HOT}>z</Mark>
            {done && <><Mark at={at} p={[-1, 0]} dy={18} dx={-12} color={GOOD}>−1</Mark><Note x={392} y={30} at="end" color={GOOD}>{`${far.toFixed(1)} = 2 · ${near.toFixed(1)}`}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

import { Arrow, Dot, Line, Note, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { GOOD, HOT, INK, LINE, SOFT, TAU, grid, mix, part, rad, range, soft, through, trace } from "../math";
import { Raised } from "./kit-maths-b";

const shown = (x, digits = 0) => x.toFixed(digits).replace("-", "−");

/** Short lines that show the slope of the solutions. `cells` are the points, `slope(x, y)` the right side of the equation. */
const Slopes = ({ at, cells, slope, long = 6, color = LINE }) => {
  const [[x0, y0], [x1, y1]] = [at([0, 0]), at([1, 1])];
  return (
    <Line w={1.5} color={color} d={cells.map(([x, y]) => {
      const [px, py] = at([x, y]);
      const [a, b] = [x1 - x0, slope(x, y) * (y1 - y0)];
      const share = long / Math.hypot(a, b);
      return Number.isFinite(b) ? `M${(px - a * share).toFixed(1)} ${(py - b * share).toFixed(1)}l${(2 * a * share).toFixed(1)} ${(2 * b * share).toFixed(1)}` : `M${px} ${py - long}v${2 * long}`;
    }).join("")} />
  );
};
const cellsOf = (xs, ys) => xs.flatMap((x) => ys.map((y) => [x, y]));
const steps = (from, to, step) => range(Math.floor((to - from) / step + 1.001)).map((i) => from + i * step);

/** The slopes of an equation with the start point. The solution flows through them once the question is solved. */
function Flowing({ label, at, box, cells, slope, start, curve, from, to, target, ends = [], seconds = 5, height, rule, after, extra, done }) {
  return (
    <Scene label={label} seconds={done ? seconds : 0} height={height} done={done} later>
      {(t) => {
        const now = done ? mix(from, to, soft(part(t, 0.4, seconds - 1.2))) : from;
        const [x, y] = at(curve(now));
        // No slopes under the words of the start point
        const [wx, wy] = [at(start.p)[0] + start.dx + (start.side ? 0 : 20), at(start.p)[1] + start.dy - 5];
        const free = cells.filter((cell) => Math.abs(at(cell)[0] - wx) > 27 || Math.abs(at(cell)[1] - wy) > 13);
        return (
          <>
            <Slopes at={at} cells={free} slope={slope} />
            <Cross at={at} box={box} />
            {extra}
            {target && <Line d={through(target.line.map(at))} dash w={1.5} />}{target && <Note x={target.at[0]} y={target.at[1]} color={done ? GOOD : HOT} size={15} clear>{done && now === to ? target.is : "?"}</Note>}
            {done && now !== from && <Line d={through(trace((s) => at(curve(s)), from, now, 120))} color={GOOD} w={3} />}
            <Mark at={at} p={start.p} color={HOT} dx={start.dx} dy={start.dy} side={start.side}>{start.words}</Mark>
            {done && <Dot x={x} y={y} r={5.5} color={GOOD} />}
            {rule && <Note x={rule[1]} y={rule[2]} at={rule[3] ?? "start"} clear>{rule[0]}</Note>}
            {done && now === to && <>{after && <Note x={after[1]} y={after[2]} at={after[3] ?? "start"} color={GOOD} size={15} clear>{after[0]}</Note>}{ends.map(([p, words, rest]) => <Mark key={words} at={at} p={p} color={GOOD} {...rest}>{words}</Mark>)}</>}
          </>
        );
      }}
    </Scene>
  );
}

export const GrowthWithX = ({ done }) => {
  const at = grid(200, 190, 112, 40);
  return (
    <Flowing done={done} label="The slopes 2xy with the point (0, 1)" at={at} box={[-1.7, 1.7, -0.25, 4.45]} height={208} cells={cellsOf(steps(-1.5, 1.5, 0.25), steps(0.4, 4, 0.6))} slope={(x, y) => 2 * x * y}
      start={{ p: [0, 1], words: "(0, 1)", dx: 10, dy: 18 }} curve={(x) => [x, Math.exp(x * x)]} from={0} to={1.19} rule={["slope 2xy", 390, 206, "end"]} after={[<>y = e<Raised>x²</Raised></>, 340, 52]}
      extra={done && <Line d={through(trace((x) => at([x, Math.exp(x * x)]), -1.19, 0, 60))} color={GOOD} w={1.8} dash />} />
  );
};
export const LinearInY = ({ done }) => (
  <Flowing done={done} label="The slopes of x y′ + 2y = x² with the point (1, 1)" at={grid(50, 186, 130, 92)} box={[-0.15, 2.6, -0.15, 1.92]} height={212} cells={cellsOf(steps(0.2, 2.3, 0.19), steps(0.15, 1.65, 0.25))} slope={(x, y) => x - (2 * y) / x}
    start={{ p: [1, 1], words: "(1, 1)", dx: 0, dy: -12, side: "middle" }} curve={(x) => [x, (x * x) / 4 + 3 / (4 * x * x)]} from={1} to={2} target={{ line: [[2, 0], [2, 1.75]], at: [338, 72], is: "19/16" }} extra={<Note x={310} y={205}>2</Note>} />
);
export const SlopeOfCurve = ({ done }) => {
  const at = grid(46, 190, 98, 29);
  return (
    <Flowing done={done} label="The slopes 1 + y/x with the point (1, 1)" at={at} box={[-0.2, 3.4, -0.3, 6.1]} height={212} cells={cellsOf(steps(0.25, 3, 0.25), steps(0.6, 5.7, 0.85))} slope={(x, y) => 1 + y / x}
      start={{ p: [1, 1], words: "(1, 1)", dx: 9, dy: 14 }} curve={(x) => [x, x * Math.log(x) + x]} from={1} to={Math.E} target={{ line: [[Math.E, 0], [Math.E, 5.6]], at: [340, 36], is: "2e" }}
      extra={<Note x={at([Math.E, 0])[0]} y={208}>e</Note>} rule={["slope 1 + y/x", 60, 208]} />
  );
};
export const StaysFinite = ({ done }) => {
  const at = grid(90, 186, 104, 27);
  return (
    <Flowing done={done} label="The slopes y² with the point (0, ½)" at={at} box={[-0.75, 2.85, -0.3, 6.2]} height={208} seconds={6} cells={cellsOf(steps(-0.6, 2.4, 0.25), steps(0.5, 5.5, 0.83))} slope={(x, y) => y * y}
      start={{ p: [0, 0.5], words: "(0, ½)", dx: 9, dy: 9 }} curve={(x) => [x, 1 / (2 - x)]} from={0} to={2 - 1 / 5.9} rule={["slope y²", 346, 120]} after={["no y at x = 2", 308, 60]}
      extra={done && <><Line d={through([at([2, 0]), at([2, 6])])} color={GOOD} dash w={1.8} /><Note x={at([2, 0])[0]} y={204} color={GOOD}>2</Note></>} />
  );
};
export const SwingsWider = ({ done }) => {
  const at = grid(36, 110, 31, 9.2);
  return (
    <Flowing done={done} label="The slopes of x y′ − y = x² cos x with the point (π, 0)" at={at} box={[-0.4, 11.5, -10.6, 10.8]} height={222} seconds={7} cells={cellsOf(steps(0.8, 10.6, 0.98), steps(-9, 9, 2.25))} slope={(x, y) => y / x + x * Math.cos(x)}
      start={{ p: [Math.PI, 0], words: "(π, 0)", dx: 8, dy: -9 }} curve={(x) => [x, x * Math.sin(x)]} from={0.02} to={10.7}
      extra={done && [1, -1].map((side) => <Line key={side} d={through([at([0, 0]), at([10.5, side * 10.5])])} dash w={1.5} color={INK} />)} after={["y = x sin x", 104, 24, "start"]} ends={[[[Math.PI / 2, Math.PI / 2], "(π/2, π/2)", { dx: 2, dy: -10, side: "middle" }]]} />
  );
};
export const FromTheOtherSide = ({ done }) => (
  <Flowing done={done} label="The slopes 1 / (x + y²) with the point (−2, 0)" at={grid(346, 162, 54, 92)} box={[-6.2, 0.75, -0.35, 1.6]} height={204} cells={cellsOf(steps(-6, 0.4, 0.49), steps(-0.25, 1.4, 0.25))} slope={(x, y) => 1 / (x + y * y)}
    start={{ p: [-2, 0], words: "(−2, 0)", dx: 0, dy: 20, side: "middle" }} curve={(y) => [-(y * y + 2 * y + 2), y]} from={0} to={1} target={{ line: [[-6.1, 1], [0.1, 1]], at: [76, 60], is: "x = −5" }} rule={["y = 1", 394, 60, "end"]} />
);

export function SimpleStart({ done }) {
  const at = grid(150, 184, 82, 19);
  const cube = (c, a = -1.35, b = 2.08) => trace((x) => at([x, x ** 3 + c]), a, b, 60);
  return (
    <Scene label="Curves y = x³ + C and the point (1, 1)" seconds={done ? 5 : 6} height={214} done={done}>
      {(t) => {
        const c = done ? mix(-1.2, 0, soft(part(t, 0.2, 1.8))) : 0.4 + 1.8 * Math.cos((TAU * t) / 6);
        const x = mix(1, 2, soft(part(t, 2.2, 4)));
        return (
          <>
            {[-2, -1, 0, 1, 2].map((k) => (done || k) && <Line key={k} d={through(cube(k, k < 0 ? -0.6 : -1.3, Math.cbrt(9 - k)))} color={SOFT} w={1.5} />)}
            <Cross at={at} box={[-1.6, 2.8, -1.4, 9.4]} />
            <Line d={through(cube(c, -1, Math.cbrt(9 - c)))} color={done && t > 1.8 ? GOOD : HOT} w={2.8} /><Mark at={at} p={[1, 1]} dx={10} dy={12}>(1, 1)</Mark>
            <Note x={26} y={60} at="start">y = x³ + C</Note>{done && t > 1.8 && <Note x={26} y={84} at="start" color={GOOD}>C = 0</Note>}
            {done && t > 2.2 && <><Dot x={at([x, 0])[0]} y={at([0, x ** 3])[1]} r={6} color={GOOD} />{x === 2 && <Note x={at([2, 0])[0] + 12} y={at([0, 8])[1] + 12} at="start" color={GOOD} size={15}>(2, 8)</Note>}</>}
          </>
        );
      }}
    </Scene>
  );
}

/* A parabola and what is left after each derivative. */
const [A, B, C] = [0.9, -0.7, -0.6];
const LEFT = [
  ["y", (x) => A * x * x + B * x + C, "a, b, c"],
  ["y′", (x) => 2 * A * x + B, "a, b"],
  ["y″", () => 2 * A, "a"],
  ["y‴", () => 0, "none"],
];
export function FreeConstants({ done }) {
  const at = grid(200, 108, 44, 44);
  return (
    <Scene label={done ? "A parabola and its first three derivatives" : "A parabola y = ax² + bx + c with changing constants"} seconds={done ? 5 : 8} height={190} done={done}>
      {(t) => {
        if (!done) {
          // One constant after the other goes there and back
          const push = (i) => Math.sin((TAU * (t - i * 2.6)) / 2.6) * (t >= i * 2.6 && t < (i + 1) * 2.6 ? 1 : 0);
          const [a, b, c] = [0.6 + 0.4 * push(0), -0.5 + 0.8 * push(1), -0.4 + 0.8 * push(2)];
          const f = (x) => a * x * x + b * x + c;
          return (
            <>
              <Cross at={at} box={[-3.8, 3.8, -1.7, 2.3]} /><Line d={through(trace((x) => [x, f(x)], -3.6, 3.6, 120).filter(([, y]) => y < 2.2 && y > -1.7).map(at))} color={HOT} w={2.8} />
              {[["a", a], ["b", b], ["c", c]].map(([name, value], i) => <Note key={name} x={22} y={126 + i * 20} at="start" color={push(i) ? HOT : LINE}>{name} = {shown(value, 1)}</Note>)}<Note x={290} y={168} at="start">y = ax² + bx + c</Note>
            </>
          );
        }
        return LEFT.map(([name, f, words], i) => {
          const small = grid(54 + i * 97, 96, 24, 24);
          return t > i * 1.1 && (
            <g key={name}>
              <Line d={`M${54 + i * 97 - 42} 96h84M${54 + i * 97} 34v112`} w={1.3} /><Note x={54 + i * 97} y={24} color={INK} size={15}>{name}</Note>
              <Line d={through(trace((x) => [x, f(x)], -1.7, 1.7, 60).filter(([, y]) => Math.abs(y) < 2.5).map(small))} color={i === 3 ? GOOD : HOT} w={2.8} /><Note x={54 + i * 97} y={168} color={i === 3 ? GOOD : INK}>{words}</Note>
              {i < 3 && t > (i + 1) * 1.1 && <Arrow from={[54 + i * 97 + 36, 19]} to={[54 + i * 97 + 62, 19]} color={LINE} w={1.6} />}
            </g>
          );
        });
      }}
    </Scene>
  );
}

export function SameOnRays({ done }) {
  const at = grid(200, 108, 40);
  const ray = (a) => Math.min(4.8, 2.5 / Math.sin(rad(a)));
  const rays = [-80, -65, -45, -25, -10, 10, 25, 45, 65, 80].flatMap((a) => [0.8, 1.45, 2.1, 2.75, 3.4, 4.05].flatMap((r) => [1, -1].map((side) => [side * r * Math.cos(rad(a)), side * r * Math.sin(rad(a))])));
  // x² − y² = Cx is a hyperbola through 0 and (C, 0)
  const curve = (c, side) => trace((s) => [c / 2 + (side * Math.abs(c) * Math.cosh(s)) / 2, (Math.abs(c) * Math.sinh(s)) / 2], -4, 4, 160).filter(([x, y]) => Math.abs(x) < 4.6 && Math.abs(y) < 2.5);
  return (
    <Scene label="The slopes (x² + y²) / 2xy. They are the same along each line through 0." seconds={done ? 5 : 0} height={234} done={done} later>
      {(t) => (
        <>
          <Line d={[10, 25, 45, 65, 80].map((a) => [1, -1].map((side) => through([-1, 1].map((s) => at([s * ray(a) * Math.cos(rad(a)), side * s * ray(a) * Math.sin(rad(a))])))).join("")).join("")} color={SOFT} w={1} />
          <Slopes at={at} cells={rays.filter(([x, y]) => Math.abs(y) < 2.45 && Math.abs(x) < 4.7)} slope={(x, y) => (x * x + y * y) / (2 * x * y)} />
          <Cross at={at} box={[-4.8, 4.8, -2.55, 2.6]} />
          {done && [1, -1, 2.2, -2.2, 3.4, -3.4].map((c, i) => t > 0.5 + i * 0.6 && <g key={c} opacity={part(t, 0.5 + i * 0.6, 1.1 + i * 0.6)}>{[1, -1].map((side) => <Line key={side} d={through(curve(c, side).map(at))} color={GOOD} w={2.2} />)}</g>)}
          {!done && <Line d={through([at([0, 0]), at([4.6 * Math.cos(rad(25)), 4.6 * Math.sin(rad(25))])])} color={HOT} w={2} />}{!done && <Note x={200} y={229} color={HOT}>On a line through 0 all slopes are the same</Note>}
          {done && t > 4.2 && <Note x={200} y={229} color={GOOD} size={15}>x² − y² = Cx</Note>}
        </>
      )}
    </Scene>
  );
}

export function TownGrows({ done }) {
  const at = grid(62, 176, 9.6, 0.0178);
  const size = (x) => 1000 * 2 ** (x / 10);
  return (
    <Scene label="The size of a town: 1000 at the start, 2000 after 10 years" seconds={5} height={204} done={done}>
      {(t) => {
        const x = (done ? 30 : 10) * part(t, 0.3, done ? 4 : 2.4);
        return (
          <>
            <Cross at={at} box={[-0.6, 34, -300, 9000]} names={["years", "people"]} />
            {[10, 20, 30].map((year) => <Note key={year} x={at([year, 0])[0]} y={195}>{year}</Note>)}
            {done && <><Line d={through([at([0, 1000]), at([30, 4000])])} dash w={1.6} /><Note x={at([30, 0])[0] + 8} y={at([0, 4000])[1] + 5} at="start" size={13}>not so</Note></>}
            <Line d={through(trace((s) => at([s, size(s)]), 0, x, 60))} color={done ? GOOD : HOT} w={2.8} />
            {[0, 10, 20, 30].map((year) => year <= x + 0.001 && <g key={year}><Line d={through([at([year, 0]), at([year, size(year)])])} color={done && year > 10 ? GOOD : HOT} w={5} opacity="0.55" /><Note x={at([year, 0])[0] - 9} y={at([0, size(year)])[1] - (year ? 8 : -5)} at="end" color={done && year > 10 ? GOOD : INK} size={year === 30 ? 15 : 14}>{size(year)}</Note></g>)}
            {done && [20, 30].map((year) => x > year - 0.01 && <Note key={year} x={at([year - 5, 0])[0]} y={at([0, size(year - 5)])[1] + 32} at="start">× 2</Note>)}
            {!done && <><Line d={through([at([30, 0]), at([30, 8400])])} dash w={1.5} /><Note x={at([30, 0])[0] + 9} y={90} at="start" color={HOT} size={16}>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoTangents({ done }) {
  const at = grid(70, 190, 128, 54);
  return (
    <Scene label={done ? "Two rays with 45 degrees between them cut the line at the distance 1" : "The slopes of the solution with the point (0, 1)"} seconds={done ? 5 : 0} height={210} done={done} later>
      {(t) => {
        const x = 0.5 * soft(part(t, 0.6, 3.6));
        const y = (1 + x) / (1 - x);
        const side = 56; // The length 1
        const [ox, oy, wall] = [70, 186, 126];
        const angle = Math.atan(x);
        const ray = (a, long) => [ox + long * Math.cos(a), oy - long * Math.sin(a)];
        if (!done) return (
          <>
            <Slopes at={at} cells={cellsOf(steps(0.1, 1.9, 0.18), steps(0.2, 3, 0.4))} slope={(a, b) => (1 + b * b) / (1 + a * a)} /><Cross at={at} box={[-0.2, 2.35, -0.25, 3.35]} />
            <Mark at={at} p={[0, 1]} color={HOT} dx={-9} dy={5} side="end">(0, 1)</Mark><Line d={through([at([0.5, 0]), at([0.5, 3.2])])} dash w={1.5} /><Note x={134} y={207}>½</Note><Note x={146} y={30} at="start" color={HOT} size={16} clear>?</Note><Note x={392} y={207} at="end">slope (1 + y²)/(1 + x²)</Note>
          </>
        );
        return (
          <>
            <Line d={`M${ox} ${oy}H190M${wall} ${oy}V10`} w={1.8} /><Note x={98} y={204} size={13}>1</Note>
            <path d={through([[ox, oy], ...trace((a) => ray(a, 40), angle, angle + Math.PI / 4, 20)], true)} fill={HOT} fillOpacity="0.22" /><Line d={through(trace((a) => ray(a, 40), angle, angle + Math.PI / 4, 20))} color={HOT} w={1.8} />
            <Line d={through([[ox, oy], [wall, oy - x * side]])} color={INK} w={2.4} /><Line d={through([[ox, oy], [wall, oy - y * side]])} color={GOOD} w={2.6} />
            <Dot x={wall} y={oy - x * side} r={5} /><Dot x={wall} y={oy - y * side} r={5} color={GOOD} />
            <Note x={wall + 10} y={oy - x * side - 4} at="start" color={INK}>x = {x.toFixed(2)}</Note><Note x={wall + 10} y={oy - y * side + 5} at="start" color={GOOD} size={15}>y = {y.toFixed(2)}</Note>
            <Note x={226} y={82} at="start" color={HOT}>always 45° between them</Note><Note x={226} y={106} at="start">tan⁻¹ y = tan⁻¹ x + π/4</Note>
          </>
        );
      }}
    </Scene>
  );
}

/* Places of the salt in the tank, as shares of its width and of the height of the water. */
const digits = (i, base) => (i ? (i % base) / base + digits(Math.floor(i / base), base) / base : 0);
const GRAINS = range(46).map((i) => [digits(i + 1, 2), digits(i + 1, 3), (i * 0.37) % 1]);
export function SaltTank({ done }) {
  return (
    <Scene label="A tank with salt water. Pure water flows in at 5 litres per minute, and 3 litres per minute flow out." seconds={7} height={220} done={done}>
      {(t) => {
        const minutes = 50 * part(t, 0.3, 6.2);
        const volume = 100 + 2 * minutes;
        const salt = 10 * (100 / volume) ** 1.5;
        const [bottom, high] = [186, volume * 0.62];
        const flows = minutes > 0 && minutes < 50;
        return (
          <>
            <path d={`M92 ${bottom - high}H232V${bottom}H92Z`} fill={done ? LINE : HOT} fillOpacity={done ? 0.2 : (0.4 * salt * 10) / volume} /><Line d={`M92 ${bottom - high}H232`} w={1.6} />
            {/* Grains go one by one, so what is left is to scale */}
            {done && GRAINS.map(([a, b, c], i) => i < (GRAINS.length * salt) / 10 && <Dot key={i} x={98 + 128 * a + 2 * Math.sin(t * 2 + c * 6)} y={bottom - 5 - (high - 12) * b} r={2.4} color={HOT} />)}
            <Line d={`M92 44V${bottom}H232V44`} color={INK} w={2.6} />
            <Line d="M20 26H112V34" w={7} color={SOFT} /><Line d={`M232 ${bottom - 12}H262V${bottom + 6}`} w={7} color={SOFT} />
            {flows && <><Line d={`M112 40V${bottom - high}`} w={3} strokeDasharray="6 5" strokeDashoffset={-t * 40} /><Line d={`M262 ${bottom + 8}V216`} w={2} color={HOT} strokeDasharray="5 6" strokeDashoffset={-t * 30} /></>}
            <Note x={20} y={52} at="start" size={13}>5 l/min</Note><Note x={20} y={69} at="start" size={13}>water</Note><Note x={274} y={204} at="start" size={13}>3 l/min</Note>
            <Note x={256} y={36} at="start" color={INK}>{minutes.toFixed(0)} min</Note>
            {done ? <><Note x={256} y={68} at="start">V = {volume.toFixed(0)} l</Note><Note x={256} y={94} at="start" color={HOT}>salt {salt.toFixed(2)} kg</Note>{minutes === 50 && <><Note x={256} y={130} at="start" color={GOOD}>10 · (100/200)<Raised>3/2</Raised></Note><Note x={256} y={152} at="start" color={GOOD} size={15}>= 3.54 kg</Note></>}</>
              : <><Note x={256} y={68} at="start">{minutes ? "V = ? l" : "V = 100 l"}</Note><Note x={256} y={94} at="start" color={HOT}>{minutes ? "salt ? kg" : "salt 10 kg"}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

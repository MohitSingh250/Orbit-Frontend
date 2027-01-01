import { Arrow, Dot, Line, Note, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, clamp, frame, mix, through, trace } from "./math";

/**
 * What a question tells, as a picture. It stands still until the question is solved. Then it plays `seconds` and says the
 * `answer` in green under the picture. `live` lets it move before that too, for motions that give nothing away.
 * `children` gets the time and whether the question is solved.
 */
export function Stage({ done, label, seconds = 0, live, height = 200, answer, children }) {
  return (
    <Scene label={label} done={done} seconds={done || live ? seconds : 0} later={seconds > 0} height={height + (done && answer ? 28 : 0)}>
      {(t) => (
        <>
          {children(t, done)}
          {done && answer && <><rect y={height} width="400" height="28" fill="var(--stage)" /><Note x={200} y={height + 16} color={GOOD} size={15}>{answer}</Note></>}
        </>
      )}
    </Scene>
  );
}

const ticks = (list = []) => list.map((tick) => (Array.isArray(tick) ? tick : [tick, String(tick).replace("-", "−")]));

/** One curve: [f or points, { from, to, color, w, dash, name: [x, words, dx, dy, side] }]. */
const Curve = ({ at, x, curve: [f, { from = x[0], to = x[1], color = HOT, w = 2.4, dash, name } = {}] }) => {
  const known = typeof f === "function";
  const points = known ? trace((v) => [v, f(v)], from, to, 90) : f;
  const [px, py] = name ? at(known ? [name[0], f(name[0])] : name[0]) : [];
  return (
    <>
      <Line d={through(points.map(at))} color={color} w={w} dash={dash} />
      {name && <Note x={px + (name[2] ?? 8)} y={py + (name[3] ?? -8)} at={name[4] ?? "start"} color={color} size={13}>{name[1]}</Note>}
    </>
  );
};

/**
 * Curves on two axes, to stand anywhere in a picture. `x` and `y` are the ranges, `box` is the place. Ticks are values or
 * [value, words]. `dots` are [x, y, words, dx, dy, side, colour, open]. `area` is [f, from, to, g, colour] between two curves.
 * `drop` are points with dashed lines to both axes. `zero` is where the axes meet.
 */
export function Graph({ x, y, box, names = ["x", "y"], xt, yt, curves = [], dots = [], area = [], drop = [], zero = [clamp(0, ...x), clamp(0, ...y)], low }) {
  const at = frame(x, y, box);
  const [ox, oy] = at(zero);
  const [[left, bottom], [right, top]] = [at([x[0], y[0]]), at([x[1], y[1]])];
  return (
    <g>
      {area.map(([f, a, b, g = () => zero[1], color = HOT], i) => b > a && <path key={i} d={through([...trace((v) => [v, f(v)], a, b, 70), ...trace((v) => [v, g(v)], a, b, 70).reverse()].map(at), true)} fill={color} fillOpacity="0.2" />)}
      {drop.map((p) => <Line key={p.join()} d={through([[zero[0], p[1]], p, [p[0], zero[1]]].map(at))} color={SOFT} w={1.5} dash />)}
      <Arrow from={[left, oy]} to={[right + 32, oy]} color={LINE} w={1.5} />
      <Arrow from={[ox, bottom]} to={[ox, top - 12]} color={LINE} w={1.5} />
      <Note x={right + 36} y={low ? oy + 18 : oy - 8} at="end" size={13}>{names[0]}</Note>
      <Note x={ox + 9} y={top - 5} at="start" size={13}>{names[1]}</Note>
      {ticks(xt).map(([v, words]) => <g key={v}><Line d={`M${at([v, 0])[0]} ${oy - 4}v8`} color={LINE} w={1.5} /><Note x={at([v, 0])[0]} y={oy + 18} size={13}>{words}</Note></g>)}
      {curves.map((curve, i) => <Curve key={i} at={at} x={x} curve={curve} />)}
      {ticks(yt).map(([v, words]) => <g key={v}><Line d={`M${ox - 4} ${at([0, v])[1]}h8`} color={LINE} w={1.5} /><Note x={ox - 9} y={at([0, v])[1] + 4.5} at="end" size={13} clear>{words}</Note></g>)}
      {dots.map(([a, b, words, dx = 9, dy = -9, side = "start", color = INK, open]) => { const [px, py] = at([a, b]); return <g key={`${a} ${b} ${words}`}>{open ? <circle cx={px} cy={py} r="4.5" fill="var(--stage)" stroke={color} strokeWidth="2.2" /> : <Dot x={px} y={py} r={4.5} color={color} />}{words && <Note x={px + dx} y={py + dy} at={side} color={color} size={13}>{words}</Note>}</g>; })}
    </g>
  );
}

/** What is added to a graph, for example by the solution. Lists are joined, the rest is replaced. */
const joined = (a, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((key) => [key, ["curves", "dots", "area", "drop"].includes(key) ? [...(a[key] ?? []), ...(b[key] ?? [])] : b[key] ?? a[key]]));

/**
 * A question with a graph. `run` is a function whose curve a point follows in `seconds`, from `runs[0]` to `runs[1]`, and
 * `sweep` fills the area under it on the way. `then` is what the solution adds. `children` gets (at, value of x, solved).
 */
export function Plot({ done, label, answer, seconds, live, height = 200, run, runs, sweep, then, children, ...graph }) {
  const [a, b] = runs ?? graph.x;
  const time = seconds ?? (run ? 4 : 0);
  const at = frame(graph.x, graph.y, graph.box);
  return (
    <Stage done={done} label={label} answer={answer} seconds={time} live={live} height={height}>
      {(t) => {
        const now = mix(a, b, clamp(time ? t / (time * 0.86) : 0));
        const more = done ? joined(graph, typeof then === "function" ? then(now, t) : then) : graph;
        const moving = done || live;
        return (
          <>
            <Graph {...more} area={[...(more.area ?? []), ...(sweep && moving ? [[run, a, now, undefined, done ? GOOD : HOT]] : [])]} />
            {run && moving && <Dot x={at([now, run(now)])[0]} y={at([now, run(now)])[1]} r={5.5} color={done ? GOOD : INK} />}
            {children?.(at, now, done)}
          </>
        );
      }}
    </Stage>
  );
}

/** Pairs of words in rows, for questions that sort or compare. `x` are the places of the columns. A row that is `on` is green. */
export const Rows = ({ rows, x = [60, 200], y = 30, step = 26, size = 14, on }) => rows.map((row, i) => (
  <g key={i}>{row.map((words, k) => <Note key={k} x={x[k]} y={y + i * step} at="start" size={size} color={on?.(i) ? GOOD : k ? INK : undefined}>{words}</Note>)}</g>
));

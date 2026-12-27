import { Axes, Dot, Line, Note, Scene } from "./kit";
import { GOOD, HOT, INK, onLines, through } from "./math";

const LEFT = 50;
const WIDTH = 290;

/**
 * A graph made of straight lines with a point that runs along it, and under it the body that the graph is about.
 * `at(t)` gives the place on the x-axis and `body(x, px)` draws the body.
 */
export function GraphRun({ label, points, names, xTicks, yTicks, seconds, at, body, done, after }) {
  const max = points.at(-1)[0];
  const top = Math.max(...points.map((p) => p[1]));
  const dips = points.some((p) => p[1] < 0);
  const zero = dips ? 98 : 150;
  const px = (x) => LEFT + (x / max) * WIDTH;
  const py = (y) => zero - (y / top) * (dips ? 66 : 112);
  const place = ([x, y]) => [px(x), py(y)];
  return (
    <Scene label={label} seconds={seconds} height={258} done={done}>
      {(t) => {
        const x = Math.min(max, at(t));
        const y = onLines(points, x);
        const past = [...points.filter((p) => p[0] < x), [x, y]].map(place);
        return (
          <>
            {done && <path d={through([...past, [px(x), zero], [LEFT, zero]], true)} fill={GOOD} fillOpacity="0.2" />}
            <Line d={yTicks.filter((v) => v).map((v) => `M${LEFT} ${py(v)}H${px(points.find((p) => p[1] === v)[0])}`).join("") + points.slice(1).map(([a, b]) => `M${px(a)} ${zero}V${py(b)}`).join("")} color="var(--border-primary)" w={1.5} dash />
            <Axes x={LEFT} y={zero} right={WIDTH + 46} up={dips ? 90 : 140} down={dips ? 76 : 0} xName={names[0]} low={dips} yName={names[1]} xTicks={xTicks.map((v) => [px(v), String(v), onLines(points, v) < 0])} yTicks={yTicks.map((v) => [py(v), String(v).replace("-", "−")])} />
            <Line d={through(points.map(place))} color={HOT} w={2.6} />
            <Line d={`M${px(x)} ${zero}V${py(y)}`} color={INK} w={1.5} />
            <Dot x={px(x)} y={py(y)} r={5.5} />
            {body(x, px)}
            {done && <Note x={dips ? 62 : 205} y={dips ? 172 : 112} at={dips ? "start" : "middle"} color={GOOD} size={15}>{after}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

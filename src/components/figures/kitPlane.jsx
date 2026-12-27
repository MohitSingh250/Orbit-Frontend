import { Arrow, Dot, Line, Note, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, mix, part, soft, through, trace } from "./math";

/** Two axes for `at` = grid(...). `box` is [left, right, bottom, top] in units. */
export const Cross = ({ at, box: [left, right, bottom, top], names = ["x", "y"] }) => {
  const [[x1, y0], [x2], [x0, y1], [, y2]] = [at([left, 0]), at([right, 0]), at([0, bottom]), at([0, top])];
  return <><Arrow from={[x1, y0]} to={[x2, y0]} color={LINE} w={1.5} /><Arrow from={[x0, y1]} to={[x0, y2]} color={LINE} w={1.5} /><Note x={x2 - 2} y={y0 - 8} at="end" size={13}>{names[0]}</Note><Note x={x0 + 9} y={y2 + 9} at="start" size={13}>{names[1]}</Note></>;
};

/** A point `p` with words beside it. */
export const Mark = ({ at, p, children, dx = 8, dy = -8, color = INK, side = "start" }) => {
  const [x, y] = at(p);
  return <><Dot x={x} y={y} r={4.5} color={color} /><Note x={x + dx} y={y + dy} at={side} color={color} size={13}>{children}</Note></>;
};

/** The area between two curves. A line sweeps over it. `along` goes with x, or with y if `sideways`. */
export function Area({ label, at, box, from, to, low, high, draw, sideways, done, after, note, marks = [], names, height = 215 }) {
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

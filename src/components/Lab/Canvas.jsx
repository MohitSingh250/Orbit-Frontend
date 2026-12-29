import { useRef } from "react";
import useWidth from "../../hooks/useWidth";
import { ticks, view } from "../../utils/lab";
import { Line, Note } from "../figures/kit";
import { SOFT, clamp } from "../figures/math";

/** The place of a drawing. It is drawn in real pixels, so words are as large on a phone as on a computer. `children(w, h)` draws. */
export function Canvas({ label, ratio = 0.52, low = 240, high = 420, tall, className = "", children }) {
  const box = useRef(null);
  const width = useWidth(box);
  const height = tall || Math.round(clamp(width * ratio, low, high));
  return (
    <div ref={box} style={{ minHeight: low }} className={className}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round" className="block overflow-hidden select-none">
          {children(width, height)}
        </svg>
      )}
    </div>
  );
}

/** A graph with a net and numbers. `x` and `y` are the ends of the axes. `children(v)` draws in it with `v.X` and `v.Y`. */
export function Graph({ label, x, y, xName, yName, xTicks, yTicks, ratio = 0.42, low = 200, high = 280, children }) {
  return (
    <Canvas label={label} ratio={ratio} low={low} high={high}>
      {(w, h) => {
        const v = view(w, h, x, y, { pad: [46, 18, 30, 40] });
        const [left, right, top, bottom] = [v.X(x[0]), v.X(x[1]), v.Y(y[1]), v.Y(y[0])];
        const [across, up] = [xTicks || ticks(...x, w < 500 ? 4 : 7), yTicks || ticks(...y, 4)];
        const zero = y[0] < 0 && y[1] > 0 ? v.Y(0) : bottom;
        return (
          <>
            <Line d={up.map(([n]) => `M${left} ${v.Y(n)}H${right}`).join("") + across.map(([n]) => `M${v.X(n)} ${top}V${bottom}`).join("")} color={SOFT} w={1} opacity="0.7" />
            <Line d={`M${left} ${zero}H${right}M${left} ${top}V${bottom}`} w={1.4} />
            {up.map(([n, words]) => <Note key={n} x={left - 8} y={v.Y(n) + 4.5} at="end" size={12.5}>{words}</Note>)}
            {across.map(([n, words]) => <Note key={n} x={v.X(n)} y={bottom + 16} size={12.5}>{words}</Note>)}
            <Note x={right} y={bottom + 33} at="end" size={13}>{xName}</Note>
            <Note x={left - 34} y={16} at="start" size={13}>{yName}</Note>
            {children(v)}
          </>
        );
      }}
    </Canvas>
  );
}

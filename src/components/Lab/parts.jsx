import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import useWidth from "../../hooks/useWidth";
import { labDone, ticks, tickGoal, view } from "../../utils/lab";
import { Line, Note } from "../figures/kit";
import { HOT, LINE, SOFT, clamp } from "../figures/math";
import Markdown from "../Markdown";
import "./lab.css";

const HOLD = 700; // A goal counts after this time, so running past it with a slider does not tick it

/** The place of a drawing. It is drawn in real pixels, so words are as large on a phone as on a computer. `children(w, h)` draws. */
export function Stage({ label, ratio = 0.52, low = 240, high = 420, children }) {
  const box = useRef(null);
  const width = useWidth(box);
  const height = Math.round(clamp(width * ratio, low, high));
  return (
    <div ref={box} style={{ minHeight: low }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round" className="block overflow-hidden select-none">
          {children(width, height)}
        </svg>
      )}
    </div>
  );
}

/**
 * Something to take hold of in a drawing. `onMove(x, y)` gets the new place in pixels, `onDrop` is called at the end.
 * Everything that can be dragged also has a slider or a button, for the keyboard.
 */
export function Handle({ x, y, color = HOT, r = 8, onMove, onDrop, children }) {
  const grip = useRef(null);
  const place = (e) => {
    const box = e.currentTarget.ownerSVGElement.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const drop = () => {
    if (grip.current) onDrop?.();
    grip.current = null;
  };
  return (
    <g
      className="lab-handle" transform={`translate(${x} ${y})`}
      onPointerDown={(e) => {
        const [px, py] = place(e);
        e.currentTarget.setPointerCapture(e.pointerId);
        grip.current = [px - x, py - y];
      }}
      onPointerMove={(e) => {
        if (!grip.current) return;
        const [px, py] = place(e);
        onMove(px - grip.current[0], py - grip.current[1]);
      }}
      onPointerUp={drop} onPointerCancel={drop}
    >
      {children || (
        <>
          <circle r="24" fill="transparent" />
          <circle r={r + 7} fill={color} className="lab-halo" />
          <circle r={r} fill={color} stroke="var(--stage)" strokeWidth="2.5" />
        </>
      )}
    </g>
  );
}

/** A graph with a net and numbers. `x` and `y` are the ends of the axes. `children(v)` draws in it with `v.X` and `v.Y`. */
export function Graph({ label, x, y, xName, yName, xTicks, yTicks, ratio = 0.42, low = 200, high = 280, children }) {
  return (
    <Stage label={label} ratio={ratio} low={low} high={high}>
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
    </Stage>
  );
}

export function Slider({ name, value, set, min, max, step = 1, show = value }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3 text-sm"><span className="text-muted">{name}</span><output className="font-semibold">{show}</output></span>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-valuetext={String(show)} onChange={(e) => set(Number(e.target.value))}
        className="range w-full" style={{ "--filled": `${((value - min) / (max - min)) * 100}%` }}
      />
    </label>
  );
}

/** A few choices as chips. `options` holds [id, words]. */
export function Choice({ name, value, set, options }) {
  return (
    <div role="group" aria-label={name}>
      <p className="mb-2 text-sm text-muted">{name}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([id, words]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => set(id)} className="chip">{words}</button>)}
      </div>
    </div>
  );
}

/** The goals of an experiment: [what to do, whether it is true now, what it means]. A goal that was reached stays ticked. */
function Goals({ id, goals }) {
  const [done, setDone] = useState(() => labDone()[id] || []);
  const now = goals.findIndex(([, reached], i) => reached && !done.includes(i));
  useEffect(() => {
    if (now < 0) return undefined;
    const timer = setTimeout(() => setDone(tickGoal(id, now)), HOLD);
    return () => clearTimeout(timer);
  }, [id, now]);
  return (
    <section aria-label="Goals" className="card p-5">
      <h2 className="flex items-baseline justify-between text-base">Goals <span className="text-[13px] font-medium text-faint tabular-nums">{done.length} of {goals.length}</span></h2>
      <ol className="mt-3 space-y-3.5">
        {goals.map(([task, , meaning], i) => {
          const ticked = done.includes(i);
          return (
            <li key={task} className="flex gap-3">
              <span data-done={ticked || undefined} className="lab-tick">{ticked ? <Check size={13} strokeWidth={3.2} aria-label="Reached" /> : i + 1}</span>
              <div className="min-w-0 text-[15px] leading-snug" role="status">
                <span className={ticked ? "text-muted" : "font-medium"}>{task}</span>
                {ticked && <span className="lab-meaning"><Markdown inline>{meaning}</Markdown></span>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** What the drawing shows in numbers: [name, value]. */
const Values = ({ rows }) => (
  <dl className="lab-values">
    {rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>
);

/** The page of an experiment: the drawing with its numbers, what can be changed, the goals, and a graph with the formula. */
export function Bench({ id, stage, values, controls, goals, graph, formula }) {
  return (
    <div className="lab-bench">
      <section aria-label="Experiment" className="lab-stage card overflow-hidden">
        {stage}
        <Values rows={values} />
      </section>
      <div className="lab-side">
        <section aria-label="Change it" className="card p-5 space-y-4">{controls}</section>
        <Goals id={id} goals={goals} />
      </div>
      {(graph || formula) && (
        <section aria-label="What is behind it" className="lab-stage lab-more card overflow-hidden">
          {graph}
          {formula && <div className={`lab-formula ${graph ? "border-t border-line-soft" : ""}`}><Markdown>{formula}</Markdown></div>}
        </section>
      )}
    </div>
  );
}

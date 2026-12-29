import { useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import useSteps from "../../hooks/useSteps";
import { HOT, clamp } from "../figures/math";
import { Canvas } from "./Canvas";
import { useControl, useRoom } from "./useRoom";
import "./lab.css";

export { Graph } from "./Canvas";
export { default as Bench } from "./Bench";

const SWEEP = 5; // Seconds in which a slider goes from one end to the other by itself
const UNDER = 176; // The room for the numbers and buttons under the drawing in the large view

/** The drawing of an experiment. In the large view it gets as tall as the screen. */
export function Stage({ low = 240, ...props }) {
  const { big } = useRoom();
  return <Canvas {...props} low={low} tall={big ? Math.max(low, window.innerHeight - UNDER) : undefined} className="lab-paper" />;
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

/** A slider. Its small button moves it to both ends and back by itself, so the eyes can stay on the drawing. `still` leaves the button out, `quiet` keeps it out of the notebook. */
export function Slider({ name, value, set, min, max, step = 1, show = value, still, quiet }) {
  const id = useId();
  const { speed } = useRoom();
  const [playing, setPlaying] = useState(false);
  const run = useRef(null); // { at, way, from, home }
  useControl(quiet ? "" : name, { value, show, set: (to) => set(clamp(to, min, max)) });

  useSteps(playing, (passed) => {
    const r = run.current;
    r.at += (r.way * passed * (speed || 1) * (max - min)) / SWEEP;
    if (r.at >= max) Object.assign(r, { at: max, way: -1 });
    if (r.at <= min) Object.assign(r, { at: min, way: 1, home: true });
    if (r.home && r.way > 0 && r.at >= r.from) {
      r.at = r.from;
      setPlaying(false);
    }
    const next = Number((min + Math.round((r.at - min) / step) * step).toFixed(6));
    if (next !== value) set(next);
  });
  const toggle = () => {
    run.current = { at: value, way: 1, from: value, home: false };
    setPlaying(!playing);
  };
  return (
    <div className="relative">
      <label htmlFor={id} className="block">
        <span className={`flex items-baseline justify-between gap-3 text-sm ${still ? "" : "pr-8"}`}><span className="text-muted">{name}</span><output className="font-semibold">{show}</output></span>
        <input
          id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={String(show)}
          onChange={(e) => {
            setPlaying(false);
            set(Number(e.target.value));
          }}
          className="range w-full" style={{ "--filled": `${((value - min) / (max - min)) * 100}%` }}
        />
      </label>
      {!still && (
        <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? `Stop ${name}` : `Move ${name} by itself`} title={playing ? "Stop" : "Move it by itself"} className="lab-sweep">
          {playing ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
        </button>
      )}
    </div>
  );
}

/** A few choices as chips. `options` holds [id, words]. `quiet` keeps it out of the notebook, when it only changes how something looks. */
export function Choice({ name, value, set, options, quiet }) {
  useControl(quiet ? "" : name, { value, show: options.find(([id]) => id === value)?.[1], set, options: options.map(([id]) => id) });
  return (
    <div role="group" aria-label={name}>
      <p className="mb-2 text-sm text-muted">{name}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([id, words]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => set(id)} className="chip">{words}</button>)}
      </div>
    </div>
  );
}

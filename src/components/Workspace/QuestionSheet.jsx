import { useRef, useState } from "react";
import { Eraser, Trash2, Undo2, X } from "lucide-react";
import useRoughWork from "../../hooks/useRoughWork";

const PENS = [["ink", "Pen", "var(--text-primary)"], ["hot", "Orange pen", "var(--brand-orange)"]];
const COLOR = Object.fromEntries(PENS.map(([id, , color]) => [id, color]));

/** A soft curve through the points of a stroke. */
const curve = (points) => {
  if (points.length < 2) return `M${points[0]}h0.1`;
  const bends = points.slice(1, -1).map(([x, y], i) => `Q${x} ${y} ${(x + points[i + 2][0]) / 2} ${(y + points[i + 2][1]) / 2}`);
  return `M${points[0]}${bends.join("")}L${points.at(-1)}`;
};
const touches = (points, [x, y]) => points.some(([px, py], i) => {
  const [qx, qy] = points[i + 1] || [px, py];
  const share = Math.min(1, Math.max(0, ((x - px) * (qx - px) + (y - py) * (qy - py)) / ((qx - px) ** 2 + (qy - py) ** 2 || 1)));
  return Math.hypot(px + share * (qx - px) - x, py + share * (qy - py) - y) < 11;
});

/**
 * The place under a question for its drawing, the `children`. While `writing`, students can write on top of the drawing, or on
 * a sheet of dotted paper if there is none.
 */
export default function QuestionSheet({ id, writing, onClose, children }) {
  const paper = !children;
  const { lines, change, undo, canUndo } = useRoughWork(id);
  const [tool, setTool] = useState("ink"); // A pen or "eraser"
  const [stroke, setStroke] = useState(null); // The points of the stroke that is being drawn
  const points = useRef([]); // The same points without waiting for a render, as a fast pen sends many at once
  const erased = useRef(null); // null: the eraser is up, false: down but nothing is gone yet
  if (paper && !writing) return null;

  const pointOf = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [Math.round(e.clientX - box.left - (paper ? 0 : box.width / 2)), Math.round(e.clientY - box.top - (paper ? 0 : box.height / 2))];
  };
  const erase = (point) => {
    if (!lines.some(([, points]) => touches(points, point))) return;
    change((old) => old.filter(([, points]) => !touches(points, point)), erased.current);
    erased.current = true;
  };
  const down = (e) => {
    if (e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool !== "eraser") return setStroke((points.current = [pointOf(e)]));
    erased.current = false;
    erase(pointOf(e));
  };
  const move = (e) => {
    const point = pointOf(e);
    if (erased.current !== null) return erase(point);
    const last = points.current.at(-1);
    if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) > 2) setStroke((points.current = [...points.current, point]));
  };
  const up = () => {
    erased.current = null;
    const done = points.current;
    if (done.length) change((old) => [...old, [tool, done]]);
    points.current = [];
    setStroke(null);
  };

  const button = (name, on, onClick, content, more) => <button type="button" onClick={onClick} aria-pressed={on} aria-label={name} title={name} className="sheet-tool" {...more}>{content}</button>;
  const all = stroke ? [...lines, [tool, stroke]] : lines;

  return (
    <section aria-label={paper ? "Rough work" : "Figure"} className={`sheet ${paper ? "sheet-paper animate-pop" : ""}`}>
      {writing && (
        <div role="toolbar" aria-label="Rough work" className="sheet-bar">
          {PENS.map(([pen, name, color]) => button(name, tool === pen, () => setTool(pen), <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: color }} />, { key: pen }))}
          {button("Eraser", tool === "eraser", () => setTool("eraser"), <Eraser size={16} />)}
          <span aria-hidden="true" className="mx-1.5 h-4 border-l border-line" />
          {button("Undo", undefined, undo, <Undo2 size={16} />, { disabled: !canUndo })}
          {button("Clear the sheet", undefined, () => change(() => []), <Trash2 size={15} />, { disabled: !lines.length })}
          <span className="ml-auto" />
          {button("Close the rough work", undefined, onClose, <X size={17} />)}
        </div>
      )}
      <div className="relative flex-1 flex flex-col justify-center">
        {children}
        {writing && (
          <svg className="sheet-ink" aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {/* On a drawing the strokes start from its middle, so they stay on it when the page gets wider. */}
            <svg x={paper ? 0 : "50%"} y={paper ? 0 : "50%"} overflow="visible">
              {all.map(([pen, points], i) => <path key={i} d={curve(points)} stroke={COLOR[pen]} />)}
            </svg>
          </svg>
        )}
      </div>
    </section>
  );
}

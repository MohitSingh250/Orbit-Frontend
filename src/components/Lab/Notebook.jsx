import { useState } from "react";
import { Download, RotateCcw, Trash2, X } from "lucide-react";
import { VIEWS, num, reading, straight } from "../../utils/lab";
import { Dot, Line } from "../figures/kit";
import { HOT } from "../figures/math";
import { Graph } from "./Canvas";
import { useRoom } from "./useRoom";

const digitsFor = (size) => Math.min(4, Math.max(0, 2 - Math.floor(Math.log10(size || 1))));
const Pick = ({ label, value, set, options }) => (
  <label className="min-w-0"><span className="label">{label}</span><select value={value} onChange={(e) => set(e.target.value)} className="input">{options.map(([id, words]) => <option key={id} value={id}>{words}</option>)}</select></label>
);

function download(id, names, notes) {
  const quote = (text) => `"${String(text ?? "").replaceAll('"', '""')}"`;
  const rows = [names, ...notes.map(({ cells }) => names.map((name) => cells[name]))].map((row) => row.map(quote).join(","));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([`\uFEFF${rows.join("\n")}`], { type: "text/csv" })); // The first sign lets Excel read µ and ²
  link.download = `orbit-${id}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** Two columns of the notebook against each other, each as it is or as a square, a root and so on. */
function Plot({ names, notes }) {
  const column = (name) => notes.map(({ cells }) => reading(cells[name]));
  const usable = names.filter((name) => new Set(column(name).filter(Boolean).map(([n]) => n)).size > 1);
  const first = usable.find((name) => name in notes[0].setup) || usable[0];
  const [chosen, setChosen] = useState({ x: "", y: "", xView: "plain", yView: "plain" });
  if (usable.length < 2) return <p className="px-5 pb-5 text-sm text-muted">Change one thing and write down at least two more readings. Then you can draw them here.</p>;

  const xName = usable.includes(chosen.x) ? chosen.x : first;
  const yName = usable.includes(chosen.y) ? chosen.y : usable.findLast((name) => name !== xName && !(name in notes[0].setup)) || usable.find((name) => name !== xName);
  const [, xWords, xOf] = VIEWS.find(([id]) => id === chosen.xView);
  const [, yWords, yOf] = VIEWS.find(([id]) => id === chosen.yView);
  const unit = (name) => column(name).find(Boolean)?.[1];
  const withUnit = (name) => (unit(name) ? `${name} in ${unit(name)}` : name);
  const points = notes.map(({ cells }) => [reading(cells[xName]), reading(cells[yName])]).filter(([a, b]) => a && b).map(([[a], [b]]) => [xOf(a), yOf(b)]).filter((p) => p.every(Number.isFinite));
  const ends = (k) => {
    const all = points.map((p) => p[k]);
    const [low, high] = [Math.min(...all), Math.max(...all)];
    const wide = high - low || Math.abs(high) || 1;
    // From zero when the readings are not far from it, because then it matters whether a line goes through zero
    return [low >= 0 && low < 2.5 * wide ? 0 : low - wide * 0.12, high <= 0 && -high < 2.5 * wide ? 0 : high + wide * 0.12];
  };
  const line = straight(points);
  const different = new Set(points.map(([x]) => x)).size;
  const good = line && different >= 3 && line.fit > 0.998;
  const options = VIEWS.map(([id, words]) => [id, words("value")]);
  return (
    <>
      <div className="px-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Pick label="Across" value={xName} set={(x) => setChosen({ ...chosen, x })} options={usable.map((n) => [n, n])} />
        <Pick label="as" value={chosen.xView} set={(xView) => setChosen({ ...chosen, xView })} options={options} />
        <Pick label="Up" value={yName} set={(y) => setChosen({ ...chosen, y })} options={usable.map((n) => [n, n])} />
        <Pick label="as" value={chosen.yView} set={(yView) => setChosen({ ...chosen, yView })} options={options} />
      </div>
      {points.length > 1 && line ? (
        <>
          <div className="mt-3">
            <Graph label={`${yName} against ${xName}`} x={ends(0)} y={ends(1)} xName={xWords(withUnit(xName))} yName={yWords(withUnit(yName))}>
              {(v) => {
                const [a, b] = ends(0);
                return (
                  <>
                    <svg x={v.X(a)} y={v.Y(ends(1)[1])} width={v.X(b) - v.X(a)} height={v.Y(ends(1)[0]) - v.Y(ends(1)[1])} viewBox={`${v.X(a)} ${v.Y(ends(1)[1])} ${v.X(b) - v.X(a)} ${v.Y(ends(1)[0]) - v.Y(ends(1)[1])}`}>
                      <Line d={`M${v.at([a, line.start + line.slope * a]).join(" ")}L${v.at([b, line.start + line.slope * b]).join(" ")}`} dash={!good} color={HOT} w={2} />
                    </svg>
                    {points.map((p, i) => <Dot key={i} x={v.X(p[0])} y={v.Y(p[1])} r={5} className="lab-point" />)}
                  </>
                );
              }}
            </Graph>
          </div>
          <p role="status" className="px-5 pb-5 text-sm text-muted text-pretty">
            {good
              ? <><b className="font-semibold text-success">These points lie on a straight line.</b> Slope {num(line.slope, digitsFor(Math.abs(line.slope)))}, and it starts at {num(line.start, digitsFor(Math.abs(line.slope * ends(0)[1])))} on the left.</>
              : different < 3 ? "One more different reading shows whether this is a straight line." : "This is not a straight line. Try a square, a root or 1 / value: the right choice shows the law."}
          </p>
        </>
      ) : <p className="px-5 py-5 text-sm text-muted">These two cannot be drawn against each other. Choose others.</p>}
    </>
  );
}

/** The readings a student has written down: as a table, as a graph, and as a file. */
export default function Notebook({ id, notes, setNotes }) {
  const { apply } = useRoom();
  if (!notes.length) {
    return (
      <div className="px-5 py-8 text-center">
        <p className="font-semibold">No readings yet</p>
        <p className="mt-1 mx-auto max-w-[46ch] text-sm text-muted text-pretty">Press "Write down" under the drawing. Then change one thing, and write down again. With three readings you can look for the law behind them.</p>
      </div>
    );
  }
  const names = [...new Set(notes.flatMap(({ cells }) => Object.keys(cells)))];
  return (
    <>
      <div className="overflow-x-auto max-h-[320px]">
        <table className="lab-notes">
          <thead><tr><th><span className="sr-only">Number</span></th>{names.map((name) => <th key={name} scope="col">{name}</th>)}<th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {notes.map(({ setup, cells }, i) => (
              <tr key={i}>
                <td className="text-faint">{i + 1}</td>
                {names.map((name) => <td key={name}>{cells[name] ?? "–"}</td>)}
                <td className="whitespace-nowrap">
                  <button type="button" onClick={() => apply(setup)} aria-label={`Set up reading ${i + 1} again`} title="Set this up again" className="icon-btn !w-8 !h-8"><RotateCcw size={14} /></button>
                  <button type="button" onClick={() => setNotes(notes.filter((_, k) => k !== i))} aria-label={`Delete reading ${i + 1}`} title="Delete" className="icon-btn !w-8 !h-8"><X size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 flex flex-wrap gap-2 border-t border-line-soft">
        <button type="button" onClick={() => download(id, names, notes)} className="btn btn-secondary btn-sm"><Download size={14} /> Save as a table</button>
        <button type="button" onClick={() => setNotes([])} className="btn btn-ghost btn-sm"><Trash2 size={14} /> Delete all</button>
      </div>
      <Plot names={names} notes={notes} />
    </>
  );
}

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ChartLine, Check, Link2, Maximize2, Minimize2, NotebookPen, Pause, Play, RotateCcw, Target } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { readNotes, saveNotes } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { copyText, siteUrl } from "../../utils/share";
import Markdown from "../Markdown";
import Spinner from "../Spinner";
import Tabs from "../ui/Tabs";
import Goals from "./Goals";
import Notebook from "./Notebook";
import { useRoom } from "./useRoom";

const Predict = lazy(() => import("./Predict"));
const SPEEDS = [[1, "1×"], [0.5, "½×"], [0.25, "¼×"], [2, "2×"]];
const MOST_NOTES = 60;

/** What the drawing shows in numbers: [name, value]. */
const Values = ({ rows }) => (
  <dl className="lab-values">
    {rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>
);

/** The buttons under the drawing: the time, the notebook, a link, a new start and the large view. */
function Tools({ id, onWrite, written }) {
  const { controls, speed, setSpeed, timed, big, enlarge, restart } = useRoom();
  const [before, setBefore] = useState(1); // The speed to go back to after a pause
  const [, label] = SPEEDS.find(([s]) => s === (speed || before));
  const toggle = () => {
    if (speed) setBefore(speed);
    setSpeed(speed ? 0 : before);
  };
  const faster = () => {
    const next = SPEEDS[(SPEEDS.findIndex(([s]) => s === (speed || before)) + 1) % SPEEDS.length][0];
    setBefore(next);
    if (speed) setSpeed(next);
  };
  const share = () => {
    const setup = new URLSearchParams([...controls].map(([name, { value }]) => [name, String(value)]));
    copyText(`${siteUrl(`/lab/${id}`)}?${setup}`, "Link to this setup copied");
  };
  return (
    <div className="lab-tools">
      {timed && (
        <>
          <button type="button" onClick={toggle} aria-label={speed ? "Stop the time" : "Let the time go on"} title={speed ? "Stop the time" : "Let the time go on"} className="icon-btn">{speed ? <Pause size={16} /> : <Play size={16} />}</button>
          <button type="button" onClick={faster} aria-label={`Speed ${label}`} title="Speed of the time" className="lab-speed">{label}</button>
        </>
      )}
      <button type="button" onClick={onWrite} title="Write these numbers into the notebook (N)" className="btn btn-ghost btn-sm min-h-9">
        {written ? <Check key={written} size={15} className="text-success lab-written" /> : <NotebookPen size={15} />} Write down
      </button>
      <span className="ml-auto flex">
        <button type="button" onClick={share} aria-label="Copy a link to this setup" title="Copy a link to this setup" className="icon-btn"><Link2 size={16} /></button>
        <button type="button" onClick={restart} aria-label="Start again" title="Start again (R)" className="icon-btn"><RotateCcw size={15} /></button>
        <button type="button" onClick={() => enlarge(!big)} aria-label={big ? "Leave the large view" : "Large view"} title={big ? "Leave the large view (Esc)" : "Large view (F)"} className="icon-btn">{big ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
      </span>
    </div>
  );
}

/** The page of an experiment: the drawing with its numbers, what can be changed, the goals, and under it a graph, the notebook and questions. */
export default function Bench({ id, stage, values, controls, goals, graph, formula }) {
  const { controls: named, big, enlarge, apply, restart } = useRoom();
  const [search] = useSearchParams();
  const [tab, setTab] = useState("graph");
  const [notes, setNotes] = useState(() => readNotes(id));
  const [written, setWritten] = useState(0);
  const frame = useRef(null);
  const keep = (next) => {
    setNotes(next);
    saveNotes(id, next);
  };
  const write = () => {
    const all = [...named];
    const setup = Object.fromEntries(all.map(([name, { value }]) => [name, value]));
    const cells = { ...Object.fromEntries(all.map(([name, { show }]) => [name, String(show)])), ...Object.fromEntries(values) };
    keep([...notes, { setup, cells }].slice(-MOST_NOTES));
    setWritten(written + 1);
  };
  const show = () => frame.current.scrollIntoView({ block: "start", behavior: lessMotion() ? "auto" : "smooth" });

  // A link can hold a setup.
  const [linked] = useState(() => Object.fromEntries(search));
  useEffect(() => {
    apply(linked);
  }, [apply, linked]);

  useEffect(() => {
    if (!written) return undefined;
    const timer = setTimeout(() => setWritten(0), 1200);
    return () => clearTimeout(timer);
  }, [written]);

  const onKey = useRef(null);
  useEffect(() => {
    onKey.current = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input:not([type=range]), textarea, select, button, a, [role=tab], [role=dialog]")) return;
      const main = frame.current.querySelector(".lab-side .btn-primary:not(:disabled)");
      const action = { " ": main && (() => main.click()), n: write, r: restart, f: () => enlarge(!big) }[e.key.toLowerCase()];
      if (!action) return;
      e.preventDefault();
      action();
    };
  });
  useEffect(() => {
    const listen = (e) => onKey.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <div ref={frame} className="lab-bench" data-big={big || undefined}>
      <section aria-label="Experiment" className="lab-stage card overflow-hidden">
        {stage}
        <Values rows={values} />
        <Tools id={id} onWrite={write} written={written} />
      </section>
      <div className="lab-side">
        <section aria-label="Change it" className="card p-5 space-y-4">{controls}</section>
        <Goals id={id} goals={goals} />
      </div>
      <section aria-label="What is behind it" className="lab-stage lab-more card overflow-hidden">
        <Tabs label="What is behind it" active={tab} onChange={setTab} className="px-3 border-b border-line-soft" tabs={[["graph", graph ? "Graph and formula" : "Formula", ChartLine], ["notes", "Notebook", NotebookPen, notes.length], ["predict", "Predict it", Target]]} />
        <div role="tabpanel" key={tab} className="animate-fade">
          {tab === "graph" && <>{graph && <div className="pt-2">{graph}</div>}{formula && <div className={`lab-formula ${graph ? "border-t border-line-soft" : ""}`}><Markdown>{formula}</Markdown></div>}</>}
          {tab === "notes" && <Notebook id={id} notes={notes} setNotes={keep} />}
          {tab === "predict" && <Suspense fallback={<Spinner />}><Predict id={id} onShow={show} /></Suspense>}
        </div>
      </section>
    </div>
  );
}

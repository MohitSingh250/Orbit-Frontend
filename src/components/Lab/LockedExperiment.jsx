import { useContext } from "react";
import { Link } from "react-router-dom";
import { Lock, Pencil, Target, WandSparkles } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { KEY } from "../Premium/key";
import WaysToPremium from "../Premium/WaysToPremium";
import { EXPERIMENTS, GOALS, isFree, openThisWeek } from "./experiments";
import Sketch from "./Sketch";

const INSIDE = [
  [Target, `${GOALS} goals`, "Each one shows a result of the chapter."],
  [WandSparkles, "Questions to predict", "With new numbers every time. Then the drawing shows what is true."],
  [Pencil, "A notebook", "Write down your measurements and plot them as a graph."],
];

/** The page of an experiment that needs Premium: it moves, but it cannot be touched. Free ones of the same subject are close by. */
export default function LockedExperiment({ experiment }) {
  const { user } = useContext(AuthContext);
  const free = EXPERIMENTS.filter((e) => e.subject === experiment.subject && (isFree(e.id) || e.id === openThisWeek())).slice(0, 3);
  return (
    <div className="grid grid-cols-1 gap-4 desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start">
      <section aria-label="Preview" className="card overflow-hidden">
        <div className="relative">
          <Sketch live id={experiment.id} className="h-[240px] sm:h-[330px] border-b border-line-soft" />
          <span className="absolute left-4 top-4 flex items-center gap-2 h-8 px-3 rounded-full bg-surface border border-line text-[13px] font-semibold"><Lock size={14} aria-hidden="true" /> Preview</span>
        </div>
        <ul className="grid gap-5 p-5 sm:p-6 sm:grid-cols-3">
          {INSIDE.map(([Icon, title, text]) => <li key={title}><Icon size={18} className="text-brand-text" aria-hidden="true" /><p className="mt-2 font-semibold">{title}</p><p className="mt-0.5 text-sm text-muted text-pretty">{text}</p></li>)}
        </ul>
      </section>
      <section aria-label="Open it" className="premium-card card p-5 sm:p-6">
        <div className="flex items-center gap-4"><img src={KEY.still} alt="" width="64" height="64" className="-my-2 shrink-0" /><div><h2 className="text-xl leading-tight">Open it with Premium</h2><p className="mt-1 text-[15px] text-muted">Together with all other experiments.</p></div></div>
        <WaysToPremium className="mt-5 pt-5 border-t border-line-soft" />
        {!user && <p className="mt-4 text-sm text-muted">You already have Premium? <Link to="/login" state={{ from: `/lab/${experiment.id}` }} className="link">Sign in</Link></p>}
        <p className="mt-6 pt-5 border-t border-line-soft text-sm text-muted">Free in {experiment.subject}: {free.map((e, i) => <span key={e.id}>{i > 0 && ", "}<Link to={`/lab/${e.id}`} className="link">{e.name}</Link></span>)}</p>
      </section>
    </div>
  );
}

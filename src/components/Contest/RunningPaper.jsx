import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CountdownTimer from "../CountdownTimer";
import { readRunning } from "../../utils/runningPaper";

/** While a paper is open and its clock runs, every other page shows the time that is left and the way back. */
export default function RunningPaper({ userId }) {
  const { pathname } = useLocation();
  const [paper, setPaper] = useState(readRunning);
  useEffect(() => {
    const look = () => setPaper((old) => {
      const now = readRunning();
      return JSON.stringify(now) === JSON.stringify(old) ? old : now;
    });
    look();
    const timer = setInterval(look, 5000);
    window.addEventListener("storage", look);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", look);
    };
  }, [pathname]);
  if (!paper || paper.userId !== userId || pathname.endsWith("/arena")) return null;
  return (
    <aside aria-label="Your running paper" className="running-paper animate-sheet">
      <span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full bg-danger animate-pulse" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{paper.title}</span>
        <span className="block text-[13px] text-muted">Your clock is running: <CountdownTimer target={paper.endsAt} className="font-semibold text-ink" /></span>
      </span>
      <Link to={`/contest/${paper.contestId}/arena${paper.virtual ? "?mode=virtual" : ""}`} className="btn btn-primary btn-sm">Continue <ArrowRight size={14} /></Link>
    </aside>
  );
}

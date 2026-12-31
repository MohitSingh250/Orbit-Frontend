import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import "./sidebar.css";

export const Due = ({ count, title = `${count} due now` }) => count > 0 && <span title={title} className="side-count">{count > 99 ? "99+" : count}</span>;

/** One entry of a side panel: a sign, the name, and how much is waiting. In the small panel the name stands below the sign. */
export function Entry({ to, label, title, icon, move, active, count, countTitle, note, onClick, className = "" }) {
  return (
    <Link to={to} onClick={onClick} title={title} aria-current={active ? "page" : undefined} data-move={move} className={`side-link ${className}`}>
      <span className="side-sign">{icon}</span>
      <span className="side-name">{label}</span>
      <Due count={count} title={countTitle} />
      {note}
    </Link>
  );
}

/** The line at the edge of the panel. Pointing at it brings an arrow, and a click makes the panel small or big again. */
export function Edge({ small, onClick }) {
  const line = useRef(null);
  const follow = (e) => {
    const { top, height } = line.current.getBoundingClientRect();
    line.current.style.setProperty("--y", `${Math.max(26, Math.min(height - 26, e.clientY - top))}px`);
  };
  return (
    <button ref={line} type="button" onClick={onClick} onPointerEnter={follow} onPointerMove={follow} aria-label={small ? "Make the side panel bigger" : "Make the side panel smaller"} className="side-edge">
      <span className="side-arrow"><ChevronLeft size={16} strokeWidth={2.4} aria-hidden="true" /></span>
    </button>
  );
}

/** The content of a panel. A quiet light follows the pointer from entry to entry. It is not there while the next page is loading. */
export function Glide({ className = "", children }) {
  const glide = useRef(null);
  const follow = (e) => {
    const link = e.target.closest?.(".side-link");
    const light = glide.current;
    if (!link || !light || e.pointerType === "touch") return;
    if (!light.dataset.on) light.style.transition = "opacity 0.15s";
    light.style.translate = `0 ${link.offsetTop}px`;
    light.style.height = `${link.offsetHeight}px`;
    light.dataset.on = "true";
    requestAnimationFrame(() => { light.style.transition = ""; });
  };
  return (
    <div className={`side-content ${className}`} onPointerOver={follow} onPointerLeave={() => delete glide.current?.dataset.on}>
      <span ref={glide} aria-hidden="true" className="side-glide" />
      {children}
    </div>
  );
}

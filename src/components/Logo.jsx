import { Link } from "react-router-dom";
import Mark from "./Mark";

export default function Logo({ to = "/", className = "" }) {
  return (
    <Link to={to} className={`group flex items-center gap-2 shrink-0 text-ink ${className}`} aria-label="Orbit, home">
      <Mark />
      <span className="text-[19px] font-bold tracking-[-0.03em]">Orbit</span>
    </Link>
  );
}

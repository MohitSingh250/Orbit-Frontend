import { Link } from "react-router-dom";

export default function Logo({ to = "/", className = "" }) {
  return (
    <Link to={to} className={`flex items-center gap-2 shrink-0 text-ink ${className}`} aria-label="Orbit, home">
      <img src="/orbit-mark.png" alt="" width="30" height="30" />
      <span className="text-[19px] font-bold tracking-[-0.03em]">Orbit</span>
    </Link>
  );
}

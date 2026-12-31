import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/** The way back to the page above this one. */
export default function BackLink({ to, children, className = "mb-4" }) {
  return (
    <Link to={to} className={`tap inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors ${className}`}>
      <ArrowLeft size={16} /> {children}
    </Link>
  );
}

import { signed } from "../../utils/contest";

/** A rating change with its sign and colour. */
export default function Change({ value, className = "" }) {
  if (!Number.isFinite(value)) return null;
  return <span className={`${value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-muted"} ${className}`}>{signed(value)}</span>;
}

import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton";
import { changeOf } from "../../utils/admin";

/** Better or worse than before, as a small word with an arrow. `week` is { now, before }. */
export function Change({ week, against = "compared with the week before" }) {
  const change = changeOf(week);
  if (!change) return null;
  if (change.up === null) return <span className="text-faint">{change.text}</span>;
  const Arrow = change.up ? ArrowUp : ArrowDown;
  return <span title={`${change.text} ${against}`} className={`whitespace-nowrap font-semibold ${change.up ? "text-success" : "text-danger"}`}><Arrow size={13} strokeWidth={2.6} aria-hidden="true" className="inline -mt-0.5" /> {change.text}<span className="sr-only"> {against}</span></span>;
}

/** Key figures beside each other. `items` holds [name, value, small line below it, address]; a value that is not there yet is grey. */
export default function Figures({ items, className = "" }) {
  return (
    <div className={`adm-figures ${className}`} style={{ "--n": items.length }}>
      {items.map(([name, value, more, to]) => {
        const inside = <dl><dt>{name}</dt><dd>{value ?? <Skeleton className="my-1.5 h-6 w-20" />}{value !== undefined && value !== null && more && <small>{more}</small>}</dd></dl>;
        return to ? <Link key={name} to={to}>{inside}</Link> : <div key={name}>{inside}</div>;
      })}
    </div>
  );
}

import { Minus, Plus } from "lucide-react";

const MOST = 10;

/** How many problems a day, with a button for less and one for more. */
export default function Pace({ value, onChange, className = "" }) {
  const button = (by, label, Icon) => (
    <button type="button" onClick={() => onChange(value + by)} disabled={value + by < 1 || value + by > MOST} aria-label={label} className="icon-btn icon-btn-outline"><Icon size={16} /></button>
  );
  return (
    <div role="group" aria-label="Problems a day" className={`flex items-center gap-2 ${className}`}>
      {button(-1, "Fewer problems", Minus)}
      <output className="min-w-9 text-center text-2xl font-bold tabular-nums">{value}</output>
      {button(1, "More problems", Plus)}
    </div>
  );
}

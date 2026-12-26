import { Search } from "lucide-react";

/** A search field. `label` is the placeholder and the name for screen readers. */
export default function SearchBox({ value, onChange, label, className = "w-full sm:w-64" }) {
  return (
    <label className={`relative ${className}`}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className="input !pl-9" />
    </label>
  );
}

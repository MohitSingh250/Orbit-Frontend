/** A thin progress bar. `value` goes from 0 to 1. */
export default function Bar({ value = 0, color = "var(--brand-orange)", label, className = "" }) {
  const share = Math.min(1, Math.max(0, Number(value) || 0));
  return (
    <div role="img" aria-label={label || `${Math.round(share * 100)}%`} className={`h-1.5 rounded-full bg-fill-hover overflow-hidden ${className}`}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${share * 100}%`, backgroundColor: color }} />
    </div>
  );
}

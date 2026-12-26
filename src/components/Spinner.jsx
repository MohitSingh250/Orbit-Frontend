/** A planet going round its orbit. */
export default function Spinner({ className = "min-h-[60vh]", size = 34 }) {
  return (
    <div className={`w-full flex items-center justify-center ${className}`} role="status" aria-label="Loading">
      <svg width={size} height={size} viewBox="0 0 34 34" fill="none" className="animate-orbit">
        <circle cx="17" cy="17" r="13" stroke="var(--border-primary)" strokeWidth="2" />
        <circle cx="17" cy="4" r="3.5" fill="var(--brand-orange)" />
      </svg>
    </div>
  );
}

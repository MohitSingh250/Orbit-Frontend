import { Check } from "lucide-react";

/** Where a student stands with a problem: an empty ring, a planet on its way round, or a full bubble. */
export default function StatusRing({ status, size = 18 }) {
  if (status === "solved") {
    return (
      <span role="img" aria-label="Solved" className="inline-flex items-center justify-center rounded-full bg-success text-canvas shrink-0" style={{ width: size, height: size }}>
        <Check size={size * 0.62} strokeWidth={3.5} />
      </span>
    );
  }
  const attempted = status === "attempted";
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" role="img" aria-label={attempted ? "Attempted" : "Not started"} className="shrink-0">
      <circle cx="9" cy="9" r="7" stroke="var(--border-primary)" strokeWidth="1.75" />
      {attempted && (
        <>
          <path d="M9 2a7 7 0 0 1 0 14" stroke="var(--color-medium)" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="9" cy="16" r="2" fill="var(--color-medium)" />
        </>
      )}
    </svg>
  );
}

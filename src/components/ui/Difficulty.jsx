const LEVELS = { easy: ["Easy", 1, "text-easy"], medium: ["Medium", 2, "text-medium"], hard: ["Hard", 3, "text-hard"] };

/** Difficulty in words and as one to three filled dots, so it never depends on colour alone. */
export default function Difficulty({ level, className = "" }) {
  const [label, filled, color] = LEVELS[level?.toLowerCase()] || [level, 0, "text-muted"];
  if (!label) return null;
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap ${color} ${className}`}>
      <span className="flex gap-[3px]" aria-hidden="true">
        {[1, 2, 3].map((n) => <span key={n} className={`w-[5px] h-[5px] rounded-full bg-current ${n > filled ? "opacity-25" : ""}`} />)}
      </span>
      {label}
    </span>
  );
}

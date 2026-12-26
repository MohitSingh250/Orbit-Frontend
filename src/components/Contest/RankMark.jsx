const TOP = {
  1: "bg-medium text-canvas",
  2: "bg-muted text-canvas",
  3: "bg-[color-mix(in_srgb,var(--brand-orange)_72%,var(--bg-secondary))] text-brand-ink",
};

/** A rank. The first three are filled bubbles. */
export default function RankMark({ rank }) {
  return (
    <span className={`inline-flex items-center justify-center min-w-7 h-7 px-1 rounded-full text-[13px] font-semibold tabular-nums ${TOP[rank] || "text-muted"}`}>
      {rank}
    </span>
  );
}

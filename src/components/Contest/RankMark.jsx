const TOP = {
  1: "bg-gold text-metal-ink",
  2: "bg-silver text-metal-ink",
  3: "bg-bronze text-metal-ink",
};

/** A rank. The first three are filled bubbles. */
export default function RankMark({ rank }) {
  return (
    <span className={`inline-flex items-center justify-center min-w-7 h-7 px-1 rounded-full text-[13px] font-semibold tabular-nums ${TOP[rank] || "text-muted"}`}>
      {rank}
    </span>
  );
}

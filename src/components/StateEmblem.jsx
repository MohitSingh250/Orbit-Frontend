import React from "react";

export default function StateEmblem({ state }) {
  if (!state) return <span className="text-[var(--text-tertiary)]">–</span>;
  return (
    <span
      title={state}
      className="inline-block max-w-full truncate px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-[11px] font-semibold text-[var(--text-secondary)]"
    >
      {state}
    </span>
  );
}

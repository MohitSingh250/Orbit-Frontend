/** A row of key figures with thin lines between them. `stats` holds [label, value, small text behind the value, hover handlers]. On a phone there are two in a row. */
export default function StatRow({ stats, className = "" }) {
  const shown = stats.filter(Boolean);
  return (
    <dl className={`stat-row ${shown.length === 3 ? "max-sm:!grid-cols-3" : ""} ${className}`}>
      {shown.map(([label, value, more, props]) => (
        <div key={label} {...props}>
          <dt className="text-[13px] text-muted">{label}</dt>
          <dd className="mt-1 text-[20px] leading-tight font-semibold tracking-[-0.015em] whitespace-nowrap">{value}{more && <span className="ml-1 text-[13px] font-normal tracking-normal text-faint">{more}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

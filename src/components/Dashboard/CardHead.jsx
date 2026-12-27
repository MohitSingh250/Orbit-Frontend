/** The heading of a small card: its name, a short note, and what stands on the right. */
export default function CardHead({ title, note, children }) {
  return (
    <div className="flex items-center justify-between gap-4 min-h-8 mb-3">
      <h2 className="text-[15px] whitespace-nowrap">{title}{note !== undefined && <span className="ml-1.5 font-medium text-faint tabular-nums">{note}</span>}</h2>
      {children}
    </div>
  );
}

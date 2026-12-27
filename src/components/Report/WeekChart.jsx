const name = (date, weekday) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { weekday });

/** Answers on each day of a week. The coloured part of a bar is what was right. */
export default function WeekChart({ days }) {
  const most = Math.max(5, ...days.map((d) => d.answered));
  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-muted">
        <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-[3px] bg-brand" /> Right</span>
        <span className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-[3px] bg-faint/45" /> Wrong</span>
      </figcaption>
      <ol className="grid grid-cols-7 gap-2 sm:gap-4">
        {days.map(({ date, answered, correct }) => (
          <li key={date} title={`${name(date, "long")}: ${answered} answered, ${correct} right`} className="text-center">
            <span className="sr-only">{name(date, "long")}: {answered} answered, {correct} right</span>
            <span aria-hidden="true" className="flex flex-col justify-end items-center h-36">
              <span className={`mb-1.5 text-[13px] tabular-nums ${answered ? "font-semibold" : "text-faint"}`}>{answered}</span>
              {answered > 0 && (
                <span className="w-full max-w-[34px] flex flex-col gap-0.5 origin-bottom motion-safe:animate-[grow-up_0.5s_var(--ease)_backwards]" style={{ height: `${(answered / most) * 78}%` }}>
                  {answered > correct && <span className="rounded-t-[4px] bg-faint/45" style={{ flexGrow: answered - correct }} />}
                  {correct > 0 && <span className={`bg-brand ${answered > correct ? "" : "rounded-t-[4px]"}`} style={{ flexGrow: correct }} />}
                </span>
              )}
            </span>
            <span aria-hidden="true" className="block pt-2 border-t border-line text-[13px] text-muted">{name(date, "short")}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

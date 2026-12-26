/** The day of a contest, like a page of a calendar. */
export default function DayTile({ date, large }) {
  const day = new Date(date);
  return (
    <span aria-hidden="true" className={`shrink-0 flex flex-col items-center justify-center rounded-[10px] bg-fill ${large ? "w-[60px] h-[64px]" : "w-11 h-12"}`}>
      {large && <span className="mb-1 text-[11px] leading-none font-semibold text-brand-text">{day.toLocaleString(undefined, { weekday: "short" })}</span>}
      <span className={`leading-none font-semibold ${large ? "text-[22px]" : "text-[17px]"}`}>{day.getDate()}</span>
      <span className="mt-1 text-[11px] leading-none text-muted">{day.toLocaleString(undefined, { month: "short" })}</span>
    </span>
  );
}

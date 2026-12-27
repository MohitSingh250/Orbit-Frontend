/** The day of a contest, like a page of a calendar. */
export default function DayTile({ date }) {
  const day = new Date(date);
  return (
    <span aria-hidden="true" className="shrink-0 w-11 h-12 flex flex-col items-center justify-center rounded-[10px] bg-fill">
      <span className="leading-none font-semibold text-[17px]">{day.getDate()}</span>
      <span className="mt-1 text-[11px] leading-none text-muted">{day.toLocaleString(undefined, { month: "short" })}</span>
    </span>
  );
}

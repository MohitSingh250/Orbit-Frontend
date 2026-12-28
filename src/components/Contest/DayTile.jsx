/** The day of a contest, like a page of a calendar, with the colour of its exam on top. */
export default function DayTile({ date, color }) {
  const day = new Date(date);
  return (
    <span aria-hidden="true" className="relative overflow-hidden shrink-0 w-11 h-12 pt-[3px] flex flex-col items-center justify-center rounded-[10px] bg-fill">
      <span className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: color }} />
      <span className="leading-none font-semibold text-[17px]">{day.getDate()}</span>
      <span className="mt-1 text-[11px] leading-none text-muted">{day.toLocaleString(undefined, { month: "short" })}</span>
    </span>
  );
}

import { ChevronLeft, ChevronRight } from "lucide-react";
import { weekDates, weekTitle } from "../../utils/report";

/** The week that is shown, with an arrow to the one before and to the one after. */
export default function WeekSwitch({ report, onWeek }) {
  const { back, maxBack } = report;
  return (
    <nav aria-label="Week" className="rp-switch">
      <button type="button" onClick={() => onWeek(back + 1)} disabled={back >= maxBack} aria-label="The week before" title="The week before"><ChevronLeft size={20} /></button>
      <p aria-live="polite"><b>{weekTitle(report)}</b><span>{weekDates(report)}</span></p>
      <button type="button" onClick={() => onWeek(back - 1)} disabled={back === 0} aria-label="The week after" title="The week after"><ChevronRight size={20} /></button>
    </nav>
  );
}

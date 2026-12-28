import { useState } from "react";
import Modal from "../ui/Modal";
import { plural } from "../../utils/format";
import { planEnd, WEEKDAYS } from "../../utils/plans";
import Pace from "./Pace";

/** The pace of a plan. `pace` is what was chosen on the page before, and `total` how many problems the plan has. */
export default function StudyPlanModal({ isOpen, onClose, onConfirm, planTitle, pace = 1, total = 0 }) {
  const [problemsPerDay, setProblemsPerDay] = useState(pace);
  const [selectedDays, setSelectedDays] = useState(["MON", "TUE", "WED", "THU", "FRI"]);

  const toggleDay = (id) => setSelectedDays((days) => (days.includes(id) ? days.filter((d) => d !== id) : [...days, id]));
  const { days, until } = planEnd(total, problemsPerDay, selectedDays);

  return (
    <Modal
      open={isOpen} onClose={onClose} size="sm" title="Set your pace" description={planTitle}
      footer={(
        <>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button onClick={() => onConfirm({ problemsPerDay, daysOfWeek: selectedDays })} className="btn btn-primary">Start plan</button>
        </>
      )}
    >
      <span className="label">Problems a day</span>
      <Pace value={problemsPerDay} onChange={setProblemsPerDay} />

      <span className="label mt-6">Days</span>
      <div className="flex justify-between gap-1">
        {WEEKDAYS.map(([id, name]) => {
          const on = selectedDays.includes(id);
          return <button key={id} type="button" aria-pressed={on} aria-label={name} onClick={() => toggleDay(id)} className={`bubble !w-10 !h-10 ${on ? "!bg-brand !border-brand !text-brand-ink" : "hover:border-ink"}`}>{name[0]}</button>;
        })}
      </div>
      <p className="mt-5 text-sm text-muted">
        {selectedDays.length ? `That is ${plural(problemsPerDay * selectedDays.length, "problem")} a week.` : "No fixed days: solve whenever you like."}
        {total > 0 && <> You are done in <b className="font-semibold text-ink">{plural(days, "day")}</b>, on {until}.</>}
      </p>
    </Modal>
  );
}

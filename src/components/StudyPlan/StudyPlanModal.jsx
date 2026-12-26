import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import Modal from "../ui/Modal";
import { plural } from "../../utils/format";

const DAYS = [["SUN", "Sunday"], ["MON", "Monday"], ["TUE", "Tuesday"], ["WED", "Wednesday"], ["THU", "Thursday"], ["FRI", "Friday"], ["SAT", "Saturday"]];
const MAX_PER_DAY = 10;

export default function StudyPlanModal({ isOpen, onClose, onConfirm, planTitle }) {
  const [problemsPerDay, setProblemsPerDay] = useState(1);
  const [selectedDays, setSelectedDays] = useState(["MON", "TUE", "WED", "THU", "FRI"]);

  const toggleDay = (id) => setSelectedDays((days) => (days.includes(id) ? days.filter((d) => d !== id) : [...days, id]));
  const step = (by) => setProblemsPerDay((n) => Math.min(MAX_PER_DAY, Math.max(1, n + by)));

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
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => step(-1)} disabled={problemsPerDay <= 1} aria-label="Fewer problems" className="icon-btn icon-btn-outline"><Minus size={16} /></button>
        <output className="w-8 text-center text-2xl font-bold tabular-nums">{problemsPerDay}</output>
        <button type="button" onClick={() => step(1)} disabled={problemsPerDay >= MAX_PER_DAY} aria-label="More problems" className="icon-btn icon-btn-outline"><Plus size={16} /></button>
      </div>

      <span className="label mt-6">Days</span>
      <div className="flex justify-between gap-1">
        {DAYS.map(([id, name]) => {
          const on = selectedDays.includes(id);
          return <button key={id} type="button" aria-pressed={on} aria-label={name} onClick={() => toggleDay(id)} className={`bubble !w-10 !h-10 ${on ? "!bg-brand !border-brand !text-brand-ink" : "hover:border-ink"}`}>{name[0]}</button>;
        })}
      </div>
      <p className="mt-5 text-sm text-muted">{selectedDays.length ? `That is ${plural(problemsPerDay * selectedDays.length, "problem")} a week.` : "No fixed days: solve whenever you like."}</p>
    </Modal>
  );
}

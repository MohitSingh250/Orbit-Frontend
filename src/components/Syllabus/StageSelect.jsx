import { STAGES } from "../../utils/syllabus";

/** How far the student says they are with a chapter. */
export default function StageSelect({ name, stage, onChange, className = "max-md:w-[158px]" }) {
  return (
    <label className={`relative ${className}`}>
      <span className="sr-only">How far you are with {name}</span>
      <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full" style={stage === "todo" ? { boxShadow: `inset 0 0 0 1.5px ${STAGES.todo.color}` } : { backgroundColor: STAGES[stage].color }} />
      <select value={stage} onChange={(e) => onChange(e.target.value)} className="input !pl-7 !text-[13px] max-md:!text-[16px] font-medium">
        {Object.entries(STAGES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  );
}

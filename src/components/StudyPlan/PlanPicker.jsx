import { Check } from "lucide-react";
import { topicStyle, topicSubject } from "../../utils/subjects";

const SUBJECTS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Maths"], ["mixed", "Mixed"]];
const subjectOf = ({ plan }) => topicSubject(plan.title) || "mixed";

/** All plans as a list to choose from. `rows` are { plan, solved, total, state }. */
export default function PlanPicker({ rows, chosen, subject, onSubject, onChoose }) {
  const subjects = SUBJECTS.filter(([id]) => rows.some((row) => subjectOf(row) === id));
  const shown = rows.filter((row) => !subject || subjectOf(row) === subject);
  return (
    <section aria-label="Plans" className="finish-plans">
      {subjects.length > 1 && (
        <div role="group" aria-label="Subject" className="mb-2.5 flex gap-1 overflow-x-auto no-scrollbar">
          {[["", "All"], ...subjects].map(([id, label]) => <button key={id} type="button" aria-pressed={subject === id} onClick={() => onSubject(id)} className="chip shrink-0">{label}</button>)}
        </div>
      )}
      <ul key={subject} className="finish-list no-scrollbar">
        {shown.map(({ plan, solved, total, state }) => {
          const { Icon, color } = topicStyle(plan.title);
          return (
            <li key={plan._id}>
              <button type="button" aria-pressed={plan._id === chosen} onClick={() => onChoose(plan._id)}>
                <Icon size={18} aria-hidden="true" style={{ color }} className="shrink-0" />
                <b>{plan.title.replace(", start to finish", "")}</b>
                <span className={state ? "font-semibold text-success" : "text-faint"}>{state === "done" ? <><Check size={14} strokeWidth={3} aria-hidden="true" className="inline -mt-0.5" /> Finished</> : state === "going" ? `${solved} of ${total} solved` : `${total} problems`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

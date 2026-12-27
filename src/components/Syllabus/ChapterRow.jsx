import { Link } from "react-router-dom";
import Bar from "../ui/Bar";
import { STAGES, weightText } from "../../utils/syllabus";

/** One chapter: its weight in the exam, the student's answers, how far they are, and a way to practise it. */
export default function ChapterRow({ chapter, heaviest, color, onStage, onPractise, busy }) {
  const { id, name, perPaper, questions, stage, tries, solved, accuracy } = chapter;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_150px_148px_104px] items-center gap-x-5 gap-y-3 px-4 sm:px-5 py-4">
      <div className="min-w-0 max-md:col-span-2">
        <h3 className="text-[15px] leading-snug tracking-normal">
          {questions > 0 ? <Link to={`/problems?chapter=${id}`} className="hover:text-brand-text transition-colors">{name}</Link> : name}
        </h3>
        <p className="mt-0.5 text-[13px] text-faint">
          {questions === 0 ? "No questions on Orbit yet" : tries === 0 ? `${questions} on Orbit, none tried yet` : `${solved} of ${questions} solved, ${accuracy}% of your answers right`}
        </p>
      </div>
      <div className="max-md:col-span-2">
        <p className="mb-1.5 text-[13px] text-muted whitespace-nowrap">{weightText(perPaper, true)}</p>
        <Bar value={(perPaper || 0) / heaviest} color={color} label={weightText(perPaper)} className="max-md:max-w-[240px]" />
      </div>
      <label className="relative">
        <span className="sr-only">How far you are with {name}</span>
        <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full" style={stage === "todo" ? { boxShadow: `inset 0 0 0 1.5px ${STAGES.todo.color}` } : { backgroundColor: STAGES[stage].color }} />
        <select value={stage} onChange={(e) => onStage(id, e.target.value)} className="input !pl-7 !text-[13px] font-medium max-md:!w-[158px]">
          {Object.entries(STAGES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <button type="button" disabled={busy || questions === 0} onClick={() => onPractise({ chapters: [id] })} className="btn btn-sm btn-secondary min-h-[40px]">Practise</button>
    </li>
  );
}

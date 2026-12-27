import { Link } from "react-router-dom";
import Bar from "../ui/Bar";
import { plural } from "../../utils/format";
import { weightText } from "../../utils/syllabus";
import Ladder from "./Ladder";
import StageSelect from "./StageSelect";

/** One chapter: its weight in the exam, the levels, how far the student is, and a way to practise it. `place` numbers it in the learning path. */
export default function ChapterRow({ chapter, place, heaviest, color, onStage, onPractise, busy }) {
  const { id, name, perPaper, questions, stage, tries, solved, accuracy, levels } = chapter;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_150px_148px_104px] items-center gap-x-5 gap-y-3 px-4 sm:px-5 py-4">
      <div className="min-w-0 max-md:col-span-2">
        <h3 className="text-[15px] leading-snug tracking-normal">
          {place && <span className="mr-2 text-[13px] font-medium text-faint tabular-nums">{place}</span>}<Link to={`/syllabus/${id}`} className="hover:text-brand-text transition-colors">{name}</Link>
        </h3>
        <div className="mt-1 flex items-center gap-3">
          {questions > 0 && <Ladder levels={levels} className="shrink-0" />}
          <p className="text-[13px] text-faint">
            {questions === 0 ? "No questions on Orbit yet" : tries === 0 ? plural(questions, "question") : `${solved} of ${questions} solved, ${accuracy}% of your answers right`}
          </p>
        </div>
      </div>
      <div className="max-md:col-span-2">
        <p className="mb-1.5 text-[13px] text-muted whitespace-nowrap">{weightText(perPaper, true)}</p>
        <Bar value={(perPaper || 0) / heaviest} color={color} label={weightText(perPaper)} className="max-md:max-w-[240px]" />
      </div>
      <StageSelect name={name} stage={stage} onChange={(value) => onStage(id, value)} />
      <button type="button" disabled={busy || questions === 0} onClick={() => onPractise({ chapters: [id] })} className="btn btn-sm btn-secondary min-h-[40px]">Practise</button>
    </li>
  );
}

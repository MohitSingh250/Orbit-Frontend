import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { plural } from "../../utils/format";
import { levelName } from "../../utils/levels";
import { subjectStyle } from "../../utils/subjects";
import { shortName, weightText } from "../../utils/syllabus";
import LevelPath from "./LevelPath";
import StageSelect from "./StageSelect";

// A session trains all the basics of a chapter together, or one of the exam levels.
const session = (level) => (level <= 3 ? [1, 2, 3] : level === 4 ? [4] : [5, 6]);

function Ties({ label, chapters, none, onChoose }) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <dt className="text-[13px] text-faint">{label}</dt>
      <dd className="flex gap-1.5">
        {chapters.length === 0 && <span className="text-[13px] text-muted">{none}</span>}
        {chapters.map((c) => (
          <button key={c.id} type="button" onClick={() => onChoose(c)} className="chip !min-h-[28px] !px-2.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subjectStyle(c.subject).color }} />{shortName(c)}
          </button>
        ))}
      </dd>
    </div>
  );
}

/** What is known about the chosen chapter of the map. `step` is the place of the learning path, when it is in this chapter. */
export default function ChapterPanel({ chapter, chapters, step, onChoose, onStage, onStart, busy }) {
  const { id, name, perPaper, questions, stage, tries, solved, accuracy, levels } = chapter;
  const started = levels.some((l) => l.solved > 0);
  const count = questions === 0 ? "No questions on Orbit yet" : tries === 0 ? plural(questions, "question") : `${solved} of ${questions} solved, ${accuracy}% right`;
  return (
    <section aria-label="Chosen chapter" className="sky-panel">
      <div key={id} className="animate-fade flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex-1 min-w-[230px]">
          <h2 className="text-lg sm:text-xl leading-snug"><Link to={`/syllabus/${id}`} className="group hover:text-brand-text transition-colors">{name} <ArrowRight size={17} className="inline -mt-0.5 text-faint transition-transform group-hover:translate-x-0.5" /></Link></h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
            {step && <span className="font-semibold text-brand-text">Next: {levelName(step.level)}</span>}
            {questions > 0 && <LevelPath levels={levels} className="max-sm:hidden" />}
            <span>{count}</span>
            <span className="max-sm:hidden">{weightText(perPaper)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 max-sm:w-full">
          <StageSelect name={name} stage={stage} onChange={(value) => onStage(id, value)} className="sm:w-[150px]" />
          <button type="button" disabled={busy || questions === 0} onClick={() => onStart(step ? { chapters: [id], levels: session(step.level) } : { chapters: [id] })} className="btn btn-primary min-h-[40px] max-sm:flex-1 sm:min-w-[122px]">
            {step ? (started ? "Continue" : "Start") : "Practise"} <ArrowRight size={16} />
          </button>
        </div>
        <dl className="w-full flex gap-x-7 overflow-x-auto no-scrollbar max-sm:hidden">
          <Ties label="Study first" none="Nothing, you can start here" chapters={chapter.needs.map((need) => chapters.find((c) => c.id === need)).filter(Boolean)} onChoose={onChoose} />
          <Ties label="Opens the way to" none="nothing more, this way ends here" chapters={chapters.filter((c) => c.needs.includes(id))} onChoose={onChoose} />
        </dl>
      </div>
    </section>
  );
}

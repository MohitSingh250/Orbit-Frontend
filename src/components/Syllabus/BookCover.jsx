import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { levelName } from "../../utils/levels";
import { subjectStyle } from "../../utils/subjects";
import { shortName, weightText } from "../../utils/syllabus";
import LevelPath from "./LevelPath";
import StageSelect from "./StageSelect";

// A session trains all the basics of a chapter together, or one of the exam levels.
const session = (level) => (level <= 3 ? [1, 2, 3] : level === 4 ? [4] : [5, 6]);

function Ties({ label, chapters, none, onChoose }) {
  return (
    <div>
      <dt className="mb-1.5 text-[13px] text-faint">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">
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

/** The chosen chapter as a book with its cover to the front. Its tabs are the six levels. `step` is the place of the learning path, when it is in this chapter. */
export default function BookCover({ chapter, chapters, step, waiting, onChoose, onStage, onStart, busy }) {
  const { id, name, subject, perPaper, questions, stage, tries, solved, accuracy, levels } = chapter;
  const { color, Icon } = subjectStyle(subject);
  const marks = Math.round((perPaper || 0) * 4);
  return (
    <section aria-label="Chosen chapter" className="sy-chosen" style={{ "--c": color }}>
      <div key={id} className="sy-room">
        <div className="sy-cover">
          <span aria-hidden="true" className="sy-spine" />
          {questions > 0 && levels.map((l, i) => {
            const label = levelName(l.level).replace("JEE Advanced", "Advanced");
            return (
              <button
                key={l.level} type="button" disabled={busy || !l.total} onClick={() => onStart({ chapters: [id], levels: [l.level] })} className="sy-tab" style={{ "--i": i }}
                title={`Practise ${label}`} aria-label={`Practise ${label}, ${l.solved} of ${l.total} solved`}
              >
                {label} <span>{l.solved}/{l.total}</span><i style={{ width: `${(l.solved / (l.total || 1)) * 100}%` }} />
              </button>
            );
          })}
          <Link to={`/syllabus/${id}`} tabIndex={-1} aria-hidden="true" className="sy-front">
            <Icon className="sy-sign" strokeWidth={0.8} />
            <span className="flex items-center gap-1.5 text-[13px] font-semibold opacity-85"><Icon size={15} /> {subject}</span>
            <b className="mt-3 text-[28px] leading-[1.05] tracking-[-0.03em] text-balance">{shortName(chapter)}</b>
            {marks > 0 && <span className="mt-auto text-[13.5px] leading-snug"><b className="block text-[30px] leading-none tracking-[-0.03em]">{marks}</b>marks a paper</span>}
          </Link>
        </div>
      </div>
      <div className="sy-about">
        <h2 className="text-[19px] leading-snug text-balance">{name}</h2>
        {questions > 0 && <LevelPath levels={levels} className="sy-path" />}
        <p className="mt-1 text-sm text-muted text-pretty">
          {questions === 0 ? "No questions on Orbit yet. " : <><b className="font-semibold text-ink">{solved} of {questions} questions solved{tries > 0 && `, ${accuracy}% right`}.</b> </>}
          {weightText(perPaper)}{waiting && ", so many marks are waiting here"}.
          {step && <> Your next level is <b className="font-semibold text-brand-text">{levelName(step.level)}</b>.</>}
        </p>
      </div>
      <div className="sy-actions">
        <Link to={`/syllabus/${id}`} className="btn btn-primary btn-lg">Open this book <ArrowRight size={18} /></Link>
        <StageSelect name={name} stage={stage} onChange={(value) => onStage(id, value)} className="" />
        <button type="button" disabled={busy || questions === 0} onClick={() => onStart(step ? { chapters: [id], levels: session(step.level) } : { chapters: [id] })} className="btn btn-secondary min-h-[42px]">Practise</button>
      </div>
      <dl className="sy-ties">
        <Ties label="Study first" none="Nothing, you can start here" chapters={chapter.needs.map((need) => chapters.find((c) => c.id === need)).filter(Boolean)} onChoose={onChoose} />
        <Ties label="Opens the way to" none="No other chapter builds on it" chapters={chapters.filter((c) => c.needs.includes(id))} onChoose={onChoose} />
      </dl>
    </section>
  );
}

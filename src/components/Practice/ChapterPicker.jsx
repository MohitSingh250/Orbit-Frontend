import Modal from "../ui/Modal";
import { subjectStyle } from "../../utils/subjects";
import { shortName } from "../../utils/syllabus";

/** Chooses the chapters of a practice set. `groups` holds [subject, chapters]. No chosen chapter means all of them, and `countOf` says how many questions one has for the choice. */
export default function ChapterPicker({ open, onClose, groups, countOf = (c) => c.questions, chosen, onChange }) {
  const toggle = (id) => onChange(chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]);
  return (
    <Modal
      open={open} onClose={onClose} size="lg" title="Choose chapters" description="Without a choice, questions come from all chapters."
      footer={<><button type="button" onClick={() => onChange([])} disabled={!chosen.length} className="btn btn-ghost mr-auto">Use all chapters</button><button type="button" onClick={onClose} className="btn btn-primary">Done</button></>}
    >
      <div className="space-y-6">
        {groups.map(([subject, chapters]) => {
          const { Icon, color } = subjectStyle(subject);
          return (
            <fieldset key={subject}>
              <legend className="mb-2.5 flex items-center gap-2 font-semibold"><Icon size={17} aria-hidden="true" style={{ color }} />{subject}</legend>
              <div className="flex flex-wrap gap-2">
                {chapters.length === 0 && <span className="text-sm text-muted">There are no {subject} questions yet.</span>}
                {chapters.map((c) => <button key={c.id} type="button" aria-pressed={chosen.includes(c.id)} onClick={() => toggle(c.id)} title={c.name} className="chip">{shortName(c)} <span className="opacity-80 tabular-nums">{countOf(c)}</span></button>)}
              </div>
            </fieldset>
          );
        })}
      </div>
    </Modal>
  );
}

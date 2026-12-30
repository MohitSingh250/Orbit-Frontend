import { Check } from "lucide-react";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { isFinished, shortName, solvedShare } from "../../utils/syllabus";

const unlike = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) % 5; // Not all books are equally tall

/** One subject as books on boards. `layout` has the place of every book, and `next` is the chapter with the ribbon. */
export default function Shelf({ subject, chapters, layout, chosen, next, onChoose, children }) {
  const { color } = subjectStyle(subject);
  return (
    <section aria-label={subject} className="sy-shelf" style={{ "--boards": layout.boards, "--c": color }}>
      {Array.from({ length: layout.boards }, (_, i) => <span key={i} aria-hidden="true" className="sy-board" style={{ "--up": layout.boards - 1 - i }} />)}
      {chapters.map((chapter, i) => {
        const { id, name, questions, solved } = chapter;
        const { board, x, w } = layout.places[id];
        const finished = isFinished(chapter);
        return (
          <button
            key={id} type="button" aria-pressed={id === chosen} title={name} onClick={() => onChoose(chapter)} className="sy-book" data-finished={finished || undefined}
            aria-label={`${name}, ${finished ? "finished" : `${solved} of ${plural(questions, "question")} solved`}${id === next ? ", your next chapter" : ""}`}
            style={{ "--x": `${x}px`, "--up": layout.boards - 1 - board, "--w": `${w}px`, "--least": `${146 + unlike(id) * 6}px`, "--i": i }}
          >
            <span className="sy-fill" style={{ height: `${finished ? 100 : solvedShare(chapter) * 100}%` }} />
            <span className="sy-bands" />
            <span className="sy-name">{shortName(chapter)}</span>
            {finished && <Check size={13} strokeWidth={4} aria-hidden="true" className="sy-check" />}
            {id === next && <span className="sy-ribbon" />}
          </button>
        );
      })}
      {children}
      <p className="sy-plate">{subject} <span>{chapters.filter(isFinished).length} of {chapters.length} finished</span></p>
    </section>
  );
}

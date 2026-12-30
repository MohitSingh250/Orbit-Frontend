import { useMemo } from "react";
import Marked from "./Marked";
import Note from "./Note";
import { look } from "./look";
import { bySubject } from "./pages";
import { squares } from "./paper";

/** The squared paper with the line of the margin. */
export function Paper({ paper }) {
  const lines = useMemo(() => paper && squares(paper.width, paper.height, paper.start), [paper]);
  return (
    <>
      {lines && <svg className="nb-squares" viewBox={`0 0 ${paper.width} ${paper.height}`} preserveAspectRatio="none" aria-hidden="true"><path d={lines} /></svg>}
      <i className="nb-line" aria-hidden="true" />
    </>
  );
}

/** One page with notes. Every subject has its name above its first note, with the topics of the page beside it. */
export default function Sheet({ page, number, last, paper, words, chosen, edit, onNext }) {
  const end = page.at(-1);
  return (
    <div className="nb-paper">
      <Paper paper={paper} />
      <div className="nb-notes">
        {bySubject(page).map(([subject, topics, pieces]) => {
          const { color, Icon } = look(subject);
          const names = topics.join(", ");
          return (
            <section key={subject} style={{ "--subject": color }}>
              <div className="nb-head">
                <h2><Icon size={15} aria-hidden="true" />{subject || "All notes"}</h2>
                <p title={names}><Marked text={names} words={words} /></p>
              </div>
              {pieces.map((piece) => <Note key={piece.note.problemId} piece={piece} words={words} chosen={piece.note.problemId === chosen} edit={edit} room={paper.room} />)}
            </section>
          );
        })}
      </div>
      {!end.ends && number < last && edit?.draft?.id !== end.note.problemId && (
        <button type="button" onClick={onNext} className="nb-more">Continues on page {number + 1}</button>
      )}
      <p className="nb-number"><span className="sr-only">Page </span>{number}</p>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { weightText } from "../../utils/syllabus";
import QuestionFigure from "../figures/QuestionFigure";
import useDrawing from "../figures/useDrawing";
import { chapterLink, problemsIn } from "./chapters";

/** The name of a subject, how much there is, and the way to all of it. With `stacked` that link has a line of its own. */
export const Title = ({ name, count, chapters, stacked }) => (
  <>
    <h2 id={name.toLowerCase()} className="text-[44px] max-[22.4rem]:text-[36px] sm:text-[64px] leading-none font-bold tracking-[-0.045em] scroll-mt-10">{name}</h2>
    <p className={`mt-3 text-[15px] text-muted ${stacked ? "grid justify-items-start gap-y-1.5" : "flex flex-wrap gap-x-4 max-sm:grid max-sm:justify-items-start max-sm:gap-y-1.5"}`}>
      <span className="min-w-[192px]">{chapters.length} chapters{count > 0 && <>, <b className="font-semibold text-ink">{count.toLocaleString("en-IN")}</b> problems</>}</span>
      <Link to={`/problems?subject=${name}`} aria-label={`See all of ${name}`} className="link group inline-flex items-center gap-1.5">See all <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></Link>
    </p>
  </>
);

const weight = (chapter) => `${weightText(chapter).replace(" a paper", "")} in JEE Main.`;

/** One question of the chapter, with its drawing. The drawing plays the answer, and its time can be dragged. It starts when it comes into view. */
export function Drawing({ chapter, info, className = "" }) {
  const box = useRef(null);
  const [seen, setSeen] = useState(false);
  const drawing = useDrawing(seen ? chapter.code : null);
  const facts = info[chapter.id];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={`fp-drawing ${className}`}>
      <div className="fp-stage">{drawing && <QuestionFigure key={chapter.code} drawing={drawing} done />}</div>
      <div className="fp-words">
        <p className="text-[15px] font-semibold tracking-[-0.01em]">{chapter.title}</p>
        <p className="mt-0.5 min-h-[39px] text-[13px] text-muted">{chapter.name}.{facts && ` ${weight(facts)}`}</p>
      </div>
    </div>
  );
}

/** The chapters as the contents page of a book, for windows without room for a world. `on` gives the props of a chapter that has its drawing on show. */
export const Contents = ({ chapters, info, on, color }) => (
  <ul className="mt-7 grid min-[350px]:grid-cols-2 gap-x-4 sm:gap-x-10">
    {chapters.map((c) => (
      <li key={c.id}>
        <Link to={chapterLink(c.id)} {...on?.(c.id)} className="fp-entry" style={{ "--tone": color }}>
          <span>{c.name}</span><i aria-hidden="true" /><b>{problemsIn(info, c.id)}</b>
        </Link>
      </li>
    ))}
  </ul>
);

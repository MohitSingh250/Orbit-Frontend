import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import QuestionFigure from "../figures/QuestionFigure";
import useDrawing from "../figures/useDrawing";
import { weight } from "./chapters";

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

const CALM = 120; // milliseconds on one chapter before its drawing comes. On the way to another one it is not loaded.

/** The moving drawing of a chapter. It plays the answer, and its time can be dragged. It starts when it comes into view, and the last one stays until it is loaded. */
export function Stage({ chapter }) {
  const box = useRef(null);
  const [seen, setSeen] = useState(false);
  const [code, setCode] = useState(chapter.code);
  const [shown, setShown] = useState(null);
  const drawing = useDrawing(seen ? code : null);
  if (seen && drawing !== undefined && shown?.code !== code) setShown({ code, drawing });

  useEffect(() => {
    const wait = setTimeout(() => setCode(chapter.code), CALM);
    return () => clearTimeout(wait);
  }, [chapter.code]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={box} className="fp-stage">{shown?.drawing && <QuestionFigure key={shown.code} drawing={shown.drawing} done />}</div>;
}

/** One question of the chapter, with its drawing. */
export const Drawing = ({ chapter, info, className = "" }) => (
  <div className={`fp-drawing ${className}`}>
    <Stage chapter={chapter} />
    <div className="fp-words">
      <p className="text-[15px] font-semibold tracking-[-0.01em]">{chapter.title}</p>
      <p className="mt-0.5 min-h-[39px] text-[13px] text-muted">{chapter.name}.{info[chapter.id] && ` ${weight(info[chapter.id])}.`}</p>
    </div>
  </div>
);

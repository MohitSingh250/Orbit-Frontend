import { Suspense } from "react";
import { FIGURES } from ".";

/** The moving drawing of a question. Once the question is `done` it plays the answer; `tried` is the answer that was sent last. */
export default function QuestionFigure({ code, picture, done, tried }) {
  const Figure = FIGURES[code];
  return (
    <figure className="figure-stage w-full">
      <Suspense fallback={<div className="aspect-[400/260]" />}><Figure key={String(done)} picture={picture} done={done} tried={tried} /></Suspense>
    </figure>
  );
}

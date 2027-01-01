/** The moving drawing of a question, or its place while it is loading. Solving the question starts it from the beginning. */
export default function QuestionFigure({ drawing: Drawing, done }) {
  return (
    <figure className="figure-stage w-full">
      {Drawing ? <Drawing key={String(done)} done={done} /> : <div className="aspect-[400/210]" />}
    </figure>
  );
}

import Markdown from "./Markdown";

/** What helps after an answer: the steps, the formulas behind them and the mistake most students make. */
export default function Explanation({ solution, formulas = [], mistake, children }) {
  return (
    <div className="space-y-4 text-[15px]">
      {solution ? <Markdown className="text-[15px] leading-relaxed">{solution}</Markdown> : children}
      {formulas.length > 0 && (
        <section className="rounded-xl bg-fill px-4 py-3.5">
          <h3 className="text-sm">{formulas.length === 1 ? "Formula" : "Formulas"}</h3>
          {formulas.map((text) => <div key={text} className="mt-1.5 overflow-x-auto overflow-y-hidden"><Markdown>{text}</Markdown></div>)}
        </section>
      )}
      {mistake && (
        <section className="rounded-xl border border-line px-4 py-3.5">
          <h3 className="text-sm">Common mistake</h3>
          <div className="mt-1.5 text-muted"><Markdown>{mistake}</Markdown></div>
        </section>
      )}
    </div>
  );
}

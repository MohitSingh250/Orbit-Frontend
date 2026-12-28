import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, WalletCards } from "lucide-react";
import Markdown from "../Markdown";

/** The formulas behind the questions of a chapter. Covered, they become a small test: say the formula, then look. */
export default function FormulaSheet({ chapter, formulas, left }) {
  const [covered, setCovered] = useState(false);
  const [seen, setSeen] = useState([]);
  const cover = () => {
    setCovered(!covered);
    setSeen([]);
  };
  return (
    <section aria-label="Formula sheet" className="card p-5">
      <div className="flex items-center justify-between gap-3 min-h-[34px]">
        <h2 className="text-lg">Formulas</h2>
        {formulas.length > 0 && <button type="button" aria-pressed={covered} onClick={cover} className="chip">{covered ? <Eye size={14} /> : <EyeOff size={14} />}{covered ? "Show all" : "Test me"}</button>}
      </div>
      <p className="mt-1 text-[13px] text-muted">{!formulas.length ? "Nothing to show here yet." : covered ? "Say the formula first, then press to see it." : "What the questions of this chapter are built on."}</p>
      <dl className="mt-3 divide-y divide-line-soft">
        {formulas.map(({ text, concept }) => {
          const hidden = covered && !seen.includes(text);
          return (
            <div key={text} className="py-3">
              <dt className="text-[13px] text-faint">{concept}</dt>
              <dd className="mt-1 text-[15px]">
                {hidden ? <button type="button" onClick={() => setSeen([...seen, text])} aria-label={`Show the formula for ${concept || "this idea"}`} className="formula-cover">Show</button>
                  : <div className={`overflow-x-auto overflow-y-hidden ${covered ? "animate-fade" : ""}`}><Markdown>{text}</Markdown></div>}
              </dd>
            </div>
          );
        })}
      </dl>
      {left > 0 && <p className="pt-3 border-t border-line-soft text-[13px] text-muted">The idea behind {left === 1 ? "one harder question" : `${left} harder questions`} shows up here once you have solved {left === 1 ? "it" : "them"}.</p>}
      <Link to={`/cards/${chapter}`} className="btn btn-secondary w-full mt-4"><WalletCards size={16} /> Learn with cards</Link>
    </section>
  );
}

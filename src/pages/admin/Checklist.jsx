import { Check } from "lucide-react";

const filled = (text) => Boolean(String(text ?? "").trim());

/** What a good question has, and what is still missing in this one. The first two are needed to save it. */
export default function Checklist({ value }) {
  const { title, statement, inputType = "", options = [], correctAnswer, solution, hints = [], chapter, level } = value;
  const answered = inputType === "manual" || (filled(correctAnswer) && (!inputType.startsWith("mcq") || options.every(({ text }) => filled(text))));
  const parts = [
    ["Title and text", filled(title) && filled(statement)], ["Right answer", answered], ["Solution", filled(solution)],
    ["Hint", hints.some(({ text }) => filled(text))], ["Chapter", filled(chapter)], ["Level", filled(level)],
  ];
  const done = parts.filter(([, ok]) => ok).length;
  return (
    <section className="adm-card">
      <header><h2 className="!text-[15px] text-muted">{done === parts.length ? "Complete" : "What it still needs"}</h2><p>{done} of {parts.length}</p></header>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14.5px]">
        {parts.map(([name, ok]) => (
          <li key={name} className={`flex items-center gap-2.5 ${ok ? "text-faint" : ""}`}>
            <span aria-hidden="true" className={`grid place-items-center w-[18px] h-[18px] shrink-0 rounded-full border ${ok ? "border-transparent bg-success text-canvas" : "border-faint"}`}>{ok && <Check size={12} strokeWidth={3.4} />}</span>
            {name}<span className="sr-only">{ok ? ", done" : ", missing"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

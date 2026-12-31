import { useId } from "react";
import { Plus, X } from "lucide-react";

/**
 * A list of words, added one by one. `text` is what is being typed, held by the form,
 * so that a word that was not added yet can still be saved.
 */
export default function TagInput({ label, items, onChange, text, onText, placeholder }) {
  const id = useId();
  const word = text.trim();
  const add = () => {
    if (word && !items.includes(word)) onChange([...items, word]);
    onText("");
  };
  const onKeyDown = (e) => {
    if (e.key !== "Enter" || !word) return;
    e.preventDefault();
    add();
  };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input id={id} value={text} onChange={(e) => onText(e.target.value)} onKeyDown={onKeyDown} placeholder={placeholder} className="input !pr-12" />
        <button type="button" onClick={add} disabled={!word} aria-label={`Add to ${label.toLowerCase()}`} title="Add" className="icon-btn absolute top-1/2 right-1 -translate-y-1/2 !w-8 !h-8 disabled:opacity-40"><Plus size={17} /></button>
      </div>
      {items.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li key={item} className="tag !pr-1 !text-[13px]">
              {item}
              <button type="button" onClick={() => onChange(items.filter((other) => other !== item))} aria-label={`Remove ${item}`} className="p-0.5 rounded hover:text-ink"><X size={13} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

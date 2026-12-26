import { useId } from "react";
import { X } from "lucide-react";

/**
 * A list of words. Enter adds one. `text` is what is being typed, held by the form,
 * so that a word without Enter can still be saved.
 */
export default function TagInput({ label, items, onChange, text, onText }) {
  const id = useId();
  const add = (e) => {
    if (e.key !== "Enter" || !text.trim()) return;
    e.preventDefault();
    if (!items.includes(text.trim())) onChange([...items, text.trim()]);
    onText("");
  };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} value={text} onChange={(e) => onText(e.target.value)} onKeyDown={add} placeholder="Type and press Enter" className="input" />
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

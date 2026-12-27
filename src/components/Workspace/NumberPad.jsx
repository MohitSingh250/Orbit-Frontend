import { Delete } from "lucide-react";

const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", "."];
const NAMES = { "-": "Minus", ".": "Point" };
/** What can become a number while it is typed, for example "-", "2." or "1.5e-3". */
const NUMBER = /^[-+]?\d*\.?\d*(e[-+]?\d*)?$/i;

/** A field for a number with the keys of the exam under it. The keys go away once it is `done`. */
export default function NumberPad({ value, onChange, onEnter, invalid, done }) {
  const type = (text) => NUMBER.test(text) && onChange(text);
  const press = (key) => type(key !== "-" ? value + key : value.startsWith("-") ? value.slice(1) : `-${value}`);
  const stay = (e) => e.preventDefault(); // The field keeps the focus, so Enter still submits
  return (
    <div>
      <div className="relative">
        <input
          inputMode="none" autoComplete="off" aria-label="Your answer" placeholder="Type a number" value={value} disabled={done} aria-invalid={invalid || undefined}
          onChange={(e) => type(e.target.value.trim())} onKeyDown={(e) => e.key === "Enter" && onEnter()} className="input !min-h-[60px] !pl-5 !pr-14 !text-[24px] font-semibold tabular-nums disabled:!opacity-100 placeholder:!text-[17px] placeholder:font-normal"
        />
        {value && !done && <button type="button" onMouseDown={stay} onClick={() => onChange(value.slice(0, -1))} aria-label="Delete the last digit" title="Delete" className="icon-btn absolute right-2.5 top-1/2 -translate-y-1/2"><Delete size={20} /></button>}
      </div>
      {!done && (
        <div role="group" aria-label="Number keys" className="mt-3 grid grid-cols-3 gap-2">
          {KEYS.map((key) => <button key={key} type="button" onMouseDown={stay} onClick={() => press(key)} aria-label={NAMES[key]} className="pad-key">{key === "-" ? "−" : key}</button>)}
        </div>
      )}
    </div>
  );
}

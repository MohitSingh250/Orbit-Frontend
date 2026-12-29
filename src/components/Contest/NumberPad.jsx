import { Delete } from "lucide-react";

const ROWS = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["−", "0", "."]];

/** The number pad beside a numerical question, as in the real exam. A real keyboard works too. */
export default function NumberPad({ value, onChange }) {
  const press = (key) => {
    if (key === "−") return onChange(value.startsWith("-") ? value.slice(1) : `-${value}`);
    if (key === "." && value.includes(".")) return undefined;
    return onChange(key === "." && !/\d$/.test(value) ? `${value}0.` : value + key);
  };
  return (
    <div role="group" aria-label="Number pad" className="mt-3 grid grid-cols-3 gap-2 max-w-[300px]">
      {ROWS.flat().map((key) => <button key={key} type="button" onClick={() => press(key)} aria-label={{ "−": "Minus", ".": "Decimal point" }[key]} className="pad-key">{key}</button>)}
      <button type="button" disabled={!value} onClick={() => onChange(value.slice(0, -1))} className="pad-key col-span-2 !text-[14px]"><Delete size={18} /> Delete</button>
      <button type="button" disabled={!value} onClick={() => onChange("")} className="pad-key !text-[14px]">Clear</button>
    </div>
  );
}

/** What a click writes: [the sign on the key, its name, the text]. The cursor goes to the place of "|". */
const KEYS = [
  ["xⁿ", "Power", "x^{|}"], ["xₙ", "Index", "x_{|}"], ["a/b", "Fraction", "\\frac{|}{}"], ["√", "Root", "\\sqrt{|}"], ["∫", "Integral", "\\int_{|}^{}"],
  ["→", "Vector", "\\vec{|}"], ["θ", "Theta", "\\theta|"], ["π", "Pi", "\\pi|"], ["≤", "Less or equal", "\\le |"], ["°", "Degrees", "^{\\circ}|"],
];

/** Keys that write maths into a text field, so that nobody has to know the commands. `field` is the ref of the textarea. */
export default function MathKeys({ field, onWrite, className = "idea-keys" }) {
  const write = (text) => {
    const { value, selectionStart: from, selectionEnd: to } = field.current;
    const inside = (value.slice(0, from).match(/\$/g) || []).length % 2 === 1; // Between two dollar signs already
    const [before, after] = (inside ? text : `$${text}$`).split("|");
    onWrite(value.slice(0, from) + before + value.slice(from, to) + after + value.slice(to));
    const cursor = from + before.length + (to - from);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(cursor, cursor);
    });
  };
  return (
    <div role="group" aria-label="Write maths" className={className}>
      {KEYS.map(([sign, name, text]) => <button key={name} type="button" title={name} aria-label={name} onClick={() => write(text)}>{sign}</button>)}
    </div>
  );
}

import { useId, useRef } from "react";
import MathKeys from "../../components/Contribute/MathKeys";

/** A large text field with keys for maths above the text. `onWrite` gets the whole new text. */
export default function MathField({ label, hint, onWrite, ...props }) {
  const id = useId();
  const field = useRef(null);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="adm-maths">
        <MathKeys field={field} onWrite={onWrite} className="adm-keys" />
        <textarea ref={field} id={id} aria-describedby={hint ? `${id}-note` : undefined} onChange={(e) => onWrite(e.target.value)} {...props} />
      </div>
      {hint && <p id={`${id}-note`} className="mt-1.5 text-[13px] text-faint">{hint}</p>}
    </div>
  );
}

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** A labelled input. `as` turns it into a textarea or select, and `hint` or `error` goes under it. A password can be shown. */
export default function Field({ label, hint, error, as: Tag = "input", className = "", children, ...props }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const note = error || hint;
  const secret = props.type === "password";
  const Icon = shown ? EyeOff : Eye;
  const input = (
    <Tag
      id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} {...props}
      {...(secret && shown && { type: "text", autoCapitalize: "none", spellCheck: false })} className={`input ${secret ? "!pr-11" : ""}`}
    >
      {children}
    </Tag>
  );
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {secret ? (
        <span className="relative block">
          {input}
          <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label="Show password" title={shown ? "Hide password" : "Show password"} className="icon-btn !w-8 !h-8 absolute right-1 top-1/2 -translate-y-1/2"><Icon size={17} /></button>
        </span>
      ) : input}
      {note && <p id={`${id}-note`} className={`mt-1.5 text-[13px] ${error ? "text-danger" : "text-faint"}`}>{note}</p>}
    </div>
  );
}

import { useId } from "react";

/** A labelled input. `as` turns it into a textarea or select, and `hint` or `error` goes under it. */
export default function Field({ label, hint, error, as: Tag = "input", className = "", children, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} {...props} className="input">{children}</Tag>
      {note && <p id={`${id}-note`} className={`mt-1.5 text-[13px] ${error ? "text-danger" : "text-faint"}`}>{note}</p>}
    </div>
  );
}

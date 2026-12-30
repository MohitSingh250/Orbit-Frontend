import { useId } from "react";

/** A labelled input. `as` turns it into a textarea or select, and `hint` or `error` goes under it. `end` stands inside the field, on the right. */
export default function Field({ label, hint, error, as: Tag = "input", end, className = "", children, ...props }) {
  const id = useId();
  const note = error || hint;
  const input = <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} {...props} className="input">{children}</Tag>;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {end ? <div className="relative">{input}{end}</div> : input}
      {note && <p id={`${id}-note`} className={`mt-1.5 text-[13px] ${error ? "text-danger" : "text-faint"}`}>{note}</p>}
    </div>
  );
}

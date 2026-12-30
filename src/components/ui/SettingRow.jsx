import { cloneElement, useId } from "react";

/** One line of a settings page: its name and what it is for on the left, the field on the right. The only child is the field. */
export default function SettingRow({ label, hint, children }) {
  const id = useId();
  return (
    <div className="setting-row">
      <div>
        <label htmlFor={id} className="font-medium">{label}</label>
        {hint && <p id={`${id}-hint`} className="mt-0.5 text-[13px] text-faint text-pretty">{hint}</p>}
      </div>
      {cloneElement(children, { id, "aria-describedby": hint ? `${id}-hint` : undefined, className: "input" })}
    </div>
  );
}

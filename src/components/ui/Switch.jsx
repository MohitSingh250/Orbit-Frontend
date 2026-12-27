import { useId } from "react";

/** A setting that is saved at once: its name, what it does, and an on/off switch. */
export default function Switch({ label, hint, checked, onChange, disabled, children }) {
  const id = useId();
  return (
    <div className="py-4 border-b border-line-soft last:border-0">
      <div className="flex items-start gap-5">
        <div className="flex-1 min-w-0">
          <label htmlFor={id} className="font-medium">{label}</label>
          {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">{hint}</p>}
        </div>
        <button id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-hint` : undefined} disabled={disabled} onClick={() => onChange(!checked)} className="switch" />
      </div>
      {children}
    </div>
  );
}

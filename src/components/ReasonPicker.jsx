import { useState } from "react";
import toast from "react-hot-toast";
import api from "../api";
import { errorMessage } from "../utils/errors";
import { REASON_LIST, REASONS } from "../utils/mistakes";

/** Asks why an answer was wrong and saves it to the mistake log. A second click takes the reason away. */
export default function ReasonPicker({ problemId, reason: saved = null, onChange, className = "" }) {
  const [reason, setReason] = useState(saved);

  const pick = async (id) => {
    const before = reason;
    const next = reason === id ? null : id;
    setReason(next);
    try {
      await api.put(`/mistakes/${problemId}`, { reason: next });
      onChange?.(next);
    } catch (err) {
      setReason(before);
      toast.error(errorMessage(err, "Could not save the reason"));
    }
  };

  return (
    <fieldset className={className}>
      <legend className="mb-2 text-sm font-semibold">What went wrong?</legend>
      <div className="flex flex-wrap gap-1.5">
        {REASON_LIST.map(({ id, short, label }) => (
          <button key={id} type="button" title={label} aria-pressed={reason === id} onClick={() => pick(id)} className="chip">{short}</button>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 text-[13px] text-muted">{reason ? REASONS[reason].tip : "Your mistake log counts these, so you see what costs you the most marks."}</p>
    </fieldset>
  );
}

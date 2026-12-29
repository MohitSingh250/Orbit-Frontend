import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import { FORMATS } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";

/** Registers the student for every contest of a kind, from now on. */
export default function RegularSwitch({ format, on, onChange, className = "" }) {
  const [busy, setBusy] = useState(false);
  if (!FORMATS[format]) return null;
  const change = async () => {
    setBusy(true);
    try {
      const { data } = await api.put("/contests/regular", { format, on: !on });
      onChange(data.regular);
      toast.success(on ? "You register for each contest yourself again" : `You are registered for every ${FORMATS[format].label} contest`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not save this"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className={`inline-flex items-center gap-3 text-sm text-muted cursor-pointer ${className}`}>
      <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={change} className="switch" />
      Register me for every {FORMATS[format].label} contest
    </label>
  );
}

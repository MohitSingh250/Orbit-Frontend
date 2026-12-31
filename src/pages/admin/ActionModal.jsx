import { useState } from "react";
import toast from "react-hot-toast";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import { errorMessage } from "../../utils/errors";

/**
 * A question to the admin with a few fields, such as the reason of a ban. `fields` holds { name, label, value, options, show(values), ... } with the rest for the input.
 * `onSubmit` gets the values and does the work; what it returns is said at the end. When it fails, the window stays open with the reason.
 */
export default function ActionModal({ title, description, fields = [], action, danger, size = "sm", ready = () => true, onSubmit, onClose, children }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(({ name, value = "" }) => [name, value])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const message = await onSubmit(Object.fromEntries(Object.entries(values).map(([name, value]) => [name, typeof value === "string" ? value.trim() : value])));
      if (message) toast.success(message);
      onClose();
    } catch (err) {
      setError(err.response || err.isAxiosError ? errorMessage(err) : err.message);
      setBusy(false);
    }
  };
  const shown = fields.filter(({ show = () => true }) => show(values));
  const missing = shown.some(({ name, required }) => required && !String(values[name]).trim());
  return (
    <Modal open onClose={onClose} size={size} title={title} description={description}>
      <form onSubmit={submit} className="space-y-5">
        {typeof children === "function" ? children(values) : children}
        {shown.map(({ name, options, hint, as, value: _value, show: _show, ...field }) => (
          <Field key={name} name={name} as={options ? "select" : as} hint={typeof hint === "function" ? hint(values) : hint} value={values[name]} onChange={(e) => setValues((old) => ({ ...old, [name]: e.target.value }))} {...field}>
            {options?.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Field>
        ))}
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button disabled={busy || missing || !ready(values)} className={`btn ${danger ? "btn-danger" : "btn-primary"}`}>{busy ? "One moment…" : action}</button>
        </div>
      </form>
    </Modal>
  );
}

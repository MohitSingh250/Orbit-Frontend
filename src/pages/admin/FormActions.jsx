/** Cancel and save, at the end of an admin form. They stay in sight while the form is longer than the window. */
export default function FormActions({ loading, onCancel, label }) {
  return (
    <div className="adm-save">
      <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
      <button type="submit" disabled={loading} className="btn btn-primary">{loading ? "Saving…" : label}</button>
    </div>
  );
}

/** Cancel and save, at the end of an admin form. */
export default function FormActions({ loading, onCancel, label }) {
  return (
    <div className="flex justify-end gap-2 pt-6 border-t border-line">
      <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
      <button type="submit" disabled={loading} className="btn btn-primary">{loading ? "Saving…" : label}</button>
    </div>
  );
}

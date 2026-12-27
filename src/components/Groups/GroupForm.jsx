import { useState } from "react";
import { errorMessage } from "../../utils/errors";
import Field from "../ui/Field";
import Modal from "../ui/Modal";

/** Name and weekly goal of a study group, for a new one or a change. `onSave` does the request. */
export default function GroupForm({ group, onSave, onClose }) {
  const [name, setName] = useState(group?.name || "");
  const [weeklyGoal, setWeeklyGoal] = useState(group?.weeklyGoal || 30);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ name, weeklyGoal });
    } catch (err) {
      setError(errorMessage(err, "Could not save the group"));
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} size="sm" title={group ? "Edit group" : "New study group"}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Name" autoFocus required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Hostel 4, room 12" />
        <Field label="Weekly goal for each member" hint="New problems solved from Monday to Sunday" type="number" min="1" max="500" required value={weeklyGoal} onChange={(e) => setWeeklyGoal(e.target.value)} />
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button disabled={saving} className="btn btn-primary">{saving ? "Saving…" : group ? "Save" : "Create group"}</button>
        </div>
      </form>
    </Modal>
  );
}

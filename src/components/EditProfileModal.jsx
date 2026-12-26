import Avatar from "./Avatar";
import Field from "./ui/Field";
import Modal from "./ui/Modal";
import useProfileForm from "../hooks/useProfileForm";

export default function EditProfileModal({ user, onClose, onUpdated }) {
  const { form, onChange, onPhoto, save, saving, uploading } = useProfileForm(user);

  const handlePhoto = async (e) => {
    const updated = await onPhoto(e);
    if (updated) onUpdated({ avatar: updated.avatar });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const updated = await save();
    if (!updated) return;
    onUpdated(updated);
    onClose();
  };

  return (
    <Modal
      open onClose={onClose} title="Edit profile"
      footer={(
        <>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" form="edit-profile" disabled={saving || uploading} className="btn btn-primary">{saving ? "Saving…" : "Save changes"}</button>
        </>
      )}
    >
      <form id="edit-profile" onSubmit={handleSave} className="space-y-5">
        <label className="flex items-center gap-4 w-fit cursor-pointer">
          <Avatar src={form.avatar} name={form.username} className="w-16 h-16 rounded-full object-cover border border-line" />
          <span className="btn btn-secondary btn-sm">{uploading ? "Uploading…" : "Change photo"}</span>
          <input type="file" accept="image/*" aria-label="Change photo" onChange={handlePhoto} disabled={uploading} className="sr-only" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Username" name="username" value={form.username} onChange={onChange} required />
          <Field label="Location" name="location" value={form.location} onChange={onChange} />
        </div>
        <Field label="About" name="about" value={form.about} onChange={onChange} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Old password" name="oldPassword" type="password" autoComplete="current-password" value={form.oldPassword} onChange={onChange} />
          <Field label="New password" name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={onChange} />
        </div>
      </form>
    </Modal>
  );
}

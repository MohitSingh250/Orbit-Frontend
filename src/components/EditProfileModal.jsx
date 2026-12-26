import Avatar from "./Avatar";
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
    <div role="dialog" aria-modal="true" aria-label="Edit profile" className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSave} className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
        <h2 className="text-2xl font-semibold text-center text-[var(--text-primary)] mb-6">Edit Profile</h2>

        <label className="flex flex-col items-center gap-2 mb-6 cursor-pointer text-xs text-[var(--brand-orange)]">
          <Avatar src={form.avatar} className="w-28 h-28 rounded-full object-cover border-2 border-[var(--brand-orange)]/20" />
          {uploading ? "Uploading..." : "Change photo"}
          <input type="file" accept="image/*" onChange={handlePhoto} disabled={uploading} className="sr-only" />
        </label>

        <div className="space-y-4">
          <Field label="Username" name="username" value={form.username} onChange={onChange} required />
          <Field label="Location" name="location" value={form.location} onChange={onChange} />
          <Field label="About" name="about" value={form.about} onChange={onChange} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Old Password" name="oldPassword" type="password" autoComplete="current-password" value={form.oldPassword} onChange={onChange} />
            <Field label="New Password" name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={onChange} />
          </div>
        </div>

        <div className="flex justify-between mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-primary)] hover:bg-[var(--bg-primary)]">
            Cancel
          </button>
          <button type="submit" disabled={saving || uploading} className="px-5 py-2 rounded-lg font-semibold text-[var(--bg-primary)] bg-[var(--brand-orange)] hover:bg-[var(--brand-orange-hover)] disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block text-sm text-[var(--text-secondary)]">
      {label}
      <input {...props} className="mt-1 w-full px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-orange)]" />
    </label>
  );
}

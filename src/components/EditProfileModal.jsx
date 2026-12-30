import { useState } from "react";
import { ChevronDown } from "lucide-react";
import PhotoPicker from "./PhotoPicker";
import Field from "./ui/Field";
import Modal from "./ui/Modal";
import useProfileForm from "../hooks/useProfileForm";

export default function EditProfileModal({ user, onClose, onUpdated }) {
  const { form, onChange, onPhoto, save, saving, uploading } = useProfileForm(user);
  const [password, setPassword] = useState(false);
  const field = (name) => ({ name, value: form[name], onChange });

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
      open calm onClose={onClose} title="Edit profile" description="Other students see this on your profile page." size="lg" bodyClassName="p-0"
      footer={(
        <>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" form="edit-profile" disabled={saving || uploading} className="btn btn-primary">{saving ? "Saving…" : "Save changes"}</button>
        </>
      )}
    >
      <form id="edit-profile" onSubmit={handleSave} className="edit-profile">
        <div className="edit-profile-photo">
          <PhotoPicker src={form.avatar} uploading={uploading} onPhoto={handlePhoto} size={112} />
          <div className="min-w-0 max-w-full sm:text-center">
            <p className="text-[17px] font-semibold leading-tight [overflow-wrap:anywhere]">{form.username || "Your name"}</p>
            <p className="mt-1 text-[13px] text-faint text-pretty">A new photo is saved at once.</p>
          </div>
        </div>
        <div className="grid gap-x-4 gap-y-5 p-5 sm:p-6 sm:grid-cols-2">
          <Field label="Username" required {...field("username")} />
          <Field label="Location" {...field("location")} />
          <Field label="About you" as="textarea" rows={3} placeholder="Your target exam, coaching, or what you enjoy solving" className="sm:col-span-2" {...field("about")} />
          <Field label="Skills" hint="Separate them with commas" placeholder="Mechanics, Organic Chemistry, Calculus" className="sm:col-span-2" {...field("skills")} />
          <Field label="GitHub" placeholder="username" {...field("github")} />
          <Field label="LinkedIn" placeholder="username" {...field("linkedin")} />
          <Field label="Website" placeholder="https://" className="sm:col-span-2" {...field("website")} />
          <div className="sm:col-span-2 pt-4 border-t border-line-soft">
            <button type="button" aria-expanded={password} onClick={() => setPassword(!password)} className="flex items-center gap-2 text-sm font-semibold hover:text-brand-text transition-colors">Change password <ChevronDown size={16} className={`transition-transform ${password ? "rotate-180" : ""}`} /></button>
            {password && (
              <div className="animate-fade mt-4 grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <Field label="Old password" type="password" autoComplete="current-password" {...field("oldPassword")} />
                <Field label="New password" type="password" autoComplete="new-password" hint="8 characters or more" {...field("newPassword")} />
              </div>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}

import { useContext, useState } from "react";
import toast from "react-hot-toast";
import api, { saveTokens, uploadAvatar } from "../api";
import { AuthContext } from "../context/AuthContext";
import { passwordProblem, toProfileUrl, usernameProblem } from "../utils/account";
import { errorMessage } from "../utils/errors";
import { refreshPush } from "../utils/push";

const FIELDS = ["username", "location", "avatar", "about", "website", "github", "linkedin"];
const fromUser = (user) => ({
  ...Object.fromEntries(FIELDS.map((field) => [field, user?.[field] || ""])),
  skills: (user?.skills || []).join(", "),
  oldPassword: "",
  newPassword: "",
});

/** State and saving for the profile forms (settings page and dashboard pop-up). */
export default function useProfileForm(initialUser) {
  const { setUser } = useContext(AuthContext);
  const [form, setForm] = useState(() => fromUser(initialUser));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const share = (updated) => setUser((prev) => ({ ...prev, ...updated }));

  const onPhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return null;
    setUploading(true);
    try {
      const updated = await uploadAvatar(file);
      setForm((prev) => ({ ...prev, avatar: updated.avatar }));
      share({ avatar: updated.avatar });
      toast.success("Photo updated");
      return updated;
    } catch (err) {
      toast.error(errorMessage(err, "Could not upload the photo"));
      return null;
    } finally {
      setUploading(false);
    }
  };

  /** Resolves to the updated user, or null when nothing was saved. */
  const save = async () => {
    const { oldPassword, newPassword, skills, ...rest } = form;
    const problem =
      (rest.username !== initialUser?.username && usernameProblem(rest.username)) ||
      (newPassword && passwordProblem(newPassword)) ||
      (oldPassword && !newPassword && "Enter a new password too, or clear the old one");
    if (problem) {
      toast.error(problem);
      return null;
    }
    const body = {
      ...rest,
      website: toProfileUrl(rest.website),
      github: toProfileUrl(rest.github, "https://github.com/"),
      linkedin: toProfileUrl(rest.linkedin, "https://www.linkedin.com/in/"),
      skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      ...(newPassword && { oldPassword, newPassword }),
    };
    setSaving(true);
    try {
      const { data } = await api.put("/auth/me", body);
      saveTokens(data);
      if (newPassword) refreshPush(initialUser._id).catch(() => {}); // a new password signs every other device out of reminders
      share(data.user);
      setForm(fromUser(data.user));
      toast.success("Profile updated");
      return data.user;
    } catch (err) {
      toast.error(errorMessage(err, "Could not update the profile"));
      return null;
    } finally {
      setSaving(false);
    }
  };

  const saved = fromUser(initialUser);
  const changed = Object.keys(saved).some((field) => field !== "avatar" && form[field] !== saved[field]); // A photo is saved at once
  const undo = () => setForm((prev) => ({ ...saved, avatar: prev.avatar }));

  return { form, onChange, onPhoto, save, saving, uploading, changed, undo };
}

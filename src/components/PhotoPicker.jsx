import { Camera } from "lucide-react";
import Avatar from "./Avatar";

/** The profile picture as a button that changes it. A new one is saved at once. */
export default function PhotoPicker({ src, uploading, onPhoto, size = 104 }) {
  return (
    <label className="photo-picker group" style={{ width: size, height: size }} title="Change photo">
      <Avatar src={src} alt="" className="w-full h-full rounded-full object-cover" />
      <span aria-hidden="true" className="photo-picker-shade">{uploading ? "Uploading…" : "Change"}</span>
      <span aria-hidden="true" className="photo-picker-badge"><Camera size={15} /></span>
      <input type="file" accept="image/*" aria-label="Change photo" onChange={onPhoto} disabled={uploading} className="sr-only" />
    </label>
  );
}

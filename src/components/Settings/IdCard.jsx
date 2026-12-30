import { Github, Globe, Linkedin, MapPin } from "lucide-react";
import { hasPremium } from "../../utils/premium";
import Mark from "../Mark";
import PhotoPicker from "../PhotoPicker";

const LINKS = [["github", "GitHub", Github], ["linkedin", "LinkedIn", Linkedin], ["website", "Website", Globe]];
const since = (date) => new Date(date).toLocaleDateString("en-IN", { month: "short", year: "numeric" });

/** The lines of a bar code. They come from the id of the account, so every student has their own. */
const bars = (id) => [...id].slice(-20).map((letter, i) => ({ thick: 1 + (parseInt(letter, 16) % 4 || 0) * 0.75, gap: 1.5 + ((i * 7) % 3) }));

/**
 * The student card on its strap. It shows what is typed in the form at once. `back` turns it round, to the links and the password.
 */
export default function IdCard({ form, user, back, uploading, onPhoto }) {
  const skills = form.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
  return (
    <div className="id-hang">
      <span aria-hidden="true" className="id-strap">Orbit</span>
      <span aria-hidden="true" className="id-clip" />
      <div className="id-card" data-back={back || undefined} data-gold={hasPremium(user) || undefined}>
        <div className="id-side" inert={back}>
          <p className="id-top"><Mark height={24} /><b>Orbit</b><span>Student</span></p>
          <PhotoPicker src={form.avatar} uploading={uploading} onPhoto={onPhoto} size={124} />
          <p className="id-name">{form.username || "Your name"}</p>
          <p className="id-place">{form.location.trim() ? <><MapPin size={14} aria-hidden="true" />{form.location}</> : "Somewhere in India"}</p>
          <p className="id-about">{form.about.trim() || "A few words about you stand here."}</p>
          <p className="id-skills">{skills.slice(0, 3).map((skill, i) => <span key={i}>{skill}</span>)}{skills.length > 3 && <span>+{skills.length - 3}</span>}</p>
          <p className="id-foot"><span>Since<b>{user.createdAt ? since(user.createdAt) : "2026"}</b></span><span aria-hidden="true" className="id-bars">{bars(user._id).map(({ thick, gap }, i) => <i key={i} style={{ width: thick, marginRight: gap }} />)}</span></p>
        </div>
        <div className="id-side id-back" inert={!back}>
          <span aria-hidden="true" className="id-magnet" />
          <ul>
            {LINKS.map(([name, label, Icon]) => <li key={name}><Icon size={18} aria-hidden="true" /><span><small>{label}</small><b>{form[name].trim().replace(/^https?:\/\/(www\.)?/, "") || "Not set"}</b></span></li>)}
          </ul>
          <p className="id-sign"><small>Password</small><b>{"•".repeat(Math.min(14, form.newPassword.length || 10))}</b></p>
          <p className="id-note">Found this card? Bring it back to {form.username || "its owner"}.</p>
        </div>
      </div>
    </div>
  );
}

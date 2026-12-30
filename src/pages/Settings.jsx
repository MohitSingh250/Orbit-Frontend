import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Bell, KeyRound, Link2, MapPin, UserRound } from "lucide-react";
import PhotoPicker from "../components/PhotoPicker";
import ReminderSettings from "../components/ReminderSettings";
import Page from "../components/ui/Page";
import SettingRow from "../components/ui/SettingRow";
import { AuthContext } from "../context/AuthContext";
import useProfileForm from "../hooks/useProfileForm";
import { passwordProblem, toProfileUrl } from "../utils/account";

const TABS = [["profile", "Profile", UserRound], ["links", "Links", Link2], ["password", "Password", KeyRound], ["reminders", "Reminders", Bell]];
const TEXTS = {
  profile: "Other students see this on your profile page.",
  links: "They stand on your profile page. A username is enough for GitHub and LinkedIn.",
  password: "Leave both empty to keep your password. A new one signs you out everywhere else.",
  reminders: "What Orbit tells you outside the site. Changes here are saved at once.",
};
const address = (value, field) => toProfileUrl(value, field).replace(/^https?:\/\/(www\.)?/, "");

export default function Settings() {
  const { user } = useContext(AuthContext);
  const { form, onChange, onPhoto, save, saving, uploading, changed, undo } = useProfileForm(user);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const tab = TABS.some(([id]) => id === hash.slice(1)) ? hash.slice(1) : "profile";
  const title = TABS.find(([id]) => id === tab)[1];
  const field = (name) => ({ name, value: form[name], onChange });
  const open = (id) => navigate({ hash: id }, { replace: true, preventScrollReset: true });

  // The arrow keys go through the menu, up and down as well as sideways: on phones it is a row.
  const move = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (TABS.findIndex(([id]) => id === tab) + step + TABS.length) % TABS.length;
    open(TABS[next][0]);
    e.currentTarget.children[next].focus({ preventScroll: true });
  };
  const handleSave = (e) => {
    e.preventDefault();
    save();
  };

  return (
    <Page title="Settings" width="full">
      <div className="split" data-side="left">
        <div className="desk:sticky desk:top-[calc(var(--header-h)+24px)]">
          <div className="flex desk:flex-col items-center gap-4 desk:text-center">
            <PhotoPicker src={form.avatar} uploading={uploading} onPhoto={onPhoto} />
            <div className="min-w-0 max-w-full">
              <p className="text-[20px] font-semibold leading-tight [overflow-wrap:anywhere]">{form.username || "Your name"}</p>
              {form.location.trim() && <p className="mt-1 flex items-center desk:justify-center gap-1.5 text-sm text-muted"><MapPin size={14} aria-hidden="true" className="shrink-0" /><span className="truncate">{form.location}</span></p>}
              <Link to={`/profile/${user._id}`} className="mt-1.5 inline-flex items-center gap-1 text-sm link">See your profile <ArrowUpRight size={14} /></Link>
            </div>
          </div>
          <div role="tablist" aria-label="Settings" aria-orientation="vertical" onKeyDown={move} className="side-menu mt-6 desk:pt-5 desk:border-t desk:border-line">
            {TABS.map(([id, label, Icon]) => (
              <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls="settings-panel" aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => open(id)} className="side-link"><Icon size={18} aria-hidden="true" className={tab === id ? "text-brand-text" : ""} />{label}</button>
            ))}
          </div>
        </div>

        <section key={tab} id="settings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="card animate-fade">
          <header className="px-5 sm:px-7 py-5 border-b border-line-soft"><h2 className="text-xl">{title}</h2><p className="mt-1 text-sm text-muted">{TEXTS[tab]}</p></header>
          {tab === "reminders" ? <div className="px-5 sm:px-7 py-6"><ReminderSettings /></div> : (
            <form onSubmit={handleSave}>
              <div className="px-5 sm:px-7">
                {tab === "profile" && (
                  <>
                    <SettingRow label="Username" hint="3 to 30 letters, numbers, dots or dashes"><input {...field("username")} /></SettingRow>
                    <SettingRow label="Location" hint="Your town or state"><input {...field("location")} /></SettingRow>
                    <SettingRow label="About you" hint="A few words are enough"><textarea rows={4} placeholder="Your target exam, coaching, or what you enjoy solving" {...field("about")} /></SettingRow>
                    <SettingRow label="Skills" hint="Separate them with commas"><input placeholder="Mechanics, Organic Chemistry, Calculus" {...field("skills")} /></SettingRow>
                  </>
                )}
                {tab === "links" && (
                  <>
                    <SettingRow label="GitHub" hint={address(form.github, "github") || "github.com/username"}><input placeholder="username" {...field("github")} /></SettingRow>
                    <SettingRow label="LinkedIn" hint={address(form.linkedin, "linkedin") || "linkedin.com/in/username"}><input placeholder="username" {...field("linkedin")} /></SettingRow>
                    <SettingRow label="Website" hint="Your own page or channel"><input placeholder="https://" {...field("website")} /></SettingRow>
                  </>
                )}
                {tab === "password" && (
                  <>
                    <SettingRow label="Old password"><input type="password" autoComplete="current-password" {...field("oldPassword")} /></SettingRow>
                    <SettingRow label="New password" hint={form.newPassword && !passwordProblem(form.newPassword) ? "Long enough" : "8 characters or more"}><input type="password" autoComplete="new-password" {...field("newPassword")} /></SettingRow>
                  </>
                )}
              </div>
              <footer className="px-5 sm:px-7 py-4 flex flex-wrap items-center justify-end gap-2 border-t border-line-soft">
                <p aria-live="polite" className="mr-auto text-sm text-muted">{changed ? "You have changes that are not saved." : "Everything is saved."}</p>
                {changed && <button type="button" onClick={undo} disabled={saving} className="btn btn-ghost">Undo</button>}
                <button type="submit" disabled={saving || uploading || !changed} className="btn btn-primary">{saving ? "Saving…" : "Save changes"}</button>
              </footer>
            </form>
          )}
        </section>
      </div>
    </Page>
  );
}

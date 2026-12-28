import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, KeyRound, Link2, UserRound } from "lucide-react";
import Avatar from "../components/Avatar";
import Pass from "../components/Dashboard/Pass";
import ReminderSettings from "../components/ReminderSettings";
import Field from "../components/ui/Field";
import Page from "../components/ui/Page";
import Tabs from "../components/ui/Tabs";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useProfileForm from "../hooks/useProfileForm";
import { passwordProblem, toProfileUrl } from "../utils/account";

const TABS = [["profile", "Profile", UserRound], ["links", "Links", Link2], ["password", "Password", KeyRound], ["reminders", "Reminders", Bell]];
const TEXTS = {
  profile: "Other students see this on your profile page.",
  links: "They stand on your profile page. A username is enough for GitHub and LinkedIn.",
  password: "Leave both empty to keep your password. A new one signs you out everywhere else.",
  reminders: "What Orbit tells you outside the site. Changes here are saved at once.",
};
const address = (value, base) => toProfileUrl(value, base).replace(/^https?:\/\/(www\.)?/, "");

export default function Settings() {
  const { user } = useContext(AuthContext);
  const { form, onChange, onPhoto, save, saving, uploading, changed, undo } = useProfileForm(user);
  const { data: numbers } = useLoaded("/users/me/dashboard"); // For the pass; without them it only shows the name
  const { hash } = useLocation();
  const navigate = useNavigate();
  const tab = TABS.some(([id]) => id === hash.slice(1)) ? hash.slice(1) : "profile";
  const field = (name) => ({ name, value: form[name], onChange });

  const handleSave = (e) => {
    e.preventDefault();
    save();
  };

  return (
    <Page title="Settings" width="medium">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[272px_minmax(0,1fr)] items-start">
        <aside aria-label="How others see you" className={`lg:sticky lg:top-[calc(var(--header-h)+20px)] max-lg:order-last ${tab === "profile" ? "" : "max-lg:hidden"}`}>
          <Pass as="h2" data={{ ...numbers, ...user, username: form.username || "Your name", avatar: form.avatar, about: form.about.trim() }} />
        </aside>

        <div className="card min-w-0">
          <Tabs tabs={TABS} active={tab} onChange={(id) => navigate({ hash: id }, { replace: true, preventScrollReset: true })} label="Settings" className="px-1.5 sm:px-3 border-b border-line max-sm:[&_svg]:hidden" />
          <section key={tab} role="tabpanel" aria-label={TABS.find(([id]) => id === tab)[1]} className="animate-fade p-5 sm:p-6">
            <p className="mb-5 text-sm text-muted">{TEXTS[tab]}</p>
            {tab === "reminders" ? <ReminderSettings /> : (
              <form onSubmit={handleSave}>
                <div className="grid gap-5 sm:grid-cols-2">
                  {tab === "profile" && (
                    <>
                      <label className="sm:col-span-2 flex items-center gap-4 w-fit cursor-pointer">
                        <Avatar src={form.avatar} className="w-14 h-14 rounded-full object-cover border border-line" />
                        <span className="btn btn-secondary">{uploading ? "Uploading…" : "Change photo"}</span>
                        <input type="file" accept="image/*" aria-label="Change photo" onChange={onPhoto} disabled={uploading} className="sr-only" />
                      </label>
                      <Field label="Username" {...field("username")} />
                      <Field label="Location" {...field("location")} />
                      <Field label="About you" as="textarea" rows={3} placeholder="Your target exam, coaching, or what you enjoy solving" className="sm:col-span-2" {...field("about")} />
                      <Field label="Skills" hint="Separate them with commas" placeholder="Mechanics, Organic Chemistry, Calculus" className="sm:col-span-2" {...field("skills")} />
                    </>
                  )}
                  {tab === "links" && (
                    <>
                      <Field label="GitHub" placeholder="username" hint={address(form.github, "https://github.com/")} {...field("github")} />
                      <Field label="LinkedIn" placeholder="username" hint={address(form.linkedin, "https://www.linkedin.com/in/")} {...field("linkedin")} />
                      <Field label="Website" placeholder="https://" className="sm:col-span-2" {...field("website")} />
                    </>
                  )}
                  {tab === "password" && (
                    <>
                      <Field label="Old password" type="password" autoComplete="current-password" {...field("oldPassword")} />
                      <Field label="New password" type="password" autoComplete="new-password" hint={form.newPassword && !passwordProblem(form.newPassword) ? "Long enough" : "8 characters or more"} {...field("newPassword")} />
                    </>
                  )}
                </div>
                <div className="mt-6 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-end gap-2 border-t border-line-soft">
                  <p aria-live="polite" className="mr-auto text-sm text-muted">{changed ? "You have changes that are not saved." : "Everything is saved."}</p>
                  {changed && <button type="button" onClick={undo} disabled={saving} className="btn btn-ghost">Undo</button>}
                  <button type="submit" disabled={saving || uploading || !changed} className="btn btn-primary">{saving ? "Saving…" : "Save changes"}</button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}

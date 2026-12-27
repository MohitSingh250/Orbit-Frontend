import { useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Avatar from "../components/Avatar";
import Field from "../components/ui/Field";
import Page from "../components/ui/Page";
import ReminderSettings from "../components/ReminderSettings";
import { AuthContext } from "../context/AuthContext";
import useProfileForm from "../hooks/useProfileForm";

function Section({ id, title, text, fields = true, children }) {
  return (
    <section id={id} className="grid gap-x-10 gap-y-5 py-8 first:pt-0 border-b border-line last:border-0 md:grid-cols-[240px_minmax(0,1fr)]">
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
      {fields ? <div className="grid gap-5 sm:grid-cols-2">{children}</div> : children}
    </section>
  );
}

export default function Settings() {
  const { user } = useContext(AuthContext);
  const { form, onChange, onPhoto, save, saving, uploading } = useProfileForm(user);
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    // After the app has moved the new page to its top
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const field = (name) => ({ name, value: form[name], onChange });

  const handleSave = (e) => {
    e.preventDefault();
    save();
  };

  return (
    <Page title="Settings" description="Your public profile, your password and your reminders.">
      <form onSubmit={handleSave}>
        <Section title="Profile" text="Other students see this on your profile page.">
          <label className="sm:col-span-2 flex items-center gap-4 w-fit cursor-pointer">
            <Avatar src={form.avatar} className="w-20 h-20 rounded-full object-cover border border-line" />
            <span className="btn btn-secondary">{uploading ? "Uploading…" : "Change photo"}</span>
            <input type="file" accept="image/*" aria-label="Change photo" onChange={onPhoto} disabled={uploading} className="sr-only" />
          </label>
          <Field label="Username" {...field("username")} />
          <Field label="Location" {...field("location")} />
          <Field label="About you" as="textarea" rows={4} placeholder="Your target exam, coaching, or what you enjoy solving" className="sm:col-span-2" {...field("about")} />
          <Field label="Skills" hint="Separate them with commas" placeholder="Mechanics, Organic Chemistry, Calculus" className="sm:col-span-2" {...field("skills")} />
        </Section>
        <Section title="Links" text="A username is enough for GitHub and LinkedIn.">
          <Field label="GitHub" placeholder="username" {...field("github")} />
          <Field label="LinkedIn" placeholder="username" {...field("linkedin")} />
          <Field label="Website" placeholder="https://" className="sm:col-span-2" {...field("website")} />
        </Section>
        <Section title="Password" text="Leave both empty to keep your password.">
          <Field label="Old password" type="password" autoComplete="current-password" {...field("oldPassword")} />
          <Field label="New password" type="password" autoComplete="new-password" hint="8 characters or more" {...field("newPassword")} />
        </Section>
        <div className="sticky bottom-[var(--mobile-nav-h)] md:bottom-0 z-10 flex justify-end py-4 bg-canvas">
          <button type="submit" disabled={saving || uploading} className="btn btn-primary">{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
      <Section id="reminders" title="Reminders" text="What Orbit tells you outside the site. Changes here are saved at once." fields={false}>
        <ReminderSettings />
      </Section>
    </Page>
  );
}

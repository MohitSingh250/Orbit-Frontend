import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BellRing } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import usePush from "../hooks/usePush";
import { errorMessage } from "../utils/errors";
import Switch from "./ui/Switch";

const DEVICE = {
  on: "They show up here even when Orbit is closed.",
  off: "They show up here even when Orbit is closed. Your browser asks you first.",
  blocked: "Your browser blocks notifications from Orbit. Allow them in the site settings beside the address bar, then reload this page.",
  "home-screen": "On an iPhone or iPad, Orbit has to be on the home screen first. Tap Share, then Add to Home Screen, and open Orbit from there.",
  none: "This browser cannot show reminders. Try a current Chrome, Edge, Firefox or Safari.",
};
const KINDS = [
  ["contests", "Contests", "The day before a contest you registered for, in the last hour, and when the results are out."],
  ["daily", "Streak and revision", "Once a day, and only if your streak is about to end or something is waiting for you."],
  ["report", "Weekly report", "On Monday morning, after a week in which you practised."],
  ["replies", "Replies", "When somebody answers you in Discuss."],
];
const HOURS = Array.from({ length: 18 }, (_, i) => i + 6);
const clock = (hour) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

/** Where reminders go and what they are about. Every change is saved at once. */
export default function ReminderSettings() {
  const { user } = useContext(AuthContext);
  const push = usePush();
  const [data, setData] = useState(null); // { settings, emailAvailable }
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(false); // for a click on the link in the confirmation email
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/reminders").then((res) => setData(res.data)).catch(() => setFailed(true));
  }, []);

  const show = (settings) => setData((prev) => ({ ...prev, settings }));
  const change = async (name, value) => {
    const before = data.settings;
    show({ ...before, [name]: value });
    try {
      await api.put("/reminders", { [name]: value });
    } catch (err) {
      show(before);
      toast.error(errorMessage(err, "Could not save this"));
    }
  };
  const run = async (request, done) => {
    setBusy(true);
    try {
      done((await request()).data);
    } catch (err) {
      toast.error(errorMessage(err, "That did not work. Try again."));
    } finally {
      setBusy(false);
    }
  };
  const setEmail = (on) => run(() => api.put("/reminders/email", { on }), (res) => {
    show(res.settings);
    setWaiting(Boolean(res.waiting));
  });
  const sendTest = () => run(() => api.post("/reminders/test"), () => toast.success("Sent. It arrives in a few seconds."));

  if (failed) return <p className="notice">Your reminder settings could not be loaded. Reload the page to try again.</p>;
  if (!data || !push.state) return <div className="skeleton h-[420px]" />;
  const { settings, emailAvailable } = data;
  const anywhere = push.state === "on" || settings.email;
  return (
    <div>
      <h3 className="text-sm text-muted font-semibold">Where</h3>
      <Switch label="On this device" hint={DEVICE[push.state]} checked={push.state === "on"} disabled={push.busy || !["on", "off"].includes(push.state)} onChange={(on) => (on ? push.turnOn() : push.turnOff())}>
        {push.state === "on" && <button type="button" onClick={sendTest} disabled={busy} className="btn btn-sm btn-secondary mt-3"><BellRing size={14} /> Send a test</button>}
      </Switch>
      {emailAvailable && (
        <Switch label="By email" hint={waiting ? `Open the link we sent to ${user.email} to finish.` : `To ${user.email}`} checked={settings.email} disabled={busy} onChange={setEmail} />
      )}
      <h3 className="mt-7 text-sm text-muted font-semibold">What about</h3>
      {KINDS.map(([name, label, hint]) => (
        <Switch key={name} label={label} hint={hint} checked={settings[name]} onChange={(on) => change(name, on)}>
          {name === "daily" && settings.daily && (
            <label className="mt-3 flex items-center gap-3 text-sm text-muted w-fit">
              Remind me at
              <select value={settings.hour} onChange={(e) => change("hour", Number(e.target.value))} className="input !w-[112px]">
                {HOURS.map((hour) => <option key={hour} value={hour}>{clock(hour)}</option>)}
              </select>
            </label>
          )}
        </Switch>
      ))}
      {!anywhere && <p className="mt-3 hint">Nothing is sent until you choose a place above. On the site you always see everything under the bell.</p>}
    </div>
  );
}

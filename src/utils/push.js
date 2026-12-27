import api from "../api";

// Reminders on this device. The browser keeps a subscription, the server keeps its address, and this key remembers
// which student turned it on, because several people can use one browser.
const OWNER = "orbit-push";
const CHANGED = "orbit:push";

const isApplePhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const works = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const subscriptionNow = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription() ?? null;
const bytes = (base64url) => Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const sameKey = (subscription, key) => {
  const used = subscription.options?.applicationServerKey;
  return !used || String(new Uint8Array(used)) === String(key);
};
const tell = () => window.dispatchEvent(new Event(CHANGED));

export const onPushChange = (listener) => {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
};

/** "on", "off", "blocked", "home-screen" (an iPhone that first needs Orbit on its home screen) or "none". */
export async function pushState(userId) {
  if (!works()) return isApplePhone() ? "home-screen" : "none";
  if (Notification.permission === "denied") return "blocked";
  const on = Notification.permission === "granted" && localStorage.getItem(OWNER) === userId && (await subscriptionNow());
  return on ? "on" : "off";
}

/** Call it from a click. Browsers ask only then. Returns false when the student says no. */
export async function turnPushOn(userId) {
  if ((await Notification.requestPermission()) !== "granted") {
    tell();
    return false;
  }
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const key = bytes((await api.get("/reminders")).data.publicKey);
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !sameKey(subscription, key)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api.post("/reminders/devices", { ...subscription.toJSON(), turnedOn: true });
  localStorage.setItem(OWNER, userId);
  tell();
  return true;
}

/** Also part of signing out, so it must not fail: without the subscription nothing arrives any more. */
export async function turnPushOff() {
  if (!localStorage.getItem(OWNER)) return;
  localStorage.removeItem(OWNER);
  try {
    const subscription = await subscriptionNow();
    if (!subscription) return;
    const { endpoint } = subscription;
    await Promise.all([subscription.unsubscribe(), api.delete("/reminders/devices", { data: { endpoint }, timeout: 3000 })]);
  } catch {
    // The server forgets the device when the next reminder cannot be delivered.
  } finally {
    tell();
  }
}

/** On every visit: the server hears that this device is still there. Another student's subscription is dropped. */
export async function refreshPush(userId) {
  if (!works() || !localStorage.getItem(OWNER)) return;
  if (localStorage.getItem(OWNER) !== userId) {
    await turnPushOff();
    return;
  }
  const subscription = await subscriptionNow();
  if (subscription) await api.post("/reminders/devices", subscription.toJSON()).catch(() => {});
}

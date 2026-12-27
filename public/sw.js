// Shows reminders while Orbit is closed. It does nothing else, so the site itself always comes fresh from the server.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {
    // A push without a text still has to show something.
  }
  event.waitUntil(self.registration.showNotification(message.title || "Orbit", {
    body: message.body || "Something new is waiting for you.",
    icon: "/icon-192.png",
    badge: "/badge.png",
    tag: message.tag,
    data: { link: message.link || "/" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only pages of Orbit itself
  const url = new URL(event.notification.data?.link || "/", self.location.origin);
  const target = url.origin === self.location.origin ? url.href : self.location.origin;
  // A page that is open stays as it is, because somebody may be writing in it.
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((tabs) => {
    const tab = tabs.find((t) => t.url === target);
    return tab ? tab.focus() : self.clients.openWindow(target);
  }));
});

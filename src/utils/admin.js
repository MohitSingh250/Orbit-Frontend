import toast from "react-hot-toast";
import api from "../api";
import { istDay } from "./day";
import { errorMessage } from "./errors";

/** Everybody writes numbers the same way in the admin area: whole, with Indian commas. */
export const amount = (value) => Math.round(Number(value) || 0).toLocaleString("en-IN");
export const rupees = (value) => `₹${amount(value)}`;

/** The change against the time before, as { text, up }. Null when there is nothing to compare. */
export function changeOf({ now = 0, before = 0 } = {}) {
  if (!now && !before) return null;
  if (!before) return { text: `+${amount(now)}`, up: true };
  const share = Math.round(((now - before) / before) * 100);
  if (!share) return { text: "Same as before", up: null };
  return { text: `${share > 0 ? "+" : "−"}${amount(Math.abs(share))}%`, up: share > 0 };
}

/** Saves text or a blob as a file on the computer of the admin. */
export function saveFile(content, name, type = "text/csv") {
  const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

/** Gets a list as a CSV file, with the same filters as on the page. Throws an Error with a sentence for the admin. */
export async function downloadCsv(url, params, name) {
  try {
    const { data } = await api.get(url, { params: { ...params, format: "csv" }, responseType: "blob", timeout: 60000 });
    saveFile(data, `orbit-${name}-${istDay()}.csv`);
  } catch (err) {
    // The answer was asked for as a file, so its message has to be read first.
    const text = await err.response?.data?.text?.().catch(() => "");
    let message;
    try {
      message = JSON.parse(text).message;
    } catch { /* not a message of the server */ }
    throw new Error(message || errorMessage(err, "Could not make the file"));
  }
}

export const isAdmin = (user) => Boolean(user?.roles?.includes("admin"));

/** What a line of the activity log is about. */
export const AREAS = {
  users: "Users", posts: "Posts", problems: "Problems", contests: "Contests", store: "Store", money: "Money", announcements: "Announcements", system: "System",
};

/** Puts text into the clipboard and says so. */
export async function copyText(text, done = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error("Could not copy");
  }
}

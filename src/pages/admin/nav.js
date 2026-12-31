import { Activity, BadgeCheck, ChartNoAxesCombined, Coins, CreditCard, FileText, FileUp, Inbox, LayoutDashboard, Megaphone, MessagesSquare, Package, SearchX, ServerCog, Ticket, Trophy, Users } from "lucide-react";

/** The pages of the admin area in groups: [address, name, sign, id of the open work that is counted beside it, name for the small panel]. */
export const GROUPS = [
  ["", [["/admin", "Overview", LayoutDashboard], ["/admin/growth", "Growth", ChartNoAxesCombined]]],
  ["People", [["/admin/users", "Users", Users], ["/admin/posts", "Posts", MessagesSquare], ["/admin/contributions", "Contributions", Inbox, "contributions"], ["/admin/announcements", "Announcements", Megaphone, null, "Announce"]]],
  ["Questions", [["/admin/problems", "Problems", FileText], ["/admin/problems/quality", "Question quality", BadgeCheck, "quality", "Quality"], ["/admin/problems/gaps", "Question gaps", SearchX, null, "Gaps"], ["/admin/problems/import", "Import", FileUp]]],
  ["Contests", [["/admin/contests", "Contests", Trophy, "results"]]],
  ["Store and money", [["/admin/orders", "Orders", Package, "orders"], ["/admin/redeem-codes", "Redeem codes", Ticket, null, "Codes"], ["/admin/payments", "Payments", CreditCard], ["/admin/coins", "OrbitCoins", Coins]]],
  ["System", [["/admin/log", "Activity log", Activity, null, "Log"], ["/admin/system", "System", ServerCog]]],
];
const PAGES = GROUPS.flatMap(([, pages]) => pages);

/** The longest address that fits, so an edit page keeps its section marked. */
export const activePath = (pathname) =>
  PAGES.map(([path]) => path).filter((path) => pathname === path || (path !== "/admin" && pathname.startsWith(`${path}/`))).sort((a, b) => b.length - a.length)[0];

/** Every page by name, for the quick search. */
export const PLACES = [
  ...PAGES.map(([to, label]) => ({ key: to, label, to })),
  ...[["New problem", "/admin/problems/create"], ["New contest", "/admin/contests/create"], ["Add contest problem", "/admin/contests/problems/add"], ["History of OrbitCoins", "/admin/coins/history"], ["Back to the site", "/problems"]].map(([label, to]) => ({ key: to, label, to })),
];

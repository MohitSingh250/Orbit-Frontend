export const NAV_LINKS = [
  { name: "Problems", path: "/problems", also: ["/syllabus", "/practice", "/cards", "/lab", "/quest", "/study-plan", "/list", "/daily", "/revision", "/mistakes", "/groups"] },
  { name: "Contests", path: "/contests", also: ["/contest", "/leaderboard"] },
  { name: "Discuss", path: "/discuss" },
  { name: "Store", path: "/store", also: ["/earn", "/orders", "/points"] },
];

export const isActiveLink = ({ path, also = [] }, pathname) => [path, ...also].some((p) => pathname === p || pathname.startsWith(`${p}/`));

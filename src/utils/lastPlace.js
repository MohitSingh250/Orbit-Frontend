// A question has no main menu, so its bar leads back to the place it was opened from, with the same filters.
const KEY = "orbit-last-place";
// A name with "/" at the end stands for the pages below it.
const PLACES = {
  "/": "Home", "/problems": "Problems", "/syllabus": "Syllabus", "/syllabus/": "Chapter", "/list/": "List", "/revision": "Revision", "/mistakes": "Mistakes",
  "/notebook": "Notebook", "/practice/": "Practice set", "/contest/": "Contest", "/points": "Points", "/admin/problems": "Admin",
};
const nameOf = (pathname) => PLACES[pathname] || PLACES[`/${pathname.split("/")[1]}/`];

export function rememberPlace({ pathname, search }) {
  if (nameOf(pathname)) sessionStorage.setItem(KEY, pathname + search);
}

export function lastPlace() {
  const to = sessionStorage.getItem(KEY) || "/problems";
  return { to, label: nameOf(to.split("?")[0]) || "Problems" };
}

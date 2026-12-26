import { useEffect } from "react";

const HOME = document.title;
const open = []; // Titles of everything on the screen; the newest one is in the tab
const show = () => {
  document.title = open.length ? `${open.at(-1).title} · Orbit` : HOME;
};

/** The name in the browser tab and history. Leaving the page puts the site's own title back. */
export default function usePageTitle(title) {
  useEffect(() => {
    if (typeof title !== "string" || !title) return undefined;
    const entry = { title };
    open.push(entry);
    show();
    return () => {
      open.splice(open.indexOf(entry), 1);
      show();
    };
  }, [title]);
}

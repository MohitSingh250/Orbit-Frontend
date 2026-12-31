import { Beaker, BookOpenCheck, CircleX, GraduationCap, ListChecks, Map, NotebookPen, RotateCcw, SquareLibrary, Users, WalletCards } from "lucide-react";

// The practice pages, for the side panel and the menu of phones: [address, name, icon]
export const PAGES = [
  ["/problems", "Library", SquareLibrary],
  ["/practice", "Practice sets", ListChecks],
  ["/syllabus", "Syllabus", BookOpenCheck],
  ["/study-plan", "Study plans", GraduationCap],
  ["/revision", "Revision", RotateCcw],
  ["/lab", "Experiments", Beaker],
  ["/quest", "Quests", Map],
];
export const MORE = [
  ["/cards", "Formula cards", WalletCards],
  ["/mistakes", "Mistake log", CircleX],
  ["/notebook", "Notebook", NotebookPen],
  ["/groups", "Study groups", Users],
];
// These names are too wide below a sign.
export const SHORT = { "/practice": "Practice", "/cards": "Formulas", "/mistakes": "Mistakes", "/groups": "Groups" };
export const isOpenPage = (to, pathname) => pathname === to || pathname.startsWith(`${to}/`);

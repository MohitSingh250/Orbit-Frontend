import { NotebookPen } from "lucide-react";
import { subjectStyle } from "../../utils/subjects";

/** The colour and the icon of a subject. Notes without one are "All notes". */
export const look = (subject) => (subject ? subjectStyle(subject) : { color: "var(--brand-text)", Icon: NotebookPen });

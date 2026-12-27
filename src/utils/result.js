import { CheckCircle2, CircleSlash, MinusCircle, XCircle } from "lucide-react";

/** How a question of a finished paper went. `mark` is the look of its bubble on the marked answer sheet. */
export const KINDS = {
  correct: { label: "Correct", Icon: CheckCircle2, color: "text-success", mark: "bg-success border-success text-canvas" },
  partial: { label: "Partly correct", Icon: CircleSlash, color: "text-medium", mark: "bg-medium/15 border-medium text-medium" },
  wrong: { label: "Wrong", Icon: XCircle, color: "text-danger", mark: "bg-danger/12 border-danger/70 text-danger" },
  skipped: { label: "Skipped", Icon: MinusCircle, color: "text-faint", mark: "border-line text-muted" },
};
export const kindOf = (q) => (q.correct ? "correct" : !q.answer ? "skipped" : q.marks > 0 ? "partial" : "wrong");
export const accuracyText = ({ correct, attempted }) => (attempted ? `${Math.round((correct / attempted) * 100)}%` : "–");

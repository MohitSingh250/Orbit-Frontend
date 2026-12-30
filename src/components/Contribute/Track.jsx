import { Check, X } from "lucide-react";
import { STATUS } from "../../utils/contributions";

/** The way of a contribution: sent, read by an admin, and paid with coins. */
export default function Track({ status }) {
  const [, , done] = STATUS[status] || STATUS.pending;
  const lost = status === "rejected";
  return (
    <span aria-hidden="true" className="idea-track" data-status={status}>
      {["Sent", "Read", "Coins"].map((step, i) => (
        <span key={step} data-done={i < done || undefined}><i>{i < done && (lost && i === done - 1 ? <X size={11} strokeWidth={3.5} /> : <Check size={11} strokeWidth={3.5} />)}</i>{step}</span>
      ))}
    </span>
  );
}

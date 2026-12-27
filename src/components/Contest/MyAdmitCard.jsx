import { useContext } from "react";
import AdmitCard from "./AdmitCard";
import { AuthContext } from "../../context/AuthContext";
import { formatDuration } from "../../utils/day";
import { plural } from "../../utils/format";

/** The admit card of a registered student, with their name. */
export default function MyAdmitCard({ contest }) {
  const { user } = useContext(AuthContext);
  return (
    <AdmitCard contest={contest} stamp={contest.me.submittedAt ? "Submitted" : "Registered"}>
      <span className="mt-3 block text-[13px] text-faint">Admit card of</span>
      <span className="block pr-2 text-lg font-semibold leading-snug break-words">{user?.username}</span>
      <span className="mt-auto pt-4 block text-[13px] text-muted">{[formatDuration(contest.closesAt - contest.startsAt), contest.questionCount > 0 && plural(contest.questionCount, "question")].filter(Boolean).join(", ")}</span>
    </AdmitCard>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Target, Trash2, XCircle } from "lucide-react";
import api from "../../api";
import Modal from "../ui/Modal";
import OrbitRing from "../ui/OrbitRing";
import Skeleton from "../ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural, timeAgo } from "../../utils/format";

const SHOWN = 3; // Sets on the shelf itself, the others are behind "All sets"
const QUICK = 10; // Questions in a set that needs no choices
/** `mistakes` is how many are not solved yet, when that is known, and `fresh` a student who has not answered anything. */
const quickSets = (mistakes, fresh) => [
  fresh ? [Target, "Where to start", `${QUICK} questions from the first chapters`, { weak: true }] : [Target, "My weak chapters", `${QUICK} questions with the most marks to gain`, { weak: true }],
  mistakes === 0 ? [XCircle, "My mistakes", "None are waiting. A wrong answer comes here.", null]
    : [XCircle, "My mistakes", `${plural(Number.isFinite(mistakes) ? Math.min(QUICK, mistakes) : QUICK, "question")} you have not solved since`, { source: "mistakes" }],
];

/** A finished set shows what was right, one that is still open how far it is. */
function SetRing({ set: { finishedAt, correct, answered, skipped, total } }) {
  const share = (finishedAt ? correct : answered + skipped) / total;
  return (
    <OrbitRing value={share} size={38} stroke={3} color={finishedAt ? "var(--color-success)" : undefined} label={`${Math.round(share * 100)}% ${finishedAt ? "right" : "done"}`}>
      <span className="text-[13px] font-semibold tabular-nums">{finishedAt ? correct : answered + skipped}</span>
    </OrbitRing>
  );
}
const standing = ({ finishedAt, correct, answered, skipped, total }) => (finishedAt ? `${correct} of ${total} right` : <b className="font-semibold text-brand-text">Go on, {answered + skipped} of {total}</b>);

/** One set. A `short` one leaves out what comes after the subject or the chapter. */
function SetLink({ set, short, className = "" }) {
  return (
    <Link to={`/practice/${set._id}`} title={set.title} className={className}>
      <SetRing set={set} />
      <span className="flex-1 min-w-0">
        <span className="block text-[14.5px] font-medium truncate">{short ? set.title.split(":")[0] : set.title}</span>
        <span className="block text-[13px] text-faint truncate">{standing(set)}{!short && `, ${timeAgo(set.createdAt)}`}</span>
      </span>
    </Link>
  );
}

/** The last sets of a student on the shelf, and all of them in a window. */
function MySets() {
  const { data: sets, error, setData } = useLoaded("/practice-sets");
  const [open, setOpen] = useState(false);
  const remove = async (set) => {
    if (!(await confirmAction({ title: `Delete "${set.title}"?`, text: "Your answers stay in your progress. Only this set goes away.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/practice-sets/${set._id}`);
      setData((list) => list.filter((s) => s._id !== set._id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this set"));
    }
  };
  if (error) return <p role="alert" className="practice-note !text-danger">{error}</p>;
  if (!sets) return Array.from({ length: SHOWN }, (_, i) => <span key={i} className="practice-set"><Skeleton className="w-[38px] h-[38px] !rounded-full" /><span className="flex-1"><Skeleton className="h-3.5 w-4/5" /><Skeleton className="mt-2 h-3 w-1/2" /></span></span>);
  if (!sets.length) return <p className="practice-note">Your sets show up here, so you can stop in the middle and go on later.</p>;
  // Open sets first: they are the ones to go on with.
  const shown = [...sets].sort((a, b) => Boolean(a.finishedAt) - Boolean(b.finishedAt)).slice(0, SHOWN);
  return (
    <>
      {shown.map((set) => <SetLink key={set._id} set={set} short className="practice-set" />)}
      <button type="button" onClick={() => setOpen(true)} className="practice-all">All sets</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Your sets" bodyClassName="p-3">
        <ul className="rows">
          {sets.map((set) => (
            <li key={set._id} className="group flex items-center pr-1.5">
              <SetLink set={set} className="flex-1 min-w-0 flex items-center gap-3 pl-2.5 py-2" />
              <button type="button" onClick={() => remove(set)} title="Delete set" aria-label={`Delete ${set.title}`} className="icon-btn !w-8 !h-8 hover:!text-danger desk:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}

/** One line under the hourglass: two sets that need no choices, and the last sets of the student. */
export default function SetShelf({ signedIn, mistakes, fresh, disabled, onStart }) {
  return (
    <section aria-label="Sets to start at once" data-short={!signedIn || undefined} className="practice-shelf">
      {quickSets(mistakes, fresh).map(([Icon, title, text, choices]) => (
        <button key={title} type="button" disabled={disabled || !choices} onClick={() => onStart(choices)} className="practice-quick">
          <Icon size={20} aria-hidden="true" className="shrink-0 text-brand-text" />
          <span className="min-w-0"><span className="block text-[15px] font-semibold leading-snug">{title}</span><span className="block text-[13px] leading-snug text-muted text-pretty">{text}</span></span>
        </button>
      ))}
      {signedIn && <MySets />}
    </section>
  );
}

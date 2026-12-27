import useNow from "../../hooks/useNow";
import CountdownTimer from "../CountdownTimer";
import OrbitRing from "../ui/OrbitRing";

const LAST_MINUTES = 5 * 60000;

/** The time that is left of a paper. The ring gets empty with it (`length` is the whole time), and the last five minutes are red. */
export default function ExamClock({ endsAt, length }) {
  const left = endsAt - useNow();
  const late = left < LAST_MINUTES;
  return (
    <div aria-label="Time left" className={`flex items-center gap-2.5 h-9 px-3 rounded-[10px] font-semibold ${late ? "bg-danger/12 text-danger" : "bg-fill"}`}>
      {length > 0 && <OrbitRing value={left / length} size={20} stroke={2} color={late ? "var(--color-error)" : undefined} label="Time left" />}
      <CountdownTimer target={endsAt} />
    </div>
  );
}

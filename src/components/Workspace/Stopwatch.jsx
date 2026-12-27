import { useEffect, useState } from "react";
import useNow from "../../hooks/useNow";
import Digits from "../ui/Digits";

/**
 * Time spent on this problem, with a planet that goes round once a minute. It stands still when `running` is false.
 * A click hides the time for students who find it distracting.
 */
export default function Stopwatch({ since, running = true }) {
  const now = useNow();
  const [stoppedAt, setStoppedAt] = useState(null);
  useEffect(() => setStoppedAt(running ? null : Date.now()), [running]);
  const [hidden, setHidden] = useState(() => localStorage.getItem("orbit-hide-timer") === "1");
  const total = Math.max(0, Math.floor(((stoppedAt ?? now) - since) / 1000));
  const hours = Math.floor(total / 3600);

  const toggle = () => {
    localStorage.setItem("orbit-hide-timer", hidden ? "0" : "1");
    setHidden(!hidden);
  };

  const action = hidden ? "Show the timer" : "Hide the timer";
  return (
    <button type="button" onClick={toggle} title={action} aria-label={hidden ? action : undefined} className="btn btn-ghost btn-sm">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
        {!hidden && <circle cx="9" cy="2.5" r="2.5" fill="var(--brand-orange)" className="origin-[9px_9px] transition-transform duration-1000 ease-linear" style={{ transform: `rotate(${total * 6}deg)` }} />}
      </svg>
      {!hidden && <span>{hours > 0 && `${hours}:`}<Digits>{Math.floor((total % 3600) / 60)}</Digits>:<Digits>{total % 60}</Digits></span>}
    </button>
  );
}

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import useNow from "../../hooks/useNow";
import Digits from "../ui/Digits";

/** Time spent on this problem. It stands still when `running` is false. A click hides it for students who find it distracting. */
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

  return (
    <button type="button" onClick={toggle} title={hidden ? "Show the timer" : "Hide the timer"} className="btn btn-ghost btn-sm -mr-3">
      <Timer size={15} /> {hidden ? "Show timer" : <span>{hours > 0 && `${hours}:`}<Digits>{Math.floor((total % 3600) / 60)}</Digits>:<Digits>{total % 60}</Digits></span>}
    </button>
  );
}

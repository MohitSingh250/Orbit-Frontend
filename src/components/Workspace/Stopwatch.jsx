import { useState } from "react";
import { Timer } from "lucide-react";
import useNow from "../../hooks/useNow";

const pad = (n) => String(n).padStart(2, "0");

/** Time spent on this problem. A click hides it for students who find it distracting. */
export default function Stopwatch({ since }) {
  const now = useNow();
  const [hidden, setHidden] = useState(() => localStorage.getItem("orbit-hide-timer") === "1");
  const total = Math.max(0, Math.floor((now - since) / 1000));
  const text = `${total >= 3600 ? `${Math.floor(total / 3600)}:` : ""}${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;

  const toggle = () => {
    localStorage.setItem("orbit-hide-timer", hidden ? "0" : "1");
    setHidden(!hidden);
  };

  return (
    <button onClick={toggle} title={hidden ? "Show the timer" : "Hide the timer"} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] tabular-nums">
      <Timer size={14} /> {hidden ? "Show timer" : text}
    </button>
  );
}

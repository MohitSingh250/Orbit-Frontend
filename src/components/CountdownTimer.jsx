import { useEffect, useState } from "react";
import Digits from "./ui/Digits";

/** Time left until `target` (milliseconds), as "2d 04:12:33". */
export default function CountdownTimer({ target, className = "" }) {
  const [left, setLeft] = useState(target - Date.now());

  useEffect(() => {
    setLeft(target - Date.now());
    const timer = setInterval(() => setLeft(target - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [target]);

  const seconds = Math.max(0, Math.floor(left / 1000));
  const days = Math.floor(seconds / 86400);
  return (
    <span role="timer" className={`whitespace-nowrap ${className}`}>
      {days > 0 && `${days}d `}
      <Digits>{Math.floor((seconds % 86400) / 3600)}</Digits>:<Digits>{Math.floor((seconds % 3600) / 60)}</Digits>:<Digits>{seconds % 60}</Digits>
    </span>
  );
}

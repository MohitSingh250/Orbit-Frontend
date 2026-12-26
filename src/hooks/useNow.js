import { useEffect, useState } from "react";

/** The current time, refreshed every second, so a page changes by itself when a contest starts or ends. */
export default function useNow() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return now;
}

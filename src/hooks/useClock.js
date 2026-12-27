import { useEffect, useState } from "react";
import useNow from "./useNow";

const KEY = "orbit-clock";
const DEFAULT = { mode: "stopwatch", minutes: 3, hidden: false };
export const MOST_MINUTES = 180;

const read = () => {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return DEFAULT;
  }
};
const stopped = (run) => (run.from === null ? run : { ...run, spent: run.spent + Math.max(0, Date.now() - run.from), from: null });

/**
 * The clock of a question: a stopwatch that counts up, or a timer that counts down from the chosen minutes. The choice stays
 * for the next questions. It starts at the moment `since`, and stands still once `running` is false.
 */
export default function useClock(since, running) {
  const now = useNow();
  const [choice, setChoice] = useState(read);
  const [run, setRun] = useState({ spent: 0, from: since, extra: 0 }); // The time before the last start, the last start, and time added to a timer
  const { mode, minutes, hidden } = choice;

  useEffect(() => setRun({ spent: 0, from: since, extra: 0 }), [since]);
  useEffect(() => {
    if (!running) setRun(stopped);
  }, [running]);

  const total = minutes * 60000 + run.extra;
  const passed = run.spent + (run.from === null ? 0 : Math.max(0, now - run.from));
  const over = mode === "timer" && passed >= total;
  useEffect(() => {
    if (over) setRun(stopped);
  }, [over]);

  const choose = (change) => {
    const next = { ...choice, ...change };
    setChoice(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Then the choice holds for this page only.
    }
  };
  return {
    mode, minutes, hidden, over,
    going: run.from !== null && !over,
    time: mode === "timer" ? Math.max(0, total - passed) : passed,
    share: mode === "timer" ? Math.max(0, 1 - passed / total) : passed / 60000,
    start: (change) => {
      choose(change);
      setRun({ spent: 0, from: Date.now(), extra: 0 });
    },
    pause: () => setRun(stopped),
    goOn: () => setRun((r) => ({ ...r, from: Date.now() })),
    reset: () => setRun({ spent: 0, from: null, extra: 0 }),
    addMinute: () => setRun((r) => ({ ...r, extra: r.extra + 60000, ...(over && { spent: total, from: Date.now() }) })),
    hide: (value) => choose({ hidden: value }),
  };
}

import { useEffect, useState } from "react";
import { timeLeft } from "../../utils/day";
import { weekGone } from "./groups";
import Track from "./Track";

/** The time now, looked at once a minute. */
function useMinute() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** The race of one group with its numbers in the corners. `onOver` is called when the week ends while the page is open. */
export default function Race({ group, home, near, onNear, onOver }) {
  const now = useMinute();
  const { members, weeklyGoal, endsAt, lastWinners, lastBest } = group;
  const left = Math.max(0, new Date(endsAt) - now);
  const over = left === 0;
  useEffect(() => {
    if (over) onOver();
  }, [over, onOver]);
  const together = members.reduce((sum, m) => sum + m.solved, 0);
  const winners = lastWinners.length > 3 ? `${lastWinners.slice(0, 2).join(", ")} and ${lastWinners.length - 2} more` : lastWinners.join(", ");
  return (
    <section aria-label="The race of this week" className="gr-scene">
      <Track home={home} members={members} goal={weeklyGoal} time={weekGone(endsAt, now)} near={near} onNear={onNear} texts={`${group._id} ${winners} ${together}`} />
      {lastWinners.length > 0 && (
        <p className="gr-corner gr-last" title={lastWinners.join(", ")}><img src="/medals/place-1.webp" alt="" width="52" height="52" /><span>Last week<b>{winners}</b>{lastBest} solved</span></p>
      )}
      <p className="gr-corner gr-left"><b>{timeLeft(left)}</b>left until Monday</p>
      <p className="gr-corner gr-sum"><b>{together.toLocaleString("en-IN")}</b>solved together</p>
      <p className="gr-corner gr-goal"><b>{weeklyGoal}</b>new {weeklyGoal === 1 ? "problem" : "problems"} each, once round the planet</p>
    </section>
  );
}

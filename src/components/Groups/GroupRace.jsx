import { Check } from "lucide-react";
import { useEffect, useState } from "react";

const LANES = 5;
const OUTER = 174;
const GAP = 25;
const HALF = 200;

/** The members on the track: the first ones, and always the student. */
const onTrack = (members) => {
  const first = members.slice(0, LANES);
  const me = members.find((m) => m.me);
  return !me || first.includes(me) ? first : [...first.slice(0, -1), me];
};

/**
 * The week of a study group as a race: every member has an orbit, and one time round is the weekly goal.
 * `near` is the member that is pointed at on the page. Without names it is only a picture.
 */
export default function GroupRace({ members, goal, near, onNear, className = "", children }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`race ${className}`}>
      <svg viewBox={`${-HALF} ${-HALF} ${2 * HALF} ${2 * HALF}`} fill="none" aria-hidden="true" className="absolute inset-0">
        <path d={`M0 ${-OUTER - 16}V${-OUTER + (LANES - 1) * GAP + 14}`} stroke="var(--text-tertiary)" strokeWidth="2" strokeDasharray="3 4" />
        {onTrack(members).map(({ _id, solved, me }, i) => {
          const share = started ? Math.min(1, solved / goal) : 0;
          const colour = solved >= goal ? "var(--color-success)" : me ? "var(--brand-orange)" : "var(--text-tertiary)";
          return (
            <g key={_id} opacity={near && near !== _id ? 0.35 : 1} className="transition-opacity">
              <circle r={OUTER - i * GAP} stroke="var(--border-primary)" strokeWidth="1.5" />
              <circle r={OUTER - i * GAP} pathLength="100" stroke={colour} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${share * 100} 101`} opacity={share ? 1 : 0} transform="rotate(-90)" className="race-way" />
            </g>
          );
        })}
      </svg>
      {onTrack(members).map(({ _id, username = "", avatar, solved, me }, i) => {
        const done = solved >= goal;
        const turn = started ? Math.min(1, solved / goal) * 360 : 0;
        return (
          <span key={_id} className="race-lane" style={{ transform: `rotate(${turn}deg)`, opacity: near && near !== _id ? 0.35 : 1 }}>
            <span className="race-runner" style={{ top: `${((HALF - OUTER + i * GAP) / (2 * HALF)) * 100}%` }}>
              <span
                title={username && `${username}: ${solved} of ${goal}`} onPointerEnter={() => onNear?.(_id)} onPointerLeave={() => onNear?.(null)}
                className="race-token" data-me={me || undefined} data-done={done || undefined} style={{ transform: `rotate(${-turn}deg)`, backgroundImage: avatar && !done ? `url(${JSON.stringify(avatar)})` : undefined }}
              >
                {done ? <Check size={13} strokeWidth={3.5} /> : !avatar && username.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase()}
              </span>
            </span>
          </span>
        );
      })}
      <div className="absolute inset-0 m-auto w-[30%] h-[30%] flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

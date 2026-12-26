import Digits from "../ui/Digits";

/** Time left until `target`, as one tile per unit. Days are only there when they are needed. */
export default function BigCountdown({ target, now }) {
  const left = Math.max(0, Math.floor((target - now) / 1000));
  const units = [["days", Math.floor(left / 86400)], ["hours", Math.floor((left % 86400) / 3600)], ["minutes", Math.floor((left % 3600) / 60)], ["seconds", left % 60]];
  return (
    <span role="timer" className="flex gap-2">
      {units.slice(units[0][1] ? 0 : 1).map(([name, value]) => (
        <span key={name} className="w-[72px] sm:w-[82px] pt-3 pb-2.5 rounded-xl border border-line bg-surface text-center">
          <span className="block text-[30px] sm:text-[36px] leading-none font-semibold tracking-[-0.02em]"><Digits>{value}</Digits></span>
          <span className="mt-2 block text-[13px] leading-none text-muted">{name}</span>
        </span>
      ))}
    </span>
  );
}

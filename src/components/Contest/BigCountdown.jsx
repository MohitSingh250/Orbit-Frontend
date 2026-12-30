import { Fragment } from "react";
import Digits from "../ui/Digits";

/** Time left until `target`. Days are only there when they are needed. `open` shows large digits in a row, else every unit has a tile. */
export default function BigCountdown({ target, now, open }) {
  const left = Math.max(0, Math.floor((target - now) / 1000));
  const units = [["days", Math.floor(left / 86400)], ["hours", Math.floor((left % 86400) / 3600)], ["minutes", Math.floor((left % 3600) / 60)], ["seconds", left % 60]];
  const shown = units.slice(units[0][1] ? 0 : 1);
  if (open) {
    return (
      <span role="timer" className="flex items-start gap-2 sm:gap-3.5">
        {shown.map(([name, value], i) => (
          <Fragment key={name}>
            {i > 0 && <span aria-hidden="true" className="text-[32px] sm:text-[46px] sm:@max-[410px]:text-[36px] leading-[1.05] font-light text-faint">:</span>}
            <span>
              <span className={`block whitespace-nowrap text-[42px] sm:text-[60px] sm:@max-[410px]:text-[47px] leading-none font-semibold tracking-[-0.03em] ${name === "seconds" ? "text-brand" : ""}`}><Digits>{value}</Digits></span>
              <span className="mt-2 block text-[13px] leading-none text-muted">{name}</span>
            </span>
          </Fragment>
        ))}
      </span>
    );
  }
  return (
    <span role="timer" className="flex gap-2">
      {shown.map(([name, value]) => (
        <span key={name} className="w-[72px] sm:w-[82px] pt-3 pb-2.5 rounded-xl border border-line bg-surface text-center">
          <span className="block text-[30px] sm:text-[36px] leading-none font-semibold tracking-[-0.02em]"><Digits>{value}</Digits></span>
          <span className="mt-2 block text-[13px] leading-none text-muted">{name}</span>
        </span>
      ))}
    </span>
  );
}

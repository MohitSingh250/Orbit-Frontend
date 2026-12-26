import { Link } from "react-router-dom";
import Avatar from "../Avatar";
import RankMark from "./RankMark";

const PLACES = [
  { order: "order-2", size: "w-[68px] h-[68px]", ring: "border-medium", step: "h-14", delay: "240ms" },
  { order: "order-1", size: "w-[54px] h-[54px]", ring: "border-muted", step: "h-9", delay: "120ms" },
  { order: "order-3", size: "w-[54px] h-[54px]", ring: "border-brand/70", step: "h-6", delay: "0ms" },
];

/** The first three of the global ranking. The steps grow, third place first. */
export default function Podium({ users, className = "" }) {
  return (
    <ol className={`grid grid-cols-3 items-end gap-2 ${className}`}>
      {users.slice(0, 3).map((user, i) => {
        const { order, size, ring, step, delay } = PLACES[i];
        return (
          <li key={user.userId} className={`${order} min-w-0`}>
            <Link to={`/profile/${user.userId}`} className="group flex flex-col items-center text-center">
              <span className="relative mb-3.5 transition-transform duration-300 group-hover:-translate-y-1">
                <Avatar src={user.avatar} alt="" className={`${size} rounded-full object-cover border-2 ${ring}`} />
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-surface"><RankMark rank={user.rank} /></span>
              </span>
              <span className="block w-full truncate text-sm font-semibold group-hover:text-brand-text transition-colors">{user.name}</span>
              <span className="text-[13px] text-muted tabular-nums">{user.rating}</span>
              <span aria-hidden="true" style={{ animationDelay: delay }} className={`mt-2.5 w-full rounded-t-lg bg-fill origin-bottom animate-[grow-up_0.5s_var(--ease)_backwards] ${step}`} />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

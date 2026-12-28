import { Link } from "react-router-dom";
import Avatar from "../Avatar";
import RankMark from "./RankMark";

const PLACES = [
  { place: "order-2", size: "w-[72px] h-[72px]", ring: "border-medium", delay: "80ms" },
  { place: "order-1 pt-9", size: "w-14 h-14", ring: "border-muted", delay: "220ms" },
  { place: "order-3 pt-9", size: "w-14 h-14", ring: "border-brand/70", delay: "320ms" },
];

/** The first three of a ranking on one orbit, the best at its highest point. */
export default function Podium({ users, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 146" preserveAspectRatio="none" fill="none" aria-hidden="true" className="podium-orbit">
        <path d="M0 146A50 110 0 0 1 100 146" />
        <path d="M14 146A36 74 0 0 1 86 146" />
      </svg>
      <ol className="relative grid grid-cols-3 gap-2">
        {users.slice(0, 3).map((user, i) => {
          const { place, size, ring, delay } = PLACES[i];
          return (
            <li key={user.userId} style={{ animationDelay: delay }} className={`${place} min-w-0 animate-[appear_0.5s_var(--ease)_backwards]`}>
              <Link to={`/profile/${user.userId}`} className="group flex flex-col items-center text-center">
                <span className="relative mb-3.5 transition-transform duration-300 group-hover:-translate-y-1">
                  <Avatar src={user.avatar} alt="" className={`${size} rounded-full object-cover border-2 bg-surface ${ring}`} />
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-surface"><RankMark rank={user.rank} /></span>
                </span>
                <span className="block w-full truncate text-sm font-semibold group-hover:text-brand-text transition-colors">{user.name}</span>
                <span className="text-[13px] text-muted">{user.rating}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

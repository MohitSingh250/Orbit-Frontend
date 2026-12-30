import Skeleton from "../ui/Skeleton";

/** The place of the switch while the groups are on their way. */
export const SwitchSkeleton = () => (
  <div className="gr-switch" aria-hidden="true">
    <div className="gr-switch-wait">
      {[0, 1].map((i) => <span key={i}><Skeleton className="w-8 h-8 !rounded-full" /><span><Skeleton className="h-3.5 w-28 mb-2" /><Skeleton className="h-3 w-20" /></span></span>)}
    </div>
  </div>
);

/** The race and the standings while they are on their way. `rows` is the number of members, when it is known. */
export default function GroupSkeleton({ home, rows = 5 }) {
  return (
    <div className="gr-main" role="status">
      <span className="sr-only">Loading</span>
      <div className="gr-scene">
        <div className="gr-track">
          <img src="/space/groups-ring-dark.webp" alt="" className="gr-layer" />
          {home ? <img src={`/space/groups-home-${home}.webp`} alt="" className="gr-home" style={{ left: "50%", top: "36.5%", width: "21.7%" }} /> : <Skeleton className="gr-home gr-home-wait" />}
        </div>
      </div>
      <div className="gr-side">
        <div className="gr-board">
          <h2>This week</h2>
          <ul className="gr-list">
            {Array.from({ length: Math.min(rows, 7) }, (_, i) => (
              <li key={i} className="gr-row"><Skeleton className="w-3 h-3 ml-1" /><Skeleton className="w-7 h-7 !rounded-full" /><Skeleton className={`h-3.5 ${["w-24", "w-32", "w-20"][i % 3]}`} /><Skeleton className="h-4 w-7 ml-auto" /></li>
            ))}
          </ul>
          <div className="gr-invite"><p><Skeleton className="h-4 w-52" /></p><Skeleton className="h-10 flex-1 !rounded-[10px]" /><Skeleton className="h-10 flex-1 !rounded-[10px]" /></div>
        </div>
      </div>
    </div>
  );
}

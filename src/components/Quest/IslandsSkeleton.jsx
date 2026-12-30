import BackLink from "../ui/BackLink";
import Skeleton from "../ui/Skeleton";
import { Sky } from "./Islands";
import "./islands.css";

const LINES = ["w-2/5", "w-1/4", "w-1/3", "w-1/2", "w-2/5", "w-1/4", "w-1/3"];

/** The page of a quest while it is loading: the lines of the list, and the shape of an island. */
export default function IslandsSkeleton({ back }) {
  return (
    <main className="qs">
      <div className="qs-page">
        <div className="qs-words">
          <BackLink to={back} className="">All quests</BackLink>
          <div role="status">
            <span className="sr-only">Loading</span>
            <div className="qs-head">
              <span className="qs-world"><Skeleton className="h-[84%] aspect-square mx-auto translate-y-[9%] !rounded-full" /></span>
              <div className="flex-1"><Skeleton className="h-8 w-4/5" /><Skeleton className="mt-3.5 h-4 w-3/5" /></div>
            </div>
            <div className="qs-tabs">{[1, 2, 3, 4].map((i) => <span key={i} className="qs-tab"><Skeleton className="h-[54px] w-4/5 !rounded-xl" /><Skeleton className="mt-3 mb-4 h-3 w-3/5" /></span>)}</div>
            <Skeleton className="mt-7 h-5 w-1/2" />
            <div className="mt-6 space-y-[19px]">{LINES.map((width, i) => <Skeleton key={i} className={`h-3.5 ml-7 ${width}`} />)}</div>
          </div>
        </div>
        <div className="qs-scene">
          <div className="qs-view">
            <Sky />
            <svg viewBox="100 170 760 640" aria-hidden="true" className="qs-ghost">
              <path d="M112 474C112 390 270 330 486 330S860 390 860 474C858 520 830 556 800 590L700 640 610 720 520 790 470 800 400 744 300 690 180 600C140 570 114 530 112 474Z" />
              <path d="M176 490C230 590 360 628 480 628S740 596 796 500" />
            </svg>
          </div>
        </div>
      </div>
    </main>
  );
}

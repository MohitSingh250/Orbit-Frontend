import Page from "../ui/Page";
import Skeleton from "../ui/Skeleton";
import { bookStyle } from "./look";
import Solid, { Moon } from "./Solid";
import "./lists.css";

const WAITING = [84, 58, 66, 50, 62];
const ROWS = ["w-3/5", "w-2/5", "w-1/2", "w-3/4", "w-2/5"];

/** The words on the left, the books on the right, and the board below both. `children` stand under it. */
export default function Frame({ words, shelf, children }) {
  return (
    <Page width="wide" className="!pt-5 md:!pt-7">
      <div className="ls-page">
        <div className="ls-top">
          {words}
          {shelf}
          <div aria-hidden="true" className="ls-board" />
        </div>
        {children}
      </div>
    </Page>
  );
}

/** One open book without a name, for a list that cannot be shown yet. It has the look of the real one. */
export const LoneBook = ({ id }) => (
  <div aria-hidden="true" className="ls-stand">
    <div className="ls-shelf">
      <span data-open className="ls-book" style={bookStyle(id, 14)}><Solid id={id} /></span>
      <Moon />
    </div>
  </div>
);

export function ListsSkeleton() {
  return (
    <Frame
      words={(
        <div role="status" className="ls-words">
          <span className="sr-only">Loading</span>
          <div className="ls-name"><Skeleton className="h-[33px] sm:h-10 w-56 max-w-full" /><Skeleton className="mt-3.5 h-4 w-64 max-w-full" /><Skeleton className="mt-3 h-3.5 w-36" /></div>
          <div className="flex items-center gap-3.5"><Skeleton className="w-14 h-14 !rounded-full" /><Skeleton className="h-4 w-40" /></div>
          <div className="flex gap-2"><Skeleton className="h-[42px] w-[121px] !rounded-[10px]" /><Skeleton className="h-[42px] w-[86px] !rounded-[10px]" /></div>
        </div>
      )}
      shelf={(
        <div aria-hidden="true" className="ls-stand">
          <div className="ls-shelf">
            {WAITING.map((width, i) => <span key={width} className="ls-waiting" style={{ width: i ? width : 226, height: [304, 292, 300, 286, 296][i] }} />)}
            <Moon />
          </div>
        </div>
      )}
    >
      <div aria-hidden="true">
        <div className="ls-tools">
          <h2 className="text-lg">Contents</h2>
          <div className="ls-filters"><Skeleton className="h-10 w-64 max-w-full" /><div className="ls-search"><Skeleton className="h-10 flex-1" /></div></div>
        </div>
        <div className="ls-columns">
          {[0, 1].map((n) => (
            <div key={n} className="ls-part">
              <div className="h-[34px] flex items-center"><Skeleton className="h-4 w-28" /></div>
              {ROWS.map((width, i) => <div key={i} className="ls-line"><Skeleton className="w-[17px] h-[17px] !rounded-full shrink-0" /><Skeleton className={`h-3.5 ${width}`} /></div>)}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

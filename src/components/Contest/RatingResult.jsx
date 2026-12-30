import { RATING_AFTER, clockTime } from "../../utils/contest";
import { article, levelOf, points } from "../../utils/rating";
import Change from "../Rating/Change";
import LevelBar from "../Rating/LevelBar";
import LevelMark from "../Rating/LevelMark";
import Count from "../ui/Count";

/** What a paper did to the contest rating, or will probably do until the ratings are final. A virtual paper only gets the rating it fits. */
export default function RatingResult({ result }) {
  const { rating, virtual, performance, contest, rank, myRating } = result;
  if (virtual) {
    if (!performance) return null;
    return (
      <section className="card p-5 sm:p-6 flex flex-col">
        <h2 className="min-h-8 flex items-center text-lg">As a rating</h2>
        <div className="my-auto pt-4 flex items-center gap-5">
          <LevelMark rating={performance} size={76} />
          <div className="flex-1 min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="text-[34px] leading-none font-bold tracking-[-0.03em]">{points(performance)}</span>
              {myRating > 0 && performance !== myRating
                ? <><Change value={performance - myRating} className="text-lg font-semibold" /><span className="text-sm text-muted">{performance > myRating ? "above" : "below"} your {points(myRating)}</span></>
                : <span className="font-semibold">{levelOf(performance).name}</span>}
            </p>
            <LevelBar rating={performance} className="mt-3" />
          </div>
        </div>
        <p className="pt-4 text-sm text-muted text-pretty">In the contest itself, this paper would have been at the level of {article(levelOf(performance).name)}. A virtual paper does not change your own rating.</p>
      </section>
    );
  }
  if (!rating) return null;
  const { before, after, change, final } = rating;
  const [old, now] = [levelOf(before), levelOf(after)];
  const risen = now.from > old.from;
  return (
    <section className="card p-5 sm:p-6 flex flex-col">
      <h2 className="min-h-8 text-lg flex items-center gap-2.5">Rating {!final && <span className="tag">Forecast</span>}</h2>
      <div className="my-auto pt-4 flex items-center gap-5">
        <span key={now.id} className={risen ? "level-up" : ""}><LevelMark level={now} size={76} /></span>
        <div className="flex-1 min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-[34px] leading-none font-bold tracking-[-0.03em]"><Count value={after} from={before} /></span>
            <Change value={change} className="text-lg font-semibold" />
            <span className="text-sm text-muted">from {points(before)}</span>
          </p>
          <LevelBar rating={after} before={before} className="mt-3" />
        </div>
      </div>
      <p className="pt-4 text-sm text-muted text-pretty">
        {risen && <b className="font-semibold text-ink">{final ? `You are ${article(now.name)} now. ` : `That would make you ${article(now.name)}. `}</b>}
        In this contest, rank {rank} counts as a rating of {points(performance)}, and your rating moves a part of the way there.
        {!final && ` It becomes final at ${clockTime(contest.closesAt + RATING_AFTER)}, when unusual papers have been checked. Your coins come with it.`}
      </p>
    </section>
  );
}

import useCoinRules from "../../hooks/useCoinRules";
import Coins from "../ui/Coins";
import RankMark from "./RankMark";

/** The coins of a contest and how they are worked out. An unrated contest has no prizes for places. */
export default function Rewards({ rated }) {
  const rules = useCoinRules();
  if (!rules) return <div role="status" aria-label="Loading" className="skeleton h-[264px]" />;
  const { rewards, limits } = rules;
  const rows = [
    ...(rated ? [[1, "1st place", rewards.first], [2, "2nd place", rewards.second], [3, "3rd place", rewards.third], [null, `4th to ${limits.places}th place`, rewards.top50]] : []),
    [null, "Taking part", rewards.joinContest], [null, "Both contests of a week", rewards.bothContests],
  ];
  const lines = [
    rated && `The full prizes need ${limits.fullField} students. A smaller contest pays its share: with ${limits.fullField / 5} students, 1st place brings ${(rewards.first / 5).toLocaleString("en-IN")}.`,
    rated && "Places from the 4th on are for the best quarter. Every prize needs a score above zero and someone behind you. The top three also get a badge.",
    `Taking part means at least ${limits.contestAnswers} answers.`,
    rated ? "The coins arrive with the new rating, two hours after the end." : "The coins arrive with the results.",
  ].filter(Boolean);
  return (
    <>
      <ul>
        {rows.map(([place, label, coins]) => (
          <li key={label} className="flex items-center gap-3 min-h-[44px] text-sm border-b border-line-soft last:border-0">
            {place ? <RankMark rank={place} /> : <span aria-hidden="true" className="w-7 grid place-items-center"><span className="w-1.5 h-1.5 rounded-full bg-line" /></span>}
            <span className={place ? "font-semibold" : ""}>{label}</span> <Coins amount={coins} className="ml-auto" />
          </li>
        ))}
      </ul>
      <ul className="mt-3 space-y-2 hint">{lines.map((line) => <li key={line}>{line}</li>)}</ul>
    </>
  );
}

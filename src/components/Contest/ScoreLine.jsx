import { minus } from "../../utils/contest";

/** Where a score lies between the lowest and the highest possible one, next to the average and the best score of all students. */
export default function ScoreLine({ score, average, best, max }) {
  const low = Math.min(0, score, average, best);
  const place = (value) => ({ left: `${((value - low) / (max - low || 1)) * 100}%` });
  const marks = [
    ["You", score, "w-3 h-3 bg-brand"],
    ["Average", average, "w-[3px] h-4 bg-muted"],
    ["Best", best, "w-[22px] h-[22px] border-2 border-success"],
  ];
  return (
    <div>
      <div aria-hidden="true" className="relative h-6 mx-2.5">
        <span className="absolute inset-x-0 top-1/2 h-0.5 -mt-px rounded-full bg-line" />
        <span className="absolute top-1/2 left-0 h-0.5 -mt-px rounded-full bg-brand origin-left animate-[grow-right_0.9s_var(--ease)_backwards]" style={{ width: place(score).left }} />
        {[...marks].reverse().map(([name, value, look]) => <span key={name} className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${look}`} style={place(value)} />)}
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-5 sm:gap-x-7 gap-y-2 text-sm">
        {marks.map(([name, value, look]) => (
          <div key={name} className="flex items-center gap-2.5">
            <span aria-hidden="true" className={`rounded-full scale-[0.8] ${look}`} />
            <dt className="text-muted">{name}</dt><dd className="font-semibold">{minus(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

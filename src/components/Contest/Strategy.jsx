import { useMemo } from "react";
import { plural } from "../../utils/format";
import { formatDuration, shortTime } from "../../utils/day";
import { replayOf } from "../../utils/replay";
import { KINDS } from "../../utils/result";
import Replay, { Marks, TimeSpent } from "./Replay";

const ROUNDS = {
  first: ["First round", "Do these before anything else."],
  second: ["Second round", "Start them when the first round is done."],
  last: ["Leave for the end", "Only if there is time left."],
};

function Numbers({ questions, onOpen }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {questions.map((q) => (
        <button
          key={q._id} type="button" onClick={() => onOpen(q._id)} aria-label={`Question ${q.number}, ${KINDS[q.kind].label}`} title={`${KINDS[q.kind].label}, open question ${q.number}`}
          className={`min-w-[30px] h-[30px] px-1.5 rounded-full border-[1.5px] text-[13px] font-semibold tabular-nums transition-transform hover:-translate-y-0.5 ${KINDS[q.kind].mark}`}
        >
          {q.number}
        </button>
      ))}
    </span>
  );
}

/** What the paper says about how to sit the next one: the replay, where the time went, what cost marks, and a better order. */
export default function Strategy({ result, onOpen }) {
  const replay = useMemo(() => replayOf(result), [result]);
  const { blocks, time, left, tips, gain, rounds, byStudents, limit } = replay;
  if (!result.attempted || !Object.values(time).some(Boolean)) return null;

  return (
    <section aria-labelledby="strategy" className="card p-5 sm:p-6">
      <h2 id="strategy" className="text-lg">How you sat this paper</h2>
      {blocks.length > 0 && <div className="mt-4"><Replay replay={replay} onOpen={onOpen} /></div>}

      <h3 className="mt-8 mb-3.5 text-[15px]">Where the time went</h3>
      <TimeSpent time={time} left={left} />

      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-2">
        <div>
          <h3 className="text-[15px]">What to do differently</h3>
          {gain && (
            <p className="mt-3 rounded-xl bg-fill px-4 py-3.5 text-[15px] text-pretty">
              About <b className="font-semibold">{plural(gain.marks, "more mark")}</b> {gain.marks === 1 ? "was" : "were"} within reach. The {formatDuration(gain.lost * 1000)} you lost would have been enough for {plural(gain.more, "more question")} at your speed, and {Math.round(gain.accuracy * 100)}% of your answers were right.
            </p>
          )}
          {tips.length > 0 ? (
            <ul className="mt-1 divide-y divide-line-soft">
              {tips.map((tip) => (
                <li key={tip.id} className="py-4 last:pb-0">
                  <p className="font-semibold text-pretty">{tip.title}</p>
                  <p className="mt-1 text-sm text-muted text-pretty">{tip.text}</p>
                  {tip.questions.length > 0 && <div className="mt-3"><Numbers questions={tip.questions} onOpen={onOpen} /></div>}
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-muted text-pretty">Your time went to the right questions. No question took longer than {shortTime(limit * 1000)} without bringing marks.</p>}
        </div>

        {rounds.length > 0 && (
          <div>
            <h3 className="text-[15px]">A better order</h3>
            <p className="mt-1 text-sm text-muted text-pretty">{byStudents ? "Sorted by how many students got each question right." : "Sorted by the level of the questions, because few students have taken this paper."}</p>
            <ol className="divide-y divide-line-soft">
              {rounds.map((round) => (
                <li key={round.id} className="py-4 last:pb-0">
                  <p className="flex items-baseline justify-between gap-4"><b className="font-semibold">{ROUNDS[round.id][0]}</b> <Marks value={round.marks} /></p>
                  <p className="mt-0.5 mb-3 text-sm text-muted text-pretty">
                    {ROUNDS[round.id][1]} You got {round.right} of {round.questions.length} right{round.seconds >= 60 ? ` in ${formatDuration(round.seconds * 1000)}` : ""}.
                  </p>
                  <Numbers questions={round.questions} onOpen={onOpen} />
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

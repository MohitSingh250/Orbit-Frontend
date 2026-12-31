import { FORMATS } from "../../utils/contest";
import { dateTime, plural } from "../../utils/format";

const lasts = (ms) => {
  const minutes = Math.round(ms / 60000);
  return [Math.floor(minutes / 60) && plural(Math.floor(minutes / 60), "hour"), minutes % 60 && plural(minutes % 60, "minute")].filter(Boolean).join(" ");
};

/** What the times and the paper of a contest mean, while they are being chosen. */
export default function ContestFace({ value }) {
  const { title, startTime, endTime, format } = value;
  const [start, end] = [startTime, endTime].map((time) => (time ? new Date(time) : null));
  const wrong = start && end && end <= start;
  const days = start && Math.ceil((start - Date.now()) / 864e5);
  return (
    <section aria-label="The contest in short" className="adm-card relative">
      <img src="/contest-lamp.webp" alt="" className="absolute top-5 right-5 h-[88px] w-auto" />
      <p className="text-sm text-muted">{!start ? "No start yet" : start < Date.now() ? "Has started" : days === 1 ? "In less than a day" : `In ${plural(days, "day")}`}</p>
      <h2 className="mt-1 pr-20 min-h-14 !text-[20px] leading-snug break-words">{title || <span className="text-faint">Name of the contest</span>}</h2>
      <dl className="adm-facts mt-7">
        <div><dt>Starts</dt><dd>{start ? dateTime(start) : "–"}</dd></div>
        <div><dt>Lasts</dt><dd className={wrong ? "text-danger" : ""}>{wrong ? "Ends before it starts" : start && end ? lasts(end - start) : "–"}</dd></div>
        <div><dt>Paper</dt><dd>{FORMATS[format]?.label || "Own questions"}</dd></div>
      </dl>
    </section>
  );
}

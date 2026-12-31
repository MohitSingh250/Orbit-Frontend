import { Link } from "react-router-dom";
import { ArrowRight, Coins, FileText, Megaphone, MessagesSquare, Package, ServerCog, Trophy, User } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import { istDay } from "../../utils/day";
import { dateTime, timeAgo } from "../../utils/format";

const SIGNS = { users: User, posts: MessagesSquare, problems: FileText, contests: Trophy, store: Package, money: Coins, announcements: Megaphone, system: ServerCog };

const clock = (date) => new Date(date).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const dayName = (day) => {
  if (day === istDay()) return "Today";
  if (day === istDay(new Date(Date.now() - 864e5))) return "Yesterday";
  return new Date(`${day}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

function Line({ entry, time }) {
  const Sign = SIGNS[entry.area] || ServerCog;
  const inside = (
    <>
      <Sign size={17} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-faint" />
      <span className="flex-1 min-w-0">
        <b className="font-semibold">{entry.admin?.username || "Orbit"}</b> <span className="text-muted">{entry.text}</span>
        {entry.reason && <span className="block text-[13px] text-faint">Reason: {entry.reason}</span>}
      </span>
      <time dateTime={entry.createdAt} title={dateTime(entry.createdAt)} className="shrink-0 text-[13px] text-faint">{time(entry.createdAt)}</time>
      <ArrowRight size={15} aria-hidden="true" className={`shrink-0 text-faint ${entry.link ? "" : "invisible"}`} />
    </>
  );
  return <li>{entry.link ? <Link to={entry.link}>{inside}</Link> : <div>{inside}</div>}</li>;
}

/** What admins did, the newest first: "<name> banned aarav." With `days`, every day has a heading and its lines show the time of day. */
export default function LogLines({ entries, days = false, empty = "Nothing yet" }) {
  if (!entries.length) return <EmptyState compact title={empty} text="Everything that an admin changes is written down here." />;
  if (!days) return <ol className="adm-lines">{entries.map((entry) => <Line key={entry._id} entry={entry} time={timeAgo} />)}</ol>;
  const byDay = {};
  for (const entry of entries) (byDay[istDay(new Date(entry.createdAt))] ||= []).push(entry);
  return Object.entries(byDay).map(([day, lines]) => (
    <section key={day} className="mb-6">
      <h2 className="mb-2 pl-3 text-[15px]">{dayName(day)}</h2>
      <ol className="adm-lines">{lines.map((entry) => <Line key={entry._id} entry={entry} time={clock} />)}</ol>
    </section>
  ));
}

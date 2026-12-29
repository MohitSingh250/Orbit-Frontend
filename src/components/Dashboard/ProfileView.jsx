import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Eye, FileText, Github, Globe, Linkedin, MapPin, MessageSquare, Star } from "lucide-react";
import Bar from "../ui/Bar";
import Difficulty from "../ui/Difficulty";
import Page from "../ui/Page";
import { subjectName, subjectStyle } from "../../utils/subjects";
import BadgeCard from "./BadgeCard";
import CardHead from "./CardHead";
import ContestCard from "./ContestCard";
import Pass from "./Pass";
import RecentActivity from "./RecentActivity";
import SolarSystem from "./SolarSystem";
import YearCard from "./YearCard";

const LEVELS = ["easy", "medium", "hard"];
const TOPICS_SHOWN = 6;
const capital = (word) => word[0].toUpperCase() + word.slice(1);
const byCorrect = ([, a], [, b]) => b.correct - a.correct;

/** Where to find the student, when they joined and what they are good at. */
function About({ data }) {
  const links = [[Github, "GitHub", data.github], [Linkedin, "LinkedIn", data.linkedin], [Globe, "Website", data.website]].filter(([, , url]) => /^https?:/i.test(url || ""));
  const row = "flex items-center gap-2.5 min-w-0";
  return (
    <section className="space-y-2.5 text-sm text-muted">
      {data.location && <p className={row}><MapPin size={15} className="shrink-0" /> {data.location}</p>}
      {data.joinedAt && <p className={row}><CalendarDays size={15} className="shrink-0" /> Joined {new Date(data.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>}
      {links.map(([Icon, label, url]) => (
        <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={`${row} hover:text-ink`}><Icon size={15} aria-label={label} className="shrink-0" /> <span className="truncate">{url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</span></a>
      ))}
      {data.skills?.length > 0 && <p className="pt-1 flex flex-wrap gap-1.5">{data.skills.map((skill) => <span key={skill} className="tag">{skill}</span>)}</p>}
    </section>
  );
}

function Community({ data }) {
  const rows = [[Star, "Reputation", data.reputation], [Eye, "Profile views", data.views], [FileText, "Solutions", data.solutions], [MessageSquare, "Discussions", data.discuss]];
  return (
    <section>
      <h2 className="mb-3 text-[15px]">Community</h2>
      <dl className="space-y-2.5 text-sm">
        {rows.map(([Icon, label, value]) => <div key={label} className="flex items-center gap-2.5"><Icon size={15} aria-hidden="true" className="text-brand-text" /><dt className="flex-1 text-muted">{label}</dt><dd className="font-semibold">{(value || 0).toLocaleString("en-IN")}</dd></div>)}
      </dl>
    </section>
  );
}

/** How many answers were right in each subject. */
function Subjects({ stats, accuracy }) {
  const subjects = Object.entries(stats || {}).sort(byCorrect);
  return (
    <section>
      <h2 className="mb-3 text-[15px] flex justify-between">Right answers {subjects.length > 0 && <span className="text-sm text-muted">{Math.round(accuracy)}%</span>}</h2>
      <ul className="space-y-3">
        {subjects.map(([subject, { correct, attempts }]) => {
          const { color, Icon } = subjectStyle(subject);
          return (
            <li key={subject} className="text-sm">
              <p className="mb-1.5 flex items-center gap-2.5"><Icon size={15} style={{ color }} aria-hidden="true" /><span className="flex-1 text-muted">{subjectName(subject)}</span><span className="text-faint"><b className="font-semibold text-ink">{correct}</b> of {attempts}</span></p>
              <Bar value={correct / (attempts || 1)} color={color} className="!h-1" />
            </li>
          );
        })}
        {subjects.length === 0 && <li className="text-sm text-muted">Nothing attempted yet</li>}
      </ul>
    </section>
  );
}

/** The topics with the most solved problems. */
function Topics({ stats }) {
  const [all, setAll] = useState(false);
  const topics = Object.entries(stats || {}).filter(([topic, s]) => topic !== "Unknown" && s.correct > 0).sort(byCorrect);
  return (
    <section>
      <div className="mb-2 flex items-center justify-between min-h-8">
        <h2 className="text-[15px]">Topics{topics.length > 0 && <span className="ml-1.5 font-medium text-faint">{topics.length}</span>}</h2>
        {topics.length > TOPICS_SHOWN && <button type="button" onClick={() => setAll(!all)} aria-expanded={all} aria-label={all ? "Show fewer topics" : "View all topics"} className="btn btn-ghost btn-sm -mr-3">{all ? "Show fewer" : "View all"}</button>}
      </div>
      <ul tabIndex={all ? 0 : undefined} aria-label="Topics solved" className={all ? "h-[180px] -mr-3 pr-3 overflow-y-auto" : ""}>
        {(all ? topics : topics.slice(0, TOPICS_SHOWN)).map(([topic, { correct }]) => <li key={topic} className="h-[30px] flex items-center justify-between gap-3 text-sm"><span className="truncate text-muted">{topic}</span><b className="font-semibold">{correct}</b></li>)}
        {topics.length === 0 && <li className="text-sm text-muted">No topics yet</li>}
      </ul>
    </section>
  );
}

/** The solar system of solved problems. The levels below it open the matching problems. */
function Solved({ data }) {
  const [focus, setFocus] = useState(null);
  const levels = LEVELS.map((id) => ({ id, solved: data[`${id}Solved`] || 0, all: data[`total${capital(id)}`] || 0 }));
  return (
    <>
      <CardHead title="Solved" />
      <SolarSystem levels={levels} total={data.totalSolved || 0} focus={focus} onFocus={setFocus} />
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {levels.map(({ id, solved, all }) => (
          <li key={id}>
            <Link
              to={`/problems?difficulty=${id}`} onPointerEnter={() => setFocus(id)} onPointerLeave={() => setFocus(null)} onFocus={() => setFocus(id)} onBlur={() => setFocus(null)}
              className="block py-2.5 rounded-xl bg-fill text-center transition-colors hover:bg-fill-hover"
            >
              <Difficulty level={id} className="max-[359px]:[&>span]:hidden" />
              <span className="mt-0.5 block text-sm font-semibold">{solved}<span className="font-normal text-faint">/{all}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button beside the share button. */
export default function ProfileView({ data, streak, action, mine }) {
  const card = "card p-5 min-w-0 overflow-hidden";
  return (
    <Page className="!pt-5 md:!pt-7">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[288px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] items-start">
        <Pass data={data} action={action} />
        <div className="min-w-0 grid grid-cols-1 gap-3 md:grid-cols-2 lg:row-span-2">
          <section aria-label="Contests" className={`${card} md:col-span-2`}><ContestCard data={data} mine={mine} /></section>
          <section className={card}><Solved data={data} /></section>
          <section className={card}><BadgeCard badges={data.badges} upcoming={data.upcomingBadges} /></section>
          <div className={`${card} md:col-span-2`}><YearCard userId={data._id} currentStreak={streak?.currentStreak} /></div>
          <div className="card min-w-0 overflow-hidden md:col-span-2"><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>
        </div>
        <div className="card p-5 grid grid-cols-1 gap-y-5 gap-x-10 sm:max-lg:grid-cols-2 lg:[&>section+section]:pt-5 lg:[&>section+section]:border-t [&>section]:border-line-soft">
          <About data={data} />
          <Community data={data} />
          <Subjects stats={data.subjectStats} accuracy={data.accuracy} />
          <Topics stats={data.topicStats} />
        </div>
      </div>
    </Page>
  );
}

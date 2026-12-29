import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Github, Globe, Linkedin, MapPin } from "lucide-react";
import ContestRows from "../Rating/ContestRows";
import Difficulty from "../ui/Difficulty";
import Page from "../ui/Page";
import BadgeCard from "./BadgeCard";
import CardHead from "./CardHead";
import Pass from "./Pass";
import RatingCard from "./RatingCard";
import RecentActivity from "./RecentActivity";
import SolarSystem from "./SolarSystem";
import SubjectCard from "./SubjectCard";
import YearCard from "./YearCard";

const LEVELS = ["easy", "medium", "hard"];
const TOPICS_SHOWN = 8;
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

/** The topics with the most solved problems, as many as there is room for. */
function Topics({ topics }) {
  const [all, setAll] = useState(false);
  const more = topics.length > TOPICS_SHOWN;
  return (
    <section className="flex-1 flex flex-col">
      <div className="mb-2 flex items-center justify-between min-h-8">
        <h2 className="text-[15px]">Topics<span className="ml-1.5 font-medium text-faint">{topics.length}</span></h2>
        {more && <button type="button" onClick={() => setAll(!all)} aria-expanded={all} aria-label={all ? "Show fewer topics" : "View all topics"} className="btn btn-ghost btn-sm -mr-3">{all ? "Show fewer" : "View all"}</button>}
      </div>
      <ul key={all} tabIndex={all ? 0 : undefined} aria-label="Topics solved" data-all={all || undefined} data-cut={(more && !all) || undefined} className="topic-list">
        {topics.map(([topic, { correct }]) => <li key={topic} className="h-[30px] flex items-center justify-between gap-3 text-sm"><span className="truncate text-muted">{topic}</span><b className="font-semibold">{correct}</b></li>)}
      </ul>
    </section>
  );
}

/** The solar system of solved problems. The levels below it open the matching problems. */
function Solved({ data }) {
  const [focus, setFocus] = useState(null);
  const levels = LEVELS.map((id) => ({ id, solved: data[`${id}Solved`] || 0, all: data[`total${capital(id)}`] || 0 }));
  return (
    <div className="h-full flex flex-col">
      <CardHead title="Solved" />
      <SolarSystem levels={levels} total={data.totalSolved || 0} focus={focus} onFocus={setFocus} />
      <ul className="mt-auto pt-4 grid grid-cols-3 gap-2">
        {levels.map(({ id, solved, all }) => (
          <li key={id}>
            <Link
              to={`/problems?difficulty=${id}`} onPointerEnter={() => setFocus(id)} onPointerLeave={() => setFocus(null)} onFocus={() => setFocus(id)} onBlur={() => setFocus(null)}
              className="block py-2.5 rounded-xl bg-fill text-center transition-colors hover:bg-fill-hover"
            >
              <Difficulty level={id} className="max-[359px]:[&>span]:hidden lg:max-xl:[&>span]:hidden" />
              <span className="mt-0.5 block text-sm font-semibold">{solved}<span className="font-normal text-faint">/{all}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button beside the share button. */
export default function ProfileView({ data, streak, action, mine }) {
  const card = "card p-5 min-w-0 overflow-hidden";
  const contests = data.ratingHistory?.length > 0;
  const topics = Object.entries(data.topicStats || {}).filter(([topic, s]) => topic !== "Unknown" && s.correct > 0).sort(byCorrect);
  const active = data.solvedProblems?.length > 0 || data.solutions > 0;
  // On narrow screens both columns are taken apart, and the cards stand in the order that is written on them.
  return (
    <Page className="!pt-5 md:!pt-7">
      <div className="profile-grid">
        <div className="profile-side">
          <div className="profile-wide"><Pass data={data} action={action} /></div>
          <section aria-label="Badges" className={`${card} order-2`}><BadgeCard badges={data.badges} upcoming={data.upcomingBadges} /></section>
          <div className={`card p-5 min-w-0 order-3 max-md:order-6 ${topics.length ? "lg:flex-1" : ""} flex flex-col gap-5 [&>section+section]:pt-5 [&>section+section]:border-t [&>section]:border-line-soft`}>
            <About data={data} />
            {topics.length > 0 && <Topics topics={topics} />}
          </div>
        </div>
        <div className="profile-main">
          <div className="profile-wide order-1"><RatingCard data={data} mine={mine} /></div>
          <section aria-label="Solved" className={`${card} order-2`}><Solved data={data} /></section>
          <section aria-label="Subjects" className={`${card} order-3`}><SubjectCard stats={data.subjectStats} accuracy={data.accuracy} contestSubjects={data.contestSubjects} mine={mine} /></section>
          <div className="card p-5 sm:p-6 profile-wide order-4"><YearCard userId={data._id} currentStreak={streak?.currentStreak} /></div>
          {contests && (
            <section aria-label="Last contests" className={`card min-w-0 pt-4 pb-1.5 overflow-hidden order-5 ${active ? "" : "profile-wide"}`}>
              <div className="px-5"><CardHead title="Last contests">{mine && <Link to="/contests?view=mine" className="btn btn-ghost btn-sm -mr-3">All contests <ArrowRight size={14} /></Link>}</CardHead></div>
              <ContestRows history={data.ratingHistory} mine={mine} count={5} slim />
            </section>
          )}
          {active && <div className={`card min-w-0 overflow-hidden order-5 ${contests ? "" : "profile-wide"}`}><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>}
        </div>
      </div>
    </Page>
  );
}

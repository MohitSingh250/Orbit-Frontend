import { useState } from "react";
import { CalendarDays, Crown, Github, Globe, Linkedin, MapPin } from "lucide-react";
import Avatar from "../Avatar";
import Bar from "../ui/Bar";
import Difficulty from "../ui/Difficulty";
import OrbitRing from "../ui/OrbitRing";
import Page from "../ui/Page";
import { subjectName, subjectStyle } from "../../utils/subjects";
import BadgeCard from "./BadgeCard";
import ContestRatingGraph from "./ContestRatingGraph";
import RatingDistribution from "./RatingDistribution";
import RecentActivity from "./RecentActivity";
import SolvedProblemsChart from "./SolvedProblemsChart";
import YearCard from "./YearCard";

const LEVELS = ["easy", "medium", "hard"];
const TOPICS_SHOWN = 14;
const capital = (word) => word[0].toUpperCase() + word.slice(1);
const byCorrect = ([, a], [, b]) => b.correct - a.correct;

/** Who this is. The ring around the picture is the share of all problems that is solved. */
function ProfileHead({ data, action }) {
  const links = [["GitHub", data.github, Github], ["LinkedIn", data.linkedin, Linkedin], ["Website", data.website, Globe]].filter(([, url]) => /^https?:/i.test(url || ""));
  const all = (data.totalEasy || 0) + (data.totalMedium || 0) + (data.totalHard || 0);
  const community = [["reputation", data.reputation], ["solutions", data.solutions], ["discussions", data.discuss], ["profile views", data.views]];
  const meta = "inline-flex items-center gap-1.5 min-w-0";

  return (
    <header className="card p-6 sm:p-8 flex flex-wrap sm:flex-nowrap items-start gap-x-7 gap-y-5">
      <OrbitRing value={(data.totalSolved || 0) / (all || 1)} size={116} stroke={4} label={`${data.totalSolved || 0} of ${all} problems solved`}>
        <Avatar src={data.avatar} className="w-[92px] h-[92px] rounded-full object-cover" />
      </OrbitRing>
      <div className="flex-1 min-w-[220px]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-[28px] md:text-[34px] leading-tight break-all">{data.username}</h1>
          {data.isPremium && <Crown size={18} className="text-brand-text" aria-label="Premium member" />}
          {data.tier && <span className="tag">{data.tier}</span>}
        </div>
        {data.about && <p className="mt-1 max-w-[62ch] text-muted whitespace-pre-line break-words">{data.about}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {data.location && <span className={meta}><MapPin size={15} /> {data.location}</span>}
          {data.joinedAt && <span className={meta}><CalendarDays size={15} /> Joined {new Date(data.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>}
          {links.map(([label, url, Icon]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={`${meta} hover:text-ink`}>
              <Icon size={15} aria-label={label} /> <span className="truncate max-w-[220px]">{url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</span>
            </a>
          ))}
        </div>
        {data.skills?.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{data.skills.map((skill) => <span key={skill} className="tag">{skill}</span>)}</div>}
        <ul className="mt-5 pt-5 border-t border-line-soft flex flex-wrap gap-x-7 gap-y-1.5 text-sm text-muted">
          {community.map(([label, value]) => <li key={label}><b className="font-semibold text-ink">{(value || 0).toLocaleString("en-IN")}</b> {label}</li>)}
        </ul>
      </div>
      {action}
    </header>
  );
}

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button beside the name. */
export default function ProfileView({ data, streak, action }) {
  const [level, setLevel] = useState(null);
  const [allTopics, setAllTopics] = useState(false);

  const subjects = Object.entries(data.subjectStats || {}).sort(byCorrect);
  const topics = Object.entries(data.topicStats || {}).filter(([topic, s]) => topic !== "Unknown" && s.correct > 0).sort(byCorrect);

  return (
    <Page className="space-y-4">
      <ProfileHead data={data} action={action} />

      <div className="card p-5 min-w-0 overflow-hidden"><YearCard userId={data._id} currentStreak={streak?.currentStreak} /></div>
      <div className="card p-5 min-w-0 overflow-hidden"><BadgeCard badges={data.badges} upcoming={data.upcomingBadges} /></div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-6 sm:p-7 min-w-0">
          <h2 className="mb-5 text-lg">Solved</h2>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-9 gap-y-5">
            <SolvedProblemsChart
              easy={data.easySolved} medium={data.mediumSolved} hard={data.hardSolved} total={data.totalSolved || 0}
              totalEasy={data.totalEasy} totalMedium={data.totalMedium} totalHard={data.totalHard} active={level}
            />
            <ul className="flex sm:flex-col gap-x-6 gap-y-4">
              {LEVELS.map((id) => (
                <li key={id} onPointerEnter={() => setLevel(id)} onPointerLeave={() => setLevel(null)}>
                  <Difficulty level={id} />
                  <div className="font-semibold tabular-nums">{data[`${id}Solved`] || 0} <span className="text-sm font-normal text-faint">of {data[`total${capital(id)}`] || 0}</span></div>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-7 pt-6 border-t border-line-soft space-y-[18px]">
            {subjects.map(([subject, stats]) => {
              const { color, Icon } = subjectStyle(subject);
              return (
                <li key={subject}>
                  <div className="flex items-center justify-between gap-3 mb-2 text-sm"><span className="flex items-center gap-2 font-medium"><Icon size={15} style={{ color }} aria-hidden="true" /> {subjectName(subject)}</span><span className="text-[13px] text-faint tabular-nums">{stats.correct} right of {stats.attempts}</span></div>
                  <Bar value={stats.correct / (stats.attempts || 1)} color={color} />
                </li>
              );
            })}
            {subjects.length === 0 && <li className="text-sm text-muted">Nothing attempted yet</li>}
          </ul>
        </section>

        <section className="card p-6 sm:p-7 min-w-0">
          <h2 className="mb-5 text-lg">Contests</h2>
          <ContestRatingGraph rating={data.rating} globalRank={data.globalRank} ratedUsers={data.ratedUsers} attended={data.attended} tier={data.tier} history={data.ratingHistory} />
          {data.ratingHistory?.length > 0 && <div className="mt-6 pt-6 border-t border-line-soft"><RatingDistribution rating={data.rating} topPercent={data.topPercent ?? null} buckets={data.ratingDistribution} /></div>}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        <div className="card overflow-hidden min-w-0"><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>
        <section className="card p-6">
          <h2 className="mb-4 text-lg">Topics solved</h2>
          <ul className="flex flex-wrap gap-2">
            {(allTopics ? topics : topics.slice(0, TOPICS_SHOWN)).map(([topic, stats]) => <li key={topic} className="tag !py-1 !px-2.5 !text-[13px]">{topic} <span className="text-faint tabular-nums">{stats.correct}</span></li>)}
            {topics.length === 0 && <li className="text-sm text-muted">No topics yet</li>}
          </ul>
          {topics.length > TOPICS_SHOWN && <button type="button" onClick={() => setAllTopics(!allTopics)} aria-expanded={allTopics} className="btn btn-ghost btn-sm mt-3 -ml-3">{allTopics ? "Show fewer" : `Show all ${topics.length}`}</button>}
        </section>
      </div>
    </Page>
  );
}

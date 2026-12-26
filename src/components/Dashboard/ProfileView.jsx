import { useState } from "react";
import { CalendarDays, Crown, Github, Globe, Linkedin, MapPin } from "lucide-react";
import Avatar from "../Avatar";
import ActivityHeatmap from "../ActivityHeatmap";
import Bar from "../ui/Bar";
import Difficulty from "../ui/Difficulty";
import Page from "../ui/Page";
import { subjectName, subjectStyle } from "../../utils/subjects";
import BadgeCard from "./BadgeCard";
import ContestRatingGraph from "./ContestRatingGraph";
import RatingDistribution from "./RatingDistribution";
import RecentActivity from "./RecentActivity";
import SolvedProblemsChart from "./SolvedProblemsChart";

const LEVELS = ["easy", "medium", "hard"];
const TOPICS_SHOWN = 12;
const capital = (word) => word[0].toUpperCase() + word.slice(1);
const byCorrect = ([, a], [, b]) => b.correct - a.correct;

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button beside the name. */
export default function ProfileView({ data, streak, action, own = false }) {
  const [level, setLevel] = useState(null);
  const [allTopics, setAllTopics] = useState(false);

  const subjects = Object.entries(data.subjectStats || {}).sort(byCorrect);
  const topics = Object.entries(data.topicStats || {}).filter(([, s]) => s.correct > 0).sort(byCorrect);
  const links = [["GitHub", data.github, Github], ["LinkedIn", data.linkedin, Linkedin], ["Website", data.website, Globe]].filter(([, url]) => /^https?:/i.test(url || ""));
  const community = [["Reputation", data.reputation], ["Solutions", data.solutions], ["Discussions", data.discuss], ["Profile views", data.views]];
  const meta = "inline-flex items-center gap-1.5 min-w-0";

  return (
    <Page tabTitle={own ? "Dashboard" : data.username}>
      <header className="flex flex-wrap items-start gap-x-5 gap-y-4 mb-8">
        <Avatar src={data.avatar} name={data.username} alt={`Picture of ${data.username}`} className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border border-line" />
        <div className="flex-1 min-w-[220px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-[26px] md:text-[32px] leading-tight break-all">{data.username}</h1>
            {data.isPremium && <Crown size={18} className="text-brand-text" aria-label="Premium member" />}
            {data.tier && <span className="tag">{data.tier}</span>}
          </div>
          {data.about && <p className="mt-1.5 max-w-[62ch] text-muted whitespace-pre-line break-words">{data.about}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-faint">
            {data.location && <span className={meta}><MapPin size={15} /> {data.location}</span>}
            {data.joinedAt && <span className={meta}><CalendarDays size={15} /> Joined {new Date(data.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>}
            {links.map(([label, url, Icon]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className={`${meta} hover:text-ink`}>
                <Icon size={15} aria-label={label} /> <span className="truncate max-w-[220px]">{url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</span>
              </a>
            ))}
          </div>
          {data.skills?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{data.skills.map((skill) => <span key={skill} className="tag">{skill}</span>)}</div>}
        </div>
        {action}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
        <div className="space-y-4 min-w-0">
          <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <section className="card p-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-5">
              <SolvedProblemsChart
                easy={data.easySolved} medium={data.mediumSolved} hard={data.hardSolved} total={data.totalSolved || 0}
                totalEasy={data.totalEasy} totalMedium={data.totalMedium} totalHard={data.totalHard} active={level}
              />
              <ul className="flex md:flex-col gap-x-6 gap-y-4">
                {LEVELS.map((id) => (
                  <li key={id} onPointerEnter={() => setLevel(id)} onPointerLeave={() => setLevel(null)}>
                    <Difficulty level={id} />
                    <div className="font-semibold tabular-nums">{data[`${id}Solved`] || 0} <span className="text-sm font-normal text-faint">of {data[`total${capital(id)}`] || 0}</span></div>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card p-5 min-w-0">
              <ContestRatingGraph rating={data.rating} globalRank={data.globalRank} ratedUsers={data.ratedUsers} attended={data.attended} tier={data.tier} history={data.ratingHistory} />
            </section>
          </div>
          <div className="card p-5"><ActivityHeatmap userId={data._id} currentStreak={streak?.currentStreak} /></div>
          <div className="card overflow-hidden"><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5"><BadgeCard badges={data.badges} upcoming={data.upcomingBadges} /></div>
          <div className="card p-5"><RatingDistribution own={own} rating={data.rating} topPercent={data.topPercent ?? null} buckets={data.ratingDistribution} /></div>
          <section className="card p-5">
            <h2 className="mb-4 text-base">Subjects</h2>
            <ul className="space-y-4">
              {subjects.map(([subject, stats]) => (
                <li key={subject}>
                  <div className="flex items-baseline justify-between gap-3 mb-1.5 text-sm"><span className="font-medium">{subjectName(subject)}</span><span className="text-[13px] text-faint tabular-nums">{stats.correct} right of {stats.attempts}</span></div>
                  <Bar value={stats.correct / (stats.attempts || 1)} color={subjectStyle(subject).color} />
                </li>
              ))}
              {subjects.length === 0 && <li className="text-sm text-muted">Nothing attempted yet</li>}
            </ul>
          </section>
          <section className="card p-5">
            <h2 className="mb-3 text-base">Topics solved</h2>
            <ul className="flex flex-wrap gap-1.5">
              {(allTopics ? topics : topics.slice(0, TOPICS_SHOWN)).map(([topic, stats]) => <li key={topic} className="tag">{topic} <span className="text-faint tabular-nums">{stats.correct}</span></li>)}
              {topics.length === 0 && <li className="text-sm text-muted">No topics yet</li>}
            </ul>
            {topics.length > TOPICS_SHOWN && <button onClick={() => setAllTopics(!allTopics)} className="btn btn-ghost btn-sm mt-2 -ml-3">{allTopics ? "Show fewer" : `Show all ${topics.length}`}</button>}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 text-base">Community</h2>
            <dl className="grid grid-cols-2 gap-4">
              {community.map(([label, value]) => <div key={label}><dd className="text-xl font-bold">{(value || 0).toLocaleString("en-IN")}</dd><dt className="text-[13px] text-faint">{label}</dt></div>)}
            </dl>
          </section>
        </aside>
      </div>
    </Page>
  );
}

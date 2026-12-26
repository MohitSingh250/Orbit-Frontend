import { useState } from "react";
import { Award, CalendarDays, CheckCircle2, Crown, Eye, Github, Globe, Linkedin, MapPin, MessageSquare } from "lucide-react";
import Avatar from "../Avatar";
import ActivityHeatmap from "../ActivityHeatmap";
import BadgeCard from "./BadgeCard";
import ContestRatingGraph from "./ContestRatingGraph";
import RatingDistribution from "./RatingDistribution";
import RecentActivity from "./RecentActivity";
import SolvedProblemsChart from "./SolvedProblemsChart";

const LEVELS = [["easy", "Easy"], ["medium", "Med."], ["hard", "Hard"]];
const CARD = "bg-[var(--bg-secondary)] rounded-xl";
const HEADING = "text-base font-semibold mb-4";
const TOPICS_SHOWN = 12;
const capital = (word) => word[0].toUpperCase() + word.slice(1);

function Section({ title, children }) {
  return (
    <section className="pt-5 mt-5 border-t border-[var(--border-primary)]">
      <h2 className={HEADING}>{title}</h2>
      {children}
    </section>
  );
}

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button under the name. */
export default function ProfileView({ data, streak, action }) {
  const [level, setLevel] = useState(null);
  const [allTopics, setAllTopics] = useState(false);
  const subjects = Object.entries(data.subjectStats || {}).sort(([, a], [, b]) => b.correct - a.correct);
  const topics = Object.entries(data.topicStats || {}).filter(([, s]) => s.correct > 0).sort(([, a], [, b]) => b.correct - a.correct);
  const links = [["GitHub", data.github, Github], ["LinkedIn", data.linkedin, Linkedin], ["Website", data.website, Globe]].filter(([, url]) => /^https?:/i.test(url || ""));
  const community = [["Views", data.views, Eye], ["Solutions", data.solutions, CheckCircle2], ["Discuss", data.discuss, MessageSquare], ["Reputation", data.reputation, Award]];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-20">
      <div className="max-w-[1200px] mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        <aside className={`${CARD} p-5`}>
          <div className="flex items-start gap-4">
            <Avatar src={data.avatar} className="w-20 h-20 rounded-lg object-cover" />
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold flex items-center gap-2">
                <span className="truncate">{data.username}</span>
                {data.isPremium && <Crown size={16} className="text-[var(--brand-orange)] shrink-0" aria-label="Premium member" />}
              </h1>
              {data.tier && <p className="text-xs text-[var(--text-secondary)]">{data.tier}</p>}
              <p className="mt-3 text-sm"><span className="text-[var(--text-tertiary)]">Rank</span> {data.globalRank ? data.globalRank.toLocaleString() : "–"}</p>
            </div>
          </div>
          {data.about && <p className="mt-4 text-sm text-[var(--text-secondary)] whitespace-pre-line break-words">{data.about}</p>}
          {action}

          <ul className="mt-5 space-y-3 text-sm text-[var(--text-secondary)]">
            {data.location && <li className="flex items-center gap-3"><MapPin size={16} className="text-[var(--text-tertiary)] shrink-0" /> {data.location}</li>}
            {links.map(([label, url, Icon]) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-[var(--text-primary)]">
                  <Icon size={16} className="text-[var(--text-tertiary)] shrink-0" aria-label={label} />
                  <span className="truncate">{url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</span>
                </a>
              </li>
            ))}
            {data.joinedAt && (
              <li className="flex items-center gap-3"><CalendarDays size={16} className="text-[var(--text-tertiary)] shrink-0" /> Joined {new Date(data.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</li>
            )}
          </ul>
          {data.skills?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {data.skills.map((skill) => <span key={skill} className="px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-xs">{skill}</span>)}
            </div>
          )}

          <Section title="Community stats">
            <dl className="space-y-3.5 text-sm">
              {community.map(([label, value, Icon]) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon size={16} className="text-[var(--accent-blue)]" />
                  <dt className="text-[var(--text-secondary)]">{label}</dt>
                  <dd className="ml-auto font-medium">{(value || 0).toLocaleString()}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title="Subjects">
            <ul className="space-y-3 text-sm">
              {subjects.map(([subject, stats]) => (
                <li key={subject} className="flex items-center justify-between gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-xs">{subject}</span>
                  <span className="text-xs text-[var(--text-tertiary)]"><b className="text-sm text-[var(--text-primary)]">{stats.correct}</b> correct of {stats.attempts}</span>
                </li>
              ))}
              {subjects.length === 0 && <li className="text-[var(--text-tertiary)]">Nothing attempted yet</li>}
            </ul>
          </Section>

          <Section title="Topics">
            <ul className="flex flex-wrap gap-x-3 gap-y-2.5 text-xs">
              {(allTopics ? topics : topics.slice(0, TOPICS_SHOWN)).map(([topic, stats]) => (
                <li key={topic} className="flex items-center gap-1.5"><span className="px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)]">{topic}</span><span className="text-[var(--text-tertiary)]">×{stats.correct}</span></li>
              ))}
              {topics.length === 0 && <li className="text-sm text-[var(--text-tertiary)]">No topics yet</li>}
            </ul>
            {topics.length > TOPICS_SHOWN && (
              <button onClick={() => setAllTopics(!allTopics)} className="mt-3 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">{allTopics ? "Show fewer" : `Show all ${topics.length}`}</button>
            )}
          </Section>
        </aside>

        <main className="space-y-4 min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`${CARD} p-5 md:col-span-2 min-w-0`}>
              <ContestRatingGraph rating={data.rating} globalRank={data.globalRank} ratedUsers={data.ratedUsers} attended={data.attended} tier={data.tier} history={data.ratingHistory} />
            </div>
            <div className={`${CARD} p-5`}>
              <RatingDistribution rating={data.rating} topPercent={data.topPercent ?? null} buckets={data.ratingDistribution} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`${CARD} p-5 flex items-center justify-center gap-6`}>
              <SolvedProblemsChart
                easy={data.easySolved} medium={data.mediumSolved} hard={data.hardSolved} total={data.totalSolved || 0}
                totalEasy={data.totalEasy} totalMedium={data.totalMedium} totalHard={data.totalHard} active={level}
              />
              <div className="flex-1 max-w-[130px] space-y-2">
                {LEVELS.map(([id, label]) => (
                  <div key={id} onPointerEnter={() => setLevel(id)} onPointerLeave={() => setLevel(null)} className="py-2 rounded-lg bg-[var(--bg-tertiary)] text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-medium"><i className="w-2 h-2 rounded-full" style={{ backgroundColor: `var(--color-${id})` }} /> {label}</div>
                    <div className="text-sm font-medium">{data[`${id}Solved`] || 0}<span className="text-[var(--text-tertiary)] font-normal">/{data[`total${capital(id)}`] || 0}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div className={`${CARD} p-5 min-w-0`}>
              <BadgeCard badges={data.badges} upcoming={data.upcomingBadges} />
            </div>
          </div>

          <div className={`${CARD} p-5`}><ActivityHeatmap userId={data._id} currentStreak={streak?.currentStreak} /></div>
          <div className={`${CARD} p-4`}><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>
        </main>
      </div>
    </div>
  );
}

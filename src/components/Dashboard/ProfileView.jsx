import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useMediaQuery from "../../hooks/useMediaQuery";
import ContestRows from "../Rating/ContestRows";
import Page from "../ui/Page";
import BadgeCard from "./BadgeCard";
import CardHead from "./CardHead";
import Pass from "./Pass";
import RatingCard from "./RatingCard";
import RecentActivity from "./RecentActivity";
import SolvedCard from "./SolvedCard";
import TopicContents from "./TopicContents";
import YearCard from "./YearCard";

/** The page body shared by the dashboard (own data) and public profiles. `action` is the button beside the share button. */
export default function ProfileView({ data, streak, action, mine }) {
  const contests = data.ratingHistory?.length > 0;
  const topics = Object.entries(data.topicStats || {}).filter(([topic, s]) => topic !== "Unknown" && s.correct > 0).sort(([one, a], [two, b]) => b.correct - a.correct || a.attempts - b.attempts || one.localeCompare(two));
  const active = data.solvedProblems?.length > 0 || data.solutions > 0;
  const wide = useMediaQuery("(min-width: 1024px)");
  const contents = topics.length > 0 && <TopicContents topics={topics} />; // On narrow screens they come last, also for the keyboard
  // On narrow screens both columns are taken apart, and the cards stand in the order that is written on them.
  return (
    <Page className="profile-page">
      <div className="profile-grid">
        <div className="profile-side">
          <div className="profile-wide"><Pass data={data} action={action} /></div>
          {wide && contents}
        </div>
        <div className="profile-main">
          <div className="profile-wide order-1"><RatingCard data={data} mine={mine} /></div>
          <div className="profile-pair profile-wide order-2">
            <SolvedCard data={data} mine={mine} />
            <section aria-label="Badges" className="card p-5 min-w-0 overflow-hidden @container flex flex-col"><BadgeCard badges={data.badges} upcoming={data.upcomingBadges} /></section>
          </div>
          <div className="card p-5 sm:p-6 profile-wide order-4"><YearCard userId={data._id} currentStreak={streak?.currentStreak} /></div>
          {contests && (
            <section aria-label="Last contests" className={`card min-w-0 pt-4 pb-1.5 overflow-hidden order-5 ${active ? "" : "profile-wide"}`}>
              <div className="px-5"><CardHead title="Last contests">{mine && <Link to="/contests?view=mine" className="btn btn-ghost btn-sm -mr-3">All contests <ArrowRight size={14} /></Link>}</CardHead></div>
              <ContestRows history={data.ratingHistory} mine={mine} count={5} slim />
            </section>
          )}
          {active && <div className={`card min-w-0 overflow-hidden order-5 ${contests ? "" : "profile-wide"}`}><RecentActivity userId={data._id} solved={data.solvedProblems} /></div>}
          {!wide && contents}
        </div>
      </div>
    </Page>
  );
}

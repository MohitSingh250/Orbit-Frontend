import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { contestColor, contestPhase, contestTime, withLocalClock } from "../../utils/contest";
import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";
import OrbitArt from "../ui/OrbitArt";

const PLAN_COLORS = ["var(--accent-blue)", "var(--color-easy)", "var(--accent-purple)"];

const dailyCard = (problem, days) => {
  const card = { title: "Daily problem", color: "var(--brand-orange)" };
  if (!problem) return { ...card, to: "/daily", text: "One question for everyone, new at midnight", action: "Open" };
  const done = days?.includes(istDay());
  return { ...card, to: `/problems/${problem._id}`, text: problem.title, action: done ? "Solved today" : "Solve it", done };
};

const revisionCard = (reviews) => {
  const card = { to: "/revision", title: "Revision", color: "var(--color-easy)" };
  const due = reviews?.due.length;
  if (due) return { ...card, text: `${plural(due, "problem")} you got wrong ${due === 1 ? "is" : "are"} back for another try`, action: "Revise now" };
  return { ...card, text: "Problems you got wrong come back until you know them", action: reviews ? "Nothing due today" : "Open", done: Boolean(reviews) };
};

const contestCard = (contest) => {
  if (!contest) return { to: "/contests", title: "JEE contests", text: "Full papers with real marking and a rank", action: "See contests", color: "var(--accent-purple)" };
  const live = contestPhase(contest) === "live";
  return { to: `/contest/${contest._id}`, title: live ? "Contest is live" : "Next contest", text: `${contest.title}, ${contestTime(contest.startTime)}`, action: live ? "Join now" : contest.me ? "You are registered" : "Register", done: Boolean(contest.me) && !live, color: contestColor(contest) };
};

/** What to do today, then other ways to practise. Three cards fill the row and the others scroll in. */
export default function PromoCards() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const row = useRef(null);
  const [daily, setDaily] = useState(null);
  const [contest, setContest] = useState(null);
  const [plans, setPlans] = useState([]);
  const [mine, setMine] = useState({});

  useEffect(() => {
    const quietly = (what) => (err) => console.error(`Could not load ${what}`, err);
    api.get("/problems/daily-problem").then((res) => setDaily(res.data)).catch(quietly("the problem of the day"));
    api.get("/study-plans").then((res) => setPlans(res.data.filter((p) => p.isFeatured).slice(0, 4))).catch(quietly("the study plans"));
  }, []);

  useEffect(() => {
    let current = true;
    const load = (address, use) => api.get(address).then((res) => current && use(res.data)).catch((err) => console.error(`Could not load ${address}`, err));
    setMine({});
    load("/contests", (data) => setContest(data.current.map((c) => withLocalClock(c, data.serverNow)).find((c) => contestPhase(c) !== "ended") || null));
    if (userId) {
      load("/users/me/streak", ({ dailyHistory }) => setMine((prev) => ({ ...prev, days: dailyHistory })));
      load("/users/me/reviews", (reviews) => setMine((prev) => ({ ...prev, reviews })));
    }
    return () => {
      current = false;
    };
  }, [userId]);

  const cards = [
    dailyCard(daily, mine.days),
    ...(userId ? [revisionCard(mine.reviews)] : []),
    contestCard(contest),
    { to: "/quest", title: "Quests", text: "Clear one topic at a time, level by level", action: "Begin", color: "var(--accent-purple)" },
    ...plans.map((plan, i) => ({ to: `/study-plan/${plan._id}`, title: plan.title, text: plan.description, action: "Open plan", color: PLAN_COLORS[i % PLAN_COLORS.length] })),
  ];
  const scroll = (step) => row.current?.scrollBy({ left: step * row.current.clientWidth, behavior: "smooth" });

  return (
    <div className="relative group mb-8">
      <div ref={row} className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 py-1 snap-x">
        {cards.map((card, i) => (
          <Link key={card.title} to={card.to} className="card card-link snap-start relative overflow-hidden w-[248px] sm:w-[calc((100%-24px)/3)] sm:min-w-[212px] h-[132px] shrink-0 p-4 flex flex-col">
            <OrbitArt color={card.color} seed={i} className="scale-75 origin-top-right" />
            <span className="relative font-semibold leading-snug pr-14 line-clamp-1">{card.title}</span>
            <span className="relative mt-1 pr-10 text-[13px] leading-snug text-muted line-clamp-2">{card.text}</span>
            <span className={`relative mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold ${card.done ? "text-success" : ""}`}>
              {card.done && <Check size={14} strokeWidth={3} />}{card.action}{!card.done && <ArrowRight size={14} />}
            </span>
          </Link>
        ))}
      </div>
      {[[-1, "Scroll back", ChevronLeft, "-left-3"], [1, "Scroll on", ChevronRight, "-right-3"]].map(([step, label, Icon, side]) => (
        <button key={label} onClick={() => scroll(step)} aria-label={label} className={`icon-btn icon-btn-outline !rounded-full shadow-pop absolute top-1/2 -translate-y-1/2 ${side} hidden sm:inline-flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity`}>
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}

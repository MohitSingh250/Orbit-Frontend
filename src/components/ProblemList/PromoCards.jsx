import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../api";
import OrbitArt from "../ui/OrbitArt";

const FIXED = [
  { to: "/quest", title: "Quests", text: "Clear one topic at a time, level by level", action: "Begin", color: "var(--accent-purple)" },
  { to: "/contests", title: "JEE contests", text: "Full papers with real marking and a rank", action: "See contests", color: "var(--brand-orange)" },
];
const PLAN_COLORS = ["var(--accent-blue)", "var(--color-easy)", "var(--color-medium)", "var(--accent-purple)"];

/** Other ways to practise: quests, contests and the featured study plans. */
export default function PromoCards() {
  const row = useRef(null);
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api.get("/study-plans")
      .then((res) => setPlans(res.data.filter((p) => p.isFeatured).slice(0, 4)))
      .catch((err) => console.error("Failed to fetch promo plans", err));
  }, []);

  const cards = [
    ...FIXED,
    ...plans.map((plan, i) => ({ to: `/study-plan/${plan._id}`, title: plan.title, text: plan.description, action: "Open plan", color: PLAN_COLORS[i % PLAN_COLORS.length] })),
  ];
  const scroll = (step) => row.current?.scrollBy({ left: step * 280, behavior: "smooth" });

  return (
    <div className="relative group mb-8">
      <div ref={row} className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0 py-1 snap-x">
        {cards.map((card, i) => (
          <Link key={card.to} to={card.to} className="card card-link snap-start relative overflow-hidden w-[248px] h-[132px] shrink-0 p-4 flex flex-col">
            <OrbitArt color={card.color} seed={i} className="scale-75 origin-top-right" />
            <span className="relative font-semibold leading-snug pr-14 line-clamp-1">{card.title}</span>
            <span className="relative mt-1 pr-10 text-[13px] leading-snug text-muted line-clamp-2">{card.text}</span>
            <span className="relative mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold">{card.action} <ArrowRight size={14} /></span>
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

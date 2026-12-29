import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronRight, FileClock, WalletCards } from "lucide-react";
import api from "../../api";
import { FORMATS } from "../../utils/contest";
import { plural } from "../../utils/format";
import { weightText } from "../../utils/syllabus";

const load = (address, params) => api.get(address, { params }).then((res) => res.data).catch(() => null);

/** What is worth doing in the days before a contest: an earlier paper, the two most useful chapters, and the formula cards of today. */
export default function Prepare({ contest, signedIn }) {
  const [steps, setSteps] = useState(null);
  useEffect(() => {
    let current = true;
    Promise.all([load("/contests", { view: "new" }), load("/syllabus"), signedIn ? load("/cards") : null]).then(([list, syllabus, cards]) => {
      if (!current) return;
      const papers = list?.past || [];
      const paper = papers.find((c) => c.format && c.format === contest.format) || papers.find((c) => c.format);
      const chapters = (syllabus?.focus || []).slice(0, 2).map((id) => syllabus.chapters.find((c) => c.id === id)).filter(Boolean);
      setSteps([
        paper && { to: `/contest/${paper._id}/arena?mode=virtual`, Icon: FileClock, title: `Sit ${paper.title}`, text: `An earlier ${FORMATS[paper.format]?.label || "paper"} with the same clock. It does not change your rating.` },
        ...chapters.map((c) => ({ to: `/syllabus/${c.id}`, Icon: BookOpen, title: `Work on ${c.name}`, text: weightText(c.perPaper) })),
        cards?.due ? { to: "/cards/today", Icon: WalletCards, title: `Repeat ${plural(cards.due, "formula card")}`, text: "They are due today." } : { to: "/cards", Icon: WalletCards, title: "Look through the formula cards", text: "A few minutes for each chapter." },
      ].filter(Boolean));
    });
    return () => {
      current = false;
    };
  }, [contest.format, signedIn]);

  if (!steps) return <div role="status" aria-label="Loading" className="skeleton h-[300px] !rounded-card" />;
  return (
    <section aria-labelledby="prepare" className="card animate-fade pt-5 sm:pt-6 pb-2 overflow-hidden">
      <h2 id="prepare" className="mb-1.5 px-5 sm:px-6 text-lg">Get ready</h2>
      <ul>
        {steps.map(({ to, Icon, title, text }) => (
          <li key={to} className="border-b border-line-soft last:border-0">
            <Link to={to} className="group flex items-center gap-4 px-5 sm:px-6 py-3.5 hover:bg-fill/50 transition-colors">
              <Icon size={19} strokeWidth={1.8} className="shrink-0 text-brand-text" />
              <span className="flex-1 min-w-0"><span className="block font-semibold leading-snug">{title}</span><span className="block text-[13px] text-muted">{text}</span></span>
              <ChevronRight size={17} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

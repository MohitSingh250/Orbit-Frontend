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
  const { format } = contest;
  useEffect(() => {
    let current = true;
    // A paper of the same exam that the student has not seen. When they know them all, the latest one again.
    const findPaper = async () => {
      const paper = (await load("/contests", { view: "new", format }))?.past.find((c) => c.format && (!format || c.format === format));
      if (paper || !format) return paper && { paper };
      const known = (await load("/contests", { format }))?.past.find((c) => c.resultsAt && c.questionCount > 0);
      return known && { paper: known, again: true };
    };
    Promise.all([findPaper(), load("/syllabus"), signedIn ? load("/cards") : null]).then(([found, syllabus, cards]) => {
      if (!current) return;
      const chapters = (syllabus?.focus || []).slice(0, 2).map((id) => syllabus.chapters.find((c) => c.id === id)).filter(Boolean);
      setSteps([
        found && {
          to: `/contest/${found.paper._id}/arena?mode=virtual`, Icon: FileClock, title: `Sit ${found.paper.title}${found.again ? " again" : ""}`,
          text: found.again ? "You have sat every earlier paper. A second try shows what you learned from it." : `An earlier ${FORMATS[found.paper.format]?.label || "paper"} with the same clock. It does not change your rating.`,
        },
        ...chapters.map((c) => ({ to: `/syllabus/${c.id}`, Icon: BookOpen, title: `Work on ${c.name}`, text: weightText(c) })),
        cards?.due ? { to: "/cards/today", Icon: WalletCards, title: `Repeat ${plural(cards.due, "formula card")}`, text: "They are due today." } : { to: "/cards", Icon: WalletCards, title: "Look through the formula cards", text: "A few minutes for each chapter." },
      ].filter(Boolean));
    });
    return () => {
      current = false;
    };
  }, [format, signedIn]);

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

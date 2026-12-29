import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import useLabProgress from "../../hooks/useLabProgress";
import usePremium from "../../hooks/usePremium";
import PremiumTag from "../Premium/PremiumTag";
import { GOALS, isOpen, ofChapter } from "./experiments";
import Sketch from "./Sketch";

/** The experiments that belong to a chapter. Nothing when there are none. */
export default function ChapterLab({ chapter }) {
  const { goals } = useLabProgress();
  const { premium } = usePremium();
  const experiments = ofChapter(chapter);
  if (!experiments.length) return null;
  return (
    <section aria-label="Experiments" className="card overflow-hidden">
      <h2 className="px-5 pt-5 pb-1 text-lg">Try it yourself</h2>
      <ul className="pb-2 divide-y divide-line-soft">
        {experiments.map(({ id, name, about }) => (
          <li key={id}>
            <Link to={`/lab/${id}`} className="group flex items-center gap-3 px-5 py-3 hover:bg-fill/60 transition-colors">
              <span className="w-[92px] shrink-0 overflow-hidden rounded-lg border border-line-soft"><Sketch id={id} className="h-[52px]" /></span>
              <span className="flex-1 min-w-0">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium">{name} {!isOpen(id, premium) && <PremiumTag />}</span>
                <span className="block text-[13px] text-muted text-pretty">{goals[id]?.length ? `${goals[id].length} of ${GOALS} goals reached` : about}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

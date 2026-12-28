import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { ofChapter } from "./experiments";

/** The experiments that belong to a chapter. Nothing when there are none. */
export default function ChapterLab({ chapter }) {
  const experiments = ofChapter(chapter);
  if (!experiments.length) return null;
  return (
    <section aria-label="Experiments" className="card overflow-hidden">
      <h2 className="px-5 pt-5 pb-1 text-lg">Try it yourself</h2>
      <ul className="pb-2 divide-y divide-line-soft">
        {experiments.map(({ id, name, about }) => (
          <li key={id}>
            <Link to={`/lab/${id}`} className="group flex items-center gap-3 px-5 py-3 hover:bg-fill/60 transition-colors">
              <span className="flex-1 min-w-0">
                <span className="block font-medium">{name}</span>
                <span className="block text-[13px] text-muted text-pretty">{about}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import OrbitArt from "../ui/OrbitArt";
import Reveal from "../ui/Reveal";
import { subjectStyle } from "../../utils/subjects";

const SUBJECTS = [
  ["Physics", "Mechanics, electrostatics, optics, waves and modern physics."],
  ["Chemistry", "Physical, organic and inorganic, from mole concept to mechanisms."],
  ["Maths", "Calculus, algebra, coordinate geometry, vectors and trigonometry."],
];
const SHOWN = 4;

/** One card per subject with its biggest chapters. Every line opens the matching problems. */
export default function SubjectCards({ counts }) {
  const [chapters, setChapters] = useState(null); // null: still loading

  useEffect(() => {
    api.get("/problems/topics")
      .then((res) => setChapters(res.data))
      .catch((err) => {
        console.error("Could not load chapters:", err);
        setChapters([]);
      });
  }, []);

  return (
    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
      {SUBJECTS.map(([name, text], i) => {
        const { color, Icon } = subjectStyle(name);
        const top = chapters?.filter((c) => c.subject === name).slice(0, SHOWN);
        const count = counts?.[name];
        return (
          <Reveal key={name} delay={i * 60} className="h-full">
            <section aria-label={name} className="card relative overflow-hidden flex flex-col h-full px-6 pt-6 pb-3">
              <OrbitArt color={color} seed={i} />
              <Icon size={26} style={{ color }} />
              <h3 className="mt-7 mb-4 text-[24px]">{name}</h3>
              {top?.length === 0 ? <p className="mb-6 text-muted">{text}</p> : (
                <ul>
                  {(top || Array.from({ length: SHOWN })).map((chapter, n) => (
                    <li key={n} className="border-t border-line-soft">
                      {chapter ? (
                        <Link to={`/problems?${new URLSearchParams({ subject: name, topic: chapter.id })}`} className="flex items-center justify-between gap-3 h-11 font-medium hover:text-brand-text transition-colors">
                          <span className="truncate">{chapter.label}</span>
                          <span className="text-sm font-normal text-faint">{chapter.count}</span>
                        </Link>
                      ) : <span className="flex items-center h-11"><span className="skeleton h-3.5 w-2/5" /></span>}
                    </li>
                  ))}
                </ul>
              )}
              <Link to={`/problems?subject=${name}`} className="mt-auto border-t border-line flex items-center justify-between h-[52px] font-semibold group hover:text-brand-text transition-colors">
                {count ? `All ${count.toLocaleString()} problems` : "All problems"}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </section>
          </Reveal>
        );
      })}
    </div>
  );
}

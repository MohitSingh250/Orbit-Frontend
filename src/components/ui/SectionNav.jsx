import { useEffect, useRef, useState } from "react";
import { lessMotion } from "../../utils/motion";

/** Leads through a long page: `sections` holds [id of the section, name]. It stays below the header and shows where the reader is. */
export default function SectionNav({ sections, label = "On this page" }) {
  const [active, setActive] = useState(sections[0][0]);
  const row = useRef(null);
  const ids = sections.map(([id]) => id).join(" ");
  useEffect(() => {
    const look = () => {
      const line = row.current.getBoundingClientRect().bottom + 90;
      const all = ids.split(" ").map((id) => document.getElementById(id)).filter(Boolean);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const now = atEnd ? all.at(-1) : all.findLast((el) => el.getBoundingClientRect().top <= line) || all[0];
      if (now) setActive(now.id);
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [ids]);
  // On a phone the name of the section is brought into view.
  useEffect(() => {
    const link = row.current.querySelector('[aria-current="true"]');
    if (link) row.current.scrollTo({ left: link.offsetLeft - 40, behavior: lessMotion() ? "auto" : "smooth" });
  }, [active]);
  const open = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: lessMotion() ? "auto" : "smooth" });
  };
  return (
    <nav aria-label={label} className="section-nav">
      <div ref={row} className="section-nav-row no-scrollbar">
        {sections.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={active === id || undefined} onClick={(e) => open(e, id)}>{name}</a>)}
      </div>
    </nav>
  );
}

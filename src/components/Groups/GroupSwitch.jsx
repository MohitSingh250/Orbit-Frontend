import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { nth } from "./groups";

/** The groups of the student in one row. The open one is always in sight, and arrows show when there are more. */
export default function GroupSwitch({ groups, homes, open }) {
  const row = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  useEffect(() => {
    const box = row.current;
    const look = () => setMore({ left: box.scrollLeft > 4, right: box.scrollLeft + box.clientWidth < box.scrollWidth - 4 });
    const showOpen = () => {
      const link = box.querySelector("[aria-current]");
      if (!link) return;
      const [from, to] = [link.offsetLeft - 72, link.offsetLeft + link.offsetWidth + 72];
      if (from < box.scrollLeft) box.scrollTo({ left: from });
      else if (to > box.scrollLeft + box.clientWidth) box.scrollTo({ left: to - box.clientWidth });
    };
    const observer = new ResizeObserver(() => {
      showOpen();
      look();
    });
    observer.observe(box); // this also calls it once
    box.addEventListener("scroll", look, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", look);
    };
  }, [open, groups]);

  const slide = (way) => row.current.scrollBy({ left: way * row.current.clientWidth * 0.7, behavior: lessMotion() ? "auto" : "smooth" });
  return (
    <div className="gr-switch" data-left={more.left || undefined} data-right={more.right || undefined}>
      <nav ref={row} aria-label="My groups">
        {groups.map(({ _id, name, solved, rank, members, weeklyGoal }) => (
          <Link key={_id} to={`/groups/${_id}`} aria-current={_id === open ? "page" : undefined} title={name.length > 24 ? name : undefined}>
            <img src={`/space/groups-${homes[_id]}.webp`} alt="" width="32" height="32" />
            <span><b>{name}</b><small>{members === 1 ? "Only you" : solved > 0 ? `${nth(rank)} of ${members}` : plural(members, "member")}, {solved} of {weeklyGoal}</small></span>
          </Link>
        ))}
      </nav>
      {more.left && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => slide(-1)} className="gr-slide"><ChevronLeft size={18} /></button>}
      {more.right && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => slide(1)} className="gr-slide" data-right=""><ChevronRight size={18} /></button>}
    </div>
  );
}

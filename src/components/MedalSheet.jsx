import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Ticket } from "lucide-react";
import { plural } from "../utils/format";
import { daysIn, monthKey, monthName } from "../utils/months";
import Coins from "./ui/Coins";
import Medal from "./ui/Medal";
import Modal from "./ui/Modal";

/** The twelve medals of a year. `history` holds the days with a solved daily problem; a click on a month opens it on the dial. */
export default function MedalSheet({ open, onClose, user, history, today, firstMonth, onPick }) {
  const thisYear = Number(today.slice(0, 4));
  const firstYear = Number(firstMonth.slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const months = Array.from({ length: 12 }, (_, i) => {
    const key = monthKey(year, i + 1);
    return { key, number: i + 1, total: daysIn(year, i + 1), solved: history.filter((d) => d.startsWith(key)).length, future: key > today.slice(0, 7), closed: key < firstMonth };
  });
  // On a phone the current month can be below the edge.
  const list = useRef(null);
  useEffect(() => {
    if (open) list.current?.querySelector("[data-now]")?.scrollIntoView({ block: "nearest" });
  }, [open]);
  const won = months.filter((m) => m.solved === m.total).length;

  return (
    <Modal
      open={open} onClose={onClose} title={`Medals of ${year}`} size="lg"
      description="Solve the daily problem on every day of a month to win its medal. It goes on your profile too."
      footer={user && (
        <div className="w-full flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <Coins amount={user.orbitCoins || 0} />
          <span className="flex items-center gap-1.5 text-muted"><Ticket size={17} className="text-brand-text" /> {plural(user.timeTravelTickets || 0, "Time Travel ticket")}</span>
          <Link to="/store" className="link ml-auto">Open the store</Link>
        </div>
      )}
    >
      <div className="flex items-center gap-1 mb-5">
        <p className="text-sm text-muted">{won > 0 ? `${plural(won, "medal")} won this year.` : "No medal won this year yet."}</p>
        {firstYear < thisYear && (
          <span className="ml-auto flex">
            <button type="button" onClick={() => setYear(year - 1)} disabled={year <= firstYear} aria-label="Previous year" className="icon-btn"><ChevronLeft size={17} /></button>
            <button type="button" onClick={() => setYear(year + 1)} disabled={year >= thisYear} aria-label="Next year" className="icon-btn"><ChevronRight size={17} /></button>
          </span>
        )}
      </div>
      <ul ref={list} className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-4 gap-y-6">
        {months.map(({ key, number, total, solved, future, closed }) => (
          <li key={key} data-now={key === today.slice(0, 7) || undefined}>
            <button
              type="button" disabled={future || closed} aria-label={`${monthName(number)}: ${solved} of ${total} solved`}
              onClick={() => onPick(key)} className="group w-full flex flex-col items-center gap-2 rounded-xl disabled:opacity-60"
            >
              <Medal month={number} earned={solved === total} share={solved / total} text={solved || "–"} className="w-full max-w-[96px] group-enabled:group-hover:scale-105 transition-transform duration-300" />
              <span className="text-center leading-tight">
                <span className="block text-sm font-semibold">{monthName(number)}</span>
                <span className="text-[13px] text-muted tabular-nums">{solved === total ? "Won" : future ? "Not yet" : closed ? "Closed" : `${solved} of ${total}`}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

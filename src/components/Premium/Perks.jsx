import { useContext } from "react";
import { Ticket } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { subjectStyle } from "../../utils/subjects";
import Avatar from "../Avatar";
import { EXPERIMENTS, PREMIUM_EXPERIMENTS } from "../Lab/experiments";
import Sketch from "../Lab/Sketch";
import Coins from "../ui/Coins";

const SHOWN = ["orbit", "galton", "matrix"];
// How the advice moves the questions of a paper: [subject, length of the line, place in the better order]
const ORDER = [["Physics", 104, 3], ["Chemistry", 146, 1], ["Maths", 84, 4], ["Chemistry", 124, 2]];

const spot = (i, of, r) => [60 + r * Math.sin((2 * Math.PI * i) / of), 60 - r * Math.cos((2 * Math.PI * i) / of)];

/** Thirty dots for thirty questions. The golden ones are those that Premium adds. */
const Dots = ({ free, all }) => (
  <svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">
    {Array.from({ length: all }, (_, i) => {
      const [cx, cy] = spot(i + 0.5, all, 50);
      return <circle key={i} cx={cx} cy={cy} r="4" fill={i < free ? "var(--border-primary)" : "var(--gold)"} className="perk-dot" style={{ "--i": i }} />;
    })}
    <text x="60" y="60" textAnchor="middle" dominantBaseline="central" fontSize="32" fontWeight="700" fill="var(--text-primary)">{all}</text>
  </svg>
);

const Order = () => (
  <ol aria-hidden="true" className="perk-order">
    {ORDER.map(([subject, width, place], i) => (
      <li key={i} style={{ "--to": place - 1 - i }}><span style={{ backgroundColor: subjectStyle(subject).color, width }} /></li>
    ))}
  </ol>
);

function Perk({ title, text, children, stage = "", className = "" }) {
  return (
    <li className={`perk card ${className}`}>
      <div className={`perk-stage ${stage}`}>{children}</div>
      <div className="p-5">
        <h3 className="text-[17px] leading-snug">{title}</h3>
        <p className="mt-1.5 text-[15px] text-muted text-pretty">{text}</p>
      </div>
    </li>
  );
}

/** What Premium opens, one card for each. The numbers come from the server. */
export default function Perks({ free, premium }) {
  const { user } = useContext(AuthContext);
  return (
    <ul className="stagger grid gap-4 sm:grid-cols-2 desk:grid-cols-3">
      <Perk title={`All ${EXPERIMENTS.length} experiments`} text={`${PREMIUM_EXPERIMENTS.length} more on top of the free ones, each with goals and questions to predict.`} stage="perk-sketches" className="sm:col-span-2">
        {SHOWN.map((id) => <Sketch key={id} live id={id} className="h-full" />)}
      </Perk>
      <Perk title="Advice after every contest" text="Which questions cost you marks, and in which order they would have brought more.">
        <Order />
      </Perk>
      <Perk title={`Sets of up to ${premium.setSize} questions`} text={`Without Premium a set has up to ${free.setSize}, and you can make ${free.setsPerDay} a day. With it there are ${premium.setsPerDay} a day.`}>
        <Dots free={free.setSize} all={premium.setSize} />
      </Perk>
      <Perk title="More coins every day" text={`The problem of the day brings ${premium.dailyCoins} coins instead of ${free.dailyCoins}, and ten solved problems in a week bring 35 more.`}>
        <span className="flex items-baseline gap-4"><s className="text-xl text-faint">{free.dailyCoins}</s><Coins amount={premium.dailyCoins} sign="+" size={34} className="text-[40px] leading-none !font-bold" /></span>
      </Perk>
      <Perk title="A ticket every month" text="A Time Travel ticket lets you solve a missed problem of the day later and keep your streak.">
        <span className="perk-ticket"><Ticket size={26} aria-hidden="true" /> Time Travel</span>
      </Perk>
      <Perk title="A golden ring" text="Around your picture in the menu and on your profile." className="sm:col-span-2 desk:col-span-3 perk-wide">
        <span className="gold-ring perk-ring"><Avatar src={user?.avatar} alt="" className="w-[76px] h-[76px] rounded-full object-cover" /></span>
      </Perk>
    </ul>
  );
}

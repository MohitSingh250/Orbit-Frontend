import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, CalendarCheck2, CalendarRange, CheckCircle2, Crown, FilePlus2, Flag, Flame, Lightbulb, Medal, PencilLine, ShieldAlert, Swords, Trophy } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";
import EmptyState from "./EmptyState";
import PremiumTag from "./Premium/PremiumTag";
import Bar from "./ui/Bar";
import Coins from "./ui/Coins";
import OrbitArt from "./ui/OrbitArt";
import { RowsSkeleton } from "./ui/Skeleton";

const ICONS = {
  practice: PencilLine, daily: CalendarCheck2, streak7: Flame, streak30: Flame, weeklyPremium: Crown, question: FilePlus2, solution: Lightbulb, issue: Flag,
  violation: ShieldAlert, joinContest: Swords, bothContests: CalendarRange, first: Trophy, second: Medal, third: Medal, top50: Medal,
};

const Done = () => <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success animate-pop"><CheckCircle2 size={16} /> Done</span>;

/** How far a mission is that takes more than one step. */
function Steps({ value, target, unit }) {
  const text = `${value} of ${target} ${unit}`;
  return (
    <span className="mt-3 flex items-center gap-3">
      <Bar value={value / target} label={text} className="flex-1 max-w-[160px]" />
      <span aria-hidden="true" className="text-[13px] text-muted tabular-nums">{text}</span>
    </span>
  );
}

/** One way to earn coins: what to do, how far it is and what it brings. The whole card leads to the place where it is done. */
function Mission({ mission: { id, title, text, reward, each, link, done, progress, locked } }) {
  const Icon = ICONS[id] || Trophy;
  const Frame = link && !done ? Link : "div";
  return (
    <Frame {...(Frame === Link && { to: link })} className={`group card h-full flex gap-4 p-4 sm:p-5 ${Frame === Link ? "card-link" : ""}`}>
      <span className={`w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-fill ${done ? "text-success" : "text-brand-text"}`}><Icon size={19} aria-hidden="true" /></span>
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="flex items-start justify-between gap-3">
          <span className={`font-semibold leading-snug text-pretty ${done ? "text-muted" : ""}`}>{title}</span>
          {done ? <Done /> : <span className="flex items-center gap-1 text-sm"><Coins amount={reward} sign="+" size={15} className="text-sm" />{each && <span className="text-[13px] text-muted">each</span>}</span>}
        </span>
        <span className="mt-1 block text-[13.5px] leading-normal text-muted text-pretty">{text}</span>
        {locked ? <span className="mt-3"><PremiumTag /></span> : progress && <Steps {...progress} />}
      </span>
      {Frame === Link && <ArrowRight size={17} aria-hidden="true" className="self-center shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink max-sm:hidden" />}
    </Frame>
  );
}

/** Every way to earn OrbitCoins, with how it works and when the coins arrive. */
export default function Missions() {
  const { user, refreshUser } = useContext(AuthContext);
  const userId = user?._id;
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [justDone, setJustDone] = useState(null); // The mission whose coin turns

  const load = useCallback(() => {
    if (!userId) return;
    api
      .get("/users/me/missions")
      .then((res) => setGroups(res.data.groups))
      .catch((err) => setError(errorMessage(err, "Could not load missions")));
  }, [userId]);

  useEffect(load, [load]);

  if (!user) {
    return (
      <EmptyState compact title="Sign in to earn OrbitCoins" text="Missions track your own progress, so you need an account.">
        <Link to="/login" state={{ from: "/earn" }} className="btn btn-primary">Sign in</Link>
      </EmptyState>
    );
  }
  if (error) return <EmptyState compact title="Missions unavailable" text={error} />;
  if (!groups) return <div className="card"><RowsSkeleton rows={6} /></div>;

  const checkIn = async (id) => {
    setClaiming(true);
    try {
      const { data } = await api.post("/users/me/check-in");
      toast.success(data.message);
      setJustDone(id);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not check in"));
    } finally {
      setClaiming(false);
      load();
    }
  };

  const today = groups.flatMap((group) => group.missions).find((mission) => mission.id === "checkin");

  return (
    <div className="animate-fade space-y-10">
      {today && (
        <section className="card relative overflow-hidden p-6 sm:p-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <OrbitArt color="var(--color-medium)" className="scale-125 origin-top-right max-sm:hidden" />
          <div className="relative flex-1 min-w-[220px]">
            <h2 className="text-xl">{today.done ? "You checked in today" : "Check in for today"}</h2>
            <p className="mt-1 text-muted">{today.done ? "The next coin is ready tomorrow." : "One click a day, and the coin is yours."}</p>
          </div>
          <div className="relative flex items-center gap-5 sm:mr-24">
            <Coins amount={today.reward} sign="+" size={26} spin={justDone === today.id} className="text-xl" />
            {today.done ? <Done /> : <button type="button" onClick={() => checkIn(today.id)} disabled={claiming || !today.claimable} className="btn btn-primary">Check in</button>}
          </div>
        </section>
      )}
      {groups.map((group) => {
        const missions = group.missions.filter((mission) => mission !== today);
        return (
          <section key={group.title}>
            <h2 className="text-lg">{group.title}</h2>
            <p className="mt-0.5 mb-4 text-sm text-muted text-pretty">{group.note}</p>
            <ul className={`stagger grid gap-3.5 md:grid-cols-2 ${missions.length % 3 === 0 ? "xl:grid-cols-3" : ""}`}>{missions.map((mission) => <li key={mission.id}><Mission mission={mission} /></li>)}</ul>
          </section>
        );
      })}
    </div>
  );
}

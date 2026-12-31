import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, CircleCheck, Megaphone, Plus } from "lucide-react";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { amount } from "../../utils/admin";
import LogLines from "./LogLines";
import NextContest from "./NextContest";
import Pulse from "./Pulse";

const COLOR = { urgent: "text-danger", todo: "text-ink", info: "text-faint" };
const VERB = { papers: "Fill", results: "Give out", orders: "Send", contributions: "Review", quality: "Look at them", setup: "See why" };

/** What waits for an admin, the most urgent first: how many, what, and what to do. */
function Attention({ items }) {
  return (
    <section className="adm-card adm-flush">
      <header><h2>Needs your attention</h2></header>
      {items.length === 0 && <p className="flex items-center gap-2.5 pb-3 text-muted"><CircleCheck size={18} className="text-success" /> Everything is done. Nothing is waiting for you.</p>}
      <ul className="adm-lines">
        {items.map(({ id, count, text, link, level }) => (
          <li key={id}>
            <Link to={link} className="group">
              <b className={`min-w-[34px] shrink-0 text-right text-[19px] leading-none tracking-[-0.02em] ${COLOR[level] || COLOR.info}`}>{amount(count)}</b>
              <span className="flex-1 min-w-0">{level === "urgent" && <span className="sr-only">Urgent: </span>}{text.startsWith(`${count} `) ? text.slice(`${count} `.length) : text}</span>
              <span className="shrink-0 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted transition-colors group-hover:text-brand-text">{VERB[id] || "Open"} <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "New problem", and only "Problem" beside the plus on a phone, where three buttons share one line. */
const New = ({ children }) => <span className="max-sm:first-letter:uppercase max-sm:inline-block"><span className="max-sm:hidden">New </span>{children}</span>;

export default function AdminDashboard() {
  const { stats, statsError, refresh } = useOutletContext();
  const known = stats?.attention; // An older server does not count the open work
  return (
    <Page
      width="full" title="Overview"
      actions={(
        <>
          <Link to="/admin/announcements" className="btn btn-secondary max-sm:px-3!"><Megaphone size={16} /> Announce</Link>
          <Link to="/admin/problems/create" className="btn btn-secondary max-sm:px-3!"><Plus size={16} /> <New>problem</New></Link>
          <Link to="/admin/contests/create" className="btn btn-secondary max-sm:px-3!"><Plus size={16} /> <New>contest</New></Link>
        </>
      )}
    >
      {statsError && <p role="alert" className="notice notice-error mb-5 flex flex-wrap items-center justify-between gap-3">{statsError} <button type="button" onClick={refresh} className="btn btn-sm btn-secondary">Try again</button></p>}
      {!stats && !statsError && <CardsSkeleton cards={4} height="h-80" className="grid gap-4 lg:grid-cols-2" />}
      {stats && (
        <>
          <div className={`grid gap-4 ${known ? "xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]" : ""}`}>
            <Pulse week={stats.week} activity={stats.activity} />
            {known && <NextContest contest={stats.nextContest} />}
          </div>
          {known && (
            <div className="mt-4 grid gap-4 xl:grid-cols-2 items-start">
              <Attention items={known} />
              <section className="adm-card adm-flush">
                <header><h2>Last changes by admins</h2><Link to="/admin/log" className="text-sm font-medium text-muted hover:text-ink transition-colors">Show all</Link></header>
                <LogLines entries={(stats.recent || []).slice(0, 5)} />
              </section>
            </div>
          )}
        </>
      )}
    </Page>
  );
}

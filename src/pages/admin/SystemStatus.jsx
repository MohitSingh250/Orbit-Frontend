import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { CircleCheck, Play, RefreshCw, TriangleAlert } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import { errorMessage } from "../../utils/errors";
import { dateTime, timeAgo } from "../../utils/format";

const LEVEL = { ok: ["bg-success", "Ready"], warn: ["bg-medium", "Needs a look"], off: ["bg-faint", "Off"], failed: ["bg-danger", "Failed"] };
const Dot = ({ level }) => <span title={LEVEL[level]?.[1]} className={`w-2 h-2 shrink-0 rounded-full ${LEVEL[level]?.[0] || "bg-faint"}`}><span className="sr-only">{LEVEL[level]?.[1]}: </span></span>;

/** One thing with its state: a dot, the name, what it means, and a word at the end. */
const Line = ({ level, name, text, end }) => (
  <li><div className={text ? "!items-start" : ""}><span className="flex h-[1.4em] items-center"><Dot level={level} /></span><span className="flex-1 min-w-0"><b className="font-semibold">{name}</b>{text && <span className="block text-[13.5px] text-muted break-words">{text}</span>}</span>{end && <span className="shrink-0 text-[13px] text-faint">{end}</span>}</div></li>
);
const Facts = ({ rows }) => <dl className="adm-facts">{rows.filter(([, value]) => value !== null && value !== undefined && value !== "").map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

/** The whole state in one sentence. What failed counts more than what is only switched off. */
function Verdict({ services, database, jobs }) {
  const failed = [!database.ok && "The database", ...services.filter(({ level }) => level === "failed").map(({ name }) => name), jobs.list.some((job) => job.error) && "Contest jobs"].filter(Boolean);
  const named = (level) => services.filter((service) => service.level === level).map(({ name }) => name);
  const [warn, off] = [named("warn"), named("off")];
  const list = (names) => new Intl.ListFormat("en").format(names);
  const more = [warn.length && `Needs a look: ${list(warn)}.`, off.length && `Switched off: ${list(off)}.`].filter(Boolean).join(" ");
  const Sign = failed.length ? TriangleAlert : CircleCheck;
  return (
    <section aria-label="In short" className="adm-card mb-4 flex items-center gap-4">
      <Sign size={30} strokeWidth={1.7} aria-hidden="true" className={`shrink-0 ${failed.length ? "text-danger" : "text-success"}`} />
      <div className="min-w-0"><h2>{failed.length ? `Not working: ${list(failed)}` : "Orbit is running"}</h2>{more && <p className="mt-0.5 text-[14.5px] text-muted">{more}</p>}</div>
    </section>
  );
}

/** Most jobs ran in the last round, which is named above the list. Only the others show a time. */
const old = (at, last) => new Date(last) - new Date(at) > 60000;

/** Whether everything that Orbit needs is connected and running. */
export default function SystemStatus() {
  const { refresh } = useOutletContext();
  const { data, error, reload } = useLoaded("/admin/system", { keep: true });
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const { data: done } = await api.post("/admin/system/jobs", null, { timeout: 120000 });
      toast.success(done.message);
      refresh();
    } catch (err) {
      toast.error(errorMessage(err, "Could not run the jobs"));
    } finally {
      setBusy(false);
      reload();
    }
  };
  const { services = [], database, jobs, server } = data || {};
  const failed = jobs?.list.filter((job) => job.error).length;
  return (
    <Page width="full" title="System" description="Whether everything that Orbit needs is connected and running." actions={<button type="button" onClick={reload} className="btn btn-secondary"><RefreshCw size={15} /> Look again</button>}>
      {error && <p role="alert" className="notice notice-error flex flex-wrap items-center justify-between gap-3">{error} <button type="button" onClick={reload} className="btn btn-sm btn-secondary">Try again</button></p>}
      {!data && !error && <CardsSkeleton cards={4} height="h-56" className="grid gap-4 lg:grid-cols-2" />}
      {data && <Verdict services={services} database={database} jobs={jobs} />}
      {data && (
        <div className="grid gap-4 lg:grid-cols-2 items-start">
          <div className="space-y-4 min-w-0">
            <section className="adm-card adm-flush">
              <header><h2>Services</h2></header>
              <ul className="adm-lines">{services.map(({ id, ...service }) => <Line key={id} {...service} end={service.level === "off" && "Off"} />)}</ul>
            </section>
            <section className="adm-card">
              <header><h2>Database</h2><p className="!text-sm inline-flex items-center gap-2"><Dot level={database.ok ? "ok" : "failed"} /> {database.ok ? "Connected" : "Not connected"}</p></header>
              {database.ok && <Facts rows={[["Answers in", `${amount(database.ms)} ms`], ["Size", `${amount(database.size)} MB`], ["Entries", amount(database.documents)]]} />}
            </section>
            <section className="adm-card">
              <header><h2>Server</h2></header>
              <Facts rows={[["Running since", dateTime(server.startedAt)], ["Memory", `${amount(server.memory)} MB`], ["Version", server.version], ["Node", server.node], ["Mode", server.environment]]} />
            </section>
          </div>
          <section className="adm-card adm-flush">
            <header className="!items-center">
              <div><h2>Contest jobs</h2><p className="mt-0.5 text-sm text-muted">{!jobs.on ? "Switched off on this server" : jobs.at ? `Ran ${timeAgo(jobs.at)}${failed ? `, ${failed} failed` : ""}` : "Have not run yet"}</p></div>
              <button type="button" onClick={run} disabled={busy || !jobs.on} className="btn btn-sm btn-secondary"><Play size={14} /> {busy ? "Running…" : "Run now"}</button>
            </header>
            <ul className="adm-lines">{jobs.list.map((job) => <Line key={job.name} level={job.error ? "failed" : job.at ? "ok" : "off"} name={job.title} text={job.error} end={job.at ? old(job.at, jobs.at) && timeAgo(job.at) : "Not yet"} />)}</ul>
          </section>
        </div>
      )}
    </Page>
  );
}

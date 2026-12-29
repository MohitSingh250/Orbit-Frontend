import { CalendarDays, Crown, Github, Globe, Linkedin, MapPin, Share2 } from "lucide-react";
import { toProfileUrl } from "../../utils/account";
import { lessMotion } from "../../utils/motion";
import { levelOf } from "../../utils/rating";
import { copyText, siteUrl } from "../../utils/share";
import Avatar from "../Avatar";
import OrbitRing from "../ui/OrbitRing";
import Engraving from "./Engraving";

const LINKS = [[Github, "GitHub", "github"], [Linkedin, "LinkedIn", "linkedin"], [Globe, "Website", "website"]];
const COMMUNITY = [["Reputation", "reputation"], ["Views", "views"], ["Solutions", "solutions"], ["Posts", "discuss"]];

/** 12,400 as 12.4k, so that four figures fit beside each other. */
const short = (value) => (value < 10000 ? value.toLocaleString("en-IN") : `${(value / 1000).toFixed(value < 100000 ? 1 : 0)}k`);

/** The student pass: the picture in the middle of an engraving that belongs to this name. It leans towards the mouse. */
export default function Pass({ data, action, as: Heading = "h1" }) {
  const rated = data.ratingHistory?.length > 0;
  const all = (data.totalEasy || 0) + (data.totalMedium || 0) + (data.totalHard || 0);
  const [about, place] = [data.about?.trim(), data.location?.trim()];
  const links = LINKS.map(([Icon, label, field]) => ({ Icon, label, url: toProfileUrl(data[field], field) })).filter((l) => l.url);
  const lean = (e) => {
    if (e.pointerType !== "mouse" || lessMotion()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    const style = e.currentTarget.style;
    style.setProperty("--x", `${x * 100}%`);
    style.setProperty("--y", `${y * 100}%`);
    style.setProperty("--lean-x", `${(0.5 - y) * 7}deg`);
    style.setProperty("--lean-y", `${(x - 0.5) * 9}deg`);
  };
  const rest = (e) => {
    e.currentTarget.style.setProperty("--lean-x", "0deg");
    e.currentTarget.style.setProperty("--lean-y", "0deg");
  };

  return (
    <header className="pass card relative overflow-hidden px-5 pt-7 text-center" onPointerMove={lean} onPointerLeave={rest}>
      <Engraving name={data.username} className="absolute left-1/2 top-[86px] w-[330px] h-[330px] -translate-x-1/2 -translate-y-1/2" />
      <OrbitRing value={(data.totalSolved || 0) / (all || 1)} size={116} stroke={3} label={`${data.totalSolved || 0} of ${all} problems solved`} className="rounded-full bg-surface">
        {data.isPremium
          ? <span className="gold-ring"><Avatar src={data.avatar} className="w-[90px] h-[90px] rounded-full object-cover" /></span>
          : <Avatar src={data.avatar} className="w-[94px] h-[94px] rounded-full object-cover" />}
      </OrbitRing>
      <div className="relative">
        <Heading className="mt-5 text-[23px] leading-tight break-all">{data.username}{data.isPremium && <Crown size={16} className="inline ml-2 -mt-1 text-brand-text" aria-label="Premium member" />}</Heading>
        <p className="mt-1 text-sm text-muted">{data.globalRank ? <>Rank <b className="font-semibold text-ink">{data.globalRank.toLocaleString("en-IN")}</b></> : "Not ranked yet"}{rated && <> · <b className="font-semibold text-ink">{levelOf(data.rating).name}</b></>}</p>
        {about && <p className="mt-3 text-sm text-muted text-pretty whitespace-pre-line break-words">{about}</p>}
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[13px] text-muted [&_li]:min-w-0 [&_li]:flex [&_li]:items-center [&_li]:gap-1.5">
          {place && <li><MapPin size={14} aria-hidden="true" className="shrink-0" /><span className="text-left [overflow-wrap:anywhere]">{place}</span></li>}
          {data.joinedAt && <li><CalendarDays size={14} aria-hidden="true" /><span className="sr-only">Joined</span>{new Date(data.joinedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</li>}
          {links.map(({ Icon, label, url }) => <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="p-1 -m-1 hover:text-ink transition-colors"><Icon size={16} /></a></li>)}
        </ul>
        {data.skills?.length > 0 && <p className="mt-3 flex flex-wrap justify-center gap-1.5">{data.skills.map((skill, i) => <span key={i} className="tag max-w-full whitespace-normal [overflow-wrap:anywhere]">{skill}</span>)}</p>}
        <div className="mt-5 mx-auto max-w-[300px] flex justify-center gap-2 [&>:first-child:not(:last-child)]:flex-1">
          {action}
          <button type="button" onClick={() => copyText(siteUrl(`/profile/${data._id}`), "Link copied")} aria-label="Share this profile" className="btn btn-secondary !px-3"><Share2 size={16} />{!action && "Share"}</button>
        </div>
      </div>
      <dl className="relative mt-5 -mx-5 px-2 py-3.5 grid grid-cols-4 border-t border-line-soft">
        {COMMUNITY.map(([label, key]) => <div key={key} className="flex flex-col-reverse"><dt className="text-[11.5px] text-faint">{label}</dt><dd className="text-[15px] leading-tight font-semibold">{short(data[key] || 0)}</dd></div>)}
      </dl>
    </header>
  );
}

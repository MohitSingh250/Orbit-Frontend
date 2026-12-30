import { CalendarDays, Crown, Eye, FileText, Github, Globe, Linkedin, MapPin, MessagesSquare, Share2, Star } from "lucide-react";
import { toProfileUrl } from "../../utils/account";
import { levelOf } from "../../utils/rating";
import { copyText, siteUrl } from "../../utils/share";
import Avatar from "../Avatar";
import OrbitRing from "../ui/OrbitRing";
import Engraving from "./Engraving";

const LINKS = [[Github, "GitHub", "github"], [Linkedin, "LinkedIn", "linkedin"], [Globe, "Website", "website"]];
const COMMUNITY = [["Reputation", "reputation", Star], ["Profile views", "views", Eye], ["Solutions", "solutions", FileText], ["Posts", "discuss", MessagesSquare]];

/** The short form of a link: the name on GitHub and LinkedIn, the address of a website. */
const nameOf = (url, field) => {
  const words = url.replace(/^https?:\/\/(www\.)?/i, "").replace(/[?#].*$/, "").split("/").filter(Boolean);
  const name = (field === "website" ? words[0] : words.at(-1)) || url;
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

/** Who the student is. It stands on the page without a card: the picture in its ring, before an engraving that belongs to this name. */
export default function Pass({ data, action }) {
  const rated = data.ratingHistory?.length > 0;
  const all = (data.totalEasy || 0) + (data.totalMedium || 0) + (data.totalHard || 0);
  const [about, place] = [data.about?.trim(), data.location?.trim()];
  const links = LINKS.map(([Icon, label, field]) => ({ Icon, label, field, url: toProfileUrl(data[field], field) })).filter((l) => l.url);

  return (
    <header className="@container">
      <div className="grid grid-cols-1 gap-x-14 gap-y-5 @2xl:grid-cols-2">
        <div>
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <Engraving name={data.username} className="absolute left-1/2 top-1/2 w-[164px] h-[164px] max-w-none -translate-1/2" />
              <OrbitRing value={(data.totalSolved || 0) / (all || 1)} size={96} stroke={3} label={`${data.totalSolved || 0} of ${all} problems solved`} className="rounded-full bg-canvas">
                {data.isPremium
                  ? <span className="gold-ring"><Avatar src={data.avatar} className="w-[72px] h-[72px] rounded-full object-cover" /></span>
                  : <Avatar src={data.avatar} className="w-[76px] h-[76px] rounded-full object-cover" />}
              </OrbitRing>
            </div>
            <div className="relative min-w-0">
              <h1 className={`leading-tight [overflow-wrap:anywhere] ${data.username.length > 13 ? "text-[18px]" : "text-[22px]"}`}>{data.username}{data.isPremium && <Crown size={16} className="inline ml-2 -mt-1 text-brand-text" aria-label="Premium member" />}</h1>
              {rated && <p className="mt-0.5 text-sm text-muted">{levelOf(data.rating).name}</p>}
              <p className="mt-1.5 text-[15px] text-muted">{data.globalRank ? <>Rank <b className="font-semibold text-ink">{data.globalRank.toLocaleString("en-IN")}</b></> : "Not ranked yet"}</p>
            </div>
          </div>
          {about && <p className="mt-5 text-[14.5px] leading-relaxed text-muted text-pretty whitespace-pre-line break-words">{about}</p>}
          <div className="mt-5 flex gap-2 [&>:first-child:not(:last-child)]:flex-1">
            {action}
            <button type="button" onClick={() => copyText(siteUrl(`/profile/${data._id}`), "Link copied")} aria-label="Share this profile" className="btn btn-secondary !px-3"><Share2 size={16} />{!action && "Share"}</button>
          </div>
        </div>
        <div>
          <ul className="space-y-3 text-[14.5px] text-muted [&_svg]:shrink-0 [&_:is(li,a)]:flex [&_:is(li,a)]:items-center [&_:is(li,a)]:gap-3 [&_:is(li,a)]:min-w-0">
            {place && <li><MapPin size={17} aria-hidden="true" /><span className="[overflow-wrap:anywhere]">{place}</span></li>}
            {links.map(({ Icon, label, field, url }) => <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="hover:text-ink transition-colors"><Icon size={17} aria-hidden="true" /><span className="truncate">{nameOf(url, field)}</span></a></li>)}
            {data.joinedAt && <li><CalendarDays size={17} aria-hidden="true" /><span>Joined {new Date(data.joinedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span></li>}
          </ul>
          {data.skills?.length > 0 && <p className="mt-4 flex flex-wrap gap-1.5">{data.skills.map((skill, i) => <span key={i} className="tag max-w-full whitespace-normal [overflow-wrap:anywhere]">{skill}</span>)}</p>}
        </div>
      </div>
      <section aria-label="Community" className="mt-6 pt-5 border-t border-line">
        <h2 className="text-[16px]">Community</h2>
        <dl className="mt-3 grid grid-cols-1 gap-x-14 gap-y-1 @2xl:grid-cols-2">
          {COMMUNITY.map(([label, key, Icon]) => (
            <div key={key} className="flex items-center gap-3 min-h-8 text-[14.5px]">
              <Icon size={17} aria-hidden="true" className="shrink-0 text-faint" /><dt className="flex-1 text-muted">{label}</dt><dd className="font-semibold">{(data[key] || 0).toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </header>
  );
}

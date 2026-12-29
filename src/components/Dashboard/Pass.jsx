import { Crown, Share2 } from "lucide-react";
import { lessMotion } from "../../utils/motion";
import { levelOf } from "../../utils/rating";
import { copyText, siteUrl } from "../../utils/share";
import Avatar from "../Avatar";
import OrbitRing from "../ui/OrbitRing";
import Engraving from "./Engraving";

const LINE = 34;
/** The two lines at the bottom of a passport, with what Orbit knows. */
const codeOf = (data) =>
  [`ORBIT<<${data.username}`, `${data.joinedAt ? new Date(data.joinedAt).getFullYear() : ""}<<${data.totalSolved || 0}SOLVED<<${data.ratingHistory?.length ? `${data.rating}<${levelOf(data.rating).name}` : "NEW"}`]
    .map((line) => line.toUpperCase().replace(/[^A-Z0-9<]/g, "<").slice(0, LINE).padEnd(LINE, "<"));

/** The student pass: the picture in the middle of an engraving that belongs to this name. It leans towards the mouse. */
export default function Pass({ data, action, as: Heading = "h1" }) {
  const all = (data.totalEasy || 0) + (data.totalMedium || 0) + (data.totalHard || 0);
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
      <Engraving name={data.username} className="absolute left-1/2 top-[86px] w-[284px] h-[284px] -translate-x-1/2 -translate-y-1/2" />
      <OrbitRing value={(data.totalSolved || 0) / (all || 1)} size={116} stroke={4} label={`${data.totalSolved || 0} of ${all} problems solved`} className="rounded-full bg-surface">
        {data.isPremium
          ? <span className="gold-ring"><Avatar src={data.avatar} className="w-[86px] h-[86px] rounded-full object-cover" /></span>
          : <Avatar src={data.avatar} className="w-[90px] h-[90px] rounded-full object-cover" />}
      </OrbitRing>
      <div className="relative">
        <Heading className="mt-9 text-[23px] leading-tight break-all">{data.username}{data.isPremium && <Crown size={16} className="inline ml-2 -mt-1 text-brand-text" aria-label="Premium member" />}</Heading>
        <p className="mt-1 text-sm text-muted">{data.globalRank ? <>Rank <b className="font-semibold text-ink">{data.globalRank.toLocaleString("en-IN")}</b></> : "Not ranked yet"}{data.ratingHistory?.length > 0 && <> · <b className="font-semibold text-ink">{levelOf(data.rating).name}</b></>}</p>
        {data.about && <p className="mt-3 text-sm text-muted text-pretty whitespace-pre-line break-words">{data.about}</p>}
        <div className="mt-5 mx-auto max-w-[300px] flex justify-center gap-2 [&>:first-child:not(:last-child)]:flex-1">
          {action}
          <button type="button" onClick={() => copyText(siteUrl(`/profile/${data._id}`), "Link copied")} aria-label="Share this profile" className="btn btn-secondary !px-3"><Share2 size={16} />{!action && "Share"}</button>
        </div>
      </div>
      <p aria-hidden="true" className="relative mt-5 -mx-5 px-5 py-3 border-t border-dashed border-line font-mono text-[10px] leading-[1.7] tracking-[0.06em] text-faint text-left whitespace-pre overflow-hidden">{codeOf(data).join("\n")}</p>
    </header>
  );
}

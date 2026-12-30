import { Check, Crown, Plus, Send, UserPlus } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import ShareLink from "../components/ShareLink";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { shortDate } from "../utils/format";
import { siteUrl } from "../utils/share";

export default function Invite() {
  const { data, error } = useLoaded("/invites/me");
  if (error) return <EmptyState title="Your invite link did not load" text={error} />;
  if (!data) return <PageSkeleton />;
  const { code, solves, days, maxRewards, friends } = data;

  const steps = [
    [Send, "Send your link", "To a friend from school, coaching or the hostel."],
    [UserPlus, "Your friend joins", `They sign up and solve ${solves} problems.`],
    [Crown, `${days} days of Premium`, "For both of you, as soon as that is done."],
  ];

  return (
    <Page title="Invite friends" width="full" description={`When a friend joins with your link and solves ${solves} problems, you both get ${days} days of Premium.`}>
      <div className="split">
        <div>
          <section aria-label="Your invitation" className="invite-pass">
            <div className="invite-pass-main">
              <p className="text-sm text-muted">Your code</p>
              <p className="mt-1.5 mb-7 text-[clamp(34px,4.4vw,58px)] leading-none font-bold tracking-[0.05em] break-all">{code}</p>
              <ShareLink label="Your link" url={siteUrl(`/signup?ref=${code}`)} message={`I practise for JEE on Orbit. Join with my link, solve ${solves} problems, and we both get ${days} days of Premium:`} />
            </div>
            <div className="invite-pass-stub">
              <img src="/space/fp-rocket.webp" alt="" className="h-[150px] w-auto" />
              <p className="text-center"><b className="block text-[22px] leading-tight font-bold">{days} days</b><span className="text-sm text-muted">of Premium for both</span></p>
            </div>
          </section>

          <ol className="mt-3.5 grid gap-3.5 md:grid-cols-3">
            {steps.map(([Icon, title, text]) => (
              <li key={title} className="card flex items-start gap-3.5 p-5">
                <Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-text" />
                <span><span className="block font-semibold leading-snug">{title}</span><span className="mt-0.5 block text-sm text-muted text-pretty">{text}</span></span>
              </li>
            ))}
          </ol>
        </div>

        <section>
          <h2 className="mb-3 flex items-baseline justify-between text-lg">Friends who joined <span className="text-sm font-medium text-faint tabular-nums">{friends.length} of {maxRewards}</span></h2>
          <ol aria-hidden="true" className="mb-5 grid grid-cols-10 desk:grid-cols-5 gap-2.5 max-w-[560px]">
            {Array.from({ length: maxRewards }, (_, i) => (
              <li key={i} className={`aspect-square rounded-full grid place-items-center ${friends[i] ? "" : "border border-dashed border-line text-faint"}`}>
                {friends[i] ? <Avatar src={friends[i].avatar} alt="" className={`w-full h-full rounded-full object-cover ${friends[i].rewarded ? "ring-2 ring-success ring-offset-2 ring-offset-canvas" : ""}`} /> : i === friends.length && <Plus size={16} />}
              </li>
            ))}
          </ol>
          {friends.length === 0 ? <p className="text-sm text-muted text-pretty">Nobody yet. A message to one friend from your class is a good start.</p> : (
            <ul className="rows">
              {friends.map((friend) => (
                <li key={friend._id} className="flex items-center gap-3 px-3 py-2.5">
                  <Avatar src={friend.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                  <span className="flex-1 min-w-0"><span className="block font-medium truncate">{friend.username}</span><span className="block text-[13px] text-faint">Joined {shortDate(friend.createdAt)}</span></span>
                  {friend.rewarded ? <span className="flex items-center gap-1.5 text-[13px] font-medium text-success"><Check size={15} strokeWidth={3} /> {days} days</span> : (
                    <span className="w-24 text-right text-[13px] text-muted">{Math.min(friend.solved, solves)} of {solves} solved<Bar value={friend.solved / solves} className="mt-1.5" /></span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-[13px] text-faint text-pretty">You can earn this for up to {maxRewards} friends. Second accounts of your own are against the rules.</p>
        </section>
      </div>
    </Page>
  );
}

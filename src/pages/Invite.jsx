import { Check } from "lucide-react";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import ShareLink from "../components/ShareLink";
import Bar from "../components/ui/Bar";
import OrbitArt from "../components/ui/OrbitArt";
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

  return (
    <Page title="Invite friends" width="narrow" description={`When a friend joins with your link and solves ${solves} problems, you both get ${days} days of Premium.`}>
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <OrbitArt color="var(--accent-purple)" seed={4} />
        <p className="relative text-sm text-muted">Your code</p>
        <p className="relative mt-1 mb-6 text-[36px] leading-tight font-bold tracking-[0.06em]">{code}</p>
        <div className="relative"><ShareLink label="Your link" url={siteUrl(`/signup?ref=${code}`)} message={`I practise for JEE on Orbit. Join with my link, solve ${solves} problems, and we both get ${days} days of Premium:`} /></div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg">Friends who joined {friends.length > 0 && <span className="ml-1 text-sm font-medium text-faint">{friends.length}</span>}</h2>
        {friends.length === 0 ? <p className="text-sm text-muted">Nobody yet. A message to one friend from your class is a good start.</p> : (
          <ul className="card divide-y divide-line-soft overflow-hidden">
            {friends.map((friend) => (
              <li key={friend._id} className="flex items-center gap-4 px-4 sm:px-5 py-3.5">
                <Avatar src={friend.avatar} alt="" className="w-9 h-9 rounded-full object-cover border border-line" />
                <span className="flex-1 min-w-0"><span className="block font-medium truncate">{friend.username}</span><span className="block text-[13px] text-faint">Joined {shortDate(friend.createdAt)}</span></span>
                {friend.rewarded ? <span className="flex items-center gap-1.5 text-sm font-medium text-success"><Check size={16} strokeWidth={3} /> {days} days for both</span> : (
                  <span className="w-28 text-right text-[13px] text-muted">{Math.min(friend.solved, solves)} of {solves} solved<Bar value={friend.solved / solves} className="mt-1.5" /></span>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[13px] text-faint">You can earn this for up to {maxRewards} friends. Second accounts of your own are against the rules.</p>
      </section>
    </Page>
  );
}

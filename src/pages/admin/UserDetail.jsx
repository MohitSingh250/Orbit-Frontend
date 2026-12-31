import { useContext } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Gift, Send } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import Avatar from "../../components/Avatar";
import BackLink from "../../components/ui/BackLink";
import Coins from "../../components/ui/Coins";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import Tabs from "../../components/ui/Tabs";
import { AuthContext } from "../../context/AuthContext";
import useLoaded from "../../hooks/useLoaded";
import useTitle from "../../hooks/useTitle";
import { amount, rupees } from "../../utils/admin";
import { signed } from "../../utils/contest";
import { dateTime, plural, shortDate, timeAgo } from "../../utils/format";
import ActivityChart from "./ActivityChart";
import AdminTable from "./AdminTable";
import Figures from "./Figures";
import LogLines from "./LogLines";
import RowMenu from "./RowMenu";
import useUserActions from "./useUserActions";
import { UserTags } from "./Who";

const TABS = [["overview", "Overview"], ["coins", "Coins"], ["purchases", "Orders and payments"], ["contests", "Contests"], ["log", "Changes by admins"]];
const ORDER = { pending: ["Open", "text-medium"], completed: ["Done", "text-success"], cancelled: ["Cancelled", "text-faint"], paid: ["Paid", "text-success"], created: ["Not paid", "text-faint"] };
const Status = ({ is }) => <span className={`font-medium ${ORDER[is]?.[1] || ""}`}>{ORDER[is]?.[0] || is}</span>;

const COINS = [
  { name: "What", main: true, cell: ({ description, category }) => <span title={description}>{description || category}</span> },
  { name: "Amount", right: true, width: 110, cell: ({ type, amount: coins }) => <Coins amount={coins} sign={type === "earn" ? "+" : "−"} size={15} className={type === "earn" ? "text-success" : ""} /> },
  { name: "When", from: "sm", right: true, width: 180, cell: ({ createdAt }) => dateTime(createdAt) },
];
const ORDERS = [
  { name: "Order", main: true, cell: ({ itemName }) => itemName },
  { name: "Price", from: "sm", right: true, width: 100, cell: ({ price }) => <Coins amount={price} size={15} className="!font-medium" /> },
  { name: "Status", width: 96, cell: ({ status }) => <Status is={status} /> },
  { name: "When", from: "md", right: true, width: 130, cell: ({ createdAt }) => shortDate(createdAt) },
];
const PAYMENTS = [
  { name: "Plan", main: true, cell: ({ plan, planName }) => planName || plan },
  { name: "Price", from: "sm", right: true, width: 100, cell: ({ amount: price }) => rupees(price) },
  { name: "Status", width: 96, cell: ({ status }) => <Status is={status} /> },
  { name: "When", from: "md", right: true, width: 130, cell: ({ createdAt }) => shortDate(createdAt) },
];
const ENTRIES = [
  { name: "Contest", main: true, cell: ({ contestId, title, disqualified }) => <><Link to={`/admin/contests/${contestId}/entries`} className="adm-name">{title}</Link>{disqualified && <span className="tag ml-2 bg-danger/12 text-danger">Disqualified</span>}</> },
  { name: "Rank", right: true, width: 70, cell: ({ rank }) => rank ?? "–" },
  { name: "Score", from: "sm", right: true, width: 80, cell: ({ score }) => score ?? "–" },
  { name: "Rating", from: "sm", right: true, width: 84, cell: ({ ratingChange }) => (Number.isFinite(ratingChange) ? <span className={ratingChange > 0 ? "text-success" : ratingChange < 0 ? "text-danger" : ""}>{signed(ratingChange)}</span> : "–") },
  { name: "When", from: "md", right: true, width: 130, cell: ({ startTime }) => shortDate(startTime) },
];
const rowsOf = (rows = []) => ({ rows });

function Overview({ user, stats, activity }) {
  const facts = [
    ["Last solved", user.lastSolvedAt ? timeAgo(user.lastSolvedAt) : "Never"],
    ["Premium", user.premiumUntil ? `${new Date(user.premiumUntil) > Date.now() ? "Until" : "Ended"} ${shortDate(user.premiumUntil)}` : "Never had it"],
    ["Signs in with", user.hasGoogle ? "Google or password" : "Password"], ["Streak tickets", amount(user.timeTravelTickets)],
    ["Invited by", user.invitedBy && <Link to={`/admin/users/${user.invitedBy._id}`} className="link">{user.invitedBy.username}</Link>],
    ["Friends invited", amount(stats.invited)],
  ].filter(([, value]) => value);
  const posts = [["Discussions", stats.discussions], ["Comments", stats.comments], ["Solutions", stats.solutions], ["Contributions", stats.contributions], ["Reputation", user.reputation]];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
      <ActivityChart title="Answers" note="The last 30 days" data={activity} series={[["answers", "Answers"]]} />
      <section className="adm-card"><header><h2>Account</h2></header><dl className="adm-facts">{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></section>
      <section className="adm-card lg:col-span-2"><header className="!mb-3"><h2>In the community</h2></header><dl className="adm-mini">{posts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{amount(value)}</dd></div>)}</dl></section>
    </div>
  );
}

const Part = ({ title, children }) => <section className="adm-card adm-flush"><header><h2>{title}</h2></header>{children}</section>;

/** Everything about one account, and what an admin can do with it. */
export default function UserDetail() {
  const { id } = useParams();
  const { user: me } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const { data, error, reload } = useLoaded(`/admin/users/${id}`, { keep: true });
  const { itemsFor, dialog, ask } = useUserActions(() => reload());
  useTitle(data?.user.username);
  const tab = TABS.some(([name]) => name === params.get("tab")) ? params.get("tab") : "overview";
  if (error) return <EmptyState title="This user did not open" text={error}><Link to="/admin/users" className="btn btn-secondary">All users</Link></EmptyState>;
  if (!data || data.user._id !== id) return <PageSkeleton />;

  const { user, stats, coins, activity = [], transactions, orders, payments, entries, log = [] } = data;
  const isMe = user._id === me?._id;
  const items = itemsFor(user, isMe).slice(2); // The first two are buttons of their own
  return (
    <Page width="full">
      <BackLink to="/admin/users">Users</BackLink>
      <section className="adm-person">
        <header>
          <Avatar src={user.avatar} alt="" className="w-[76px] h-[76px] rounded-full object-cover" />
          <div className="flex-1 min-w-[200px]">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[26px] leading-tight break-all">{user.username} <span className="flex gap-1.5 tracking-normal"><UserTags user={user} me={isMe} /></span></h1>
            <p className="mt-0.5 text-muted break-all">{user.email}</p>
            <p className="mt-0.5 text-sm text-faint">{[`Joined ${shortDate(user.createdAt)}`, user.class, user.location].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/profile/${user._id}`} className="btn btn-ghost max-sm:!px-0 max-sm:mr-2">Profile <ArrowUpRight size={16} /></Link>
            <button type="button" onClick={ask("message", user)} className="btn btn-secondary"><Send size={15} /> Message</button>
            <button type="button" onClick={ask("grant", user)} className="btn btn-secondary"><Gift size={16} /> Give</button>
            <RowMenu label="More actions" items={items} button="More" />
          </div>
        </header>
        {user.isBanned && <p className="notice notice-error mx-5 mb-5 sm:mx-6">Banned{user.bannedAt && ` since ${shortDate(user.bannedAt)}`}. {user.banReason ? `Reason: ${user.banReason}` : "No reason was written down."}</p>}
        <Figures
          items={[
            ["Solved", amount(user.solved), stats.answers ? `${Math.round((stats.correct / stats.answers) * 100)}% of ${plural(stats.answers, "answer")} right` : "No answers yet"],
            ["Streak", plural(user.currentStreak, "day"), `Longest: ${amount(user.longestStreak)}`],
            ["Rating", stats.contests ? amount(user.rating) : "None", plural(stats.contests, "contest")],
            ["OrbitCoins", <Coins key="coins" amount={coins.balance} size={22} />, `${amount(coins.earned)} earned, ${amount(coins.spent)} spent`],
          ]}
        />
      </section>

      <Tabs tabs={TABS} active={tab} onChange={(next) => setParams(next === "overview" ? {} : { tab: next }, { replace: true })} label="About this user" className="mt-3 mb-3 -ml-3" />
      {tab === "overview" && <Overview user={user} stats={stats} activity={activity} />}
      {tab === "coins" && <Part title="Last coins"><AdminTable list={rowsOf(transactions)} columns={COINS} empty="No coins yet" label="Last coins" /><Link to={`/admin/coins/history?q=${encodeURIComponent(user.username)}`} className="btn btn-ghost mt-2">The whole history</Link></Part>}
      {tab === "purchases" && (
        <div className="grid gap-4 xl:grid-cols-2 items-start">
          <Part title="Orders in the store"><AdminTable list={rowsOf(orders)} columns={ORDERS} empty="No orders yet" label="Orders" /></Part>
          <Part title="Payments"><AdminTable list={rowsOf(payments)} columns={PAYMENTS} empty="No payments yet" label="Payments" /></Part>
        </div>
      )}
      {tab === "contests" && <Part title="Last contests"><AdminTable list={rowsOf(entries)} columns={ENTRIES} empty="No contests yet" label="Contests" /></Part>}
      {tab === "log" && <Part title="Changes by admins"><LogLines entries={log} empty="No admin has changed this account" /></Part>}
      {dialog}
    </Page>
  );
}

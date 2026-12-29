import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Ticket } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import useLoaded from "../../hooks/useLoaded";
import { errorMessage } from "../../utils/errors";
import { plural, shortDate } from "../../utils/format";
import Avatar from "../Avatar";
import Bar from "../ui/Bar";
import Coins from "../ui/Coins";
import Skeleton from "../ui/Skeleton";

const FOREVER = 50 * 365 * 24 * 60 * 60 * 1000;
const lastsUntil = ({ isPremium, premiumUntil }) =>
  !isPremium ? "Because you are an admin" : new Date(premiumUntil) - Date.now() > FOREVER ? "For good" : `Until ${shortDate(premiumUntil)}`;

/** The ticket of this month and the mission of this week. */
function Extras({ data: { ticketReady, tickets, week }, onClaim, busy }) {
  return (
    <>
      <div className="flex items-center gap-4">
        <span className="premium-sign"><Ticket size={19} aria-hidden="true" /></span>
        <div className="flex-1 min-w-0"><h3 className="text-base">Ticket of this month</h3><p className="text-sm text-muted">You have {plural(tickets || 0, "Time Travel ticket")}</p></div>
        {ticketReady
          ? <button type="button" onClick={onClaim} disabled={busy} className="btn btn-primary btn-sm">Get ticket</button>
          : <span className="flex items-center gap-1.5 text-sm font-semibold text-success"><Check size={16} strokeWidth={3} aria-hidden="true" /> Received</span>}
      </div>
      <div className="mt-5 pt-5 border-t border-line-soft">
        <div className="flex items-baseline justify-between gap-4"><h3 className="text-base">Mission of this week</h3><Coins amount={week.coins} sign="+" size={16} className="text-sm" /></div>
        <Bar value={week.solved / week.target} color="var(--gold)" label={`${week.solved} of ${week.target} problems`} className="mt-3" />
        <p className="mt-2.5 text-sm text-muted">{week.done ? "Done. The next one starts on Monday." : `${Math.min(week.solved, week.target)} of ${week.target} problems solved`}</p>
      </div>
    </>
  );
}

/** The card of somebody who has Premium: until when, and what it brings this month and this week. */
export default function Membership() {
  const { user, refreshUser } = useContext(AuthContext);
  const { data, error, setData } = useLoaded("/premium/me");
  const [busy, setBusy] = useState(false);
  const claim = async () => {
    setBusy(true);
    try {
      const res = await api.post("/premium/ticket");
      setData((old) => ({ ...old, ticketReady: false, tickets: res.data.tickets }));
      toast.success(res.data.message);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not get the ticket"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section aria-label="Your Premium" className="premium-card card p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <span className="gold-ring"><Avatar src={user.avatar} alt="" className="w-14 h-14 rounded-full object-cover" /></span>
        <div className="min-w-0"><h2 className="text-xl leading-tight">You have Premium</h2><p className="mt-1 text-muted">{lastsUntil(user)}</p></div>
      </div>
      <div className="mt-6 pt-5 border-t border-line-soft">
        {data ? <Extras data={data} onClaim={claim} busy={busy} />
          : error ? <p className="text-sm text-muted">Your ticket and the mission of this week could not be loaded. Try again in a moment.</p>
            : <Skeleton className="h-[142px] !rounded-xl" />}
      </div>
      <Link to="/lab" className="btn btn-secondary w-full mt-6">Open the experiments</Link>
    </section>
  );
}

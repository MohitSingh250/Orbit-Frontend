import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, CreditCard, Gift } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import usePlans from "../../hooks/usePlans";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { shortDate } from "../../utils/format";
import Bar from "../ui/Bar";

const number = (n) => n.toLocaleString("en-IN");

function Way({ Icon, title, text, share, children }) {
  return (
    <li className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
      <span className="premium-sign"><Icon size={18} strokeWidth={2.1} aria-hidden="true" /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted text-pretty">{text}</span>
        {share > 0 && <Bar value={share} color="var(--gold)" label={`${Math.round(share * 100)}% of the coins`} className="mt-2 max-w-[220px]" />}
      </span>
      {children}
    </li>
  );
}

/**
 * The ways to Premium: at once with coins, with a friend, or with a plan when payments are on.
 * `plans` is false where the plans are on the page already, and `onLeave` closes the dialog around it.
 */
export default function WaysToPremium({ onLeave, plans = true, className = "" }) {
  const { user, refreshUser } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const { data } = usePlans();
  const [busy, setBusy] = useState(false);
  const coins = user?.orbitCoins || 0;
  // The shortest time always, a longer one only for those who have the coins
  const offers = (data?.withCoins || []).filter(({ price }, i) => i === 0 || price <= coins);

  const spend = async ({ id, days, price }) => {
    onLeave?.();
    if (!requireLogin("Sign in to use your OrbitCoins")) return;
    const sure = await confirmAction({ title: `Get ${days} days of Premium?`, text: `This costs ${number(price)} of your ${number(coins)} OrbitCoins. It opens at once.`, action: `Spend ${number(price)} coins` });
    if (!sure) return;
    setBusy(true);
    try {
      await api.post("/store/redeem", { itemId: id });
      const fresh = await refreshUser().catch(() => null);
      toast.success(fresh?.premiumUntil ? `Premium is open until ${shortDate(fresh.premiumUntil)}` : "Premium is open");
    } catch (err) {
      toast.error(errorMessage(err, "Could not get Premium with your coins"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ul className={`divide-y divide-line-soft ${className}`}>
      {data && !offers.length && (
        <Way Icon={Coins} title="Use your OrbitCoins" text="The store has Premium for a week and for a month."><Link to="/store" onClick={onLeave} className="btn btn-secondary btn-sm">Open store</Link></Way>
      )}
      {offers.map((offer) => {
        const { id, days, price } = offer;
        const enough = !user || coins >= price;
        return (
          <Way key={id} Icon={Coins} title={`${days} days for ${number(price)} coins`} text={!user ? "You earn coins with the problem of the day." : enough ? `You have ${number(coins)} OrbitCoins.` : `You have ${number(coins)}. The problem of the day brings more.`} share={!enough && coins / price}>
            {enough
              ? <button type="button" disabled={busy} onClick={() => spend(offer)} className="btn btn-primary btn-sm">{busy ? "Opening…" : "Get it"}</button>
              : <Link to="/earn" onClick={onLeave} className="btn btn-secondary btn-sm">Earn coins</Link>}
          </Way>
        );
      })}
      <Way Icon={Gift} title="Invite a friend" text="Seven days for both of you, after their first 10 solved problems."><Link to="/invite" onClick={onLeave} className="btn btn-secondary btn-sm">Get link</Link></Way>
      {plans && data?.enabled && data.plans[0] && (
        <Way Icon={CreditCard} title="Choose a plan" text={`From ₹${number(data.plans[0].amount / 100)} for ${data.plans[0].days} days.`}><Link to="/premium" onClick={onLeave} className="btn btn-secondary btn-sm">See plans</Link></Way>
      )}
    </ul>
  );
}

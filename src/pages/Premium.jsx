import { useContext, useState } from "react";
import { Check, Minus } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { EXPERIMENTS, PREMIUM_EXPERIMENTS } from "../components/Lab/experiments";
import Membership from "../components/Premium/Membership";
import Perks from "../components/Premium/Perks";
import WaysToPremium from "../components/Premium/WaysToPremium";
import Glyph from "../components/ui/Glyph";
import Page from "../components/ui/Page";
import Skeleton from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import usePlans from "../hooks/usePlans";
import { errorMessage } from "../utils/errors";
import { hasPremium } from "../utils/premium";

const PLAN_TEXT = { monthly: "Good for a short revision period", yearly: "Covers a full year of preparation", lifetime: "Pay once and keep Premium" };
const rupees = (paise) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
const spanOf = ({ id, days }) => (id === "lifetime" ? "one time" : days === 365 ? "for 1 year" : `for ${days} days`);

/** The table: [what it is, free, Premium]. A text stands for itself, true is a tick and false a line. */
const compare = ({ free, premium, problems }) => [
  ["Problems with solutions, study plans and syllabus", true, true],
  ["Contests with rank, rating and replay", true, true],
  ["Revision list, formula cards, mistake log and weekly report", true, true],
  ["Experiments", `${EXPERIMENTS.length - PREMIUM_EXPERIMENTS.length}, and one each week`, `All ${EXPERIMENTS.length}`],
  ["Advice and a better order after a contest", "Your first contest", "Every contest"],
  ["Questions in a practice set", `Up to ${free.setSize}`, `Up to ${premium.setSize}`],
  ["Practice sets in a day", String(free.setsPerDay), String(premium.setsPerDay)],
  ["Coins for the problem of the day", String(free.dailyCoins), String(premium.dailyCoins)],
  ["Weekly mission for 35 coins", false, true],
  ["Time Travel ticket every month", false, true],
  problems > 0 && [`${problems} problems marked Premium`, false, true],
].filter(Boolean);

const Cell = ({ value }) => (typeof value === "string"
  ? <span className="text-sm sm:text-[15px] font-semibold text-pretty">{value}</span>
  : value
    ? <Check size={18} strokeWidth={3} className="mx-auto text-success" role="img" aria-label="Included" />
    : <Minus size={18} className="mx-auto text-faint" role="img" aria-label="Not included" />);

// Razorpay's checkout is loaded only when someone pays.
const loadCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not open the payment window. Check your connection."));
    };
    document.body.appendChild(script);
  });

export default function Premium() {
  const { user, loading, refreshUser } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const { data, error } = usePlans();
  const [paying, setPaying] = useState(null);
  const [chosenId, setChosenId] = useState(null);

  const verify = async (payment) => {
    try {
      const res = await api.post("/premium/verify", payment);
      toast.success(res.data.message);
      refreshUser();
    } catch (err) {
      toast.error(
        `${errorMessage(err, "We could not confirm the payment").replace(/\.$/, "")}. Keep this payment id: ${payment.razorpay_payment_id}`,
        { duration: 20000 }
      );
    } finally {
      setPaying(null);
    }
  };

  const buy = async (plan) => {
    if (!requireLogin("Sign in to get Premium")) return;
    setPaying(plan.id);
    try {
      const [{ data: order }] = await Promise.all([api.post("/premium/order", { plan: plan.id }), loadCheckout()]);
      const checkout = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Orbit Premium",
        description: plan.name,
        prefill: { email: user.email },
        handler: verify,
        modal: { ondismiss: () => setPaying(null) },
      });
      checkout.open();
    } catch (err) {
      toast.error(errorMessage(err, err.message));
      setPaying(null);
    }
  };

  const plans = data?.plans || [];
  const chosen = plans.find((plan) => plan.id === chosenId) || plans[0];
  const month = plans.find((plan) => plan.id === "monthly");
  const member = hasPremium(user);
  /** What a longer plan saves against paying every month. */
  const saving = ({ id, amount, days }) => (id === "yearly" && month ? Math.round((1 - amount / days / (month.amount / month.days)) * 100) : 0);

  const choice = (
    <section aria-label="Plans" className="card relative overflow-hidden p-5 sm:p-7">
      <h2 className="mb-5 text-lg">{user?.isPremium ? "Keep Premium for longer" : "Choose a plan"}</h2>
      <div role="radiogroup" aria-label="Plan" className="space-y-2.5">
        {plans.map((plan) => (
          <label key={plan.id} className="option" data-state={chosen.id === plan.id ? "chosen" : undefined}>
            <input type="radio" name="plan" checked={chosen.id === plan.id} onChange={() => setChosenId(plan.id)} className="sr-only" />
            <span className="bubble !w-6 !h-6">{chosen.id === plan.id && <Check size={14} strokeWidth={3} />}</span>
            <span className="flex-1 min-w-0">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">{plan.name}{saving(plan) > 0 && <span className="premium-tag">{saving(plan)}% less</span>}</span>
              <span className="block text-[13px] text-muted">{PLAN_TEXT[plan.id]}</span>
            </span>
            <span className="text-right"><span className="block text-lg font-bold">{rupees(plan.amount)}</span><span className="block text-[13px] text-faint whitespace-nowrap">{spanOf(plan)}</span></span>
          </label>
        ))}
      </div>
      <button onClick={() => buy(chosen)} disabled={!chosen || paying !== null} className="btn btn-primary btn-lg w-full mt-5">{paying ? "Opening payment…" : user?.isPremium ? "Extend Premium" : "Get Premium"}</button>
    </section>
  );

  return (
    <Page>
      <div className="grid gap-10 desk:gap-16 desk:grid-cols-[minmax(0,1fr)_440px] items-center">
        <div className="premium-hero">
          <Glyph name="crown" size={72} />
          <h1 className="mt-5 text-[34px] md:text-[46px] leading-[1.06]">Orbit Premium</h1>
          <p className="mt-4 text-lg text-muted max-w-[46ch] text-pretty">More experiments, advice after every contest and longer practice sets. Problems, solutions and contests stay free for everybody.</p>
          <a href="#compare" className="btn btn-secondary mt-7">Compare free and Premium</a>
        </div>
        {error ? <div className="card"><EmptyState compact title="Premium could not be loaded" text={error} /></div>
          : !data || loading ? <Skeleton className="h-[330px] !rounded-xl" />
            : member ? <Membership />
              : data.enabled ? choice
                : (
                  <section aria-label="Get Premium" className="premium-card card p-5 sm:p-7">
                    <h2 className="text-lg">Get it without paying</h2>
                    <WaysToPremium plans={false} className="mt-5" />
                    <p className="mt-6 pt-5 border-t border-line-soft text-sm text-muted text-pretty">Online payment is not available yet.{plans[0] && ` Plans will start at ${rupees(plans[0].amount)} ${spanOf(plans[0])}.`}</p>
                  </section>
                )}
      </div>

      {data && !data.enabled && user?.roles?.includes("admin") && (
        <p className="notice mt-10">Only admins see this: students cannot buy a plan yet, because the server has no Razorpay keys. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to its settings and restart it, then the plans appear here. Until then, students get Premium with coins or by inviting a friend.</p>
      )}

      {data && (
        <>
          <section aria-label="What Premium opens" className="mt-16">
            <h2 className="mb-5 text-xl">What Premium opens</h2>
            <Perks free={data.free} premium={data.premium} />
          </section>

          {(data.enabled || user?.isPremium) && (
            <div className={`mt-14 grid gap-4 items-start ${data.enabled && member ? "desk:grid-cols-2" : ""}`}>
              {data.enabled && member && choice}
              <section aria-label="Without paying" className="card p-5 sm:p-7"><h2 className="mb-5 text-lg">{member ? "More days without paying" : "Without paying"}</h2><WaysToPremium plans={false} /></section>
            </div>
          )}

          <section id="compare" className="mt-14 scroll-mt-[calc(var(--header-h)+24px)]">
            <h2 className="text-xl">Free and Premium</h2>
            <table className="card mt-5 w-full overflow-hidden border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-sm [&>th]:py-3.5 [&>th]:font-semibold [&>th]:border-b [&>th]:border-line">
                  <th scope="col" className="pl-4 sm:pl-7"><span className="sr-only">Part of Orbit</span></th>
                  <th scope="col" className="w-[92px] sm:w-56 text-center text-muted">Free</th>
                  <th scope="col" className="premium-column w-[92px] sm:w-44 text-center">Premium</th>
                </tr>
              </thead>
              <tbody>
                {compare(data).map(([name, free, paid]) => (
                  <tr key={name} className="[&>*]:border-b [&>*]:border-line-soft last:[&>*]:border-0">
                    <th scope="row" className="py-4 pl-4 sm:pl-7 pr-3 font-medium max-sm:text-[15px] text-pretty">{name}</th>
                    <td className="px-2 text-center text-muted"><Cell value={free} /></td>
                    <td className="premium-column px-2 text-center"><Cell value={paid} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </Page>
  );
}

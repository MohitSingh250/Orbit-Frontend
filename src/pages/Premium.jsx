import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Minus } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";
import Skeleton from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";

const PLAN_TEXT = {
  monthly: { period: "for 30 days", description: "Good for a short revision period." },
  yearly: { period: "for 1 year", description: "Covers a full year of preparation." },
  lifetime: { period: "one time", description: "Pay once and keep Premium." },
};

const BENEFITS = ["Open every Premium problem", "Earn 35 extra OrbitCoins with the weekly Premium mission"];

// [What it is, free, Premium]
const COMPARE = [
  ["All problems without the Premium mark, with solutions", true, true],
  ["Contests with a rank, a rating and all solutions", true, true],
  ["Syllabus, study plans, quests and practice sets", true, true],
  ["Revision list, formula cards, mistake log and weekly report", true, true],
  ["Problems marked Premium", false, true],
  ["Weekly Premium mission for 35 OrbitCoins", false, true],
];

const Mark = ({ on }) => (on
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
  const { user, refreshUser } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [paying, setPaying] = useState(null);
  const [chosenId, setChosenId] = useState(null);

  useEffect(() => {
    api
      .get("/premium/plans")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load the plans")));
  }, []);

  const verify = async (payment) => {
    try {
      const res = await api.post("/premium/verify", payment);
      toast.success(res.data.message);
      refreshUser();
    } catch (err) {
      toast.error(
        `${errorMessage(err, "We could not confirm the payment.")} Keep this payment id: ${payment.razorpay_payment_id}`,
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

  return (
    <Page>
      <div className="grid gap-10 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_440px] items-start">
        <div className="lg:pt-6">
          <h1 className="text-[34px] md:text-[44px] leading-[1.08]">Orbit Premium</h1>
          <p className="mt-4 text-lg text-muted max-w-[44ch]">Unlock the Premium problems. Everything else on Orbit stays free.</p>
          {user?.isPremium && <p className="notice notice-success mt-6 w-fit font-semibold">You have Premium{user.premiumUntil ? ` until ${shortDate(user.premiumUntil)}` : ""}</p>}
          <ul className="mt-8 space-y-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3"><span className="bubble !w-6 !h-6 !bg-success !border-success !text-canvas"><Check size={14} strokeWidth={3} /></span> {benefit}</li>
            ))}
          </ul>
          <p className="mt-10 pt-6 border-t border-line text-muted max-w-[52ch]">
            No card? You can also get 30 days of Premium in the store with 6,000 OrbitCoins. <Link to="/store" className="link whitespace-nowrap">Go to the store</Link>
          </p>
        </div>

        <section className="card relative overflow-hidden p-5 sm:p-7">
          <OrbitArt />
          <h2 className="mb-5 text-lg">Choose a plan</h2>
          {error && <EmptyState compact title="Plans unavailable" text={error} />}
          {!data && !error && <div role="status" aria-label="Loading" className="space-y-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-[74px] !rounded-xl" />)}</div>}
          <div role="radiogroup" aria-label="Plan" className="relative space-y-2.5">
            {plans.map((plan) => (
              <label key={plan.id} className="option" data-state={chosen.id === plan.id ? "chosen" : undefined}>
                <input type="radio" name="plan" checked={chosen.id === plan.id} onChange={() => setChosenId(plan.id)} className="sr-only" />
                <span className="bubble !w-6 !h-6">{chosen.id === plan.id && <Check size={14} strokeWidth={3} />}</span>
                <span className="flex-1 min-w-0"><span className="block font-semibold">{plan.name}</span><span className="block text-[13px] text-muted">{PLAN_TEXT[plan.id]?.description}</span></span>
                <span className="text-right"><span className="block text-lg font-bold">₹{(plan.amount / 100).toLocaleString("en-IN")}</span><span className="block text-[13px] text-faint whitespace-nowrap">{PLAN_TEXT[plan.id]?.period || `for ${plan.days} days`}</span></span>
              </label>
            ))}
          </div>
          {data && !data.enabled && <p className="notice mt-5">Online payment is not available yet.</p>}
          {data?.enabled && chosen && (
            <button onClick={() => buy(chosen)} disabled={paying !== null} className="btn btn-primary btn-lg w-full mt-5">{paying ? "Opening payment…" : user?.isPremium ? "Extend Premium" : "Get Premium"}</button>
          )}
        </section>
      </div>

      <section className="mt-14">
        <h2 className="text-xl">What you get</h2>
        <table className="card mt-5 w-full overflow-hidden border-separate border-spacing-0 text-left">
          <thead>
            <tr className="text-sm [&>th]:py-3.5 [&>th]:font-semibold [&>th]:border-b [&>th]:border-line">
              <th scope="col" className="pl-5 sm:pl-7"><span className="sr-only">Part of Orbit</span></th>
              <th scope="col" className="w-20 sm:w-36 text-center text-muted">Free</th>
              <th scope="col" className="w-24 sm:w-40 text-center text-brand-text bg-brand/8">Premium</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([name, free, paid]) => (
              <tr key={name} className="[&>*]:border-b [&>*]:border-line-soft last:[&>*]:border-0">
                <th scope="row" className="py-4 pl-5 sm:pl-7 pr-4 font-medium text-pretty">{name}</th>
                <td><Mark on={free} /></td>
                <td className="bg-brand/8"><Mark on={paid} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Page>
  );
}

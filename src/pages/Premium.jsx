import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import Spinner from "../components/Spinner";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";

const PLAN_TEXT = {
  monthly: { period: "for 30 days", description: "Good for a short revision period." },
  yearly: { period: "for 1 year", description: "Covers a full year of preparation." },
  lifetime: { period: "one time", description: "Pay once and keep Premium." },
};

const BENEFITS = ["Open every Premium problem", "Earn 35 extra OrbitCoins with the weekly Premium mission"];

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

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-20">
      <div className="relative pt-20 pb-16 px-6 overflow-hidden border-b border-[var(--border-primary)]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--brand-orange)]/10 rounded-full blur-[120px] opacity-50" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <Star size={32} fill="currentColor" className="mx-auto mb-6 text-[var(--brand-orange)]" />
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-tight">
            <span className="text-gradient-orange">Orbit Premium</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto leading-relaxed">
            Unlock the Premium problems. Everything else on Orbit stays free.
          </p>
          {user?.isPremium && (
            <p className="mt-6 inline-block px-5 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] font-semibold">
              You have Premium{user.premiumUntil ? ` until ${new Date(user.premiumUntil).toLocaleDateString()}` : ""}
            </p>
          )}
        </motion.div>
      </div>

      <div className="max-w-[1100px] mx-auto px-6 mt-12">
        {error && <p role="alert" className="text-center text-[var(--color-error)] py-10">{error}</p>}
        {!data && !error && <Spinner className="py-20" />}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {data.plans.map((plan) => (
              <div key={plan.id} className="flex flex-col p-8 rounded-3xl border bg-[var(--bg-secondary)] border-[var(--border-primary)]">
                <h2 className="text-xl font-bold mb-2">{plan.name}</h2>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black">₹{(plan.amount / 100).toLocaleString("en-IN")}</span>
                  <span className="text-[var(--text-secondary)] text-sm">{PLAN_TEXT[plan.id]?.period || `for ${plan.days} days`}</span>
                </div>
                <p className="text-[var(--text-secondary)] text-sm mt-4 mb-6">{PLAN_TEXT[plan.id]?.description}</p>
                <ul className="space-y-3 mb-8 flex-1">
                  {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 text-sm text-[var(--text-secondary)]">
                      <Check size={16} className="mt-0.5 text-[var(--color-success)] shrink-0" /> {benefit}
                    </li>
                  ))}
                </ul>
                {data.enabled && (
                  <button
                    onClick={() => buy(plan)}
                    disabled={paying !== null}
                    className="w-full py-3.5 rounded-2xl font-bold bg-[var(--brand-orange)] text-black hover:bg-[var(--brand-orange-hover)] transition-colors disabled:opacity-60"
                  >
                    {paying === plan.id ? "Opening payment..." : user?.isPremium ? "Extend Premium" : "Get Premium"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 p-8 rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-center">
          {data && !data.enabled && <p className="mb-2 font-semibold">Online payment is not available yet.</p>}
          <p className="text-[var(--text-secondary)] mb-5">You can also get 30 days of Premium in the store with 6,000 OrbitCoins.</p>
          <Link to="/store" className="inline-block px-6 py-2.5 rounded-xl border border-[var(--brand-orange)] text-[var(--brand-orange)] font-semibold">
            Go to the store
          </Link>
        </div>
      </div>
    </div>
  );
}

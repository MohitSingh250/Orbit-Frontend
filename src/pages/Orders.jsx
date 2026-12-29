import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, X } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";
import { artOf } from "../utils/store";

const STEPS = ["Ordered", "Being prepared", "Completed"];

/** Where an order is on its way: an orange stop is what happens now. */
function OrderWay({ status }) {
  if (status === "cancelled") return <p className="flex items-center gap-2 text-sm font-medium text-danger"><X size={16} /> Cancelled, coins refunded</p>;
  const at = status === "completed" ? 3 : 1;
  return (
    <ol className="order-way">
      {STEPS.map((step, i) => (
        <li key={step} data-done={i < at || undefined} aria-current={i === at ? "step" : undefined}>
          <span aria-hidden="true">{i < at && <Check size={11} strokeWidth={4} />}</span>{step}
        </li>
      ))}
    </ol>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/users/me/orders").then((res) => setOrders(res.data || [])).catch((err) => setError(errorMessage(err, "Could not load your orders")));
  }, []);

  if (error) return <EmptyState title="Orders unavailable" text={error} />;

  return (
    <Page title="Orders" description="Everything you redeemed in the store." width="narrow" actions={orders?.length > 0 && <Link to="/store" className="btn btn-secondary">Visit the store</Link>}>
      {!orders && <CardsSkeleton cards={3} className="grid gap-3" height="h-[132px]" />}
      {orders?.length === 0 && (
        <EmptyState compact title="No orders yet" text="Items you redeem with OrbitCoins appear here."><Link to="/store" className="btn btn-primary">Visit the store</Link></EmptyState>
      )}
      {orders?.length > 0 && (
        <ul className="stagger grid gap-3">
          {orders.map((order) => (
            <li key={order._id} className="card p-5">
              <div className="flex items-start gap-4">
                {artOf(order).still && <span data-tone={artOf(order).tone} className="tone shrink-0 w-14 h-14 rounded-[10px] overflow-hidden"><img src={artOf(order).still} alt="" className="w-full h-full object-contain" /></span>}
                <div className="flex-1 min-w-0">
                  <h2 className="text-base leading-snug">{order.itemName}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[13px] text-faint">{shortDate(order.createdAt)} <Coins amount={order.price} size={14} className="!font-medium" /></p>
                </div>
                {order.deliveryUrl && <a href={order.deliveryUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">Open <ExternalLink size={15} /></a>}
              </div>
              <div className="mt-4"><OrderWay status={order.status} /></div>
              {(order.shipping?.address || order.note) && (
                <div className="mt-4 pt-3 border-t border-line-soft space-y-1 text-sm text-muted break-words">
                  {order.shipping?.address && <p>Deliver to {order.shipping.name}, {order.shipping.phone}, {order.shipping.address}</p>}
                  {order.note && <p>Note: {order.note}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}

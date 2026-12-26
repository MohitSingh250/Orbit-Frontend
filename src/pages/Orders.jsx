import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import { errorMessage } from "../utils/errors";
import { shortDate } from "../utils/format";

const STATUS = {
  pending: ["Being prepared", "text-medium"],
  completed: ["Completed", "text-success"],
  cancelled: ["Cancelled, coins refunded", "text-danger"],
};

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/users/me/orders").then((res) => setOrders(res.data || [])).catch((err) => setError(errorMessage(err, "Could not load your orders")));
  }, []);

  if (error) return <EmptyState title="Orders unavailable" text={error} />;

  return (
    <Page title="Orders" description="Everything you redeemed in the store." width="narrow">
      {!orders && <CardsSkeleton cards={3} className="grid gap-4" height="h-24" />}
      {orders?.length === 0 && (
        <EmptyState compact title="No orders yet" text="Items you redeem with OrbitCoins appear here."><Link to="/store" className="btn btn-primary">Visit the store</Link></EmptyState>
      )}
      {orders?.length > 0 && (
        <ul className="card divide-y divide-line-soft">
          {orders.map((order) => {
            const [label, color] = STATUS[order.status] || [order.status, "text-muted"];
            return (
              <li key={order._id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5">
                <div className="flex-1 min-w-[220px]">
                  <h2 className="text-base">{order.itemName}</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-faint"><span className={`font-medium ${color}`}>{label}</span> {shortDate(order.createdAt)} <Coins amount={order.price} size={15} className="!font-medium" /></p>
                  {order.shipping?.address && <p className="mt-2 text-sm text-muted break-words">Deliver to {order.shipping.name}, {order.shipping.phone}, {order.shipping.address}</p>}
                  {order.note && <p className="mt-2 text-sm text-muted break-words">Note: {order.note}</p>}
                </div>
                {order.deliveryUrl && <a href={order.deliveryUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">Open <ExternalLink size={15} /></a>}
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

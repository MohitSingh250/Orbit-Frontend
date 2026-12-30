import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, X } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Coins from "../components/ui/Coins";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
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

const FEW = 4; // With fewer orders there is room for a look into the store

/** The cheapest items that were not ordered yet. */
function MoreItems({ orders }) {
  const { data } = useLoaded("/store/items");
  const had = new Set(orders.map((order) => order.itemName));
  const items = (data?.items || []).filter((item) => !had.has(item.name)).sort((a, b) => a.price - b.price).slice(0, 5);
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3.5 text-lg">More in the store</h2>
      <ul className="stagger grid gap-3.5 grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={`/store?item=${item.id}`} className="group card card-link block h-full overflow-hidden">
              <span data-tone={artOf(item).tone} className="tone block aspect-[5/4] overflow-hidden"><img src={artOf(item).still} alt="" loading="lazy" className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" /></span>
              <span className="block px-4 py-3"><span className="block text-[14.5px] leading-snug font-semibold">{item.name}</span><Coins amount={item.price} size={14} className="mt-1 text-sm !font-medium text-muted" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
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
    <Page title="Orders" description="Everything you redeemed in the store." width="full" actions={orders?.length > 0 && <Link to="/store" className="btn btn-secondary">Visit the store</Link>}>
      {!orders && <CardsSkeleton cards={3} className="grid gap-3" height="h-[92px]" />}
      {orders?.length === 0 && (
        <EmptyState compact title="No orders yet" text="Items you redeem with OrbitCoins appear here."><Link to="/store" className="btn btn-primary">Visit the store</Link></EmptyState>
      )}
      {orders?.length > 0 && (
        <ul className="rows stagger">
          {orders.map((order) => {
            const { still, tone } = artOf(order);
            return (
              <li key={order._id} className="order-row">
                {still ? <span data-tone={tone} className="tone w-16 h-16 rounded-[12px] overflow-hidden"><img src={still} alt="" className="w-full h-full object-contain" /></span> : <span />}
                <div className="min-w-0">
                  <h2 className="text-[16px] leading-snug">{order.itemName}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[13px] text-faint">{shortDate(order.createdAt)} <Coins amount={order.price} size={14} className="!font-medium" /></p>
                  {order.shipping?.address && <p className="mt-1.5 text-[13px] text-muted break-words">Deliver to {order.shipping.name}, {order.shipping.phone}, {order.shipping.address}</p>}
                  {order.note && <p className="mt-1.5 text-[13px] text-muted break-words">Note: {order.note}</p>}
                </div>
                <div className="order-row-way"><OrderWay status={order.status} /></div>
                <div className="order-row-open">{order.deliveryUrl && <a href={order.deliveryUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">Open <ExternalLink size={15} /></a>}</div>
              </li>
            );
          })}
        </ul>
      )}
      {orders && orders.length < FEW && <MoreItems orders={orders} />}
    </Page>
  );
}

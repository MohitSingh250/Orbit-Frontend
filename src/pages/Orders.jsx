import React, { useEffect, useState } from "react";
import api from "../api";
import { ShoppingBag, Package, Clock, ExternalLink, Loader2, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { errorMessage } from "../utils/errors";

const STATUS = {
  pending: { label: "Being prepared", className: "bg-[var(--color-medium)]/10 text-[var(--color-medium)]" },
  completed: { label: "Completed", className: "bg-[var(--color-success)]/10 text-[var(--color-success)]" },
  cancelled: { label: "Cancelled, coins refunded", className: "bg-[var(--color-hard)]/10 text-[var(--color-hard)]" },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/users/me/orders");
        setOrders(res.data || []);
      } catch (err) {
        setError(errorMessage(err, "Could not load your orders"));
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--text-secondary)]">
        <Loader2 className="animate-spin mr-2" /> Loading orders...
      </div>
    );
  }

  if (error) return <EmptyState title="Orders unavailable" text={error} />;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]">
            <ShoppingBag size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">My Orders</h1>
            <p className="text-[var(--text-secondary)] text-sm">
              Manage your redeemed items and study materials
            </p>
          </div>
        </div>

        {orders.length > 0 ? (
          <div className="grid gap-4">
            {orders.map((order) => (
              <div 
                key={order._id} 
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[var(--brand-orange)]/50 transition-colors group"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-xl bg-[var(--bg-tertiary)] flex items-center justify-center border border-[var(--border-primary)] group-hover:scale-105 transition-transform">
                    <Package size={32} className="text-[var(--text-tertiary)]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold">{order.itemName}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${STATUS[order.status]?.className || ""}`}>
                        {STATUS[order.status]?.label || order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-tertiary)]">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-b from-[var(--brand-orange)] to-[var(--brand-orange-hover)] border border-[var(--brand-orange-hover)] flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                        </div>
                        <span className="font-bold text-[var(--text-secondary)]">{order.price} OrbitCoins</span>
                      </div>
                    </div>
                    {order.shipping?.address && (
                      <p className="mt-2 text-xs text-[var(--text-secondary)]">
                        Deliver to {order.shipping.name}, {order.shipping.phone}, {order.shipping.address}
                      </p>
                    )}
                    {order.note && <p className="mt-2 text-xs text-[var(--text-secondary)]">Note: {order.note}</p>}
                  </div>
                </div>
                
                {order.deliveryUrl && (
                  <a href={order.deliveryUrl} target="_blank" rel="noreferrer" className="px-6 py-2 bg-[var(--bg-tertiary)] rounded-xl text-sm font-bold flex items-center gap-2 shrink-0">
                    <ExternalLink size={16} /> Open
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-[var(--bg-secondary)] rounded-3xl border border-dashed border-[var(--border-primary)]">
            <ShoppingCart size={64} className="mx-auto text-[var(--text-tertiary)] mb-6 opacity-20" />
            <h3 className="text-xl font-bold text-[var(--text-primary)]">No orders yet</h3>
            <p className="text-[var(--text-secondary)] text-sm mt-2 max-w-xs mx-auto">
              You haven't redeemed any items from the Orbit Store yet.
            </p>
            <Link 
              to="/store" 
              className="inline-block mt-8 px-8 py-3 bg-[var(--brand-orange)] text-white rounded-2xl font-bold text-sm hover:scale-105 transition-transform shadow-xl shadow-[var(--brand-orange)]/20"
            >
              Visit Store
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

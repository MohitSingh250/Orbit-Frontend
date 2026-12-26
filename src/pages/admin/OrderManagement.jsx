import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import useAdminQueue from "../../hooks/useAdminQueue";
import { errorMessage } from "../../utils/errors";
import QueueHeader from "./QueueHeader";

const inputClass = "w-full px-4 py-2 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white text-sm focus:border-[#FFA217] outline-none";

function OrderCard({ order, onDone }) {
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const isShipped = Boolean(order.shipping?.address);

  const update = async (status) => {
    if (status === "cancelled" && !window.confirm(`Cancel this order and give back ${order.price} coins?`)) return;
    setSaving(true);
    try {
      await api.put(`/admin/orders/${order._id}`, { status, deliveryUrl: deliveryUrl.trim(), note: note.trim() });
      toast.success(status === "completed" ? "Order completed" : "Order cancelled and refunded");
      onDone();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update the order"));
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#282828] border border-[#3E3E3E] rounded-2xl p-6">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="font-bold text-white">{order.itemName}</h2>
          <p className="text-sm text-[#8A8A8A]">
            {order.userId?.username || "Deleted user"} {order.userId?.email && `(${order.userId.email})`}, {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="text-right text-sm">
          <div className="text-[#FFA217] font-bold">{order.price.toLocaleString()} coins</div>
          <div className="capitalize text-[#8A8A8A]">{order.status}</div>
        </div>
      </div>

      {isShipped && (
        <p className="mt-4 text-sm text-[#DAE0DE] whitespace-pre-line">
          Send to: {order.shipping.name}, {order.shipping.phone}{"\n"}{order.shipping.address}
        </p>
      )}
      {order.deliveryUrl && <p className="mt-4 text-sm break-all">Link: {order.deliveryUrl}</p>}
      {order.note && <p className="mt-2 text-sm">Note: {order.note}</p>}

      {order.status === "pending" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update("completed");
          }}
          className="mt-5 grid gap-3 md:grid-cols-2"
        >
          <input type="url" aria-label="Link for the customer" required={!isShipped} value={deliveryUrl} onChange={(e) => setDeliveryUrl(e.target.value)} placeholder={isShipped ? "Tracking link (optional)" : "Download link for the customer"} className={inputClass} />
          <input aria-label="Note for the customer" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the customer (optional)" className={inputClass} />
          <div className="flex gap-3 md:col-span-2">
            <button disabled={saving} className="px-5 py-2 rounded-xl bg-[#FFA217] text-black font-bold text-sm disabled:opacity-50">Mark completed</button>
            <button type="button" disabled={saving} onClick={() => update("cancelled")} className="px-5 py-2 rounded-xl bg-red-500/10 text-red-500 font-bold text-sm disabled:opacity-50">Cancel and refund</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function OrderManagement() {
  const { status, setStatus, items, error, reload } = useAdminQueue("/admin/orders", "orders");

  return (
    <div>
      <QueueHeader title="Store Orders" status={status} onStatus={setStatus} statuses={["pending", "completed", "cancelled"]} />
      {error && <p role="alert" className="text-red-500">{error}</p>}
      {!items && !error && <p className="text-[#8A8A8A]">Loading orders...</p>}
      {items?.length === 0 && <p className="text-[#8A8A8A]">No orders here.</p>}
      <div className="space-y-4">
        {items?.map((order) => <OrderCard key={order._id} order={order} onDone={reload} />)}
      </div>
    </div>
  );
}

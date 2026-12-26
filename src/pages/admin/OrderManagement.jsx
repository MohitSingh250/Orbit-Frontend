import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import Coins from "../../components/ui/Coins";
import Field from "../../components/ui/Field";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { dateTime } from "../../utils/format";
import AdminQueue from "./AdminQueue";

const STATUS_COLOR = { pending: "text-medium", completed: "text-success", cancelled: "text-faint" };

function OrderCard({ item: order, onDone }) {
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const isShipped = Boolean(order.shipping?.address);

  const update = async (status) => {
    if (status === "cancelled" && !(await confirmAction({ title: "Cancel this order?", text: `The student gets ${order.price} coins back.`, action: "Cancel and refund", danger: true }))) return;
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
    <article className="card p-5 sm:p-6">
      <div className="flex flex-wrap justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base">{order.itemName}</h2>
          <p className="text-sm text-muted break-words">
            {order.userId?.username || "Deleted user"} {order.userId?.email && `(${order.userId.email})`}, {dateTime(order.createdAt)}
          </p>
        </div>
        <div className="text-right text-sm">
          <Coins amount={order.price} />
          <div className={`capitalize font-medium ${STATUS_COLOR[order.status] || ""}`}>{order.status}</div>
        </div>
      </div>

      {isShipped && <p className="notice mt-4 whitespace-pre-line">Send to: {order.shipping.name}, {order.shipping.phone}{"\n"}{order.shipping.address}</p>}
      {order.deliveryUrl && <p className="mt-4 text-sm break-all"><span className="text-faint">Link:</span> {order.deliveryUrl}</p>}
      {order.note && <p className="mt-2 text-sm"><span className="text-faint">Note:</span> {order.note}</p>}

      {order.status === "pending" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update("completed");
          }}
          className="mt-5 pt-5 border-t border-line-soft grid gap-4 md:grid-cols-2"
        >
          <Field label={isShipped ? "Tracking link (optional)" : "Download link"} type="url" required={!isShipped} value={deliveryUrl} onChange={(e) => setDeliveryUrl(e.target.value)} placeholder="https://" />
          <Field label="Note for the student (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button disabled={saving} className="btn btn-primary">Mark completed</button>
            <button type="button" disabled={saving} onClick={() => update("cancelled")} className="btn btn-secondary">Cancel and refund</button>
          </div>
        </form>
      )}
    </article>
  );
}

export default function OrderManagement() {
  return <AdminQueue title="Store orders" url="/admin/orders" name="orders" statuses={["pending", "completed", "cancelled"]} Card={OrderCard} />;
}

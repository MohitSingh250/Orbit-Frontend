import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Copy } from "lucide-react";
import api from "../../api";
import Coins from "../../components/ui/Coins";
import Field from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import { amount, copyText } from "../../utils/admin";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { dateTime, timeAgo } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { CsvButton, Parts } from "./ListTools";
import Who from "./Who";

const DEFAULTS = { status: "pending" };
const STATUS = [["pending", "To send"], ["completed", "Done"], ["cancelled", "Cancelled"], ["", "All"]];
const LOOK = { pending: ["To send", "text-medium"], completed: ["Done", "text-success"], cancelled: ["Cancelled", "text-faint"] };

/** One order with everything needed to send it. */
function OrderWindow({ order, onClose, onDone }) {
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const open = order.status === "pending";
  const byPost = Boolean(order.shipping?.address);
  const address = byPost && [order.shipping.name, order.shipping.address, order.shipping.phone].filter(Boolean).join("\n");

  const update = async (status) => {
    if (status === "cancelled" && !(await confirmAction({ title: "Cancel this order?", text: `The student gets ${amount(order.price)} coins back.`, action: "Cancel and refund", danger: true }))) return;
    setBusy(true);
    setError(null);
    try {
      const { data } = await api.put(`/admin/orders/${order._id}`, { status, deliveryUrl: deliveryUrl.trim(), note: note.trim() });
      toast.success(data?.message || (status === "completed" ? "Order done" : "Order cancelled and refunded"));
      onDone();
    } catch (err) {
      setError(errorMessage(err, "Could not change the order"));
      setBusy(false);
    }
  };
  return (
    <Modal open size="md" title={order.itemName} description={`${order.userId?.username || "Deleted account"}, ${dateTime(order.createdAt)}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update("completed");
        }}
        className="space-y-5"
      >
        <dl className="adm-facts -mt-2.5">
          <div><dt>Paid</dt><dd><Coins amount={order.price} size={16} /></dd></div>
          {order.userId?.email && <div><dt>Email</dt><dd>{order.userId.email}</dd></div>}
          {order.deliveryUrl && <div><dt>Link</dt><dd><a href={order.deliveryUrl} target="_blank" rel="noreferrer" className="link">{order.deliveryUrl}</a></dd></div>}
          {order.note && <div><dt>Note</dt><dd>{order.note}</dd></div>}
          {!open && <div><dt>Status</dt><dd className={LOOK[order.status]?.[1]}>{LOOK[order.status]?.[0] || order.status}</dd></div>}
        </dl>
        {byPost && (
          <div className="notice flex items-start justify-between gap-3">
            <address className="not-italic whitespace-pre-line break-words min-w-0">{address}</address>
            <button type="button" onClick={() => copyText(address)} title="Copy the address" aria-label="Copy the address" className="icon-btn -my-1 -mr-2"><Copy size={16} /></button>
          </div>
        )}
        {open && (
          <>
            <Field label={byPost ? "Tracking link (optional)" : "Download link"} type="url" required={!byPost} value={deliveryUrl} onChange={(e) => setDeliveryUrl(e.target.value)} placeholder="https://" />
            <Field label="Note for the student (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
            {error && <p role="alert" className="notice notice-error">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => update("cancelled")} className="btn btn-ghost hover:!text-danger">Cancel and refund</button>
              <button disabled={busy} className="btn btn-primary">{byPost ? "Mark as sent" : "Send the link"}</button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}

export default function OrderManagement() {
  const { refresh } = useOutletContext();
  const list = useAdminList("/admin/orders", "orders", { defaults: DEFAULTS });
  const [chosen, setChosen] = useState(null);
  const columns = [
    { name: "Order", main: true, cell: (order) => <button type="button" onClick={() => setChosen(order)} className="adm-name block max-w-full truncate text-left hover:text-brand-text">{order.itemName}</button> },
    { name: "Student", from: "sm", width: 200, cell: ({ userId }) => <Who user={userId} /> },
    { name: "Way", from: "lg", width: 100, cell: ({ shipping }) => (shipping?.address ? "By post" : "Download") },
    { name: "Price", from: "md", right: true, width: 104, cell: ({ price }) => <Coins amount={price} size={15} className="!font-medium" /> },
    { name: "Ordered", from: "md", width: 134, cell: ({ createdAt }) => <time title={dateTime(createdAt)}>{timeAgo(createdAt)}</time> },
    { name: "Status", right: true, width: 106, cell: (order) => (order.status === "pending" ? <button type="button" onClick={() => setChosen(order)} className="btn btn-sm btn-secondary">Handle</button> : <span className={`font-medium ${LOOK[order.status]?.[1]}`}>{LOOK[order.status]?.[0]}</span>) },
  ];
  return (
    <Page width="full" title="Orders" description="What students bought in the store with their coins." actions={<CsvButton list={list} name="orders" />}>
      <ListTools list={list} search="Item or student"><Parts list={list} name="status" options={STATUS} counts={list.data?.counts} label="Status" /></ListTools>
      <AdminTable list={list} columns={columns} empty={list.filters.status === "pending" ? "No open orders" : "No orders found"} label="Orders" />
      <AdminPager list={list} />
      {chosen && <OrderWindow order={chosen} onClose={() => setChosen(null)} onDone={() => { setChosen(null); list.reload(); refresh(); }} />}
    </Page>
  );
}

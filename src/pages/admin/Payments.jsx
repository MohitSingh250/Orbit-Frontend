import { useState } from "react";
import toast from "react-hot-toast";
import { Copy, RefreshCw } from "lucide-react";
import api from "../../api";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import useAdminList from "../../hooks/useAdminList";
import useLoaded from "../../hooks/useLoaded";
import { amount, copyText, rupees } from "../../utils/admin";
import { errorMessage } from "../../utils/errors";
import { dateTime, plural } from "../../utils/format";
import ActivityChart from "./ActivityChart";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import Figures, { Change } from "./Figures";
import ListTools, { CsvButton, Parts } from "./ListTools";
import RowMenu from "./RowMenu";
import Who from "./Who";

const STATUS = [["", "All"], ["paid", "Paid"], ["created", "Not paid"]];

/** What Premium brings in: twelve months and the plans. */
function Revenue({ data }) {
  const { months, plans, premium } = data;
  const most = Math.max(1, ...plans.map((plan) => plan.amount));
  return (
    <>
      <Figures
        items={[
          ["Last 30 days", rupees(data.last30), <Change key="change" week={{ now: data.last30, before: data.before30 }} against="compared with the 30 days before" />],
          ["In all", rupees(data.total), plural(data.payments, "payment")],
          ["Premium members", amount(premium.active), premium.endingSoon ? `${amount(premium.endingSoon)} end soon` : "None ends soon", "/admin/users?status=premium"],
        ]}
      />
      <div className="mt-4 mb-7 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <ActivityChart title="Income" note="The last 12 months" data={months} dateKey="month" series={[["amount", "Income"]]} format={rupees} />
        <section className="adm-card">
          <header><h2>Plans</h2></header>
          {plans.length === 0 && <p className="text-muted">Nobody has bought a plan yet.</p>}
          <ul className="space-y-4">
            {plans.map((plan) => (
              <li key={plan.id}>
                <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[14.5px]"><span className="font-medium">{plan.name}</span><span className="text-muted">{rupees(plan.amount)}, {plural(plan.payments, "payment")}</span></span>
                <Bar value={plan.amount / most} label={rupees(plan.amount)} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default function Payments() {
  const revenue = useLoaded("/admin/revenue");
  const list = useAdminList("/admin/payments", "payments");
  const [checking, setChecking] = useState(null);

  const check = async ({ _id }) => {
    setChecking(_id);
    try {
      const { data } = await api.post(`/admin/payments/${_id}/check`, null, { timeout: 30000 });
      (data.paid ? toast.success : toast)(data.message);
      if (data.paid) {
        list.reload();
        revenue.reload();
      }
    } catch (err) {
      toast.error(errorMessage(err, "Could not ask Razorpay"));
    } finally {
      setChecking(null);
    }
  };
  const columns = [
    { name: "Student", main: true, cell: ({ user }) => <Who user={user} /> },
    { name: "Plan", from: "sm", width: 150, cell: ({ plan, planName }) => planName || plan },
    { name: "Amount", right: true, width: 92, cell: (payment) => rupees(payment.amount) },
    { name: "Order at Razorpay", from: "xl", width: 220, cell: ({ razorpayOrderId }) => <span title={razorpayOrderId} className="font-mono text-[13px]">{razorpayOrderId || "–"}</span> },
    { name: "When", from: "md", width: 190, cell: ({ createdAt }) => dateTime(createdAt) },
    { name: "Status", from: "sm", width: 92, cell: ({ status }) => <span className={`font-medium ${status === "paid" ? "text-success" : "text-faint"}`}>{status === "paid" ? "Paid" : "Not paid"}</span> },
    {
      name: "Actions", tools: true, width: 56,
      cell: (payment) => (
        <RowMenu
          label="Actions for this payment"
          items={[
            payment.status !== "paid" && [checking === payment._id ? "Asking Razorpay…" : "Check at Razorpay", RefreshCw, () => check(payment)],
            payment.razorpayOrderId && ["Copy the order number", Copy, () => copyText(payment.razorpayOrderId)],
            payment.razorpayPaymentId && ["Copy the payment number", Copy, () => copyText(payment.razorpayPaymentId)],
          ]}
        />
      ),
    },
  ];
  return (
    <Page width="full" title="Payments" description="What students paid for Premium. When someone paid but has no Premium, check the open order at Razorpay." actions={<CsvButton list={list} name="payments" />}>
      {revenue.error && <p role="alert" className="notice notice-error mb-5">{revenue.error}</p>}
      {!revenue.data && !revenue.error && <CardsSkeleton cards={2} height="h-52" className="mb-7 space-y-4" />}
      {revenue.data && <Revenue data={revenue.data} />}
      <ListTools list={list} search="Student or number"><Parts list={list} name="status" options={STATUS} counts={list.data?.counts} label="Status" /></ListTools>
      <AdminTable list={list} columns={columns} empty="No payments found" label="Payments" />
      <AdminPager list={list} />
    </Page>
  );
}

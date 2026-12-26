import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Trash2 } from "lucide-react";
import api from "../../api";
import Coins from "../../components/ui/Coins";
import Field from "../../components/ui/Field";
import Page from "../../components/ui/Page";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { dateTime } from "../../utils/format";
import AdminTable, { RowActions } from "./AdminTable";

const EMPTY = { code: "", coins: 100, maxUses: 1, expiresAt: "" };

export default function RedeemCodes() {
  const [codes, setCodes] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api
      .get("/admin/redeem-codes")
      .then((res) => setCodes(res.data.codes))
      .catch((err) => setError(errorMessage(err, "Could not load codes")));
  }, []);
  useEffect(load, [load]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/admin/redeem-codes", {
        code: form.code.trim() || undefined,
        coins: Number(form.coins),
        maxUses: Number(form.maxUses),
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
      });
      toast.success(`Created ${data.code.code}`);
      setForm(EMPTY);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not create the code"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!(await confirmAction({ title: `Delete the code ${item.code}?`, text: "Nobody can use it after that.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/admin/redeem-codes/${item._id}`);
      setCodes((list) => list.filter((c) => c._id !== item._id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the code"));
    }
  };

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const fields = [
    { name: "code", label: "Code", props: { placeholder: "Made for you", pattern: "[A-Za-z0-9-]{4,32}", title: "4 to 32 letters, numbers or dashes" } },
    { name: "coins", label: "Coins", props: { type: "number", min: 1, max: 100000, required: true } },
    { name: "maxUses", label: "Uses", props: { type: "number", min: 1, required: true } },
    { name: "expiresAt", label: "Expires (optional)", props: { type: "datetime-local" } },
  ];

  return (
    <Page title="Redeem codes" description="A student types a code in the store and gets the coins. Each student can use a code once.">
      <form onSubmit={create} className="card mb-5 p-5 sm:p-6 grid gap-4 grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr_auto] items-end">
        {fields.map(({ name, label, props }) => <Field key={name} label={label} name={name} value={form[name]} onChange={set} {...props} />)}
        <button disabled={saving} className="btn btn-primary min-h-[40px] max-lg:col-span-2">Create code</button>
      </form>

      <AdminTable columns={["Code", "Coins", "Used", "Expires", "Actions"]} loading={!codes && !error} error={error} empty={codes?.length === 0 && "No codes yet"}>
        {codes?.map((item) => (
          <tr key={item._id}>
            <td><button onClick={() => copy(item.code)} title="Copy code" className="inline-flex items-center gap-2 font-semibold hover:text-brand-text transition-colors">{item.code} <Copy size={14} className="text-faint" /></button></td>
            <td><Coins amount={item.coins} /></td>
            <td className="text-muted">{item.uses} of {item.maxUses}</td>
            <td className="text-muted">{item.expiresAt ? dateTime(item.expiresAt) : "Never"}</td>
            <RowActions><button onClick={() => remove(item)} title="Delete code" aria-label={`Delete ${item.code}`} className="icon-btn hover:!text-danger"><Trash2 size={17} /></button></RowActions>
          </tr>
        ))}
      </AdminTable>
    </Page>
  );
}

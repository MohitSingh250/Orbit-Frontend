import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Trash2 } from "lucide-react";
import api from "../../api";
import { errorMessage } from "../../utils/errors";

const EMPTY = { code: "", coins: 100, maxUses: 1, expiresAt: "" };
const inputClass = "w-full px-4 py-2 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white text-sm focus:border-[#FFA217] outline-none";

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
    if (!window.confirm(`Delete the code ${item.code}?`)) return;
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
    { name: "code", label: "Code (empty makes one)", props: { pattern: "[A-Za-z0-9-]{4,32}", title: "4 to 32 letters, numbers or dashes" } },
    { name: "coins", label: "Coins", props: { type: "number", min: 1, max: 100000, required: true } },
    { name: "maxUses", label: "How many people can use it", props: { type: "number", min: 1, required: true } },
    { name: "expiresAt", label: "Expires (optional)", props: { type: "datetime-local" } },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Redeem Codes</h1>
      <form onSubmit={create} className="mb-8 grid gap-4 md:grid-cols-5 items-end bg-[#282828] border border-[#3E3E3E] rounded-2xl p-6">
        {fields.map(({ name, label, props }) => (
          <label key={name} className="text-xs text-[#8A8A8A] space-y-2">
            <span className="block">{label}</span>
            <input name={name} value={form[name]} onChange={set} className={inputClass} {...props} />
          </label>
        ))}
        <button disabled={saving} className="px-5 py-2 rounded-xl bg-[#FFA217] text-black font-bold text-sm disabled:opacity-50">Create code</button>
      </form>

      {error && <p role="alert" className="text-red-500">{error}</p>}
      {!codes && !error && <p className="text-[#8A8A8A]">Loading codes...</p>}
      {codes?.length === 0 && <p className="text-[#8A8A8A]">No codes yet.</p>}
      <div className="space-y-3">
        {codes?.map((item) => (
          <div key={item._id} className="flex flex-wrap items-center gap-6 bg-[#282828] border border-[#3E3E3E] rounded-2xl px-6 py-4 text-sm">
            <button onClick={() => copy(item.code)} title="Copy code" className="flex items-center gap-2 font-mono font-bold text-white">
              {item.code} <Copy size={14} className="text-[#8A8A8A]" />
            </button>
            <span className="text-[#FFA217]">{item.coins.toLocaleString()} coins</span>
            <span>Used {item.uses} of {item.maxUses}</span>
            <span className="text-[#8A8A8A]">{item.expiresAt ? `Expires ${new Date(item.expiresAt).toLocaleString()}` : "No expiry"}</span>
            <button onClick={() => remove(item)} aria-label={`Delete ${item.code}`} className="ml-auto p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

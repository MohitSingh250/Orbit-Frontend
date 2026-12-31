import { useState } from "react";
import { Copy, Download, Plus, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import Coins from "../../components/ui/Coins";
import Modal from "../../components/ui/Modal";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import useLoaded from "../../hooks/useLoaded";
import { amount, copyText, saveFile } from "../../utils/admin";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { dateTime, plural, shortDate } from "../../utils/format";
import ActionModal from "./ActionModal";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { CsvButton, Parts } from "./ListTools";
import RowMenu from "./RowMenu";
import Who from "./Who";

const STATUS = [["", "All"], ["open", "Open"], ["used", "Used up"], ["expired", "Expired"]];
const LOOK = { open: ["Open", "text-success"], used: ["Used up", "text-faint"], expired: ["Expired", "text-faint"] };
const FIELDS = [
  { name: "count", label: "How many codes", type: "number", min: 1, max: 200, value: 1, required: true },
  { name: "code", label: "Your own word (optional)", placeholder: "Made for you", pattern: "[A-Za-z0-9\\-]{4,32}", title: "4 to 32 letters, numbers or dashes", show: ({ count }) => Number(count) === 1 },
  { name: "coins", label: "Coins for each student", type: "number", min: 1, max: 100000, required: true },
  { name: "maxUses", label: "Students for each code", type: "number", min: 1, value: 1, required: true },
  { name: "expiresAt", label: "Works until (optional)", type: "datetime-local" },
];

/** New codes, ready to be given to students. */
function NewCodes({ codes, onClose }) {
  const text = codes.map(({ code }) => code).join("\n");
  return (
    <Modal
      open calm size="sm" title={`${plural(codes.length, "new code")}`} description={`${amount(codes[0].coins)} coins each`} onClose={onClose}
      footer={(
        <>
          <button type="button" onClick={() => saveFile(`code\n${text}`, "orbit-codes.csv")} className="btn btn-secondary"><Download size={16} /> CSV</button>
          <button type="button" onClick={() => copyText(text)} className="btn btn-primary"><Copy size={16} /> Copy</button>
        </>
      )}
    >
      <ul className="max-h-72 overflow-y-auto columns-2 gap-6 font-mono text-[14px] leading-8">{codes.map(({ _id, code }) => <li key={_id}>{code}</li>)}</ul>
    </Modal>
  );
}

const USER = [{ name: "Student", main: true, cell: (user) => <Who user={user} /> }];
function Uses({ item, onClose }) {
  const { data, error } = useLoaded(`/admin/redeem-codes/${item._id}/uses`);
  return (
    <Modal open calm size="md" title={item.code} description={`Used by ${amount(item.uses)} of ${plural(item.maxUses, "student")}`} onClose={onClose} bodyClassName="p-3">
      <AdminTable list={{ rows: data?.users || [], loading: !data && !error, error }} columns={USER} empty="Nobody has used it yet" label="Students who used the code" />
    </Modal>
  );
}

export default function RedeemCodes() {
  const list = useAdminList("/admin/redeem-codes", "codes");
  const [creating, setCreating] = useState(false);
  const [made, setMade] = useState(null);
  const [uses, setUses] = useState(null);

  const create = async ({ count, code, coins, maxUses, expiresAt }) => {
    const many = Number(count);
    const { data } = await api.post("/admin/redeem-codes", {
      ...(many > 1 ? { count: many } : { code: code || undefined }), coins: Number(coins), maxUses: Number(maxUses), expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
    });
    setMade(data.codes || [data.code]);
    list.reload();
  };
  const remove = async (item) => {
    if (!(await confirmAction({ title: `Delete the code ${item.code}?`, text: "Nobody can use it after that. Coins that were already given stay with the students.", action: "Delete", danger: true }))) return;
    try {
      const { data } = await api.delete(`/admin/redeem-codes/${item._id}`);
      toast.success(data?.message || "Code deleted");
      list.reload();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete the code"));
    }
  };
  const columns = [
    { name: "Code", main: true, cell: ({ code }) => <button type="button" onClick={() => copyText(code)} title="Copy" className="adm-name inline-flex max-w-full items-center gap-2 hover:text-brand-text"><span className="truncate">{code}</span> <Copy size={14} className="shrink-0 text-faint" /></button> },
    { name: "Coins", right: true, width: 104, cell: ({ coins }) => <Coins amount={coins} size={15} className="!font-medium" /> },
    { name: "Used", from: "sm", right: true, width: 120, cell: ({ uses: used, maxUses }) => `${amount(used)} of ${amount(maxUses)}` },
    { name: "Works until", from: "md", width: 190, cell: ({ expiresAt }) => (expiresAt ? dateTime(expiresAt) : "Always") },
    { name: "Made", from: "lg", width: 130, cell: ({ createdAt }) => shortDate(createdAt) },
    { name: "Status", from: "sm", width: 96, cell: ({ status }) => <span className={`font-medium ${LOOK[status]?.[1] || ""}`}>{LOOK[status]?.[0] || status}</span> },
    { name: "Actions", tools: true, width: 56, cell: (item) => <RowMenu label={`Actions for ${item.code}`} items={[["Who used it", Users, () => setUses(item)], ["Copy", Copy, () => copyText(item.code)], ["Delete", Trash2, () => remove(item), true]]} /> },
  ];
  return (
    <Page width="full" title="Redeem codes" description="A student types a code in the store and gets the coins. Each student can use a code once." actions={<><CsvButton list={list} name="redeem-codes" /><button type="button" onClick={() => setCreating(true)} className="btn btn-primary"><Plus size={17} /> New codes</button></>}>
      <ListTools list={list} search="Code"><Parts list={list} name="status" options={STATUS} label="Status" /></ListTools>
      <AdminTable list={list} columns={columns} empty="No codes found" label="Redeem codes" />
      <AdminPager list={list} />
      {creating && <ActionModal title="New codes" fields={FIELDS} action="Make codes" onSubmit={create} onClose={() => setCreating(false)} />}
      {made && <NewCodes codes={made} onClose={() => setMade(null)} />}
      {uses && <Uses item={uses} onClose={() => setUses(null)} />}
    </Page>
  );
}

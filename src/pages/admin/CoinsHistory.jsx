import Coins from "../../components/ui/Coins";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import { dateTime } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { CsvButton, Parts } from "./ListTools";
import Who from "./Who";

const TYPES = [["", "All"], ["earn", "Earned"], ["spend", "Spent"]];
const COLUMNS = [
  { name: "Student", width: 210, cell: ({ user }) => <Who user={user} /> },
  { name: "What for", main: true, from: "sm", cell: ({ description, category }) => <span title={description} className="text-muted">{description || category}</span> },
  { name: "Kind", from: "lg", width: 170, cell: ({ category }) => category || "–" },
  { name: "Coins", right: true, width: 110, cell: ({ type, amount }) => <Coins amount={amount} sign={type === "earn" ? "+" : "−"} size={15} className={`!font-medium ${type === "earn" ? "text-success" : ""}`} /> },
  { name: "When", from: "md", width: 190, cell: ({ createdAt }) => dateTime(createdAt) },
];

/** Every booking of coins, of everybody. */
export default function CoinsHistory() {
  const list = useAdminList("/admin/transactions", "transactions");
  const kinds = [["", "All kinds"], ...(list.data?.categories || [list.filters.category].filter(Boolean)).map((name) => [name, name])];
  return (
    <Page width="full" back={["OrbitCoins", "/admin/coins"]} title="History of OrbitCoins" actions={<CsvButton list={list} name="coins" />}>
      <ListTools list={list} search="Student" picks={[["category", "Kind", kinds]]}><Parts list={list} name="type" options={TYPES} label="Earned or spent" /></ListTools>
      <AdminTable list={list} columns={COLUMNS} empty="Nothing found" label="History of coins" />
      <AdminPager list={list} />
    </Page>
  );
}

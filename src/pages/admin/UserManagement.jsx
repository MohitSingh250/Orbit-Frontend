import { useContext } from "react";
import Coins from "../../components/ui/Coins";
import Page from "../../components/ui/Page";
import { AuthContext } from "../../context/AuthContext";
import useAdminList from "../../hooks/useAdminList";
import { amount } from "../../utils/admin";
import { shortDate, timeAgo } from "../../utils/format";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { CsvButton } from "./ListTools";
import RowMenu from "./RowMenu";
import useUserActions from "./useUserActions";
import Who, { UserTags } from "./Who";

const DEFAULTS = { sort: "newest" };
const PICKS = [
  ["status", "Status", [["", "Everybody"], ["active", "Not banned"], ["premium", "Premium"], ["banned", "Banned"]]],
  ["role", "Role", [["", "Every role"], ["admin", "Admins"]]],
  ["sort", "Order", [["newest", "Newest first"], ["oldest", "Oldest first"], ["seen", "Last active"], ["solved", "Most solved"], ["rating", "Highest rating"], ["coins", "Most coins"]]],
];

export default function UserManagement() {
  const { user: me } = useContext(AuthContext);
  const list = useAdminList("/admin/users", "users", { defaults: DEFAULTS });
  const { itemsFor, dialog } = useUserActions(({ _id }, patch) => list.patchRow(_id, patch));

  const columns = [
    { name: "User", main: true, cell: (user) => <Who user={user}><span className="flex shrink-0 gap-1.5 max-sm:hidden"><UserTags user={user} me={user._id === me?._id} /></span></Who> },
    { name: "Email", from: "lg", width: 240, cell: ({ email }) => <span title={email}>{email}</span> },
    { name: "Solved", from: "sm", right: true, width: 82, cell: ({ solved }) => amount(solved) },
    { name: "Rating", from: "md", right: true, width: 82, cell: ({ rating }) => amount(rating) },
    { name: "Coins", from: "md", right: true, width: 106, cell: ({ orbitCoins }) => <Coins amount={orbitCoins || 0} size={15} className="!font-medium" /> },
    { name: "Last solved", from: "xl", width: 134, cell: ({ lastSolvedAt }) => (lastSolvedAt ? timeAgo(lastSolvedAt) : <span className="text-faint">Never</span>) },
    { name: "Joined", from: "xl", width: 124, cell: ({ createdAt }) => shortDate(createdAt) },
    { name: "Actions", tools: true, width: 56, cell: (user) => <RowMenu label={`Actions for ${user.username}`} items={itemsFor(user, user._id === me?._id)} /> },
  ];
  return (
    <Page width="full" title="Users" actions={<CsvButton list={list} name="users" />}>
      <ListTools list={list} search="Name or email" picks={PICKS} />
      <AdminTable list={list} columns={columns} open={({ _id }) => `/admin/users/${_id}`} empty="No users found" emptyText="Try another name, or fewer filters." label="Users" />
      <AdminPager list={list} />
      {dialog}
    </Page>
  );
}

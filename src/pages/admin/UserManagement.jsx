import { useContext } from "react";
import toast from "react-hot-toast";
import { Ban, Shield, ShieldOff, UserCheck } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import { AuthContext } from "../../context/AuthContext";
import useAdminSearch from "../../hooks/useAdminSearch";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import AdminPager from "./AdminPager";
import AdminTable, { RowActions } from "./AdminTable";

export default function UserManagement() {
  const { user: me } = useContext(AuthContext);
  const { search, setSearch, items: users, setItems: setUsers, total, loading, error, page, pages, setPage } =
    useAdminSearch("/admin/users", "users");

  const update = (userId, patch) => setUsers(users.map((u) => (u._id === userId ? { ...u, ...patch } : u)));

  const handleBan = async ({ _id, username, isBanned }) => {
    const sure = await confirmAction({
      title: isBanned ? `Unban ${username}?` : `Ban ${username}?`,
      text: isBanned ? "This person can sign in again." : "This person can no longer use the account until you unban it.",
      action: isBanned ? "Unban" : "Ban",
      danger: !isBanned,
    });
    if (!sure) return;
    try {
      await api.put(`/admin/users/${_id}/ban`, { isBanned: !isBanned });
      update(_id, { isBanned: !isBanned });
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update ban status"));
    }
  };

  const handleRole = async ({ _id, username }, makeAdmin) => {
    const sure = await confirmAction({
      title: makeAdmin ? `Make ${username} an admin?` : `Remove admin access from ${username}?`,
      text: makeAdmin ? "Admins can change everything in this panel." : "This person becomes a normal user.",
      action: makeAdmin ? "Make admin" : "Remove access",
      danger: !makeAdmin,
    });
    if (!sure) return;
    const roles = makeAdmin ? ["user", "admin"] : ["user"];
    try {
      await api.put(`/admin/users/${_id}/role`, { roles });
      update(_id, { roles });
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update role"));
    }
  };

  return (
    <Page title="Users" actions={<SearchBox value={search} onChange={setSearch} label="Search users" />}>
      <AdminTable columns={["User", "Email", "Role", "Status", "Actions"]} loading={loading} error={error} empty={users.length === 0 && "No users found"} minWidth="min-w-[720px]">
        {users.map((user) => {
          const isAdmin = user.roles.includes("admin");
          const isMe = user._id === me?._id;
          return (
            <tr key={user._id}>
              <td>
                <span className="flex items-center gap-3 font-semibold">
                  <Avatar src={user.avatar} name={user.username} className="w-8 h-8 rounded-full object-cover" /> {user.username}{isMe && <span className="font-medium text-brand-text">(you)</span>}
                </span>
              </td>
              <td className="text-muted">{user.email}</td>
              <td>{isAdmin ? <span className="tag bg-violet/15 text-violet"><Shield size={12} /> Admin</span> : <span className="text-muted">User</span>}</td>
              <td><span className={`font-medium ${user.isBanned ? "text-danger" : "text-success"}`}>{user.isBanned ? "Banned" : "Active"}</span></td>
              <RowActions>
                {!isMe && (
                  <>
                    <button onClick={() => handleRole(user, !isAdmin)} title={isAdmin ? "Remove admin access" : "Make admin"} aria-label={isAdmin ? "Remove admin access" : "Make admin"} className="icon-btn">
                      {isAdmin ? <ShieldOff size={17} /> : <Shield size={17} />}
                    </button>
                    <button onClick={() => handleBan(user)} title={user.isBanned ? "Unban user" : "Ban user"} aria-label={user.isBanned ? "Unban user" : "Ban user"} className="icon-btn hover:!text-danger">
                      {user.isBanned ? <UserCheck size={17} /> : <Ban size={17} />}
                    </button>
                  </>
                )}
              </RowActions>
            </tr>
          );
        })}
      </AdminTable>
      <AdminPager page={page} pages={pages} total={total} onChange={setPage} />
    </Page>
  );
}

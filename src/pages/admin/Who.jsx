import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import { isAdmin } from "../../utils/admin";

/** What is special about an account. */
export const UserTags = ({ user, me }) => (
  <>
    {isAdmin(user) && <span className="tag bg-violet/15 text-violet">{me ? "Admin, you" : "Admin"}</span>}
    {(user.isPremium || new Date(user.premiumUntil) > Date.now()) && <span className="tag text-medium">Premium</span>}
    {user.isBanned && <span className="tag bg-danger/12 text-danger">Banned</span>}
  </>
);

/** A student in a list: picture and name, with the way to the page about them. A deleted account has only the words. */
export default function Who({ user, children }) {
  if (!user) return <span className="text-faint">Deleted account</span>;
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <Avatar src={user.avatar} alt="" loading="lazy" className="w-7 h-7 shrink-0 rounded-full object-cover" />
      <Link to={`/admin/users/${user._id}`} title={user.email} className="adm-name min-w-0 truncate text-ink hover:text-brand-text">{user.username}</Link>
      {children}
    </span>
  );
}

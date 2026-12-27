import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import useMenu from "../hooks/useMenu";
import Avatar from "./Avatar";
import ProfileMenu from "./ProfileMenu";

/** The picture of the student with the account menu behind it, for a bar without the site menu. */
export default function AccountMenu() {
  const { user, logout } = useContext(AuthContext);
  const { open, setOpen, box } = useMenu();
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="block rounded-full">
        <Avatar src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-line hover:border-faint transition-colors" />
      </button>
      {open && <ProfileMenu user={user} onClose={() => setOpen(false)} onSignOut={logout} />}
    </div>
  );
}

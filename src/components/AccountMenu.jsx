import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import Avatar from "./Avatar";
import ProfileMenu from "./ProfileMenu";

/** The picture of the student with the account menu behind it, for a bar without the site menu. */
export default function AccountMenu() {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "pointerdown" && !box.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="block rounded-full">
        <Avatar src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-line hover:border-faint transition-colors" />
      </button>
      {open && <ProfileMenu user={user} onClose={() => setOpen(false)} onSignOut={logout} />}
    </div>
  );
}

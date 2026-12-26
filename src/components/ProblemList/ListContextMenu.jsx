import { useEffect, useRef } from "react";
import { Copy, Globe, Lock, Pencil, Trash2 } from "lucide-react";

/** The actions of one list. Its parent is `relative`, so the menu opens under the button. */
export default function ListContextMenu({ isOpen, onClose, onAction, list, isOwner }) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onOutside = (e) => !menuRef.current?.parentElement.contains(e.target) && onClose();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    ["fork", "Make a copy", Copy],
    ...(isOwner ? [
      ["edit", "Edit", Pencil],
      ["privacy", list?.isPrivate ? "Make public" : "Make private", list?.isPrivate ? Globe : Lock],
      ["delete", "Delete", Trash2],
    ] : []),
  ];

  return (
    <div ref={menuRef} role="menu" className="menu animate-pop absolute right-0 top-full mt-2 z-40 w-[190px] p-1.5">
      {actions.map(([id, label, Icon]) => (
        <button
          key={id} role="menuitem" className={`menu-item ${id === "delete" ? "!text-danger" : ""}`}
          onClick={() => {
            onAction(id);
            onClose();
          }}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );
}

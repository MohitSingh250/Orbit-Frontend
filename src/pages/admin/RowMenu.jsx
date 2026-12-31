import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Ellipsis } from "lucide-react";

/** What can be done with one row, behind three dots. `items` holds [label, sign, address or function, danger]; false ones are left out. */
export default function RowMenu({ label, items, button }) {
  const [box, setBox] = useState(null);
  const opener = useRef(null);
  const menu = useRef(null);
  const shown = items.filter(Boolean);
  const close = (focus) => {
    setBox(null);
    if (focus) opener.current?.focus();
  };

  // Below the button, or above it at the end of the window
  useLayoutEffect(() => {
    if (!box || !menu.current) return;
    const { offsetHeight: height, offsetWidth: width } = menu.current;
    menu.current.style.top = `${box.bottom + height + 12 > window.innerHeight && box.top > height + 12 ? box.top - height - 6 : box.bottom + 6}px`;
    menu.current.style.left = `${Math.max(12, box.right - width)}px`;
    menu.current.querySelector("a, button")?.focus({ preventScroll: true });
  }, [box]);
  useEffect(() => {
    if (!box) return undefined;
    const away = (e) => !(menu.current?.contains(e.target) || opener.current?.contains(e.target)) && setBox(null);
    // The page can still come to rest when the menu opens, so only a row that really moves closes it.
    const moved = () => Math.abs((opener.current?.getBoundingClientRect().top ?? 0) - box.top) > 12 && setBox(null);
    const resized = () => setBox(null);
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", moved, true);
    window.addEventListener("resize", resized);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", moved, true);
      window.removeEventListener("resize", resized);
    };
  }, [box]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close(true);
    }
    if (e.key === "Tab") close();
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...menu.current.querySelectorAll("a, button")];
    all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  };
  if (!shown.length) return null;
  return (
    <>
      <button ref={opener} type="button" aria-haspopup="menu" aria-expanded={Boolean(box)} aria-label={label} title={button ? undefined : label} onClick={() => setBox(box ? null : opener.current.getBoundingClientRect())} className={button ? "btn btn-secondary" : "icon-btn"}>
        {button || <Ellipsis size={18} />}
      </button>
      {box && createPortal(
        <div ref={menu} role="menu" aria-label={label} onKeyDown={onKeyDown} className="menu animate-pop fixed z-[90] min-w-[200px] p-1.5">
          {shown.map(([text, Icon, action, danger]) => {
            const inside = <><Icon size={16} className="shrink-0" /> {text}</>;
            const look = `menu-item ${danger ? "!text-danger" : ""}`;
            return typeof action === "string"
              ? <Link key={text} role="menuitem" to={action} onClick={() => close()} className={look}>{inside}</Link>
              : <button key={text} type="button" role="menuitem" onClick={() => { close(true); action(); }} className={look}>{inside}</button>;
          })}
        </div>,
        document.body
      )}
    </>
  );
}

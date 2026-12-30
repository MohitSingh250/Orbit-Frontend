import { Ellipsis, LogOut, Pencil, Trash2 } from "lucide-react";
import useMenu from "../../hooks/useMenu";

/** What can be done with the open group, `disabled` until it is there. In a row where there is room, in a menu where there is not. */
export default function GroupTools({ mine, disabled, onEdit, onDelete, onLeave }) {
  const { open, setOpen, box } = useMenu();
  const run = (action) => () => {
    setOpen(false);
    action();
  };
  return (
    <div ref={box} className="gr-tools">
      <button type="button" aria-expanded={open} aria-label="Change or leave this group" onClick={() => setOpen(!open)} disabled={disabled} className="icon-btn gr-tools-open"><Ellipsis size={19} /></button>
      <div className="gr-tools-list" data-open={open || undefined}>
        {mine && <button type="button" disabled={disabled} onClick={run(onEdit)}><Pencil size={15} /> Edit</button>}
        {mine && <button type="button" disabled={disabled} onClick={run(onDelete)} data-danger=""><Trash2 size={15} /> Delete</button>}
        <button type="button" disabled={disabled} onClick={run(onLeave)}><LogOut size={15} /> Leave</button>
      </div>
    </div>
  );
}

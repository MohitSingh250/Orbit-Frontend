import { useContext } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { CollectionContext } from "../../context/CollectionContext";

/** The free place behind the last book, for a new list. When the lists did not load, it says so. */
export default function ShelfEnd() {
  const { lists, openCreateModal } = useContext(CollectionContext);
  if (lists.status === "ready") {
    return <button type="button" onClick={() => openCreateModal()} className="ls-new"><Plus size={18} aria-hidden="true" /><span>New list</span></button>;
  }
  return (
    <button type="button" onClick={lists.load} disabled={lists.status === "again"} className="ls-new ls-again">
      <RotateCcw size={17} aria-hidden="true" /><span>Your lists did not load. Try again</span>
    </button>
  );
}

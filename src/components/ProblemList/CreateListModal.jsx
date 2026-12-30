import { useState } from "react";
import Modal from "../ui/Modal";

const NAME_MAX = 30;
const DESCRIPTION_MAX = 150;

export default function CreateListModal({ isOpen, onClose, onCreate, initialData = null }) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [isPrivate, setIsPrivate] = useState(initialData?.isPrivate ?? true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await onCreate({ name: name.trim(), description: description.trim(), isPrivate });
      onClose();
    } catch (err) {
      console.error("Error creating list:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={isOpen} onClose={onClose} size="sm" title={initialData ? "Edit list" : "New list"}
      footer={(
        <>
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" form="list-form" disabled={loading || !name.trim()} className="btn btn-primary">{loading ? "Saving…" : initialData ? "Save changes" : "Create list"}</button>
        </>
      )}
    >
      <form id="list-form" onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="list-name" className="label flex justify-between">Name <span className="font-normal text-faint">{name.length}/{NAME_MAX}</span></label>
          <input id="list-name" type="text" value={name} onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))} placeholder="For example: Rotation before Advanced" className="input" required />
        </div>
        <div>
          <label htmlFor="list-description" className="label flex justify-between">Description <span className="font-normal text-faint">{description.length}/{DESCRIPTION_MAX}</span></label>
          <textarea id="list-description" value={description} onChange={(e) => setDescription(e.target.value.slice(0, DESCRIPTION_MAX))} placeholder="What is this list for?" rows={3} className="input resize-none" />
        </div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} className="mt-0.5 w-[18px] h-[18px] accent-brand" />
          <span><span className="block text-sm font-semibold">Private</span><span className="hint">{isPrivate ? "Only you can see this list" : "Anyone with the link can see this list"}</span></span>
        </label>
      </form>
    </Modal>
  );
}

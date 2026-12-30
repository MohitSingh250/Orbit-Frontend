import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Copy, Globe, Lock, MoreHorizontal, Plus, RotateCcw, Share2, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { CollectionContext } from "../../context/CollectionContext";
import confirmAction from "../../utils/confirm";
import { plural } from "../../utils/format";
import { siteUrl } from "../../utils/share";
import ListContextMenu from "../ProblemList/ListContextMenu";
import OrbitRing from "../ui/OrbitRing";

/** "Public · 16 questions". A list of somebody else says whose it is. */
function Facts({ list: { by, isGuest, isPrivate, problems } }) {
  const Icon = isGuest ? UserRound : isPrivate ? Lock : Globe;
  const whose = isGuest ? (by ? `By ${by}` : "Shared list") : isPrivate ? "Private" : "Public";
  return <p className="ls-facts"><Icon size={14} aria-hidden="true" /> <span>{whose} · {problems.length ? plural(problems.length, "question") : "No questions yet"}</span></p>;
}

/** How far the student is, and the question that comes next. */
function Progress({ problems, solvedIds, next }) {
  const { solved: { load, status } } = useContext(CollectionContext);
  if (!solvedIds) {
    return (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        Your progress did not load.
        <button type="button" onClick={load} disabled={status === "again"} className="link inline-flex items-center gap-1.5"><RotateCcw size={14} aria-hidden="true" /> Try again</button>
      </p>
    );
  }
  const solved = problems.filter((p) => solvedIds.has(p._id)).length;
  return (
    <div className="flex items-center gap-3.5">
      <OrbitRing value={solved / problems.length} size={56} color="var(--color-success)" label={`${solved} of ${problems.length} solved`} />
      <p className="min-w-0 leading-snug">
        <span aria-hidden="true" className="block"><b className="font-semibold">{solved}</b> <span className="text-muted">of {problems.length} solved</span></span>
        <span className="block truncate text-[13px] text-faint" title={next?.title}>{next ? `Next: ${next.title}` : "All solved"}</span>
      </p>
    </div>
  );
}

/** Name, progress and everything that can be done with the open list. */
export default function ListWords({ list, isOwner, solvedIds, next, onAdd }) {
  const { deleteCollection, forkCollection, openCreateModal, toggleCollectionPrivacy } = useContext(CollectionContext);
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [copying, setCopying] = useState(false);
  const { _id, name, description, isPrivate, problems } = list;
  const isEmpty = !problems.length;

  const share = async () => {
    if (isPrivate) return toast("Make this list public first, from the menu next to this button");
    try {
      await navigator.clipboard.writeText(siteUrl(`/list/${_id}`));
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const copy = async () => {
    if (copying) return;
    setCopying(true);
    const made = await forkCollection(list);
    setCopying(false);
    if (made) navigate(`/list/${made._id}`);
  };

  const act = async (action) => {
    if (action === "edit") openCreateModal(list);
    if (action === "privacy") toggleCollectionPrivacy(list);
    if (action === "fork") copy();
    if (action === "delete" && (await confirmAction({ title: `Delete "${name}"?`, text: "The problems themselves stay in the library.", action: "Delete list", danger: true }))) {
      navigate("/list/favorites");
      deleteCollection(_id);
    }
  };

  return (
    <header className="ls-words">
      <div className="ls-name">
        <h1 data-long={name.length > 40 ? "very" : name.length > 18 ? "yes" : undefined}>{name}</h1>
        {description && <p>{description}</p>}
        <Facts list={list} />
      </div>
      {!isEmpty && <Progress problems={problems} solvedIds={solvedIds} next={next} />}
      <div className="flex flex-wrap items-center gap-2">
        {!isEmpty && <Link to={`/problems/${(next || problems[0])._id}`} className="btn btn-primary !min-h-[42px] !px-5">Practise <ArrowRight size={16} aria-hidden="true" /></Link>}
        {isOwner && (isEmpty
          ? <button type="button" onClick={onAdd} className="btn btn-primary !min-h-[42px] !px-5"><Plus size={16} aria-hidden="true" /> Add questions</button>
          : <button type="button" onClick={onAdd} aria-label="Add questions" className="btn btn-secondary"><Plus size={16} aria-hidden="true" /> Add</button>)}
        {!isOwner && <button type="button" onClick={copy} disabled={copying} className="btn btn-secondary"><Copy size={15} aria-hidden="true" /> Make a copy</button>}
        {_id !== "favorites" && <button type="button" onClick={share} aria-label="Copy link" title="Copy link" className="icon-btn icon-btn-outline ls-tool"><Share2 size={16} aria-hidden="true" /></button>}
        {_id !== "favorites" && isOwner && (
          <div className="relative">
            <button type="button" onClick={() => setMenu(!menu)} aria-label="List actions" aria-haspopup="menu" aria-expanded={menu} className="icon-btn icon-btn-outline ls-tool"><MoreHorizontal size={18} aria-hidden="true" /></button>
            <ListContextMenu isOpen={menu} onClose={() => setMenu(false)} onAction={act} list={list} isOwner />
          </div>
        )}
      </div>
    </header>
  );
}

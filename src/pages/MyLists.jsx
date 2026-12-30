import { useContext, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { Trouble, VisitorList } from "../components/Lists/Closed";
import Contents from "../components/Lists/Contents";
import Frame, { ListsSkeleton } from "../components/Lists/Frame";
import ListWords from "../components/Lists/ListWords";
import Shelf from "../components/Lists/Shelf";
import ShelfEnd from "../components/Lists/ShelfEnd";
import useShelf from "../components/Lists/useShelf";
import AddQuestionsModal from "../components/ProblemList/AddQuestionsModal";
import { AuthContext } from "../context/AuthContext";
import { CollectionContext } from "../context/CollectionContext";
import useTitle from "../hooks/useTitle";

/** The lists of a student as books on a shelf. The open one turns to its cover, and its contents stand below. */
function Lists({ listId }) {
  const navigate = useNavigate();
  const { lists, addProblems, removeProblem } = useContext(CollectionContext);
  const { books, list, isOwner, solvedIds, loading, trouble, retry } = useShelf(listId);
  useTitle(list?.name);
  const [addingTo, setAddingTo] = useState(null); // its id, because the page can turn to another list meanwhile

  if (loading) return <ListsSkeleton />;

  const listsFailed = lists.status !== "ready";
  const { problems } = list || {};
  const next = !trouble && ((solvedIds && problems.find((p) => !solvedIds.has(p._id))) || null);
  const openOne = (problem) => navigate(`/problems/${problem._id}`);
  const add = async (ids) => {
    try {
      await addProblems(listId, ids);
      setAddingTo(null);
    } catch {
      // The window stays open with the choice, and a message has said why.
    }
  };

  return (
    <Frame
      words={trouble ? <Trouble error={trouble} onRetry={retry} /> : <ListWords key={listId} list={list} isOwner={isOwner} solvedIds={solvedIds} next={next} onAdd={() => setAddingTo(listId)} />}
      shelf={<Shelf books={books} openId={listId} solvedIds={solvedIds} end={!(trouble && listsFailed) && <ShelfEnd />} />}
    >
      {!trouble && (
        <Contents
          key={listId} list={list} isOwner={isOwner} next={next} solvedIds={solvedIds} onRemove={isOwner ? (problem) => removeProblem(listId, problem._id) : undefined}
          onRandom={(shown) => openOne(shown[Math.floor(Math.random() * shown.length)])}
        />
      )}
      {!trouble && addingTo === listId && <AddQuestionsModal onClose={() => setAddingTo(null)} onAdd={add} existingProblemIds={problems.map((p) => p._id)} />}
    </Frame>
  );
}

export default function MyLists() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { listId = "favorites" } = useParams();

  if (loading) return <ListsSkeleton />;
  if (user) return <Lists listId={listId} />;
  if (unreachable) return <EmptyState title="Orbit is not answering" text="You are still signed in. This page tries again every few seconds." />;
  if (listId === "favorites") return <Navigate to="/login" replace state={{ from: "/list/favorites" }} />;
  return <VisitorList listId={listId} />;
}

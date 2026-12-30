import { useContext, useEffect, useMemo, useState } from "react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";

const FAVORITES = { _id: "favorites", name: "Favorites", description: "Problems you marked with a star", isPrivate: true };
const there = (problems) => (problems || []).filter(Boolean); // a deleted problem leaves a gap

/**
 * The books of the student and the list that is open: { books, list, isOwner, solvedIds, loading, trouble, retry }.
 * A list that is not on the own shelf belongs to somebody else and is asked for by its id.
 * `trouble` says that the open list cannot be shown: the error of its request, or an empty object.
 */
export default function useShelf(listId) {
  const { user } = useContext(AuthContext);
  const { lists, stars, solved } = useContext(CollectionContext);
  const [guest, setGuest] = useState({});
  const [tries, setTries] = useState(0);

  // What was changed on another device since the last visit
  const { load: loadStars } = stars;
  const { load: loadSolved } = solved;
  const { refresh: refreshLists } = lists;
  useEffect(() => {
    loadStars();
    loadSolved();
    refreshLists();
  }, [loadStars, loadSolved, refreshLists]);

  const by = user.username;
  const own = useMemo(() => [
    { ...FAVORITES, by, problems: there(stars.data), isUnknown: stars.status !== "ready" },
    // In the order they were made, so that no book moves when something is added to it. An id begins with the time.
    ...lists.data.map((list) => ({ ...list, by, problems: there(list.problems) })).sort((a, b) => (a._id < b._id ? -1 : 1)),
  ], [by, stars.data, stars.status, lists.data]);

  const mine = own.find(({ _id }) => _id === listId);
  const isElsewhere = !mine && lists.status === "ready";
  useEffect(() => {
    if (!isElsewhere) return undefined;
    let current = true;
    setGuest({});
    api.get(`/collections/${listId}`)
      .then(({ data }) => current && setGuest({ id: listId, list: { ...data, by: data.ownerName || "", problems: there(data.problems), isGuest: true } }))
      .catch((error) => current && setGuest({ id: listId, error }));
    return () => {
      current = false;
    };
  }, [isElsewhere, listId, tries]);
  const found = isElsewhere && guest.id === listId ? guest : {};

  const source = listId === "favorites" ? stars : lists;
  const list = mine || found.list;
  const trouble = source.status === "failed" ? {} : found.error;
  const isWaiting = ({ status }) => status === "loading" || status === "again";

  return {
    list, trouble, isOwner: Boolean(mine),
    books: found.list ? [found.list, ...own] : own,
    solvedIds: useMemo(() => (solved.status === "ready" ? new Set(solved.data.map(String)) : null), [solved.status, solved.data]),
    loading: isWaiting(source) || [lists, stars, solved].some(({ status }) => status === "loading") || (!list && !trouble),
    retry: () => (source.status === "failed" ? source.load() : setTries(tries + 1)),
  };
}

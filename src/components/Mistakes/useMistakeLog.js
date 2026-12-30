import { useCallback, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import api from "../../api";
import useLoaded from "../../hooks/useLoaded";
import { errorMessage } from "../../utils/errors";
import { idOf } from "./log";

/**
 * The mistakes of the student: { data, error, reload, setReason }. `setReason(item, reason)` changes the page at once and gives back
 * whether the server has it. The marks of the contests are counted by the server, so they are asked for again after the last change.
 */
export default function useMistakeLog() {
  const { data, error, setData, reload } = useLoaded("/mistakes");
  const queue = useRef(Promise.resolve()); // One after the other, so that the last change is also the last one on the server
  const waiting = useRef(new Map()); // Problem id -> changes that are not saved yet
  const forget = useRef(null); // Stops an answer of the server that is older than the latest change
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      forget.current?.();
    };
  }, []);

  const setReason = useCallback((item, reason) => {
    const id = idOf(item);
    const show = (next) => setData((old) => old && { ...old, items: old.items.map((i) => (idOf(i) === id ? { ...i, reason: next } : i)) });
    const open = waiting.current;
    forget.current?.();
    open.set(id, (open.get(id) || 0) + 1);
    show(reason);

    const save = queue.current.then(async () => {
      let saved = true;
      try {
        await api.put(`/mistakes/${id}`, { reason });
      } catch (err) {
        saved = false;
        toast.error(errorMessage(err, "Could not save the reason"));
      }
      open.set(id, open.get(id) - 1);
      if (!open.get(id)) open.delete(id);
      if (!saved && !open.has(id)) show(item.reason);
      if (!open.size && !left.current) forget.current = reload();
      return saved;
    });
    queue.current = save;
    return save;
  }, [reload, setData]);

  return { data, error, reload, setReason };
}

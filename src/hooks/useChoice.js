import { useCallback, useState } from "react";

/** Rows that the admin has ticked in a list. */
export default function useChoice() {
  const [ids, setIds] = useState([]);
  const toggle = (id) => setIds((old) => (old.includes(id) ? old.filter((one) => one !== id) : [...old, id]));
  const all = (rows) => setIds((old) => (rows.every(({ _id }) => old.includes(_id)) ? old.filter((id) => !rows.some(({ _id }) => _id === id)) : [...new Set([...old, ...rows.map(({ _id }) => _id)])]));
  const clear = useCallback(() => setIds([]), []);
  return { ids, has: (id) => ids.includes(id), toggle, all, clear };
}

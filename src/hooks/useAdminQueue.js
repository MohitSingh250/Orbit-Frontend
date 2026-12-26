import { useCallback, useEffect, useState } from "react";
import api from "../api";
import { errorMessage } from "../utils/errors";

/** Admin list filtered by status, such as orders or contributions. */
export default function useAdminQueue(url, key) {
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { data } = await api.get(url, { params: status ? { status } : {} });
      setItems(data[key]);
    } catch (err) {
      setError(errorMessage(err, "Could not load the list"));
    }
  }, [url, key, status]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  return { status, setStatus, items, error, reload: load };
}

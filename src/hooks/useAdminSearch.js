import { useCallback, useEffect, useState } from "react";
import api from "../api";
import { errorMessage } from "../utils/errors";

const LIMIT = 50;

/** A searchable, paged admin list. `key` is the name of the array in the response. */
export default function useAdminSearch(url, key) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState({ q: "", page: 1 });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Wait for a pause in typing, and go back to the first page.
  useEffect(() => {
    const timer = setTimeout(() => setQuery((old) => (old.q === search ? old : { q: search, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(null);
    api
      .get(url, { params: { ...query, limit: LIMIT } })
      .then(({ data }) => {
        if (!current) return;
        setItems(data[key] || []);
        setTotal(data.total || 0);
      })
      .catch((err) => current && setError(errorMessage(err, "Could not load the list")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [url, key, query]);

  const setPage = useCallback((page) => setQuery((old) => ({ ...old, page })), []);

  return { search, setSearch, items, setItems, total, loading, error, page: query.page, pages: Math.max(1, Math.ceil(total / LIMIT)), setPage };
}

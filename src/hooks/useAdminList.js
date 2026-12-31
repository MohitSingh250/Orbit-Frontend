import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import { errorMessage } from "../utils/errors";

const NONE = {};

/**
 * One list of the admin area. Its filters, the search and the page stay in the address, so a link opens the same list again.
 * `name` is the list in the answer. `defaults` are filters that hold until the admin chooses others; keep them outside of the component.
 */
export default function useAdminList(url, name, { defaults = NONE, limit = 50 } = {}) {
  const [params, setParams] = useSearchParams();
  const filters = { ...defaults, ...Object.fromEntries(params) };
  const page = Math.max(1, Math.floor(Number(filters.page)) || 1);
  const query = Object.fromEntries(Object.entries({ ...filters, page: undefined }).filter(([, value]) => value));
  const key = JSON.stringify([url, query, page]);
  const [state, setState] = useState({ key: null, data: null, error: null });
  const latest = useRef(null);

  const load = useCallback(() => {
    const [address, filter, wanted] = JSON.parse(key);
    latest.current = key;
    return api.get(address, { params: { ...filter, page: wanted, limit } })
      .then(({ data }) => latest.current === key && setState({ key, data, error: null }))
      .catch((err) => latest.current === key && setState({ key, data: null, error: errorMessage(err, "Could not load the list") }));
  }, [key, limit]);
  useEffect(() => {
    load();
    return () => {
      latest.current = null;
    };
  }, [load]);

  const set = useCallback((changes, options) => {
    setParams((old) => {
      const next = new URLSearchParams(old);
      if (!("page" in changes)) next.delete("page");
      for (const [filter, value] of Object.entries(changes)) {
        if (String(value ?? "") === String(defaults[filter] ?? (filter === "page" ? 1 : ""))) next.delete(filter);
        else next.set(filter, value ?? "");
      }
      return next;
    }, options);
  }, [setParams, defaults]);

  const { data, error } = state;
  const rows = data?.[name] || [];
  const total = data?.total ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  const stale = state.key !== key;

  // The last row of the last page was deleted
  useEffect(() => {
    if (!stale && data && page > pages) set({ page: pages }, { replace: true });
  }, [stale, data, page, pages, set]);

  const setRows = useCallback((change) => setState((old) => (old.data ? { ...old, data: { ...old.data, [name]: change(old.data[name]) } } : old)), [name]);
  const patchRow = useCallback((id, patch) => setRows((list) => list.map((row) => (row._id === id ? { ...row, ...patch } : row))), [setRows]);

  return { url, filters, query, set, rows, total, page, pages, limit, data, error, loading: !data && !error, stale, reload: load, patchRow };
}

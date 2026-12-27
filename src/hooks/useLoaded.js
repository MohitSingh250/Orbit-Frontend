import { useCallback, useEffect, useState } from "react";
import api from "../api";
import { errorMessage } from "../utils/errors";

/**
 * Loads one address of the API: { data, error, setData, reload }. A new address starts from nothing again,
 * unless `keep` leaves the old data on the screen until the new data is there.
 */
export default function useLoaded(address, { keep = false } = {}) {
  const [state, setState] = useState({ address, data: null, error: null });

  const load = useCallback(() => {
    let active = true;
    api.get(address)
      .then((res) => active && setState({ address, data: res.data, error: null }))
      .catch((err) => active && setState((old) => ({ address, data: old.address === address ? old.data : null, error: errorMessage(err, "Refresh the page to try again") })));
    return () => {
      active = false;
    };
  }, [address]);
  useEffect(load, [load]);

  const setData = useCallback((change) => setState((old) => ({ ...old, data: typeof change === "function" ? change(old.data) : change })), []);
  const current = state.address === address || (keep && state.data) ? state : { data: null, error: null };
  return { data: current.data, error: current.data ? null : current.error, setData, reload: load };
}

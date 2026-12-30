import { useEffect, useState } from "react";
import api from "../../api";

const known = new Map(); // address -> the last answer, so coming back to the page shows everything at once
const TRIES = 10;
const WAIT = 4000;
const same = (data) => data;

/**
 * Loads something that visitors may see: { data, failed, old }. The server sleeps when nobody is there and can need a minute
 * to wake up, so a failed request is sent again. `failed` is true from the first failure until an answer comes.
 * After a new address the data of the one before stays until the answer is there, and `old` says so.
 * `read` is a function outside the component that makes something else of the answer when it arrives.
 */
export default function usePublic(address, read = same) {
  const [state, setState] = useState(() => ({ address, data: known.get(address) }));

  useEffect(() => {
    let gone = false;
    let timer;
    let tries = 0;
    const load = () => api.get(address)
      .then((answer) => {
        if (typeof answer.data !== "object") throw new Error("This is a page of the host, not our data");
        const data = read(answer.data);
        known.set(address, data);
        if (!gone) setState({ address, data });
      })
      .catch((err) => {
        if (gone) return;
        setState((last) => ({ ...last, failed: address }));
        tries += 1;
        const refused = err.response && err.response.status < 500;
        if (!refused && tries < TRIES) timer = setTimeout(load, WAIT);
        else console.error(`Could not load ${address}:`, err);
      });
    load();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [address, read]);

  const data = known.get(address) ?? state.data;
  return { data, failed: state.failed === address && !known.has(address), old: !!data && !known.has(address) };
}

import { useCallback, useEffect, useState } from "react";
import api from "../../api";

/**
 * The cards behind an address, which may be null: { cards, failed, unknown, retry }. What was loaded once is kept, so going
 * back and forth between chapters does not wait. `unknown` means that the server does not have this address.
 */
export default function useHand(address) {
  const [known, setKnown] = useState({});
  const missing = Boolean(address) && !known[address];
  useEffect(() => {
    if (!missing) return undefined;
    let active = true;
    const keep = (result) => active && setKnown((old) => ({ ...old, [address]: result }));
    api.get(address)
      .then(({ data }) => keep({ cards: data.cards.map((card) => ({ chapter: data.chapter, state: card.isNew ? "new" : "due", ...card })) }))
      .catch((err) => keep({ failed: true, unknown: err.response?.status === 404 }));
    return () => {
      active = false;
    };
  }, [address, missing]);
  const retry = useCallback(() => setKnown((old) => ({ ...old, [address]: undefined })), [address]);
  return { ...(address && known[address]), retry };
}

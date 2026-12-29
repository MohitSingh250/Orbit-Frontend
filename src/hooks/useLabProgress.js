import { useContext, useEffect, useSyncExternalStore } from "react";
import { AuthContext } from "../context/AuthContext";
import { labBelongsTo, labProgress, onLabProgress } from "../utils/labProgress";

/** The goals and the right predictions of every experiment: { goals: { throw: [0, 2] }, right: { throw: 4 } }. */
export default function useLabProgress() {
  const { user, loading } = useContext(AuthContext);
  const owner = user?._id || null;
  useEffect(() => {
    if (!loading) labBelongsTo(owner);
  }, [owner, loading]);
  return useSyncExternalStore(onLabProgress, labProgress);
}

import { useEffect, useState } from "react";

/** Those of the `wanted` values on which `value` has rested for a moment. Running past one does not count. */
export default function useRested(value, wanted) {
  const [rested, setRested] = useState([]);
  useEffect(() => {
    if (!wanted.includes(value)) return undefined;
    const timer = setTimeout(() => setRested((old) => [...new Set([...old, value])]), 600);
    return () => clearTimeout(timer);
  }, [value, wanted]);
  return rested;
}

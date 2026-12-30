import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageName, setTitle } from "../utils/titles";

/** Names the browser tab after what is on the page, once that is loaded. Pages with a fixed name keep it. */
export default function useTitle(name) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (name && !pageName(pathname)) setTitle(name);
  }, [name, pathname]);
}

import { useEffect, useState } from "react";
import api from "../api";

let known = null;
let asked = null; // The running request, so two places on one page ask once

const load = () => {
  asked ??= api.get("/coins").then((res) => (known = res.data)).finally(() => (asked = null));
  return asked;
};

/** What brings coins, and how many: { rewards, limits } from the server, or null until they are here. */
export default function useCoinRules() {
  const [rules, setRules] = useState(known);
  useEffect(() => {
    if (known) return undefined;
    let active = true;
    load().then((data) => active && setRules(data)).catch((err) => console.error("Could not load the coin rules:", err));
    return () => {
      active = false;
    };
  }, []);
  return rules;
}

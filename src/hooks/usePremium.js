import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { hasPremium } from "../utils/premium";

/** Whether this student has Premium. Until the account has loaded this is `unknown`, and nothing should look locked. */
export default function usePremium() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const unknown = !user && (loading || unreachable);
  return { premium: unknown || hasPremium(user), unknown };
}

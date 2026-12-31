import { useContext } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { istDay } from "../utils/day";
import { gateOf } from "../utils/gates";
import useDailyProblem from "./useDailyProblem";

/** The gate in front of this page for someone without an account, or null. The problem of the day is open for everybody; until it is known which one that is, `unsure` is true. */
export default function useGate() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { pathname } = useLocation();
  const gate = user || loading || unreachable ? null : gateOf(pathname);
  const today = useDailyProblem(gate?.question ? istDay() : null);
  if (!gate?.question) return gate;
  if (today === undefined) return { ...gate, unsure: true };
  return today?._id === gate.question ? null : gate;
}

import useLoaded from "./useLoaded";

// Used until the server sends its own numbers, so that a page never breaks on an older server.
const USUAL = {
  enabled: false, plans: [], withCoins: [], problems: 0,
  free: { setsPerDay: 5, setSize: 15, dailyCoins: 10 },
  premium: { setsPerDay: 60, setSize: 30, dailyCoins: 20, weeklyCoins: 35, weeklySolves: 10 },
};

/** The plans, what Premium costs in coins, and what is free and what is not: { data, error }. */
export default function usePlans() {
  const { data, error } = useLoaded("/premium/plans");
  return { data: data && { ...USUAL, ...data, premium: { ...USUAL.premium, ...data.premium } }, error };
}

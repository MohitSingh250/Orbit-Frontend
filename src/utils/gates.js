// The pages that need an account but can be seen from outside: [address, what the account is for, one sentence about the page].
// Everything that is not here is open for everybody (the problem list, the problem of today, contests, Premium, help) or behind PrivateRoute.
const GATES = [
  [/^\/problems\/./, "open this question", "It checks your answers, shows the solutions and brings your mistakes back."],
  [/^\/practice$/, "make a practice set", "Choose the time and the chapters, and solve the set against one clock."],
  [/^\/syllabus/, "open the syllabus", "See how often each chapter is asked, mark what you finished, and practise it level by level."],
  [/^\/study-plan(?!\/my$)/, "follow a study plan", "Choose the day you want to finish, and the plan says what to solve each day."],
  [/^\/quest(?!\/problem\/)/, "play the quests", "Go from island to island, one level at a time, and collect the stars."],
  [/^\/lab/, "use the experiments", "Take hold of the drawing, change one thing, and see what happens."],
  [/^\/cards/, "learn with formula cards", "A few cards a day are enough. What you forget comes back sooner."],
  [/^\/discuss/, "join the discussion", "Ask a doubt, answer one, and read how other students prepare."],
  [/^\/store$/, "use the store", "Problems, streaks and contests earn OrbitCoins. This is where you spend them."],
  [/^\/(leaderboard$|contest\/[^/]+\/leaderboard)/, "see the full ranking", "Sit a contest, and find your own place on it."],
  [/^\/rank-estimator$/, "estimate your rank", "Your marks in, and out comes the rank they gave in earlier years."],
  [/^\/profile\//, "see this profile", "Solved problems, contest rating and badges of a student on Orbit."],
];

/** What stands at the closed door of this address: { goal, text, question }, or null when it is open. `question` is the id of a question. */
export function gateOf(pathname) {
  const gate = GATES.find(([address]) => address.test(pathname));
  return gate ? { goal: gate[1], text: gate[2], question: pathname.match(/^\/problems\/([^/]+)/)?.[1] } : null;
}

/** The user's entry in a contest. `userId` is an object on the detail page and a plain id in lists. */
export const findParticipant = (contest, userId) =>
  userId
    ? contest.participants?.find((p) => String(p.userId?._id ?? p.userId) === String(userId))
    : undefined;

export const contestPhase = (contest, now = Date.now()) => {
  if (now < new Date(contest.startTime).getTime()) return "upcoming";
  return now < new Date(contest.endTime).getTime() ? "live" : "ended";
};

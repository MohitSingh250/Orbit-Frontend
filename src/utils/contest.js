const time = (date) => new Date(date).getTime();

/**
 * Adds the start and end by this device's clock. The server's clock decides, so a phone that is
 * ten minutes fast must still count down to the right moment.
 */
export const withLocalClock = (contest, serverNow) => {
  const ahead = serverNow ? Date.now() - time(serverNow) : 0;
  return { ...contest, startsAt: time(contest.startTime) + ahead, closesAt: time(contest.endTime) + ahead };
};

export const contestPhase = (contest, now = Date.now()) => {
  if (now < (contest.startsAt ?? time(contest.startTime))) return "upcoming";
  return now < (contest.closesAt ?? time(contest.endTime)) ? "live" : "ended";
};

// `size` is the number of questions in a full paper, as in the server's config/contestFormats.js.
export const FORMATS = {
  "jee-main": { label: "JEE Main", size: 75, rhythm: "Every Sunday, 9:00 AM IST" },
  "jee-advanced": { label: "JEE Advanced", size: 48, rhythm: "Every second Saturday, 8:00 PM IST" },
};
export const isAdvanced = (contest) => contest.format === "jee-advanced" || (!contest.format && contest.type === "biweekly");
/** JEE Main is flame orange, JEE Advanced is violet, on every contest page. */
export const contestColor = (contest) => (isAdvanced(contest) ? "var(--accent-purple)" : "var(--brand-orange)");

/** What a student can do next with a contest that is live or still to come. */
export const nextStep = ({ me }, live) => {
  if (me?.submittedAt) return "Your paper is in";
  if (live) return me ? "Enter the contest" : "Join now";
  return me ? "See details" : "Register";
};

export const TYPE_LABEL = {
  mcq_single: "Single correct", mcq_multi: "One or more correct", numeric: "Numerical value", expression: "Expression", manual: "Written answer",
};

export const minus = (n) => String(n ?? 0).replace("-", "−");
export const signed = (n) => (n > 0 ? `+${n}` : minus(n));
export const marksText = ({ inputType, points, negativePoints }) =>
  `+${points ?? 1} / ${negativePoints ? `−${negativePoints}` : 0}${inputType === "mcq_multi" ? ", partial marks" : ""}`;

export const contestTime = (date) =>
  new Date(date).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Like NTA: the share of students who scored the same or less. */
export const percentile = (rank, participants) =>
  rank && participants ? (((participants - Math.min(rank, participants) + 1) / participants) * 100).toFixed(participants > 100 ? 2 : 1) : null;

export const calendarUrl = (contest) => {
  const stamp = (date) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const query = new URLSearchParams({
    action: "TEMPLATE", text: contest.title, dates: `${stamp(contest.startTime)}/${stamp(contest.endTime)}`, details: `${window.location.origin}/contest/${contest._id}`,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
};

// The five states of the JEE question palette, in the shapes of the real exam.
// Shape and symbol differ too, not only the colour.
export const PALETTE_STATES = [
  { id: "answered", label: "Answered", style: "bg-success text-canvas rounded-t-[14px] rounded-b-[4px]" },
  { id: "skipped", label: "Not answered", style: "bg-danger text-canvas rounded-b-[14px] rounded-t-[4px]" },
  { id: "new", label: "Not visited", style: "bg-fill text-muted rounded-[6px]" },
  { id: "marked", label: "Marked for review", style: "bg-violet text-canvas rounded-full" },
  { id: "markedAnswered", label: "Answered and marked", style: "bg-violet text-canvas rounded-full" },
];

/** "Top 12%" in the better half of the rated players, "Ahead of 20%" in the other half, else null. */
export const standing = (topPercent) => {
  if (topPercent === null || topPercent === undefined) return null;
  if (topPercent <= 50) return `Top ${topPercent}%`;
  const ahead = Number((100 - topPercent).toFixed(1));
  return ahead > 0 ? `Ahead of ${ahead}%` : null;
};

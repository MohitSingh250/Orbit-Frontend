import { istDay } from "./day";

export const WEEKDAYS = [["SUN", "Sunday"], ["MON", "Monday"], ["TUE", "Tuesday"], ["WED", "Wednesday"], ["THU", "Thursday"], ["FRI", "Friday"], ["SAT", "Saturday"]];
const DAY = 86400000;

/** Today in India as one of the weekdays. */
export const todayName = () => WEEKDAYS[new Date(istDay()).getUTCDay()][0];

/**
 * When a plan is done at this pace: how many days it takes from today, and the last one in words. `weekdays` are the days
 * with problems, and none means all of them.
 */
export function planEnd(left, perDay, weekdays = []) {
  let sittings = Math.ceil(left / Math.max(1, perDay));
  let days = 0;
  const first = new Date(istDay()).getTime();
  while (sittings > 0) {
    if (!weekdays.length || weekdays.includes(WEEKDAYS[new Date(first + days * DAY).getUTCDay()][0])) sittings -= 1;
    days += 1;
  }
  const last = new Date(first + Math.max(0, days - 1) * DAY);
  return { days, until: last.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC", ...(days > 300 && { year: "numeric" }) }) };
}

/**
 * How far a student is in a study plan, from one entry of /study-plans/my.
 * The stored `totalProblems` can be 0 for older plans, so the problems themselves are counted.
 */
export function planProgress({ planId: plan, solvedProblems }) {
  const problems = (plan.modules || []).flatMap((module) => module.problemIds).map(String);
  const solvedIds = new Set(solvedProblems.map(String));
  const next = problems.find((id) => !solvedIds.has(id));
  return {
    solved: problems.filter((id) => solvedIds.has(id)).length,
    total: problems.length || plan.totalProblems || 0,
    nextLink: next ? `/problems/${next}?studyPlanId=${plan._id}` : `/study-plan/${plan._id}`,
  };
}

/** "Day 2: Kinematics" as its label and its name. A title without a label is only a name. */
export const splitTitle = (title = "") => {
  const [, label, name] = title.match(/^((?:Day|Week|Part|Step) \d+): (.+)$/) || [];
  return label ? [label, name] : ["", title];
};

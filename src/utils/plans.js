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

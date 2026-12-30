// The name of the browser tab. A page about one thing (a question, a chapter, a contest) names itself with useTitle.
const NAMES = {
  "/problems": "Problems", "/daily": "Problem of the day", "/quest": "Quests", "/study-plan": "Study plans", "/study-plan/my": "My study plans", "/syllabus": "Syllabus", "/cards": "Formula cards",
  "/lab": "Experiments", "/practice": "Practice sets", "/contests": "Contests", "/leaderboard": "Leaderboard", "/discuss": "Discuss", "/store": "Store", "/premium": "Premium", "/features": "What's new",
  "/rank-estimator": "Rank estimator", "/revision": "Revision", "/mistakes": "Mistake log", "/dashboard": "My profile", "/notebook": "Notebook", "/progress": "Progress", "/report": "Weekly report",
  "/invite": "Invite friends", "/points": "OrbitCoins", "/orders": "Orders", "/settings": "Settings", "/earn": "Earn coins", "/contribute": "Contribute", "/groups": "Study groups",
  "/login": "Sign in", "/signup": "Create account", "/forgot-password": "Forgot password", "/reset-password": "New password", "/reminders": "Reminders", "/admin": "Admin",
};
export const pageName = (pathname) => NAMES[pathname.replace(/(.)\/$/, "$1")];

const HOME = "Orbit: JEE practice, contests and revision";
export const setTitle = (name) => {
  document.title = name ? `${name} | Orbit` : HOME;
};

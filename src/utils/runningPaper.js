// The paper that is being written in this browser, so that every page can lead back to it.
const KEY = "running-paper";

export const readRunning = () => {
  try {
    const paper = JSON.parse(localStorage.getItem(KEY));
    return paper?.endsAt > Date.now() ? paper : null;
  } catch {
    return null;
  }
};
/** `paper` is { userId, contestId, title, virtual, endsAt } */
export const saveRunning = (paper) => localStorage.setItem(KEY, JSON.stringify(paper));
export const forgetRunning = (contestId) => {
  if (!contestId || readRunning()?.contestId === contestId) localStorage.removeItem(KEY);
};

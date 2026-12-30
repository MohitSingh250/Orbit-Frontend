import api from "../../api";

let saving = Promise.resolve();

/** Saves a solved problem, or opens a chest: { questId, nodeId, type, problemId }. Resolves to the new progress. */
export function saveProgress(step) {
  const request = api.post("/quests/progress", step).then(({ data }) => data);
  saving = request.catch(() => {});
  return request;
}

/** The progress in a quest, also when the student comes back before the last answer is saved. */
export const loadProgress = (id) => saving.then(() => api.get(`/quests/progress/${id}`)).then(({ data }) => data);

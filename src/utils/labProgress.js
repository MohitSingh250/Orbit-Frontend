// What a student has reached in the experiments: the goals, and how many results they predicted right.
// It is kept on this device, and with the account as soon as somebody is signed in.
import api from "../api";

const [KEY, OLD_KEY] = ["orbit-lab-progress", "orbit-lab"]; // The old one only had the goals
const EMPTY = { owner: null, goals: {}, right: {} };
const LATER = 800;

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...EMPTY, ...saved } : { ...EMPTY, goals: JSON.parse(localStorage.getItem(OLD_KEY)) || {} };
  } catch {
    return EMPTY;
  }
};

let state = read();
let timer;
const listeners = new Set();
const write = (next) => {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Without storage it lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
};

export const labProgress = () => state;
export const onLabProgress = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Both sides together, so nothing is lost when a student uses two devices. */
export const together = (a, b) => {
  const ids = (key) => [...new Set([...Object.keys(a[key] || {}), ...Object.keys(b[key] || {})])];
  return {
    goals: Object.fromEntries(ids("goals").map((id) => [id, [...new Set([...(a.goals[id] || []), ...(b.goals?.[id] || [])])].sort()])),
    right: Object.fromEntries(ids("right").map((id) => [id, Math.max(a.right[id] || 0, b.right?.[id] || 0)])),
  };
};

async function save() {
  const { owner, goals, right } = state;
  if (!owner) return;
  try {
    const { data } = await api.put("/lab", { goals, right });
    if (state.owner === owner) write({ owner, ...together(state, data) });
  } catch {
    // The next change sends everything again.
  }
}
const saveSoon = () => {
  clearTimeout(timer);
  timer = setTimeout(save, LATER);
};

/** What was reached before signing in goes to the account. Another student on the same device starts with their own. */
export function labBelongsTo(owner) {
  if (state.owner === owner && !owner) return;
  if (state.owner !== owner) write(state.owner ? { ...EMPTY, owner } : { ...state, owner });
  save();
}

export function tickGoal(id, index) {
  const own = state.goals[id] || [];
  if (own.includes(index)) return;
  write({ ...state, goals: { ...state.goals, [id]: [...own, index].sort() } });
  saveSoon();
}

export function addRight(id) {
  write({ ...state, right: { ...state.right, [id]: (state.right[id] || 0) + 1 } });
  saveSoon();
}

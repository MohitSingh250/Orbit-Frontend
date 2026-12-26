// Same rules as the server, checked early for a quicker answer.
export const usernameProblem = (name) =>
  /^[A-Za-z0-9_.-]{3,30}$/.test(name) ? null : "Username must be 3-30 characters: letters, numbers, dot, dash or underscore";

export const passwordProblem = (password) =>
  password.length < 8 || new TextEncoder().encode(password).length > 72 ? "Password must be 8 to 72 characters" : null;

/** Turns "name", "github.com/name" or a full link into a full link. */
export const toProfileUrl = (value, base) => {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (v.includes(".") || v.includes("/") || !base) return `https://${v}`;
  return `${base}${v.replace(/^@/, "")}`;
};

// Same rules as the server, checked early for a quicker answer.
export const usernameProblem = (name) =>
  /^[A-Za-z0-9_.-]{3,30}$/.test(name) ? null : "Username must be 3-30 characters: letters, numbers, dot, dash or underscore";

export const passwordProblem = (password) =>
  password.length < 8 || new TextEncoder().encode(password).length > 72 ? "Password must be 8 to 72 characters" : null;

const HOMES = { github: "https://github.com/", linkedin: "https://www.linkedin.com/in/" };

/** Turns "name", "github.com/name" or a full link into a full link. `field` is "github", "linkedin" or "website". */
export const toProfileUrl = (value, field) => {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (v.includes(".") || v.includes("/") || !HOMES[field]) return `https://${v}`;
  return `${HOMES[field]}${v.replace(/^@/, "")}`;
};

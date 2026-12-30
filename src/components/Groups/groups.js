const WORLDS = [
  "ocean", "rose", "forest", "ice", "violet", "lava", "storm", "moon", "plum", "moss", "teal", "frost", "indigo", "ember", "slate", "rust",
  "sand", "reef", "blush", "jade", "cobalt", "amber", "lagoon", "wine", "lilac", "cream", "crimson", "pink", "mint", "steel", "autumn", "orchid",
];
const HOMES = ["moon", "violet", "storm", "forest", "ice", "rose", "ocean", "sand", "teal", "slate"];
const WEEK = 7 * 86400000;

const spread = (id) => [...String(id)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 1000003, 7);

/** The planet of a member without a picture: orange for the student, and for everyone else the same one in every group. */
export const planetOf = ({ _id, me }) => `/space/groups-${me ? "giant" : WORLDS[spread(_id) % WORLDS.length]}.webp`;

/** The planet in the middle of a group. */
export const homeOf = (id) => HOMES[spread(id) % HOMES.length];

/** { group id: planet } for all groups of the student. The oldest chooses first, and nobody takes one that is gone. */
export function homesOf(groups) {
  const homes = {};
  for (const id of groups.map((g) => g._id).sort()) {
    const first = HOMES.indexOf(homeOf(id));
    const order = HOMES.map((_, i) => HOMES[(first + i) % HOMES.length]);
    homes[id] = order.find((home) => !Object.values(homes).includes(home)) || order[0];
  }
  return homes;
}

/** How much of the week is over, from 0 on Monday morning to 1 on Sunday night. */
export const weekGone = (endsAt, now) => Math.min(1, Math.max(0, 1 - (new Date(endsAt).getTime() - now) / WEEK));

/** 1st, 2nd, 3rd, 11th, 22nd */
export const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;

/** ["6 behind isha_v", "3 ahead of arjunp"]: the next ones with another number. `members` are in the order of the board. */
export function between(members) {
  const i = members.findIndex((m) => m.me);
  if (i < 0) return [];
  const { solved } = members[i];
  const front = members.slice(0, i).reverse().find((m) => m.solved > solved);
  const back = members.slice(i + 1).find((m) => m.solved < solved);
  return [front && `${front.solved - solved} behind ${front.username}`, back && `${solved - back.solved} ahead of ${back.username}`].filter(Boolean);
}

export const compare = (member, me) => (member.solved === me.solved ? "level with you" : member.solved > me.solved ? `${member.solved - me.solved} ahead of you` : `${me.solved - member.solved} behind you`);

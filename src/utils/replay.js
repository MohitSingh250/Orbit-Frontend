import { formatDuration, shortTime } from "./day";
import { plural } from "./format";
import { kindOf } from "./result";

const SLOW = 1.5; // times the average time that the paper gives for a question
const RUSHED = 0.3;
const SEEN = 10; // seconds; less than that is only paging through
const ENOUGH = 5; // so many students must have tried a question before their results say something
const EASE = [0.9, 0.8, 0.65, 0.45, 0.3, 0.15]; // by level, until then

const sum = (list, of) => list.reduce((total, item) => total + of(item), 0);
const seconds = (from, to) => (new Date(to) - new Date(from)) / 1000;
/** A limit that is easy to remember: 216 s becomes 3 min 30 s. */
const round = (value) => Math.max(15, Math.round(value / 15) * 15);

const easeOf = (q) => (q.tried >= ENOUGH ? q.accuracy / 100 : EASE[(q.level || 4) - 1]);

/** The questions in the order they should be done: easy ones first. Questions that are equally easy stay together. */
function roundsOf(questions) {
  const groups = new Map();
  for (const q of [...questions].sort((a, b) => easeOf(b) - easeOf(a))) groups.set(easeOf(q), [...(groups.get(easeOf(q)) || []), q]);
  if (groups.size < 2) return [];
  const rounds = { first: [], second: [], last: [] };
  let before = 0;
  for (const group of groups.values()) {
    const middle = (before + group.length / 2) / questions.length;
    rounds[middle < 0.5 ? "first" : middle < 0.82 ? "second" : "last"].push(...group);
    before += group.length;
  }
  return Object.entries(rounds).filter(([, list]) => list.length).map(([id, list]) => ({
    id, questions: list.sort((a, b) => a.number - b.number), answered: list.filter((q) => q.answer).length, right: list.filter((q) => q.correct).length,
    marks: sum(list, (q) => q.marks), seconds: sum(list, (q) => q.seconds),
  }));
}

/** What cost marks or time, the most expensive thing first. A question is only named once. */
function tipsOf({ questions, rounds, subjects, limit, hurry, left, available }) {
  const named = new Set();
  const take = (test) => questions.filter((q) => !named.has(q) && test(q)).map((q) => (named.add(q), q));
  const slow = take((q) => q.marks <= 0 && q.seconds > limit);
  const rushed = take((q) => q.kind === "wrong" && q.seconds > 0 && q.seconds < hurry);
  const unseen = take((q) => !q.answer && q.seconds < SEEN);
  const easy = unseen.filter((q) => rounds[0]?.id === "first" && rounds[0].questions.includes(q)).length;
  const blank = questions.filter((q) => !q.answer).length;
  const lost = -sum(rushed, (q) => q.marks);
  const total = sum(subjects, (s) => s.seconds);
  const short = subjects.length > 1 && subjects.find((s) => s.blank >= 3 && s.seconds < (total / subjects.length) * 0.6);

  return [
    slow.length > 0 && {
      id: "slow", questions: slow, title: `${plural(slow.length, "question")} took ${formatDuration(sum(slow, (q) => q.seconds) * 1000)} and brought no marks`,
      text: `Leave a question after ${shortTime(limit * 1000)}, and come back to it at the end.`,
    },
    unseen.length > 0 && {
      id: "unseen", questions: unseen, title: `You never read ${plural(unseen.length, "question")}`,
      text: `${easy > 0 ? `${easy === unseen.length ? (easy === 1 ? "It is" : "All of them are") : `${easy} of them ${easy === 1 ? "is" : "are"}`} among the easier ones of this paper. ` : ""}Go through the whole paper once before you work on the hard questions.`,
    },
    rushed.length > 0 && {
      id: "rushed", questions: rushed, title: `${plural(rushed.length, "wrong answer")} in less than ${shortTime(hurry * 1000)}${rushed.length > 1 ? " each" : ""}`,
      text: `${lost > 0 ? `${rushed.length === 1 ? "It" : "They"} cost you ${plural(lost, "mark")}. ` : ""}Read the question once more before you mark an answer.`,
    },
    left > 300 && blank > 0 && {
      id: "early", questions: [], title: `You handed in ${formatDuration(left * 1000)} early`,
      text: `${plural(blank, "question")} had no answer yet. Use the time that is left for them.`,
    },
    short && {
      id: "short", questions: [], title: `${short.subject} got only ${formatDuration(short.seconds * 1000)}`,
      text: `${plural(short.blank, "question")} there had no answer. Plan about ${formatDuration((available / subjects.length) * 1000)} for each subject.`,
    },
  ].filter(Boolean);
}

/** The marks that the lost time could have brought, at the speed and the accuracy of this paper. */
function gainOf({ questions, limit, left }) {
  const tried = questions.filter((q) => q.answer);
  const open = questions.filter((q) => !q.answer && q.seconds < limit / 2);
  const lost = sum(questions.filter((q) => q.marks <= 0 && q.seconds > limit), (q) => q.seconds - limit) + left;
  if (tried.length < 5 || !open.length) return null;
  const each = Math.max(45, sum(tried, (q) => q.seconds) / tried.length);
  const accuracy = tried.filter((q) => q.correct).length / tried.length;
  const more = Math.min(open.length, Math.floor(lost / each));
  const marks = Math.round(more * (accuracy * sum(open, (q) => q.points || 0) - (1 - accuracy) * sum(open, (q) => q.negativePoints || 0)) / open.length);
  return marks >= 2 ? { marks, more, lost, accuracy } : null;
}

/**
 * Everything the replay of a paper shows, from the result the server sends. All times are in seconds after the start.
 * Papers from before the replay have no `visits`; the rest works for them too.
 */
export function replayOf({ contest, virtual, visits = [], startedAt, finishedAt, questions: raw }) {
  const questions = raw.map((q, i) => ({ ...q, number: i + 1, kind: kindOf(q), seconds: q.seconds || 0 }));
  const byId = new Map(questions.map((q) => [q._id, q]));
  const available = Math.max(60, virtual ? seconds(contest.startTime, contest.endTime) : seconds(startedAt, contest.endTime));
  const used = Math.min(available, Math.max(0, seconds(startedAt, finishedAt)));
  const left = available - used;
  const pace = seconds(contest.startTime, contest.endTime) / questions.length;
  const [limit, hurry] = [round(pace * SLOW), round(pace * RUSHED)];

  const names = [...new Set(questions.map((q) => q.subject || "Questions"))];
  const subjects = names.map((subject) => {
    const own = questions.filter((q) => (q.subject || "Questions") === subject);
    return { subject, seconds: sum(own, (q) => q.seconds), blank: own.filter((q) => !q.answer).length };
  });
  const blocks = visits.filter((v) => byId.has(v.problemId)).map((v) => ({ at: v.at, seconds: v.seconds, q: byId.get(v.problemId) })).sort((a, b) => a.at - b.at);

  let score = 0;
  const steps = questions.filter((q) => q.marks && q.answeredAt !== null && q.answeredAt !== undefined).sort((a, b) => a.answeredAt - b.answeredAt)
    .map((q) => ({ at: Math.min(q.answeredAt, available), score: (score += q.marks), q }));
  const rounds = questions.length >= 10 ? roundsOf(questions) : [];
  return {
    available, left, limit, subjects, blocks, steps, rounds,
    time: Object.fromEntries(["correct", "partial", "wrong", "skipped"].map((kind) => [kind, sum(questions.filter((q) => q.kind === kind), (q) => q.seconds)])),
    byStudents: questions.filter((q) => q.tried >= ENOUGH).length > questions.length / 2,
    tips: tipsOf({ questions, rounds, subjects, limit, hurry, left, available }), gain: gainOf({ questions, limit, left }),
  };
}

/** What was on the screen at a moment of the paper, and the score so far. */
export const momentOf = ({ blocks, steps }, at) => ({
  score: steps.filter((s) => s.at <= at).at(-1)?.score || 0,
  q: blocks.filter((b) => b.at <= at && at < b.at + b.seconds + 1).at(-1)?.q || null,
});

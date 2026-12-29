const NICE = [1, 2, 5, 10, 20, 50];
const BINS = 30;

/** The marks of all students in equal steps. `marks` is [[marks, students]] from the server. */
export function spreadOf(marks, score, maxScore) {
  const values = marks.map(([value]) => value);
  const [least, most] = [Math.min(0, score, ...values), Math.max(score, ...values)];
  // Room on the right for a better paper, but not the whole way to full marks when nobody came close.
  const top = Math.min(maxScore, Math.max(most * 1.15, maxScore * 0.5));
  const size = NICE.find((n) => (top - least) / n <= BINS) || 100;
  const low = Math.floor(least / size) * size;
  const count = Math.max(1, Math.floor((top - low) / size) + 1);
  const bins = Array.from({ length: count }, (_, i) => ({ from: low + i * size, students: 0 }));
  for (const [value, students] of marks) bins[Math.min(count - 1, Math.floor((value - low) / size))].students += students;
  return { bins, low, high: low + count * size, size };
}

const ENOUGH = 10; // like on the server: a percentile among fewer students says nothing

/** The rank and the percentile that some marks bring. `own` are the marks of the reader, who is in the list already, or null. */
export function placeWith(marks, value, { own }) {
  const others = marks.map(([m, n]) => [m, m === own ? n - 1 : n]);
  const count = (test) => others.reduce((sum, [m, n]) => sum + (test(m) ? n : 0), 0);
  const students = count(() => true) + 1;
  return { rank: count((m) => m > value) + 1, students, percentile: students < ENOUGH ? null : ((count((m) => m <= value) + 1) / students) * 100 };
}

/** The chapters that cost the most marks in a paper. A wrong answer counts in full, an empty one for half, because time may have been short. */
export function lostChapters(questions, count = 4) {
  const chapters = new Map();
  for (const q of questions) {
    if (!q.chapter || q.marks >= (q.points || 0)) continue;
    const row = chapters.get(q.chapter.id) || { ...q.chapter, subject: q.subject, wrong: 0, empty: 0, lost: 0, weight: 0 };
    const lost = (q.points || 0) - q.marks;
    row[q.answer ? "wrong" : "empty"] += 1;
    row.lost += lost;
    row.weight += q.answer ? lost : lost / 2;
    chapters.set(q.chapter.id, row);
  }
  return [...chapters.values()].sort((a, b) => b.weight - a.weight).slice(0, count);
}

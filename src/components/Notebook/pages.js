/**
 * Fills the pages of the book. `sizes` knows for every note how many `rows` it has, how many of them are its `title`
 * and the `cuts`: the lines after which it may go on on the next page. A page is a list of pieces of notes.
 */
export function fillPages(notes, sizes, room) {
  const pages = [];
  let left = 0;
  let subject;
  const turn = () => {
    pages.push([]);
    left = room;
  };

  for (const note of notes) {
    const { rows, title, cuts } = sizes.get(note);
    let from = 0;
    while (from < rows) {
      if (!pages.length) turn();
      const page = pages.at(-1);
      // The empty line before it, the name of a new subject, and "continued".
      const head = page.length > 0 && !from && note.subject !== subject;
      const extra = (page.length ? 1 : 0) + (head ? 1 : 0) + (from ? title : 0);
      const space = left - extra;
      const put = (count) => {
        page.push({ note, from, rows: count, title, head, ends: from + count >= rows });
        from += count;
        left -= extra + count;
      };
      if (rows - from <= space) put(rows - from);
      else {
        // A note is only divided when it would leave a large hole, or when it is longer than a page.
        const cut = rows > room || space > room / 3 ? cuts.findLast((row) => row > from + 1 && row - from <= space) : 0;
        if (cut) put(cut - from);
        else if (!page.length) put(Math.max(1, space));
        if (from < rows) turn();
      }
    }
    subject = note.subject;
  }
  return pages;
}

/** The page on which this place of a note is. `spot` is { id, from }. */
export function pageOf(pages, spot) {
  const at = pages.findIndex((page) => page.some(({ note, from, rows }) => note.problemId === spot.id && spot.from >= from && spot.from < from + rows));
  return at >= 0 ? at : Math.max(0, pages.findIndex((page) => page.some(({ note }) => note.problemId === spot.id)));
}

/** The place that stands first on a page. A note that only ends there does not count when another one begins. */
export function spotOf(page) {
  const { note, from } = page.find((piece) => piece.from === 0) || page[0];
  return { id: note.problemId, from };
}

/** The pieces of a page by subject: [subject, topics, pieces]. */
export function bySubject(page) {
  const groups = [];
  for (const piece of page) {
    const { subject, topic } = piece.note;
    if (groups.at(-1)?.[0] !== subject) groups.push([subject, [], []]);
    const [, topics, pieces] = groups.at(-1);
    if (topic && !topics.includes(topic)) topics.push(topic);
    pieces.push(piece);
  }
  return groups;
}

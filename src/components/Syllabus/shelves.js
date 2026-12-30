const ENDS = 28; // Free space beside the books of a board, in pixels
export const STAND = 206; // What the card with the exam takes on the last board

/** The thickness of a book at scale 1: thick when JEE Main asks the chapter often. */
const thick = ({ perPaper }) => 26 + (perPaper || 0.5) * 11;
const all = (chapters) => chapters.reduce((sum, c) => sum + thick(c), 0);

/** Puts books on boards of `room` pixels, one after the other: { id: { board, x, w } }. */
function fill(chapters, room, scale) {
  const places = {};
  let [board, x] = [0, 0];
  for (const chapter of chapters) {
    const w = thick(chapter) * scale;
    if (x && x + w > room + 0.5) [board, x] = [board + 1, 0];
    places[chapter.id] = { board, x: ENDS / 2 + x, w };
    x += w;
  }
  return { places, boards: board + 1 };
}

/**
 * Where every book stands when a board is `width` pixels wide. A subject has one board, and on small screens as many as it needs.
 * `stand` says whether there is room for the card with the exam behind the last books.
 */
export function layShelves(groups, width) {
  const room = width - ENDS;
  const least = room < 600 ? 1 : 0.74;
  const single = groups.every((chapters) => all(chapters) * least <= room);
  const last = groups.at(-1);
  const stand = single && groups.length > 1 && all(last) * 0.86 <= room - STAND;
  return {
    stand,
    shelves: groups.map((chapters) => {
      const boards = single ? 1 : Math.ceil((all(chapters) * least) / room);
      const free = stand && chapters === last ? room - STAND : room;
      let scale = Math.min(2.2, (boards * free) / all(chapters));
      while (fill(chapters, room, scale).boards > boards) scale -= 0.02;
      return fill(chapters, room, scale);
    }),
  };
}

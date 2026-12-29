// The picture of every item by its id on the server, and the colour it lies on. Each picture also exists from 21 angles.
const ART = {
  2: ["cards", "coal"], 3: ["mocks", "flame"], 4: ["organic", "sand"], 5: ["tee", "sand"], 6: ["cap", "coal"], 7: ["kit", "coal"], 8: ["sleeve", "sand"], 9: ["ticket", "coal"], 10: ["premium", "sand"],
  11: ["tickets", "sand"], 12: ["week", "flame"], 13: ["stickers", "flame"], 14: ["pin", "coal"], 15: ["notebook", "sand"], 16: ["mug", "sand"], 17: ["bottle", "flame"],
};

export const VIEWS = 21; // Seven in a row on the sheet
export const FRONT = 10; // The view of the still picture

/** { still, turn, tone } of an item. An item this page does not know yet keeps the picture of the server. */
export function artOf(item) {
  const [name, tone] = ART[item.id ?? item.itemId] || [];
  return name ? { still: `/store/items/${name}.webp`, turn: `/store/items/${name}-turn.webp`, tone } : { still: item.image, tone: "coal" };
}

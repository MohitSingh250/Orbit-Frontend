import { CARD_STATES, cardCounts } from "../../utils/cards";

const SMALL = { wide: 54, out: 10, deep: 4, pitch: 2 };
const LARGE = { wide: 116, out: 20, deep: 12, pitch: 3 };
const LAYERS = 41; // of the large pile
const [LINE, ENDS] = [23, 30]; // the height of one line of its text, and the room for the dotted lines

/** Cards that lie on each other, seen from the side. The learned ones are at the bottom, and the due ones stick out at the top. */
export function Slabs({ order, wide, out, deep, pitch }) {
  const high = order.length * pitch + deep;
  const top = order.at(-1);
  const left = top === "due" ? 0 : out;
  return (
    <>
      <path d={`M${left} ${deep + pitch * 0.4}L${left + deep * 0.9} 0.5h${wide - deep * 1.8}L${left + wide} ${deep + pitch * 0.4}z`} data-top={top === "new" ? "stock" : "paper"} />
      {order.map((state, i) => <rect key={i} x={(state === "due" ? 0 : out) + (((i * 7) % 3) - 1) * pitch * 0.3} y={high - (i + 1) * pitch} width={wide} height={pitch * 0.67} rx={pitch * 0.3} data-state={state} />)}
    </>
  );
}

const inOrder = (counts) => [...CARD_STATES].reverse().flatMap((state) => Array(Math.max(0, counts[state] || 0)).fill(state));

/** A pile of its own: as many cards as `counts` says. */
export function Pile({ counts, large = false }) {
  const order = inOrder(counts);
  const size = { ...(large ? LARGE : SMALL) };
  if (order[0] === order.at(-1)) size.out = 0; // Nothing sticks out of a pile of one kind
  const [w, h] = [size.wide + size.out + 1, order.length * size.pitch + size.deep];
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="fc-pile">{order.length > 0 && <Slabs order={order} {...size} />}</svg>;
}

/** The lines keep their distance, also when their part of the pile is thin. */
function apart(places, high) {
  const spread = places.map((y) => y);
  for (let i = 1; i < spread.length; i++) spread[i] = Math.max(spread[i], spread[i - 1] + LINE);
  let floor = high + LINE;
  for (let i = spread.length - 1; i >= 0; i--) floor = spread[i] = Math.min(spread[i], floor - LINE);
  return spread;
}

const WORDS = { due: "due today", new: "new", later: "come back later", learned: "learned" };

/** All cards as one pile. It says what the colours mean and when a card comes back. */
export default function AllCards({ total, due, fresh, learned }) {
  const { wide, out, deep, pitch } = LARGE;
  const counts = cardCounts({ total, due, fresh, learned });
  const states = CARD_STATES.filter((state) => counts[state] > 0);
  // Every state has at least one layer, and the largest one gives up what is missing
  const layers = Object.fromEntries(states.map((state) => [state, Math.max(state === "due" ? 2 : 1, Math.round((counts[state] / total) * LAYERS))]));
  const most = states.reduce((a, b) => (counts[b] > counts[a] ? b : a));
  layers[most] += LAYERS - Object.values(layers).reduce((a, b) => a + b);
  const high = LAYERS * pitch + deep;
  let y = deep;
  const middles = states.map((state) => {
    const middle = y + (layers[state] * pitch) / 2;
    y += layers[state] * pitch;
    return middle;
  });
  const lines = apart(middles, high - 6);
  const width = wide + out + ENDS;
  return (
    <div className="fc-all">
      <div className="fc-all-pile">
        <svg width={width} height={high} viewBox={`0 0 ${width} ${high}`} aria-hidden="true" className="fc-pile">
          <Slabs order={inOrder(layers)} {...LARGE} />
          {states.map((state, i) => <path key={state} d={`M${wide + (state === "due" ? 4 : out + 5)} ${middles[i]}L${wide + out + 14} ${lines[i]}H${width - 4}`} className="fc-line" />)}
        </svg>
        <ul aria-label="All cards">
          {states.map((state, i) => <li key={state} style={{ top: lines[i] }}><b data-state={state}>{counts[state]}</b> {state === "later" && counts.later === 1 ? "comes back later" : WORDS[state]}</li>)}
        </ul>
      </div>
      <p>A card you forgot comes back tomorrow. One you knew comes back after 3, 7, 15 and 30 days, and then it is learned. Each hole in a card is one time you knew it.</p>
    </div>
  );
}

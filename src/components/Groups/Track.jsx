import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import useWidth from "../../hooks/useWidth";
import { lessMotion } from "../../utils/motion";
import Face from "./Face";
import { compare } from "./groups";
import { covers, discBox, keepIn, placeNames, textWidth } from "./names";
import { across, around, beside, CENTRE, EDGE, GATE, HEIGHT, LANES, lanesOf, packPlaces, PLANET, runnerAt, stripe, UNIT, WIDTH } from "./lanes";
import "./groups.css";

const PHONE = 520; // Below this width of the track only the student has a name on it
const TAG = 24; // height of a name
const percent = (x, y) => ({ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` });
const longest = (phone) => (phone ? 96 : 150); // of a name, in pixels
const tagWidth = ({ username, solved }, goal, phone) => Math.min(longest(phone), textWidth(username, 600)) + textWidth(String(solved), 700) + 24 + (solved >= goal ? 18 : 0);
const image = (name) => `/space/groups-${name}.webp`;

/** The shares on their way to `target`: { id: share }. New members start at the gate, the others move on from where they are. */
function useShares(target) {
  const [shown, setShown] = useState(() => (lessMotion() ? target : {}));
  const now = useRef(shown);
  useEffect(() => {
    const show = (shares) => {
      now.current = shares;
      setShown(shares);
    };
    const from = now.current;
    const ids = Object.keys(target);
    if (ids.every((id) => from[id] === target[id])) return undefined;
    let begin;
    let frame = requestAnimationFrame(function step(time) {
      begin ??= time;
      const t = lessMotion() ? 1 : Math.min(1, (time - begin) / 850);
      const done = 1 - (1 - t) ** 3;
      show(t === 1 ? target : Object.fromEntries(ids.map((id) => [id, (from[id] || 0) + (target[id] - (from[id] || 0)) * done])));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

/** The space round the track: how far names may go up and down, and the boxes of the texts in the corners. */
function useRoom(box, width, texts) {
  const [room, setRoom] = useState({ bounds: [0, 0, 0, 0], corners: [] });
  useLayoutEffect(() => {
    const scene = box.current.parentElement;
    const at = box.current.getBoundingClientRect();
    const around = scene.getBoundingClientRect();
    const corners = [...scene.querySelectorAll(".gr-corner")].map((corner) => corner.getBoundingClientRect()).filter((c) => c.width && c.top < at.bottom && c.bottom > at.top - 40)
      .map((c) => [c.left - at.left - 8, c.top - at.top - 4, c.right - at.left + 8, c.bottom - at.top + 4]);
    setRoom({ bounds: [0, corners.length ? around.top - at.top : 0, at.width, corners.length ? around.bottom - at.top : at.height], corners });
  }, [box, width, texts]);
  return room;
}

/**
 * The week of a study group as a race round its planet: every member has a lane, and once round is the goal.
 * `time` is the share of the week that is over, `near` the member someone points at. Members without a name stay without a label.
 * `texts` changes when the elements with the class `gr-corner` beside it do: names stay off them. `lit` lights the whole lane of the
 * student, `bare` leaves out the numbers.
 */
export default function Track({ home, members, goal, time = 0, near = null, onNear, texts, lit, bare }) {
  const box = useRef(null);
  const width = useWidth(box);
  const id = useId().replace(/\W/g, "");
  const { bounds, corners } = useRoom(box, width, texts);
  const phone = width < PHONE;
  const k = (width || WIDTH) / WIDTH;
  const ball = Math.max(0.175, 10.5 / (UNIT * k)); // the radius of a planet on its lane
  const small = Math.max(0.064, 3.9 / (UNIT * k));

  const { runners, pack } = useMemo(() => lanesOf(members), [members]);
  const target = useMemo(() => Object.fromEntries(members.map((m) => [m._id, Math.min(1, m.solved / goal)])), [members, goal]);
  const shares = useShares(target);
  const arrived = shares === target || runners.every((m) => shares[m._id] === target[m._id]);
  const places = useMemo(() => packPlaces(pack, target, small), [pack, target, small]);

  const me = members.find((m) => m.me);
  const pointed = members.find((m) => m._id === near);
  const lost = pointed && !runners.includes(pointed) ? pointed : null; // on the shared lane, or only in the list

  const spots = [
    ...runners.map((member, lane) => ({ member, lane, share: shares[member._id] || 0, radius: ball })),
    ...pack.filter((m) => places[m._id] || m === lost).map((member) => {
      const { share, aside } = places[member._id] || { share: target[member._id], aside: 0 };
      const way = target[member._id] ? (shares[member._id] || 0) / target[member._id] : 1;
      return { member, lane: LANES - 1, share: share * way, aside, radius: member === lost ? small * 1.5 : small };
    }),
  ].map((spot) => {
    const [x, y, scale] = runnerAt(spot.lane, spot.share, spot.radius, spot.aside);
    const [sx, sy] = runnerAt(spot.lane, spot.share, 0, spot.aside);
    return { ...spot, x, y, sx, sy, size: 2 * spot.radius * scale };
  }).sort((a, b) => a.y - b.y);

  // Lines at round numbers, and where someone is now who reaches the goal on Sunday
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find((s) => goal / s <= 5) || 100;
  const pace = Math.round(time * goal);
  const { names, marks } = useMemo(() => {
    if (!width) return { names: {}, marks: [] };
    const discs = runners.map((member, lane) => {
      const [x, y, scale] = runnerAt(lane, target[member._id], ball);
      return { id: member._id, member, x: x * k, y: y * k, r: ball * scale * k };
    });
    const list = discs.filter(({ member }) => member.username && (member.me || !phone))
      .map((disc) => ({ ...disc, w: tagWidth(disc.member, goal, phone), h: TAG }))
      .sort((a, b) => Boolean(b.member.me) - Boolean(a.member.me));
    const [paceX, paceY] = around(EDGE + 0.12, time);
    if (pace > 0) list.unshift({ id: "pace", x: paceX * k, y: paceY * k, r: 1, w: textWidth(`On time: ${pace}`, 600) + 6, h: 20 });
    const found = placeNames(list, {
      bounds, avoid: corners, discs: [...discs.map(discBox), discBox({ x: CENTRE[0] * k, y: CENTRE[1] * k, r: PLANET * k * 0.42 })],
      // The label of the line stays beside the track, and in the direction of the line where it can
      price: (name, [left, top, right, bottom]) => {
        if (name !== "pace") return 0;
        const inside = [[left, top], [right, top], [left, bottom], [right, bottom]].filter(([x, y]) => !beside(x / k, y / k)).length;
        const [px, py] = [Math.max(left, Math.min(right, paceX * k)) - paceX * k, Math.max(top, Math.min(bottom, paceY * k)) - paceY * k];
        const [ox, oy] = [paceX - CENTRE[0], paceY - CENTRE[1]];
        const bend = 1 - (px * ox + py * oy) / (Math.hypot(px, py) * Math.hypot(ox, oy) || 1);
        const wrongSide = (py < 0) !== (oy < 0) && Math.abs(py) > 4;
        return inside * 150 + bend * 70 + (wrongSide ? 120 : 0);
      },
    });
    const boxes = [...Object.values(found).map((name) => name.box), ...corners];
    const numbers = Array.from({ length: Math.max(0, Math.ceil(goal / step) - 1) }, (_, i) => (i + 1) * step).map((mark) => {
      const [x, y] = around(EDGE + (phone ? 0.3 : 0.2), mark / goal);
      const [mx, my] = [x * k, y * k];
      const number = [mx - 14, my - 9, mx + 14, my + 9];
      return { mark, x, y, shown: !covers(number, boxes) && number[0] >= 0 && number[2] <= width && number[3] <= bounds[3] && number[1] >= bounds[1] };
    });
    return { names: found, marks: numbers };
  }, [width, k, ball, phone, runners, target, goal, time, pace, step, bounds, corners]);

  const px = (x, y) => percent(x / k, y / k);
  const [paceIn, paceOut] = across(time, 0.12);
  const tell = pointed && me && !pointed.me ? compare(pointed, me) : "";
  const labels = spots.filter(({ member }) => member.username && (names[member._id] || member._id === near)).map(({ member, x, y, size }) => {
    const on = member._id === near;
    const extra = on ? tell : "";
    const wide = tagWidth(member, goal, phone) + (extra ? textWidth(extra) + 14 : 0);
    const spot = names[member._id] || { x: x * k, y: (y - size / 2) * k - 15 };
    const [left, top] = on ? keepIn(spot.x, spot.y, wide, TAG, bounds) : [spot.x, spot.y];
    return { member, on, extra, style: px(left, top) };
  });

  return (
    <div ref={box} className="gr-track" data-near={pointed ? "" : undefined} data-phone={phone || undefined} aria-hidden="true">
      <img src={image("ring-dark")} alt="" className="gr-layer" />
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="gr-layer">
        <defs>
          {runners.map((member, lane) => <clipPath key={member._id} id={`${id}-${lane}`}><path d={stripe(lane, Math.max(0.002, lit && member.me ? 1 : shares[member._id] || 0))} /></clipPath>)}
        </defs>
        {runners.map((member, lane) => (
          <image key={member._id} href={image(member.me ? "ring-me" : "ring-light")} width={WIDTH} height={HEIGHT} preserveAspectRatio="none" clipPath={`url(#${id}-${lane})`} className="gr-way" data-on={member._id === near || member.me || undefined} />
        ))}
        {marks.map(({ mark }) => {
          const [a, b] = across(mark / goal);
          return <path key={mark} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} className="gr-mark" />;
        })}
        {pace > 0 && <path d={`M${paceIn[0]} ${paceIn[1]}L${paceOut[0]} ${paceOut[1]}`} className="gr-pace" />}
        {pace > 0 && names.pace?.line && <path d={`M${names.pace.line.map(([x, y]) => `${x / k} ${y / k}`).join("L")}`} className="gr-pace gr-pace-out" />}
        <path d={GATE} className="gr-glow" />
        {arrived && runners.map(({ _id }) => names[_id]?.line && <path key={_id} d={`M${names[_id].line.map(([x, y]) => `${x / k} ${y / k}`).join("L")}`} className="gr-lead" />)}
      </svg>
      {home && <img src={image(`home-${home}`)} alt="" className="gr-home" style={{ ...percent(...CENTRE), width: `${(PLANET / WIDTH) * 100}%` }} />}
      {marks.map(({ mark, x, y, shown }) => shown && <span key={mark} className="gr-number" style={percent(x, y)}>{mark}</span>)}
      {names.pace && pace > 0 && <span className="gr-time" style={px(names.pace.x, names.pace.y)}>On time: {pace}</span>}
      {spots.map(({ member, sx, sy, size }) => <i key={member._id} className="gr-shade" style={{ ...percent(sx + size * 0.22, sy), width: `${(size / WIDTH) * 132}%` }} />)}
      {spots.map(({ member, x, y, size }) => (
        <Face
          key={member._id} member={member} className="gr-runner" data-on={member._id === near || undefined} data-me={member.me || undefined} style={{ ...percent(x, y), width: `${(size / WIDTH) * 100}%` }}
          {...(onNear && {
            onPointerEnter: (e) => e.pointerType === "mouse" && onNear(member._id),
            onPointerLeave: (e) => e.pointerType === "mouse" && onNear(null),
            onClick: () => onNear(member._id),
          })}
        />
      ))}
      {labels.map(({ member, on, extra, style }) => (
        <span key={member._id} className="gr-tag" data-me={member.me || undefined} data-on={on || undefined} data-late={!arrived || undefined} style={style}>
          <span className="gr-tag-name" style={{ maxWidth: longest(phone) }}>{member.username}</span> {!bare && <b>{member.solved}</b>}{member.solved >= goal && <Check size={13} strokeWidth={3} />}{extra && <small>{extra}</small>}
        </span>
      ))}
    </div>
  );
}

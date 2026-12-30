import { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Flame, RefreshCw, Send, UserMinus } from "lucide-react";
import { plural } from "../../utils/format";
import { copyText, siteUrl, whatsappUrl } from "../../utils/share";
import Face from "./Face";
import { between } from "./groups";

const FOLD = 8; // rows on a narrow page before "Show all"

function Row({ member, goal, mine, lines, late, near, onNear, onRemove }) {
  const { _id, username, solved, streak, rank, me, owner } = member;
  return (
    <li
      className="gr-row" data-me={me || undefined} data-near={near || undefined} data-late={late || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && onNear(_id)} onPointerLeave={(e) => e.pointerType === "mouse" && onNear(null)} onClick={() => onNear(_id)} onFocus={() => onNear(_id)} onBlur={() => onNear(null)}
    >
      <span className="gr-rank">{solved > 0 ? rank : "–"}</span>
      <Face member={member} width="28" height="28" />
      <span className="gr-who">
        <span className="gr-name">
          <Link to={`/profile/${_id}`} title={username.length > 18 ? username : undefined}>{username}</Link>
          {me && <span className="tag">You</span>}
          {owner && !me && <span className="tag">Owner</span>}
        </span>
        {lines?.length > 0 && <small>{lines.map((line, i) => <span key={line}>{line}{i < lines.length - 1 && ","}</span>)}</small>}
      </span>
      {mine && !me && <button type="button" onClick={() => onRemove(member)} title={`Remove ${username}`} aria-label={`Remove ${username}`} className="gr-remove"><UserMinus size={16} /></button>}
      <span className="gr-streak" title={streak > 0 ? `${plural(streak, "day")} in a row` : undefined}>{streak > 0 && <><Flame size={14} aria-hidden="true" /> {streak}<span className="sr-only"> days in a row</span></>}</span>
      <b className="gr-solved" data-done={solved >= goal || undefined}>{solved}<span className="sr-only"> of {goal} solved</span></b>
    </li>
  );
}

/** The link and the code of a group. In a group of up to three it is larger, because more friends are the next step. */
function Invite({ group, onNewCode }) {
  const { code, name, weeklyGoal, mine, members } = group;
  const link = siteUrl(`/join/${code}`);
  const small = members.length <= 3;
  return (
    <div className="gr-invite" data-large={small || undefined}>
      {small && <h3>{members.length === 1 ? "Invite your friends" : "Invite someone else"}</h3>}
      <p>
        {small ? <span>Anyone with the link or this code can join.</span> : "Invite with the code"} <b>{code}</b>
        {mine && <button type="button" onClick={onNewCode} title="Make a new link and code" aria-label="Make a new link and code"><RefreshCw size={14} /></button>}
      </p>
      <button type="button" onClick={() => copyText(link, "Link copied")} className="btn btn-secondary"><Copy size={15} /> Copy link</button>
      <a href={whatsappUrl(`Join my JEE study group "${name}" on Orbit. We each solve ${plural(weeklyGoal, "problem")} a week. ${link}`)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><Send size={15} /> WhatsApp</a>
    </div>
  );
}

/** Who solved how many this week, and the invitation. */
export default function Standings({ group, near, onNear, onRemove, onNewCode }) {
  const { members, weeklyGoal, mine } = group;
  const [all, setAll] = useState(false);
  const me = members.findIndex((m) => m.me);
  const folded = members.length > FOLD + 2;
  return (
    <section aria-label="Standings" className="gr-side">
      <div className="gr-board">
        <h2>This week <span>{members.length > 7 && `${plural(members.length, "member")}, `}solved of {weeklyGoal}</span></h2>
        <ol className="gr-list" data-folded={(folded && !all) || undefined}>
          {members.map((member, i) => (
            <Row
              key={member._id} member={member} goal={weeklyGoal} mine={mine} lines={member.me ? between(members) : null} late={i >= FOLD && Math.abs(i - me) > 1}
              near={near === member._id} onNear={onNear} onRemove={onRemove}
            />
          ))}
        </ol>
        {folded && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="gr-all btn btn-ghost">{all ? "Show fewer" : `Show all ${members.length} members`}</button>}
        <Invite group={group} onNewCode={onNewCode} />
      </div>
    </section>
  );
}

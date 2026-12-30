import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Coins from "../ui/Coins";
import TurnPicture from "../ui/TurnPicture";
import { plural } from "../../utils/format";
import { artOf } from "../../utils/store";
import { H2, WIDE } from "./look";
import usePublic from "./usePublic";

// The regions of the Physics quest: the picture, its height at a width of 1000, and the name, which is the same on the server
const ISLANDS = [["mechanics", 866, "Mechanics Valley"], ["heat", 711, "Heat and Waves"], ["electric", 910, "Electric Peak"], ["light", 891, "Light and Atoms"]];
const GOODS = { 15: "notebook", 16: "mug", 17: "bottle" }; // The items on show, by their id in the store

const Arrow = () => <ArrowRight size={16} className="text-faint transition-transform group-hover:translate-x-0.5" />;
const HEAD = "inline-flex items-center gap-1.5 text-[19px] font-semibold tracking-[-0.02em]";

function Quests() {
  const { data } = usePublic("/quests");
  const physics = data?.find((quest) => quest.code === "physics-path");
  return (
    <div className="grid lg:grid-cols-[250px_minmax(0,1fr)] gap-x-10 items-center">
      <div>
        <h2 id="route" className={H2}>Or follow a route</h2>
        <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted">A quest leads you through a topic level by level, and you collect badges on the way. These four islands are the quest for Physics.</p>
        <Link to="/quest" className="link group mt-4 inline-flex items-center gap-1.5 text-[15px]">See all quests <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></Link>
      </div>
      <div className="fp-islands">
        <svg aria-hidden="true" viewBox="0 0 806 240" preserveAspectRatio="none" fill="none"><path d="M60 150C150 210 210 60 310 118S430 220 520 140S650 60 760 120" vectorEffect="non-scaling-stroke" /></svg>
        {ISLANDS.map(([id, height, name]) => {
          const levels = physics?.sections.find((section) => section.title === name)?.nodes.length;
          return (
            <p key={id} className="fp-island">
              <img src={`/space/island-${id}.webp`} width="1000" height={height} alt="" loading="lazy" />
              <b>{name}</b>
              <span>{levels ? plural(levels, "level") : ""}</span>
            </p>
          );
        })}
        {physics && <Link to={`/quest/${physics._id}`} aria-label="Open the quest for Physics" className="absolute inset-0 rounded-2xl" />}
      </div>
    </div>
  );
}

/** A heading that is a link, with what the server knows under it. Until then the sentence stands there, in the same room. */
const Column = ({ to, title, text, children }) => (
  <div>
    <h3><Link to={to} className={`group ${HEAD}`}>{title} <Arrow /></Link></h3>
    <div className="mt-3 lg:min-h-[171px]">{children || <p className="max-w-[42ch] text-[15px] leading-relaxed text-muted">{text}</p>}</div>
  </div>
);

function Plans() {
  const { data } = usePublic("/study-plans");
  const best = data?.filter((plan) => plan.isFeatured) || [];
  const plans = (best.length ? best : data || []).slice(0, 5);
  return (
    <Column to="/study-plan" title="Study plans" text="A fixed set of problems for each day, so you never wonder what to do next. Some plans take you through the whole syllabus, others stay with one topic.">
      {plans.length > 0 && (
        <ul className="animate-fade">
          {plans.map(({ _id, title, totalProblems }) => (
            <li key={_id}><Link to={`/study-plan/${_id}`} className="fp-entry" style={{ height: 34 }}><span className="truncate">{title.split(",")[0]}</span><i aria-hidden="true" />{totalProblems > 0 && <b className="shrink-0">{plural(totalProblems, "problem")}</b>}</Link></li>
          ))}
        </ul>
      )}
    </Column>
  );
}

const Talk = ({ threads }) => (
  <Column to="/discuss" title="Discuss" text="Ask a doubt, or explain your own solution to other students. You can read everything without an account.">
    {threads && (
      <ul className="animate-fade">
        {threads.slice(0, 3).map(({ _id, title, author, category }) => (
          <li key={_id}>
            <Link to={`/discuss/${_id}`} className="block py-1.5 text-[15px] leading-snug hover:text-brand-text transition-colors">
              <span className="block truncate">{title}</span>
              <span className="block mt-0.5 truncate text-[13px] text-muted">{author?.username ? `${author.username} in ${category}` : category}</span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </Column>
);

function Goods({ className }) {
  const { data } = usePublic("/store/items");
  const items = (data?.items || []).filter(({ id }) => GOODS[id]);
  return (
    <Link to="/store" className={`group block ${className}`}>
      <h3 className={HEAD}>Store <Arrow /></h3>
      {items.length > 0 ? (
        <div className="mt-4 lg:min-h-[167px] grid grid-cols-3 gap-3 animate-fade">
          {items.map((item) => (
            <span key={item.id} className="block min-w-0">
              <TurnPicture item={item} art={{ ...artOf(item), still: `/space/fp-${GOODS[item.id]}.webp` }} className="aspect-square rounded-xl" />
              <span className="mt-2.5 block truncate text-[14px]">{item.name.replace(/^Orbit /, "")}</span>
              <Coins amount={item.price} size={14} className="mt-0.5 text-[13px]" />
            </span>
          ))}
        </div>
      ) : <p className="mt-3 lg:min-h-[171px] max-w-[42ch] text-[15px] leading-relaxed text-muted">Practice earns OrbitCoins. Spend them on notes, Premium and Orbit items such as a notebook, a mug or a bottle.</p>}
    </Link>
  );
}

/** Quests, study plans, questions of others, and the store. */
export default function Beyond() {
  const { data: threads } = usePublic("/discussions?sort=top&limit=3");
  const talk = !threads || threads.length > 0;
  return (
    <section aria-labelledby="route" className={`${WIDE} pt-4 pb-6`}>
      <Quests />
      <div className={`mt-8 pt-7 border-t border-line grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-10 md:grid-cols-2 ${talk ? "lg:max-xl:gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.32fr)_minmax(0,1fr)]" : ""}`}>
        <Plans />
        {talk && <Talk threads={threads} />}
        <Goods className={talk ? "md:max-lg:col-span-2" : ""} />
      </div>
    </section>
  );
}

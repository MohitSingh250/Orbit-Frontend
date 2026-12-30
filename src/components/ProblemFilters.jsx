import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowDownUp, Check, ChevronDown, Layers, ListFilter, Search, Shuffle, X } from "lucide-react";
import api from "../api/index.js";
import { AuthContext } from "../context/AuthContext";
import { TYPE_LABEL } from "../utils/contest";
import { LEVELS } from "../utils/levels";
import { subjectStyle } from "../utils/subjects";
import Skeleton from "./ui/Skeleton";
import OrbitRing from "./ui/OrbitRing";
import useMenu from "../hooks/useMenu";
import "./ProblemList/list.css";

const STATUS = { todo: "Not started", attempted: "Attempted", solved: "Solved" };
const ORDER = { "": "In learning order", newest: "Newest first", oldest: "Oldest first", easiest: "Easiest first", hardest: "Hardest first" };
const SUBJECT_ORDER = ["Physics", "Chemistry", "Maths"];
const rank = (subject) => (SUBJECT_ORDER.includes(subject) ? SUBJECT_ORDER.indexOf(subject) : SUBJECT_ORDER.length);

const Choice = ({ label, children, ...props }) => (
  <label className="block"><span className="label">{label}</span><select {...props} className="input">{children}</select></label>
);

/** `chapterName` is the name of the chapter in `filters.chapter`, once it is known. `total` is 0 without an account. */
export default function ProblemFilters({ filters, setFilters, chapterName, solved, total }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const topicRow = useRef(null);
  const [options, setOptions] = useState(null); // { topics, tags, subjects }
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState(filters.q);
  const [allTopics, setAllTopics] = useState(false);
  const more = useMenu();
  const order = useMenu();

  const set = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    api.get("/problems/exams").then((res) => setExams(res.data)).catch(() => {});
    Promise.all(["topics", "tags", "subjects"].map((name) => api.get(`/problems/${name}`)))
      .then(([topics, tags, subjects]) => setOptions({
        topics: topics.data,
        tags: tags.data,
        subjects: [...subjects.data].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)),
      }))
      .catch((err) => {
        console.error("Error fetching filters data:", err);
        setOptions({ topics: [], tags: [], subjects: [] });
      });
  }, []);

  // Search half a second after the last key; a changed address wins over the box.
  useEffect(() => setSearch(filters.q), [filters.q]);
  useEffect(() => {
    if (search === filters.q) return undefined;
    const timer = setTimeout(() => setFilters((prev) => ({ ...prev, q: search })), 500);
    return () => clearTimeout(timer);
  }, [search, setFilters, filters.q]);

  // The chosen topic can be far to the right; the row scrolls to it.
  useEffect(() => {
    const row = topicRow.current;
    const chip = filters.topic && row?.querySelector("[aria-pressed=true]");
    if (chip) row.scrollTo({ left: chip.offsetLeft - row.offsetLeft - 48, behavior: "smooth" });
  }, [filters.topic, filters.subject, options, allTopics]);

  const tags = filters.tags ? filters.tags.split(",") : [];
  const without = (tag) => tags.filter((t) => t !== tag).join(",");
  // What is chosen, in words. A click on a chip removes that filter.
  const chosen = [
    filters.status && [STATUS[filters.status], { status: "" }],
    filters.exam && [[filters.exam, filters.year].filter(Boolean).join(" "), { exam: "", year: "" }],
    filters.chapter && [chapterName || "One chapter", { chapter: "" }],
    filters.topic && [filters.topic, { topic: "" }],
    filters.difficulty && [filters.difficulty[0].toUpperCase() + filters.difficulty.slice(1), { difficulty: "" }],
    filters.type && [TYPE_LABEL[filters.type], { type: "" }],
    filters.sort && [ORDER[filters.sort], { sort: "" }],
    ...tags.map((tag) => [`#${tag}`, { tags: without(tag) }]),
  ].filter(Boolean);
  const inPanel = [filters.status, filters.type, filters.exam, ...tags].filter(Boolean).length;

  const openRandom = async () => {
    try {
      const res = await api.get("/problems/random/problem");
      navigate(`/problems/${res.data._id}`);
    } catch {
      toast.error("Could not pick a problem");
    }
  };

  const topics = (options?.topics || []).filter((t) => !filters.subject || t.subject?.toLowerCase() === filters.subject.toLowerCase());

  return (
    <div className="mb-3">
      <div className="chip-row no-scrollbar flex gap-2.5 overflow-x-auto">
        {!options && [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-28 shrink-0 !rounded-full" />)}
        {options && ["", ...options.subjects].map((subject) => {
          const { Icon, color } = subject ? subjectStyle(subject) : { Icon: Layers };
          const on = filters.subject === subject;
          return (
            <button key={subject} type="button" onClick={() => set({ subject, topic: "", chapter: "" })} aria-pressed={on} className="subject-pill">
              <Icon size={18} aria-hidden="true" style={{ color: on ? undefined : color }} /> {subject || "All subjects"}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-start gap-3">
        <div ref={topicRow} className={`flex-1 min-w-0 flex gap-x-6 gap-y-1 ${allTopics ? "flex-wrap" : "chip-row overflow-x-auto no-scrollbar"}`}>
          {!options && [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="my-1.5 h-[18px] w-28 shrink-0" />)}
          {options && topics.length === 0 && <span className="py-1.5 text-sm text-faint">No topics found</span>}
          {topics.map((topic) => (
            <button key={topic.id} type="button" onClick={() => set({ topic: filters.topic === topic.id ? "" : topic.id, chapter: "" })} aria-pressed={filters.topic === topic.id} className="topic">
              {topic.label} <span>{topic.count}</span>
            </button>
          ))}
        </div>
        {topics.length > 4 && (
          <button type="button" onClick={() => setAllTopics(!allTopics)} aria-expanded={allTopics} className="shrink-0 flex items-center gap-1 min-h-[30px] text-sm text-muted hover:text-ink transition-colors">
            {allTopics ? "Less" : "All topics"} <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${allTopics ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-line flex max-sm:flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[150px] sm:max-w-[250px]">
          <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search questions" placeholder="Search questions" className="input list-field !pl-10 !pr-9" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn !w-7 !h-7"><X size={15} /></button>}
        </div>

        <div ref={order.box} className="sm:relative">
          <button type="button" onClick={() => order.setOpen(!order.open)} aria-label={`Order: ${ORDER[filters.sort] || ORDER[""]}`} title="Order" aria-expanded={order.open} className="list-tool">
            <ArrowDownUp size={17} />
            {filters.sort && <span aria-hidden="true" className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-brand" />}
          </button>
          {order.open && (
            <div className="menu animate-pop fixed inset-x-3 bottom-[calc(var(--mobile-nav-h)+12px)] sm:absolute sm:inset-auto sm:left-0 sm:top-[calc(100%+8px)] sm:w-[210px] z-[60]">
              {Object.entries(ORDER).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={filters.sort === id} onClick={() => { set({ sort: id }); order.setOpen(false); }} className="menu-item w-full">
                  <span className="flex-1 text-left">{label}</span> {filters.sort === id && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={more.box} className="sm:relative">
          <button type="button" onClick={() => more.setOpen(!more.open)} aria-label="More filters" title="Filters" aria-expanded={more.open} className="list-tool">
            <ListFilter size={18} />
            {inPanel > 0 && <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-brand text-brand-ink text-[10px] font-bold flex items-center justify-center">{inPanel}</span>}
          </button>
          {more.open && (
            <div className="menu animate-pop fixed inset-x-3 bottom-[calc(var(--mobile-nav-h)+12px)] sm:absolute sm:inset-auto sm:left-0 sm:top-[calc(100%+8px)] sm:w-[340px] z-[60] p-4 space-y-4">
              {user && (
                <Choice label="Status" value={filters.status} onChange={(e) => set({ status: e.target.value })}>
                  <option value="">Any</option>
                  {Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </Choice>
              )}
              <Choice label="Kind of question" value={filters.type} onChange={(e) => set({ type: e.target.value })}>
                <option value="">Any</option>
                {["mcq_single", "mcq_multi", "numeric"].map((id) => <option key={id} value={id}>{TYPE_LABEL[id]}</option>)}
              </Choice>
              {exams.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <Choice label="Past paper" value={filters.exam} onChange={(e) => set({ exam: e.target.value, year: "" })}>
                    <option value="">All problems</option>
                    {exams.map(({ exam }) => <option key={exam} value={exam}>{exam}</option>)}
                  </Choice>
                  <Choice label="Year" value={filters.year} disabled={!filters.exam} onChange={(e) => set({ year: e.target.value })}>
                    <option value="">Any</option>
                    {exams.find(({ exam }) => exam === filters.exam)?.years.map(({ year, count }) => <option key={year} value={year}>{year} ({count})</option>)}
                  </Choice>
                </div>
              )}
              <div>
                <span className="label">Tags</span>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                  {options?.tags.map((tag) => (
                    <button key={tag.id} onClick={() => set({ tags: tags.includes(tag.id) ? without(tag.id) : [...tags, tag.id].join(",") })} aria-pressed={tags.includes(tag.id)} className="chip !min-h-7 !px-2.5 !text-xs">
                      {tag.label} <span className="opacity-65">{tag.count}</span>
                    </button>
                  ))}
                  {options?.tags.length === 0 && <span className="hint">No tags yet</span>}
                </div>
              </div>
            </div>
          )}
        </div>

        <select value={filters.level} onChange={(e) => set({ level: e.target.value, difficulty: "" })} aria-label="Level" className="input list-field !w-[142px] shrink-0">
          <option value="">Any level</option>
          {LEVELS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>

        <div className="ml-auto flex items-center gap-3 shrink-0">
          {total > 0 && (
            <span className="flex items-center gap-2 text-sm text-muted tabular-nums">
              <OrbitRing value={solved / total} size={20} stroke={2.5} color="var(--color-success)" label={`${solved} of ${total} solved`} /> {solved}/{total} solved
            </span>
          )}
          <button type="button" onClick={openRandom} title="Random problem" aria-label="Random problem" className="icon-btn"><Shuffle size={18} /></button>
        </div>
      </div>

      {chosen.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {chosen.map(([label, removal]) => (
            <button key={label} onClick={() => set(removal)} aria-label={`Remove filter ${label}`} className="tag !py-1 hover:text-ink">{label} <X size={12} /></button>
          ))}
          <button onClick={() => setFilters({ q: filters.q })} className="text-[13px] font-medium text-muted hover:text-ink px-1">Clear all</button>
        </div>
      )}
    </div>
  );
}

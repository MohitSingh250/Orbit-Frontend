import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronDown, Layers, Search, Shuffle, SlidersHorizontal, X } from "lucide-react";
import api from "../api/index.js";
import { AuthContext } from "../context/AuthContext";
import { TYPE_LABEL } from "../utils/contest";
import { LEVELS, levelName } from "../utils/levels";
import { subjectStyle } from "../utils/subjects";
import Skeleton from "./ui/Skeleton";
import Tabs from "./ui/Tabs";

const STATUS = { todo: "Not started", attempted: "Attempted", solved: "Solved" };
const ORDER = { "": "In learning order", newest: "Newest first", oldest: "Oldest first", easiest: "Easiest first", hardest: "Hardest first" };
const SUBJECT_ORDER = ["Physics", "Chemistry", "Maths"];
const rank = (subject) => (SUBJECT_ORDER.includes(subject) ? SUBJECT_ORDER.indexOf(subject) : SUBJECT_ORDER.length);

const Choice = ({ label, children, ...props }) => (
  <label className="block"><span className="label">{label}</span><select {...props} className="input">{children}</select></label>
);

/** `chapterName` is the name of the chapter in `filters.chapter`, once it is known. */
export default function ProblemFilters({ filters, setFilters, chapterName }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const panel = useRef(null);
  const topicRow = useRef(null);
  const [options, setOptions] = useState(null); // { topics, tags, subjects }
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState(filters.q);
  const [allTopics, setAllTopics] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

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

  useEffect(() => {
    if (!showFilters) return undefined;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "pointerdown" && !panel.current?.contains(e.target))) setShowFilters(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [showFilters]);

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
    filters.level && [levelName(filters.level), { level: "" }],
    filters.difficulty && [filters.difficulty[0].toUpperCase() + filters.difficulty.slice(1), { difficulty: "" }],
    filters.type && [TYPE_LABEL[filters.type], { type: "" }],
    filters.sort && [ORDER[filters.sort], { sort: "" }],
    ...tags.map((tag) => [`#${tag}`, { tags: without(tag) }]),
  ].filter(Boolean);
  const inPanel = [filters.status, filters.type, filters.exam, filters.sort, ...tags].filter(Boolean).length;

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
    <div className="mb-4 space-y-4">
      <div className="flex items-end border-b border-line">
        {options ? (
          <Tabs
            label="Subject" className="-ml-3" active={filters.subject} onChange={(subject) => set({ subject, topic: "", chapter: "" })}
            tabs={[["", "All subjects", Layers], ...options.subjects.map((s) => [s, s, subjectStyle(s).Icon])]}
          />
        ) : (
          <div className="flex items-center gap-6 h-11">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-4 w-20" />)}</div>
        )}
      </div>

      <div className="flex items-start gap-2">
        <div ref={topicRow} className={`flex-1 min-w-0 flex gap-2 ${allTopics ? "flex-wrap" : "chip-row overflow-x-auto no-scrollbar"}`}>
          {!options && [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-8 w-28 !rounded-full" />)}
          {options && topics.length === 0 && <span className="py-1.5 text-sm text-faint">No topics found</span>}
          {topics.map((topic) => (
            <button key={topic.id} onClick={() => set({ topic: filters.topic === topic.id ? "" : topic.id, chapter: "" })} aria-pressed={filters.topic === topic.id} className="chip shrink-0">
              {topic.label} <span className="text-xs opacity-80 tabular-nums">{topic.count}</span>
            </button>
          ))}
        </div>
        {topics.length > 4 && (
          <button onClick={() => setAllTopics(!allTopics)} aria-expanded={allTopics} className="btn btn-sm btn-ghost shrink-0">
            {allTopics ? "Fewer" : "All topics"} <ChevronDown size={15} className={`transition-transform ${allTopics ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      <div className="flex max-[359px]:flex-wrap items-center gap-2">
        <div className="relative flex-1 max-[359px]:basis-full max-w-[360px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search questions" placeholder="Search questions" className="input !pl-9 !pr-9" />
          {search && <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 -translate-y-1/2 icon-btn !w-7 !h-7"><X size={15} /></button>}
        </div>

        <select value={filters.level} onChange={(e) => set({ level: e.target.value, difficulty: "" })} aria-label="Level" className="input !w-[148px] shrink-0">
          <option value="">Any level</option>
          {LEVELS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>

        <div ref={panel} className="sm:relative">
          <button onClick={() => setShowFilters(!showFilters)} aria-label="More filters" aria-expanded={showFilters} className="icon-btn icon-btn-outline relative !w-10 !h-10">
            <SlidersHorizontal size={17} />
            {inPanel > 0 && <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-brand text-brand-ink text-[10px] font-bold flex items-center justify-center">{inPanel}</span>}
          </button>
          {showFilters && (
            <div className="menu animate-pop fixed inset-x-3 bottom-[calc(var(--mobile-nav-h)+12px)] sm:absolute sm:inset-auto sm:right-0 lg:right-auto lg:left-0 sm:top-[calc(100%+8px)] sm:w-[340px] z-[60] p-4 space-y-4">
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
              <Choice label="Order" value={filters.sort} onChange={(e) => set({ sort: e.target.value })}>
                {Object.entries(ORDER).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </Choice>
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

        <button onClick={openRandom} title="Random problem" aria-label="Random problem" className="icon-btn icon-btn-outline !w-10 !h-10"><Shuffle size={17} /></button>
      </div>

      {chosen.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chosen.map(([label, removal]) => (
            <button key={label} onClick={() => set(removal)} aria-label={`Remove filter ${label}`} className="tag !py-1 hover:text-ink">{label} <X size={12} /></button>
          ))}
          <button onClick={() => setFilters({ q: filters.q })} className="text-[13px] font-medium text-muted hover:text-ink px-1">Clear all</button>
        </div>
      )}
    </div>
  );
}

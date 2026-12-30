import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigationType, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage } from "../utils/errors";
import { AuthContext } from "../context/AuthContext";
import api from "../api/index.js";
import ProblemTable from "../components/ProblemTable";
import ProblemFilters from "../components/ProblemFilters";
import Calendar from "../components/OrbitCalendar";
import ImportantChapters from "../components/ImportantChapters";

import TodayPanel, { TodaySkeleton } from "../components/ProblemList/TodayPanel";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import BackToTop from "../components/BackToTop";
import Modal from "../components/ui/Modal";
import OrbitRing from "../components/ui/OrbitRing";
import { BookOpen, CalendarDays, PanelLeft } from "lucide-react";
import useLoaded from "../hooks/useLoaded";
import { useSidebar } from "../context/SidebarContext";

const FILTERS = ["q", "subject", "chapter", "topic", "level", "difficulty", "type", "tags", "status", "exam", "year", "sort"];

export default function ProblemList() {
  const { open } = useSidebar();
  const { user, loading: signingIn, unreachable } = useContext(AuthContext);
  const userId = user?._id;
  // Filters live in the address, so links, the back button and a refresh keep them.
  const [searchParams, setSearchParams] = useSearchParams();
  const filterKey = searchParams.toString();
  const filters = useMemo(() => {
    const params = new URLSearchParams(filterKey);
    return Object.fromEntries(FILTERS.map((name) => [name, params.get(name) || ""]));
  }, [filterKey]);

  // A link to one chapter shows its problems at once. Filters chosen on the page replace the address and change nothing here.
  const byLink = useNavigationType() !== "REPLACE";
  const [listFirst, setListFirst] = useState(filterKey !== "");
  useEffect(() => {
    if (byLink) setListFirst(filterKey !== "");
  }, [byLink, filterKey]);

  const [loadedData, setLoadedData] = useState([]);
  // The page number belongs to one set of filters; other filters start again from the first page.
  const [position, setPosition] = useState({ key: filterKey, page: 1 });
  const page = position.key === filterKey ? position.page : 1;
  const [loading, setLoading] = useState(true);
  const [moreFor, setMoreFor] = useState(null); // The filters that have another page. Not known before their first page is here.
  const [activeMobileWidget, setActiveMobileWidget] = useState(null); // 'calendar' | 'chapters' | null
  const pageSize = 20;

  const { data: syllabus } = useLoaded("/syllabus");
  const [userStats, setUserStats] = useState({ totalSolved: 0, totalProblems: 0 });

  // Fetch User Stats for Filter Header
  useEffect(() => {
    if (!userId) return;
    const fetchUserStats = async () => {
      try {
        const res = await api.get("/users/me/dashboard");
        setUserStats({
          totalSolved: res.data.totalSolved,
          totalProblems: res.data.totalEasy + res.data.totalMedium + res.data.totalHard
        });
      } catch (err) {
        console.error("Error fetching user stats:", err);
      }
    };
    fetchUserStats();
  }, [userId]);

  const setFilters = useCallback((update) => {
    const next = typeof update === "function" ? update(filters) : update;
    setSearchParams(FILTERS.filter((name) => next[name]).map((name) => [name, String(next[name])]), { replace: true });
  }, [filters, setSearchParams]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    api.get("/problems", { params: { ...filters, page, limit: pageSize } })
      .then((res) => {
        if (!current) return;
        const data = Array.isArray(res.data) ? res.data : res.data.problems || [];
        setLoadedData((prev) => (page === 1 ? data : [...prev, ...data]));
        setMoreFor(data.length === pageSize ? filterKey : null);
      })
      .catch((err) => {
        if (!current) return;
        setMoreFor(null);
        toast.error(errorMessage(err, "Could not load problems"));
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [filters, filterKey, page, userId]);

  // Load the next page near the bottom of the page.
  useEffect(() => {
    const handleScroll = () => {
      const { scrollTop, offsetHeight } = document.documentElement;
      if (!loading && moreFor === filterKey && window.innerHeight + scrollTop + 900 >= offsetHeight) setPosition({ key: filterKey, page: page + 1 });
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, moreFor, filterKey, page]);

  // A chapter belongs to one subject, so an open subject or topic could only hide its problems.
  const selectChapter = (chapter) => setFilters((prev) => ({ ...prev, chapter, topic: "", subject: "" }));
  const chapterName = syllabus?.chapters.find((c) => c.id === filters.chapter)?.name;

  const { totalSolved, totalProblems } = userStats;

  return (
    // The same space on both sides, whatever the size of the side panel: only the middle moves with it, the right column stays.
    <main className="animate-page w-full px-4 sm:px-6 lg:px-[max(2rem,calc(50vw-708px))] pt-5 md:pt-8 pb-16">
      <div className="flex gap-8">
        <div className="flex-1 min-w-0">
          {listFirst ? (
            <header className="mb-6">
              <h1 className="text-[26px] md:text-[32px] leading-[1.15]">Problems</h1>
              <p className="mt-1.5 text-muted">JEE questions in the order to learn them, by subject, chapter and level.</p>
            </header>
          ) : !user && (signingIn || unreachable) ? (
            <TodaySkeleton />
          ) : (
            <TodayPanel key={userId || "visitor"} user={user} syllabus={syllabus}>
              {!user && <Link to="/signup" className="btn btn-secondary shrink-0 max-sm:hidden">Create free account</Link>}
              {totalProblems > 0 && (
                <div className="flex items-center gap-3 shrink-0">
                  <OrbitRing value={totalSolved / totalProblems} size={46} stroke={4} color="var(--color-success)" label={`${totalSolved} of ${totalProblems} solved`} />
                  <p className="text-sm leading-tight text-muted max-sm:hidden"><b className="block text-lg leading-tight text-ink tabular-nums">{totalSolved}</b> of {totalProblems} solved</p>
                </div>
              )}
            </TodayPanel>
          )}

          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            {!listFirst && <h2 className="text-xl">All problems</h2>}
            {/* On smaller screens the side columns open from here */}
            <div className="xl:hidden flex flex-wrap gap-2">
              <button onClick={open} className="btn btn-sm btn-secondary lg:hidden"><PanelLeft size={15} /> Menu</button>
              <button onClick={() => setActiveMobileWidget("calendar")} className="btn btn-sm btn-secondary"><CalendarDays size={15} /> Calendar</button>
              <button onClick={() => setActiveMobileWidget("chapters")} className="btn btn-sm btn-secondary"><BookOpen size={15} /> Chapters</button>
            </div>
          </div>
          <ProblemFilters filters={filters} setFilters={setFilters} chapterName={chapterName} />
          <ProblemTable problems={loadedData} loading={loading && page === 1} searchQuery={filters.q} />

          {!loading && loadedData.length === 0 && (
            <div className="card">
              <EmptyState compact title="No problems match" text="Try fewer filters or another word.">
                <button onClick={() => setFilters({})} className="btn btn-secondary">Clear search and filters</button>
              </EmptyState>
            </div>
          )}
          {loading && page > 1 && <Spinner className="py-6" size={26} />}
          {!loading && moreFor !== filterKey && loadedData.length > 0 && <p className="py-6 text-center text-[13px] text-faint">That is every problem in this list.</p>}
        </div>

        <aside className="hidden xl:block w-[272px] shrink-0 space-y-9">
          <Calendar />
          <ImportantChapters chapters={syllabus?.chapters} active={filters.chapter} onSelect={selectChapter} />
        </aside>
      </div>

      <BackToTop />
      <Modal open={activeMobileWidget === "calendar"} onClose={() => setActiveMobileWidget(null)} title="Daily problems" size="sm" bodyClassName="p-3">
        <Calendar />
      </Modal>
      {activeMobileWidget === "chapters" && (
        <ImportantChapters isMobileModal chapters={syllabus?.chapters} active={filters.chapter} onSelect={selectChapter} onClose={() => setActiveMobileWidget(null)} />
      )}
    </main>
  );
}

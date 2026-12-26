import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigationType, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { errorMessage } from "../utils/errors";
import { AuthContext } from "../context/AuthContext";
import api from "../api/index.js";
import ProblemTable from "../components/ProblemTable";
import ProblemFilters from "../components/ProblemFilters";
import Calendar from "../components/OrbitCalendar";
import ImportantChapters from "../components/ImportantChapters";

import PromoCards from "../components/ProblemList/PromoCards";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import BackToTop from "../components/BackToTop";
import Modal from "../components/ui/Modal";
import OrbitRing from "../components/ui/OrbitRing";
import { BookOpen, CalendarDays, PanelLeft } from "lucide-react";
import { useSidebar } from "../context/SidebarContext";
import usePageTitle from "../hooks/usePageTitle";

const FILTERS = ["q", "subject", "topic", "difficulty", "tags", "status", "exam", "year", "sort"];

// The rows of the last visit, so Back shows the same long list at the same place.
let lastVisit = null;

export default function ProblemList() {
  const { open } = useSidebar();
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  // Filters live in the address, so links, the back button and a refresh keep them.
  const [searchParams, setSearchParams] = useSearchParams();
  const filterKey = searchParams.toString();
  const filters = useMemo(() => {
    const params = new URLSearchParams(filterKey);
    return Object.fromEntries(FILTERS.map((name) => [name, params.get(name) || ""]));
  }, [filterKey]);

  usePageTitle("Problems");
  const isReturn = useNavigationType() === "POP";
  const [kept, setKept] = useState(() => (isReturn && lastVisit?.key === filterKey && lastVisit.userId === userId ? lastVisit : null));

  const [loadedData, setLoadedData] = useState(kept?.rows || []);
  // The page number belongs to one set of filters; other filters start again from the first page.
  const [position, setPosition] = useState({ key: filterKey, page: kept?.page || 1 });
  const page = position.key === filterKey ? position.page : 1;
  const [loading, setLoading] = useState(false);
  const [moreData, setMoreData] = useState(kept?.more ?? true);
  const [activeMobileWidget, setActiveMobileWidget] = useState(null); // 'calendar' | 'chapters' | null
  const pageSize = 20;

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
    if (!loading) lastVisit = { key: filterKey, userId, rows: loadedData, page, more: moreData };
  }, [loading, filterKey, userId, loadedData, page, moreData]);

  // After Back the old rows are on show already; only what may have changed is loaded again.
  const returned = Boolean(kept) && kept.key === filterKey && kept.userId === userId && kept.page === page;
  useEffect(() => {
    let current = true;
    if (returned) {
      api.get("/problems", { params: { ...filters, page: 1, limit: Math.min(page * pageSize, 100) } })
        .then(({ data }) => {
          if (!current) return;
          const fresh = Array.isArray(data) ? data : data.problems || [];
          const ids = new Set(fresh.map((p) => p._id));
          setLoadedData((prev) => [...fresh, ...prev.slice(fresh.length).filter((p) => !ids.has(p._id))]);
        })
        .catch(() => {});
      return () => {
        current = false;
      };
    }
    lastVisit = null;
    setKept(null);
    setLoading(true);
    api.get("/problems", { params: { ...filters, page, limit: pageSize } })
      .then((res) => {
        if (!current) return;
        const data = Array.isArray(res.data) ? res.data : res.data.problems || [];
        setLoadedData((prev) => (page === 1 ? data : [...prev, ...data]));
        setMoreData(data.length === pageSize);
      })
      .catch((err) => {
        if (!current) return;
        setMoreData(false);
        toast.error(errorMessage(err, "Could not load problems"));
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [filters, page, userId, returned]);

  // Load the next page near the bottom of the page.
  useEffect(() => {
    const handleScroll = () => {
      const { scrollTop, offsetHeight } = document.documentElement;
      if (!loading && moreData && window.innerHeight + scrollTop + 200 >= offsetHeight) setPosition({ key: filterKey, page: page + 1 });
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, moreData, filterKey, page]);

  const selectTopic = (topic) => setFilters((prev) => ({ ...prev, topic }));

  const { totalSolved, totalProblems } = userStats;

  return (
    <main className="animate-page w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 md:pt-8 pb-16">
      {/* On smaller screens the side columns open from here */}
      <div className="xl:hidden flex gap-2 mb-5">
        <button onClick={open} className="btn btn-sm btn-secondary lg:hidden"><PanelLeft size={15} /> Menu</button>
        <button onClick={() => setActiveMobileWidget("calendar")} className="btn btn-sm btn-secondary"><CalendarDays size={15} /> Calendar</button>
        <button onClick={() => setActiveMobileWidget("chapters")} className="btn btn-sm btn-secondary"><BookOpen size={15} /> Chapters</button>
      </div>

      <div className="flex gap-8">
        <div className="flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-[26px] md:text-[32px] leading-[1.15]">Problems</h1>
              <p className="mt-1.5 text-muted">JEE questions by subject, chapter and past paper.</p>
            </div>
            {user && totalProblems > 0 && (
              <div className="flex items-center gap-3 shrink-0">
                <OrbitRing value={totalSolved / totalProblems} size={46} stroke={4} color="var(--color-success)" label={`${totalSolved} of ${totalProblems} solved`} />
                <p className="text-sm leading-tight text-muted"><b className="block text-lg leading-tight text-ink tabular-nums">{totalSolved}</b> of {totalProblems} solved</p>
              </div>
            )}
          </header>

          <PromoCards />
          <ProblemFilters filters={filters} setFilters={setFilters} />
          <ProblemTable problems={loadedData} loading={loading && page === 1} searchQuery={filters.q} />

          {!loading && loadedData.length === 0 && (
            <div className="card">
              <EmptyState compact title="No problems match" text="Try fewer filters or another word.">
                <button onClick={() => setFilters({})} className="btn btn-secondary">Clear search and filters</button>
              </EmptyState>
            </div>
          )}
          {loading && page > 1 && <Spinner className="py-6" size={26} />}
          {!loading && !moreData && loadedData.length > 0 && <p className="py-6 text-center text-[13px] text-faint">That is every problem in this list.</p>}
        </div>

        <aside className="hidden xl:block w-[272px] shrink-0 space-y-4">
          <Calendar />
          <ImportantChapters activeTopic={filters.topic} onSelect={selectTopic} />
        </aside>
      </div>

      <BackToTop />
      <Modal open={activeMobileWidget === "calendar"} onClose={() => setActiveMobileWidget(null)} title="Daily problems" size="sm" bodyClassName="p-3">
        <Calendar className="!border-0 !p-2" />
      </Modal>
      {activeMobileWidget === "chapters" && (
        <ImportantChapters isMobileModal activeTopic={filters.topic} onSelect={selectTopic} onClose={() => setActiveMobileWidget(null)} />
      )}
    </main>
  );
}

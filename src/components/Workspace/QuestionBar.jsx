import { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import useMediaQuery from "../../hooks/useMediaQuery";
import SearchPalette from "../SearchPalette";
import Tabs from "../ui/Tabs";

/**
 * The only bar on a page with a question. `back` is { to, label }, `place` says where the question belongs, and
 * `children` go to the right end. On small screens the tabs get a row of their own.
 */
export default function QuestionBar({ back, place, tabs, active, onChange, children }) {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { pathname, search } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false); // Opens with Ctrl+K or Cmd+K
  const wide = useMediaQuery("(min-width: 1024px)");
  const row = tabs && <Tabs tabs={tabs} active={active} onChange={onChange} label="Problem sections" />;

  return (
    <>
      <header className="sticky top-0 z-40 h-[var(--header-h)] shrink-0 bg-canvas border-b border-line-soft">
        <div className="h-full px-2 sm:px-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="flex items-center min-w-0">
            <Link to="/" aria-label="Orbit, home" className="hidden sm:block shrink-0 mr-2 rounded-full"><img src="/orbit-mark.png" alt="" width="30" height="30" /></Link>
            <Link to={back.to} className="btn btn-ghost btn-sm shrink-0"><ArrowLeft size={16} /> {back.label}</Link>
            {place && <p className="ml-2 pl-4 min-w-0 truncate border-l border-line text-sm font-semibold">{place}</p>}
            {wide && row && <><span aria-hidden="true" className="ml-3 mr-1.5 h-5 border-l border-line" />{row}</>}
          </div>
          <div className="flex items-center justify-end gap-0.5">
            {children}
            {!user && !loading && !unreachable && <Link to="/login" state={{ from: pathname + search }} className="btn btn-secondary btn-sm ml-1.5">Sign in</Link>}
          </div>
        </div>
        <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />
      </header>
      {!wide && row && <div className="px-1 sm:px-4 border-b border-line-soft">{row}</div>}
    </>
  );
}

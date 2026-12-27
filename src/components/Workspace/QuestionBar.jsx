import { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import useMediaQuery from "../../hooks/useMediaQuery";
import AccountMenu from "../AccountMenu";
import SearchPalette from "../SearchPalette";
import Tabs from "../ui/Tabs";

/**
 * The only bar on a page with a question. `back` is { to, label }, `steps` leads to the questions beside this one, `place` says
 * where the question belongs, and `children` go to the right end. On small screens the tabs get a row of their own.
 */
export default function QuestionBar({ back, steps, place, tabs, active, onChange, children }) {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { pathname, search } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false); // Opens with Ctrl+K or Cmd+K
  const wide = useMediaQuery("(min-width: 1024px)");
  const row = tabs && <Tabs tabs={tabs} active={active} onChange={onChange} label="Problem sections" className="tab-pills" />;

  return (
    <>
      <header className="question-bar">
        <div className={`question-bar-row ${wide && row ? "grid-cols-[1fr_auto_1fr]" : "grid-cols-[minmax(0,1fr)_auto]"}`}>
          <div className="flex items-center gap-1.5 min-w-0">
            <Link to="/" aria-label="Orbit, home" className="hidden sm:block shrink-0 mr-1.5 rounded-full"><img src="/orbit-mark.png" alt="" width="30" height="30" /></Link>
            <Link to={back.to} className="btn btn-ghost btn-sm shrink-0 !pl-2 !pr-3 sm:border-line"><ChevronLeft size={17} /> {back.label}</Link>
            {steps}
            {place && <p className="ml-1.5 pl-3.5 min-w-0 truncate border-l border-line text-sm font-semibold">{place}</p>}
          </div>
          {wide && row}
          <div className="flex items-center justify-end gap-0.5">
            {children}
            {user && <><span aria-hidden="true" className="hidden sm:block mx-2 h-5 border-l border-line" /><div className="hidden sm:block"><AccountMenu /></div></>}
            {!user && !loading && !unreachable && <Link to="/login" state={{ from: pathname + search }} className="btn btn-primary btn-sm ml-1.5">Sign in</Link>}
          </div>
        </div>
        <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />
      </header>
      {!wide && row && <div className="px-3 sm:px-5 pt-3">{row}</div>}
    </>
  );
}

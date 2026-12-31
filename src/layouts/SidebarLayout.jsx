import { Outlet } from "react-router-dom";
import ProblemListSidebar from "../components/ProblemList/ProblemListSidebar";

export default function SidebarLayout() {
  return (
    <div className="flex-1 flex">
      <ProblemListSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}

import { useContext } from "react";
import { Outlet } from "react-router-dom";
import ProblemListSidebar from "../components/ProblemList/ProblemListSidebar";
import { SidebarContext } from "../context/SidebarContext";

export default function SidebarLayout() {
  const { isOpen, close } = useContext(SidebarContext);

  return (
    <div className="flex-1 flex">
      <ProblemListSidebar isOpen={isOpen} onClose={close} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}

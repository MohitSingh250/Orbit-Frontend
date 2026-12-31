import React, { lazy, useContext, useEffect, useLayoutEffect } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Header from "./components/Header";
import VisitorHeader from "./components/VisitorHeader";
import Footer from "./components/Footer";
import GuestGate from "./components/GuestGate";
import MobileNav from "./components/MobileNav";
import SmallFooter from "./components/SmallFooter";
import Spinner from "./components/Spinner";
import RunningPaper from "./components/Contest/RunningPaper";
import PageBoundary from "./components/PageBoundary";
import PremiumHost from "./components/Premium/PremiumHost";
import ConfirmHost from "./components/ui/ConfirmHost";
import { PageSkeleton } from "./components/ui/Skeleton";
import AdminRoute from "./components/AdminRoute";
import PrivateRoute from "./components/PrivateRoute";
import CreateListModal from "./components/ProblemList/CreateListModal";
import SidebarLayout from "./layouts/SidebarLayout";
import { AuthContext } from "./context/AuthContext";
import { CollectionContext } from "./context/CollectionContext";
import useGate from "./hooks/useGate";
import { rememberPlace } from "./utils/lastPlace";
import { pageName, setTitle } from "./utils/titles";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const ReminderLink = lazy(() => import("./pages/ReminderLink"));
const Progress = lazy(() => import("./pages/Progress"));
const Notebook = lazy(() => import("./pages/Notebook"));
const Revision = lazy(() => import("./pages/Revision"));
const Syllabus = lazy(() => import("./pages/Syllabus"));
const Chapter = lazy(() => import("./pages/Chapter"));
const Cards = lazy(() => import("./pages/Cards"));
const CardRound = lazy(() => import("./pages/CardRound"));
const Lab = lazy(() => import("./pages/Lab"));
const Experiment = lazy(() => import("./pages/Experiment"));
const Practice = lazy(() => import("./pages/Practice"));
const PracticeSet = lazy(() => import("./pages/PracticeSet"));
const Mistakes = lazy(() => import("./pages/Mistakes"));
const RankEstimator = lazy(() => import("./pages/RankEstimator"));
const Groups = lazy(() => import("./pages/Groups"));
const JoinGroup = lazy(() => import("./pages/JoinGroup"));
const Report = lazy(() => import("./pages/Report"));
const SharedReport = lazy(() => import("./pages/SharedReport"));
const Invite = lazy(() => import("./pages/Invite"));

const ProblemList = lazy(() => import("./pages/ProblemList"));
const ProblemDetail = lazy(() => import("./pages/ProblemDetail"));
const DailyProblem = lazy(() => import("./pages/DailyProblem"));
const MyLists = lazy(() => import("./pages/MyLists"));
const Discuss = lazy(() => import("./pages/Discuss"));

const Quest = lazy(() => import("./pages/Quest/Quest"));
const QuestDetail = lazy(() => import("./pages/Quest/QuestDetail"));
const QuestProblem = lazy(() => import("./pages/Quest/QuestProblem"));
const StudyPlan = lazy(() => import("./pages/StudyPlan/StudyPlan"));
const MyStudyPlan = lazy(() => import("./pages/StudyPlan/MyStudyPlan"));
const StudyPlanDetail = lazy(() => import("./pages/StudyPlan/StudyPlanDetail"));

const ContestList = lazy(() => import("./pages/contest/ContestList"));
const ContestDetail = lazy(() => import("./pages/contest/ContestDetail"));
const ContestArena = lazy(() => import("./pages/contest/ContestArena"));
const ContestResult = lazy(() => import("./pages/contest/ContestResult"));
const ContestLeaderboard = lazy(() => import("./pages/contest/ContestLeaderboard"));
const GlobalLeaderboard = lazy(() => import("./pages/contest/GlobalLeaderboard"));

const Store = lazy(() => import("./pages/Store"));
const EarnCoins = lazy(() => import("./pages/EarnCoins"));
const Points = lazy(() => import("./pages/Points"));
const Orders = lazy(() => import("./pages/Orders"));
const Premium = lazy(() => import("./pages/Premium"));
const Contribute = lazy(() => import("./pages/Contribute"));
const Features = lazy(() => import("./pages/Features"));
const InfoPage = lazy(() => import("./pages/InfoPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const ProblemManagement = lazy(() => import("./pages/admin/ProblemManagement"));
const CreateProblem = lazy(() => import("./pages/admin/CreateProblem"));
const EditProblem = lazy(() => import("./pages/admin/EditProblem"));
const ContestManagement = lazy(() => import("./pages/admin/ContestManagement"));
const CreateContest = lazy(() => import("./pages/admin/CreateContest"));
const EditContest = lazy(() => import("./pages/admin/EditContest"));
const ContestIntegrity = lazy(() => import("./pages/admin/ContestIntegrity"));
const ContestProblemManagement = lazy(() => import("./pages/admin/ContestProblemManagement"));
const CreateContestProblem = lazy(() => import("./pages/admin/CreateContestProblem"));
const AddContestProblem = lazy(() => import("./pages/admin/AddContestProblem"));
const EditContestProblem = lazy(() => import("./pages/admin/EditContestProblem"));
const UserDetail = lazy(() => import("./pages/admin/UserDetail"));
const PostModeration = lazy(() => import("./pages/admin/PostModeration"));
const Announcements = lazy(() => import("./pages/admin/Announcements"));
const QuestionQuality = lazy(() => import("./pages/admin/QuestionQuality"));
const ContestArea = lazy(() => import("./pages/admin/ContestArea"));
const ContestEntries = lazy(() => import("./pages/admin/ContestEntries"));
const Payments = lazy(() => import("./pages/admin/Payments"));
const CoinsOverview = lazy(() => import("./pages/admin/CoinsOverview"));
const CoinsHistory = lazy(() => import("./pages/admin/CoinsHistory"));
const ActivityLog = lazy(() => import("./pages/admin/ActivityLog"));
const SystemStatus = lazy(() => import("./pages/admin/SystemStatus"));
const OrderManagement = lazy(() => import("./pages/admin/OrderManagement"));
const ContributionReview = lazy(() => import("./pages/admin/ContributionReview"));
const RedeemCodes = lazy(() => import("./pages/admin/RedeemCodes"));
const ImportQuestions = lazy(() => import("./pages/admin/ImportQuestions"));
const QuestionGaps = lazy(() => import("./pages/admin/QuestionGaps"));
const Growth = lazy(() => import("./pages/admin/Growth"));

const INFO_PAGES = ["terms", "privacy", "help", "jobs", "bug-bounty", "students"];

const TOAST = {
  duration: 3500,
  style: { background: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border-primary)", borderRadius: 12, boxShadow: "var(--shadow-lg)", fontSize: 14, fontWeight: 500 },
  success: { iconTheme: { primary: "var(--color-success)", secondary: "var(--bg-secondary)" } },
  error: { iconTheme: { primary: "var(--color-error)", secondary: "var(--bg-secondary)" } },
};

export default function App() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { isCreateModalOpen, closeCreateModal, createCollection, editingList } = useContext(CollectionContext);
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => rememberPlace(location), [location]);
  // Before the effects of the page itself, which may have a better name
  useLayoutEffect(() => setTitle(pageName(pathname)), [pathname]);

  // A page with a question brings its own bar. Behind the gate for visitors it is a page like the others.
  const gate = useGate();
  const fullScreen = !gate && (pathname.endsWith("/arena") || pathname === "/daily" || /^\/(problems|practice|cards|quest\/problem)\/./.test(pathname));
  const isAdmin = pathname.startsWith("/admin");
  const isHome = pathname === "/";
  // The first page brings its own, on top of the video.
  const showHeader = !fullScreen && !isAdmin && !(isHome && !user && !loading);
  // Signed-in students only pass through the first page, so nothing flashes there.
  const showFooter = !fullScreen && !isAdmin && !(isHome && (user || loading));
  const showMobileNav = !fullScreen && !isAdmin;

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink relative">
      <Toaster position="top-center" toastOptions={TOAST} containerStyle={{ top: "calc(var(--header-h) + 12px)" }} />
      <ConfirmHost />
      <PremiumHost />
      {showHeader && (user || loading || unreachable ? <Header /> : <VisitorHeader />)}

      <PageBoundary place={pathname} fallback={isHome || isAdmin || fullScreen ? <Spinner /> : <PageSkeleton />}>
        <Routes>
          <Route
            path="/"
            element={loading ? <Spinner /> : user ? <Navigate to="/problems" replace /> : <Home />}
          />

          <Route element={<SidebarLayout />}>
            <Route path="/problems" element={<ProblemList />} />
            <Route path="/quest" element={<Quest />} />
            <Route path="/quest/:id" element={<QuestDetail />} />
            <Route path="/study-plan" element={<StudyPlan />} />
            <Route path="/study-plan/:id" element={<StudyPlanDetail />} />
            <Route path="/list/:listId" element={<MyLists />} />
            <Route path="/syllabus" element={<Syllabus />} />
            <Route path="/syllabus/:chapter" element={<Chapter />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/lab" element={<Lab />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/lab/:id" element={<Experiment />} />

            <Route path="/contests" element={<ContestList />} />
            <Route path="/contest/:contestId" element={<ContestDetail />} />
            <Route path="/contest/:contestId/leaderboard" element={<ContestLeaderboard />} />
            <Route path="/leaderboard" element={<GlobalLeaderboard />} />

            <Route path="/discuss" element={<Discuss />} />
            <Route path="/discuss/:discussionId" element={<Discuss />} />
            <Route path="/store" element={<Store />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/features" element={<Features />} />
            <Route path="/rank-estimator" element={<RankEstimator />} />
            <Route path="/join/:code" element={<JoinGroup />} />
            <Route path="/profile/:id" element={<Profile />} />
            {INFO_PAGES.map((page) => (
              <Route key={page} path={`/${page}`} element={<InfoPage page={page} />} />
            ))}

            <Route element={<PrivateRoute />}>
              <Route path="/list" element={<Navigate to="/list/favorites" replace />} />
              <Route path="/study-plan/my" element={<MyStudyPlan />} />
              <Route path="/revision" element={<Revision />} />
              <Route path="/mistakes" element={<Mistakes />} />
              <Route path="/groups/:id?" element={<Groups />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/notebook" element={<Notebook />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/report" element={<Report />} />
              <Route path="/invite" element={<Invite />} />
              <Route path="/points" element={<Points />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/earn" element={<EarnCoins />} />
              <Route path="/contribute" element={<Contribute />} />
              <Route path="/contest/:contestId/result" element={<ContestResult />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/favorites" element={<Navigate to="/list/favorites" replace />} />
          {/* Mock tests became contests; old links still work */}
          {["/assessment", "/tests", "/tests/:id"].map((path) => <Route key={path} path={path} element={<Navigate to="/contests" replace />} />)}

          {/* The whole screen for one question or one paper */}
          <Route element={<GuestGate><Outlet /></GuestGate>}>
            <Route path="/problems/:id" element={<ProblemDetail />} />
            <Route path="/cards/:chapter" element={<CardRound />} />
          </Route>
          <Route path="/daily" element={<DailyProblem />} />
          <Route element={<PrivateRoute />}>
            <Route path="/practice/:id" element={<PracticeSet />} />
            <Route path="/quest/problem/:id" element={<QuestProblem />} />
            <Route path="/contest/:contestId/arena" element={<ContestArena />} />
          </Route>

          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="growth" element={<Growth />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="users/:id" element={<UserDetail />} />
              <Route path="posts" element={<PostModeration />} />
              <Route path="discussions" element={<Navigate to="/admin/posts" replace />} />
              <Route path="contributions" element={<ContributionReview />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="problems" element={<ProblemManagement />} />
              <Route path="problems/create" element={<CreateProblem />} />
              <Route path="problems/edit/:id" element={<EditProblem />} />
              <Route path="problems/quality" element={<QuestionQuality />} />
              <Route path="problems/gaps" element={<QuestionGaps />} />
              <Route path="problems/import" element={<ImportQuestions />} />
              <Route path="contests" element={<ContestManagement />} />
              <Route path="contests/create" element={<CreateContest />} />
              <Route element={<ContestArea />}>
                <Route path="contests/:contestId/problems" element={<ContestProblemManagement />} />
                <Route path="contests/:contestId/entries" element={<ContestEntries />} />
                <Route path="contests/:contestId/integrity" element={<ContestIntegrity />} />
                <Route path="contests/edit/:id" element={<EditContest />} />
              </Route>
              <Route path="contests/problems/add" element={<AddContestProblem />} />
              <Route path="contests/:contestId/problems/create" element={<CreateContestProblem />} />
              <Route path="contests/:contestId/problems/edit/:problemId" element={<EditContestProblem />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="redeem-codes" element={<RedeemCodes />} />
              <Route path="payments" element={<Payments />} />
              <Route path="coins" element={<CoinsOverview />} />
              <Route path="coins/history" element={<CoinsHistory />} />
              <Route path="log" element={<ActivityLog />} />
              <Route path="system" element={<SystemStatus />} />
            </Route>
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reminders" element={<ReminderLink />} />
          <Route path="/report/:token" element={<SharedReport />} />
        </Routes>
      </PageBoundary>

      {showFooter && (isHome ? <Footer /> : <SmallFooter />)}
      {user && <RunningPaper userId={user._id} />}
      {showMobileNav && (
        <>
          {!showFooter && <div className="h-[var(--mobile-nav-h)] shrink-0" />}
          <MobileNav />
        </>
      )}

      <CreateListModal
        key={`${isCreateModalOpen}-${editingList?._id || "new"}`}
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onCreate={createCollection}
        initialData={editingList}
      />
    </div>
  );
}

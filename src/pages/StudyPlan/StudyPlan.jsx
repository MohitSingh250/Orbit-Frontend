import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Calendar from "../../components/StudyPlan/Calendar";
import Pace from "../../components/StudyPlan/Pace";
import PlanPicker from "../../components/StudyPlan/PlanPicker";
import Runway from "../../components/StudyPlan/Runway";
import StudyPlanModal from "../../components/StudyPlan/StudyPlanModal";
import Skeleton from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import useLoaded from "../../hooks/useLoaded";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { KINDS, paceOf, planEnd, planProgress } from "../../utils/plans";
import { topicStyle, topicSubject } from "../../utils/subjects";
import "../../components/StudyPlan/plans.css";

const PACES = [2, 3, 5, 8, 10];
/** Five paces to choose from, with the one the plan starts with in place of the nearest. */
const pacesWith = (own) => {
  if (PACES.includes(own)) return PACES;
  const nearest = [...PACES].sort((a, b) => Math.abs(a - own) - Math.abs(b - own))[0];
  return PACES.map((n) => (n === nearest ? own : n));
};
const ORDER = Object.keys(KINDS);
const say = (date, options) => date.toLocaleDateString("en-IN", { timeZone: "UTC", ...options });

/** The plans with what this student did in them: the ones in progress first, then the featured ones. */
function rowsOf(plans, mine) {
  const own = new Map(mine.filter((entry) => entry.planId).map((entry) => [entry.planId._id, entry]));
  const place = ({ state, plan }) => (state === "going" ? 0 : plan.isFeatured ? 1 : 2);
  return plans
    .map((plan) => {
      const entry = own.get(plan._id);
      if (!entry) return { plan, solved: 0, total: plan.totalProblems };
      const { solved, total, nextLink } = planProgress(entry);
      return { plan, solved, total, nextLink, schedule: entry.schedule, state: entry.isCompleted ? "done" : "going" };
    })
    .sort((a, b) => place(a) - place(b) || ORDER.indexOf(a.plan.category) - ORDER.indexOf(b.plan.category));
}

/** How many days before which exam a plan of `days` days is done. */
function Verdict({ exams, days }) {
  if (!exams.length) return null;
  const exam = exams.find((e) => days <= e.daysLeft);
  if (!exam) return <p className="text-[15px] font-semibold text-muted">This is after the exams. Solve a few more a day.</p>;
  return <p className="flex items-center gap-2 text-[15px] font-semibold text-success"><Check size={17} strokeWidth={3} aria-hidden="true" className="shrink-0" />{plural(exam.daysLeft - days + 1, "day")} before {exam.name.replace(/ 20\d\d,?/, "")}</p>;
}

export default function StudyPlan() {
  const { user, loading: signingIn } = useContext(AuthContext);
  const userId = user?._id;
  const navigate = useNavigate();
  const requireLogin = useLoginGuard();
  const { data: plans, error } = useLoaded("/study-plans");
  const { data: syllabus } = useLoaded("/syllabus"); // For the dates of the exams
  const [mine, setMine] = useState(null);
  const [subject, setSubject] = useState("");
  const [chosen, setChosen] = useState(null);
  const [pace, setPace] = useState(null);
  const [starting, setStarting] = useState(false); // The window with the days of the week is open

  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    api.get("/study-plans/my")
      .then((res) => current && setMine(res.data))
      .catch((err) => {
        console.error("Could not load your plans:", err);
        if (current) setMine([]);
      });
    return () => {
      current = false;
    };
  }, [userId]);

  if (error) return <EmptyState title="Could not load study plans" text={error} />;
  if (plans?.length === 0) return <EmptyState title="No study plans yet" text="New plans appear here." />;

  const rows = plans && !signingIn && (!userId || mine) ? rowsOf(plans, mine || []) : null;
  const row = rows?.find(({ plan }) => plan._id === chosen) || rows?.[0];
  const own = row?.state === "going";
  const weekdays = (own && row.schedule?.daysOfWeek) || [];
  const left = row && (own ? row.total - row.solved : row.total);
  const usual = row ? (own && row.schedule?.problemsPerDay) || paceOf(row.plan) : PACES[0];
  const perDay = pace ?? usual;
  const end = row && planEnd(left, perDay, weekdays);
  const exams = (syllabus?.exams || []).filter((e) => e.daysLeft > 0).sort((a, b) => a.daysLeft - b.daysLeft);

  const join = async (schedule) => {
    try {
      await api.post("/study-plans/join", { planId: row.plan._id, schedule });
      toast.success("Study plan started!");
      navigate(`/study-plan/${row.plan._id}`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not start this plan"));
    }
  };

  return (
    <main className="finish">
      <div className="finish-page" style={{ "--subject": topicSubject(row?.plan.title) ? topicStyle(row.plan.title).color : "var(--brand-orange)" }}>
        <div className="finish-main">
          <div className="finish-left">
            <h1 className="finish-head"><span className="sr-only">Study plans. </span>When do you want to finish?</h1>
            <section aria-label="Your last day" className="finish-choice">
              <div className="finish-dates">
                {!row && PACES.map((n) => <Skeleton key={n} className="h-[56px] !rounded-xl" />)}
                {row && pacesWith(usual).map((n) => {
                  const { last } = planEnd(left, n, weekdays);
                  return (
                    <button key={n} type="button" aria-pressed={n === perDay} onClick={() => setPace(n)}>
                      <b>{say(last, { day: "numeric" })}</b><span data-short={say(last, { month: "short" })}>{say(last, { month: "long" })}</span><small>{n} a day</small>
                    </button>
                  );
                })}
              </div>
              <div className="finish-pace">
                <Pace value={perDay} onChange={setPace} />
                <p className="text-[15px] leading-snug"><b className="block font-semibold">{perDay === 1 ? "problem" : "problems"} a day</b><span className="text-[13.5px] text-muted whitespace-nowrap">{perDay * (weekdays.length || 7)} a week{weekdays.length > 0 && weekdays.length < 7 && `, on ${plural(weekdays.length, "day")}`}</span></p>
              </div>
            </section>
          </div>

          <Calendar date={end?.last} note={row ? `${row.plan.title.replace(", start to finish", "")}, last day` : ""} />

          <div className="finish-right">
            {rows ? <PlanPicker rows={rows} chosen={row.plan._id} subject={subject} onSubject={setSubject} onChoose={setChosen} /> : <div className="finish-plans"><Skeleton className="h-[300px] !rounded-xl" /></div>}
            {row && (
              <section aria-label="The chosen plan" className="finish-result">
                <h2 className="text-lg leading-snug">{row.plan.title}</h2>
                <p className="mt-0.5 text-sm text-muted text-pretty">{row.plan.description} <Link to={`/study-plan/${row.plan._id}`} state={{ pace: perDay }} className="font-semibold text-ink underline underline-offset-3 decoration-line hover:decoration-ink transition-colors">See the problems</Link></p>
                <div aria-live="polite" className="mt-3 min-h-[23px]">{row.state === "done" ? <p className="flex items-center gap-2 text-[15px] font-semibold text-success"><Check size={17} strokeWidth={3} aria-hidden="true" />You finished this plan</p> : <Verdict exams={exams} days={end.days} />}</div>
                <div className="mt-3.5 flex gap-2.5">
                  {row.state ? <Link to={row.state === "done" ? `/study-plan/${row.plan._id}` : row.nextLink} className="btn btn-primary btn-lg flex-1">{row.state === "done" ? "Open this plan" : row.solved ? "Continue" : "First problem"} <ArrowRight size={18} /></Link>
                    : <button type="button" onClick={() => requireLogin("Sign in to start this plan") && setStarting(true)} className="btn btn-primary btn-lg flex-1">Start this plan <ArrowRight size={18} /></button>}
                  {user && <Link to="/study-plan/my" className="btn btn-secondary btn-lg">My plans</Link>}
                </div>
              </section>
            )}
          </div>
        </div>
        {row && exams.length > 0 && <Runway exams={exams} days={end.days} until={end.until} />}
      </div>
      {row && starting && <StudyPlanModal isOpen onClose={() => setStarting(false)} onConfirm={join} planTitle={row.plan.title} pace={perDay} total={left} />}
    </main>
  );
}

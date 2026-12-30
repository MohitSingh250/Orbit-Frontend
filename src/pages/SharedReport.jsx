import { useParams, useSearchParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import ReportView from "../components/Report/ReportView";
import WeekSwitch from "../components/Report/WeekSwitch";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";

/** The weekly report behind the link that a student sent to a parent or teacher. */
export default function SharedReport() {
  const { token } = useParams();
  const [params, setParams] = useSearchParams();
  const back = Number(params.get("back")) || 0;
  const { data: report, error } = useLoaded(`/reports/shared/${encodeURIComponent(token)}?back=${back}`, { keep: true });

  if (error) return <EmptyState title="This report did not open" text={`${error}. Ask the student for a new link.`} />;
  if (!report) return <PageSkeleton />;
  const { student } = report;
  return (
    <Page title="Weekly report" actions={<WeekSwitch report={report} onWeek={(week) => setParams(week ? { back: week } : {})} />} className="rp-frame">
      <ReportView key={report.from} report={report} name={student} />
      <p className="mt-6 text-sm text-faint">{student} prepares for JEE on Orbit and shared this report with you. It counts the questions practised from Monday to Sunday.</p>
    </Page>
  );
}

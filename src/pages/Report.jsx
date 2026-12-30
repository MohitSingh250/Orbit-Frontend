import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ReportView from "../components/Report/ReportView";
import ShareLink from "../components/ShareLink";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { errorMessage } from "../utils/errors";
import { siteUrl } from "../utils/share";

const YOU = { subject: "You" };

export default function Report() {
  const [params, setParams] = useSearchParams();
  const back = Number(params.get("back")) || 0;
  const { data: report, error, setData } = useLoaded(`/reports/me?back=${back}`, { keep: true });
  const [saving, setSaving] = useState(false);

  if (error) return <EmptyState title="Your report did not load" text={error} />;
  if (!report) return <PageSkeleton />;

  const share = async (on) => {
    setSaving(true);
    try {
      const { data } = await api.put("/reports/me/share", { on });
      setData((old) => ({ ...old, shareToken: data.shareToken }));
      if (!on) toast.success("The link does not work any more");
    } catch (err) {
      toast.error(errorMessage(err, "Could not change the link"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title="Weekly report" width="full" description="What you did in a week, from Monday to Sunday. Send the link to your parents or a teacher if you want them to follow along.">
      <ReportView report={report} person={YOU} onWeek={(week) => setParams(week ? { back: week } : {})}>
        <section aria-label="Share with parents">
          {report.shareToken ? (
            <>
              <h2 className="text-lg">Your parents can see this</h2>
              <p className="mt-1 mb-4 text-sm text-muted text-pretty">Anyone with this link sees your weekly reports, now and in the coming weeks. They need no account, and they do not see your email, notes or messages.</p>
              <ShareLink label="Link to your report" url={siteUrl(`/report/${report.shareToken}`)} message="My JEE practice report on Orbit, updated every week:" />
              <button type="button" disabled={saving} onClick={() => share(false)} className="btn btn-sm btn-ghost mt-2 -ml-3">Stop sharing</button>
            </>
          ) : (
            <>
              <h2 className="text-lg">Share with parents</h2>
              <p className="mt-1 mb-4 text-sm text-muted text-pretty">Make a link that opens this report without an account. You can switch it off at any time.</p>
              <button type="button" disabled={saving} onClick={() => share(true)} className="btn btn-secondary">Make a link</button>
            </>
          )}
        </section>
      </ReportView>
    </Page>
  );
}

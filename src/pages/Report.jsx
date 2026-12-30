import { useContext, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Share2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ReportView from "../components/Report/ReportView";
import WeekSwitch from "../components/Report/WeekSwitch";
import ShareLink from "../components/ShareLink";
import Modal from "../components/ui/Modal";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import { errorMessage } from "../utils/errors";
import { siteUrl } from "../utils/share";

export default function Report() {
  const { user } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const back = Number(params.get("back")) || 0;
  const { data: report, error, setData } = useLoaded(`/reports/me?back=${back}`, { keep: true });
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);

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

  const { shareToken } = report;
  return (
    <Page
      title="Weekly report" width="full" className="rp-frame"
      actions={
        <>
          <WeekSwitch report={report} onWeek={(week) => setParams(week ? { back: week } : {})} />
          <button type="button" onClick={() => setSharing(true)} className="btn btn-secondary min-h-[46px]"><Share2 size={17} /> <span>{shareToken ? "Shared" : "Share"}<span className="max-sm:sr-only"> with parents</span></span></button>
        </>
      }
    >
      <ReportView key={report.from} report={report} name={user.username} own />
      <Modal
        open={sharing} onClose={() => setSharing(false)} calm title={shareToken ? "Your parents can see this" : "Share with parents"}
        description={shareToken ? "Anyone with this link sees your weekly reports, now and in the coming weeks. They need no account, and they do not see your email, notes or messages." : "Make a link that opens this report without an account. You can switch it off at any time."}
      >
        {shareToken ? (
          <>
            <ShareLink label="Link to your report" url={siteUrl(`/report/${shareToken}`)} message="My JEE practice report on Orbit, updated every week:" />
            <button type="button" disabled={saving} onClick={() => share(false)} className="btn btn-ghost mt-4 -ml-3">Stop sharing</button>
          </>
        ) : <button type="button" disabled={saving} onClick={() => share(true)} className="btn btn-primary btn-lg w-full">{saving ? "Making the link…" : "Make a link"}</button>}
      </Modal>
    </Page>
  );
}

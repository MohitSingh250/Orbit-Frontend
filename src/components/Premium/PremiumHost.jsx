import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { setPremiumHandler } from "../../utils/premium";
import Modal from "../ui/Modal";
import { KEY } from "./key";
import WaysToPremium from "./WaysToPremium";
import "./premium.css";

/** The dialog of askPremium(): what needs Premium, and the ways to get it. Mounted once, in App. */
export default function PremiumHost() {
  const [reason, setReason] = useState(null);
  const { pathname } = useLocation();
  useEffect(() => {
    setPremiumHandler(setReason);
    return () => setPremiumHandler(null);
  }, []);
  useEffect(() => setReason(null), [pathname]);
  const close = () => setReason(null);
  return (
    <Modal open={Boolean(reason)} onClose={close} size="md" bodyClassName="p-5 sm:p-7 premium-glow" aria-label="Orbit Premium">
      {reason && (
        <>
          <div className="text-center pb-6">
            <img src={KEY.still} alt="" width="112" height="112" className="mx-auto -mt-2" />
            <h2 className="mt-1 text-[22px] leading-tight">{reason.title || "This is part of Premium"}</h2>
            {reason.text && <p className="mt-2 mx-auto max-w-[42ch] text-muted text-pretty">{reason.text}</p>}
          </div>
          <WaysToPremium onLeave={close} className="pt-5 border-t border-line-soft" />
          <button type="button" onClick={close} className="btn btn-ghost w-full mt-5">Not now</button>
        </>
      )}
    </Modal>
  );
}

import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";
import { onPushChange, pushState, turnPushOff, turnPushOn } from "../utils/push";

/** Reminders on this device: `state` is null until it is known, then one of the words of pushState. */
export default function usePush() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    const read = () => pushState(userId).then((next) => current && setState(next)).catch(() => current && setState("none"));
    read();
    const stop = onPushChange(read);
    return () => {
      current = false;
      stop();
    };
  }, [userId]);

  const turnOn = async () => {
    setBusy(true);
    try {
      if (await turnPushOn(userId)) toast.success("Reminders are on");
      else toast.error("Your browser did not allow reminders");
    } catch (err) {
      toast.error(errorMessage(err, "Reminders could not be turned on in this browser"));
    } finally {
      setBusy(false);
    }
  };
  const turnOff = async () => {
    setBusy(true);
    await turnPushOff();
    setBusy(false);
  };
  return { state, busy, turnOn, turnOff };
}

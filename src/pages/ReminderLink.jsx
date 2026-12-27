import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import api from "../api";
import AuthCard from "../components/AuthCard";
import { errorMessage } from "../utils/errors";

const WORDS = {
  confirm: { title: "Get reminders by email", text: "Contests, your streak and your revision, at the times you chose.", button: "Confirm my address", done: "Your address is confirmed. Reminders by email are on." },
  stop: { title: "Stop reminder emails", text: "You keep your account, and reminders on your devices stay as they are.", button: "Stop the emails", done: "Done. You get no more reminders by email." },
};

/** The page behind the links in reminder emails. It works without signing in, and only a click changes something. */
export default function ReminderLink() {
  const [params] = useSearchParams();
  const kind = params.has("confirm") ? "confirm" : params.has("stop") ? "stop" : null;
  const [state, setState] = useState("ready"); // ready | busy | done
  const [error, setError] = useState(null);
  if (!kind) return <Navigate to="/settings#reminders" replace />;

  const { title, text, button, done } = WORDS[kind];
  const send = async () => {
    setState("busy");
    setError(null);
    try {
      await api.post("/reminders/email", { [kind]: params.get(kind) });
      setState("done");
    } catch (err) {
      setError(errorMessage(err, "This did not work. Try again."));
      setState("ready");
    }
  };
  return (
    <AuthCard title={title} description={state === "done" ? undefined : text} error={error} notice={state === "done" && done}>
      {state !== "done" && <button onClick={send} disabled={state === "busy"} className="btn btn-primary btn-lg w-full">{state === "busy" ? "One moment…" : button}</button>}
      <p className="mt-8 text-center text-sm"><Link to="/settings#reminders" className="link">All reminder settings</Link></p>
    </AuthCard>
  );
}

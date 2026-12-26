import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import AuthCard from "../components/AuthCard";
import Field from "../components/ui/Field";
import { errorMessage } from "../utils/errors";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus({});
    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim() });
      setStatus({ notice: res.data.message || "If that email has an account, a reset link is on its way." });
    } catch (err) {
      setStatus({ error: errorMessage(err, "Could not send the reset link") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Reset your password" description="Enter your email and we send you a link to choose a new one." error={status.error} notice={status.notice}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full">{busy ? "Sending…" : "Send reset link"}</button>
      </form>
      <p className="mt-8 text-center text-sm"><Link to="/login" className="link">Back to sign in</Link></p>
    </AuthCard>
  );
}

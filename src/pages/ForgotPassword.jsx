import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import AuthCard, { authInput, authButton } from "../components/AuthCard";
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
    <AuthCard title="Reset your password" error={status.error} notice={status.notice}>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="email"
          required
          autoComplete="email"
          aria-label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={authInput}
          placeholder="Email address"
        />
        <button type="submit" disabled={busy} className={authButton}>
          {busy ? "Sending..." : "Send reset link"}
        </button>
        <Link to="/login" className="block text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          Back to sign in
        </Link>
      </form>
    </AuthCard>
  );
}

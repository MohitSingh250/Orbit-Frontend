import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api, { clearTokens } from "../api";
import AuthCard, { authInput, authButton } from "../components/AuthCard";
import { errorMessage } from "../utils/errors";
import { passwordProblem } from "../utils/account";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(token ? null : "This reset link is incomplete. Ask for a new one.");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(password) || (password !== confirm && "The two passwords do not match");
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      await api.post("/auth/reset-password", { token, password });
      clearTokens();
      navigate("/login", { replace: true, state: { notice: "Password changed. Sign in with the new one." } });
    } catch (err) {
      setError(errorMessage(err, "Could not reset the password"));
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Choose a new password" error={error}>
      {token && (
        <form onSubmit={submit} className="space-y-4">
          <input type="password" required autoComplete="new-password" aria-label="New password" placeholder="New password"
            value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
          <input type="password" required autoComplete="new-password" aria-label="Repeat new password" placeholder="Repeat new password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInput} />
          <button type="submit" disabled={busy} className={authButton}>{busy ? "Saving..." : "Save password"}</button>
        </form>
      )}
      <Link to="/forgot-password" className="block mt-4 text-center text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        Send me a new link
      </Link>
    </AuthCard>
  );
}

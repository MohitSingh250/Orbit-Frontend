import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api, { clearTokens } from "../api";
import AuthCard from "../components/AuthCard";
import Field from "../components/ui/Field";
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
        <form onSubmit={submit} className="space-y-5">
          <Field label="New password" type="password" required autoComplete="new-password" hint="8 characters or more" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Repeat new password" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full">{busy ? "Saving…" : "Save password"}</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm"><Link to="/forgot-password" className="link">Send me a new link</Link></p>
    </AuthCard>
  );
}

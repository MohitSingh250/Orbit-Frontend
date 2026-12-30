import { useContext, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import GoogleButton from "../components/GoogleButton";
import Field from "../components/ui/Field";
import PasswordField from "../components/ui/PasswordField";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function Login() {
  const { user, login, googleLogin } = useContext(AuthContext);
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (action, fallback) => {
    setErr(null);
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setErr(errorMessage(e, fallback));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() => login(email.trim(), password), "Login failed");
  };

  if (user) return <Navigate to={location.state?.from || "/problems"} replace />;

  return (
    <AuthCard
      title="Welcome back" description="Sign in to continue where you stopped." error={err} notice={location.state?.notice}
      footer={<>New to Orbit? <Link to="/signup" state={location.state} className="link">Create an account</Link></>}
    >
      {import.meta.env.VITE_GOOGLE_CLIENT_ID && <GoogleButton text="signin_with" onToken={(token) => run(() => googleLogin(token), "Google login failed")} onError={() => setErr("Google login failed")} />}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <PasswordField label="Password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aside={<Link to="/forgot-password" className="text-muted hover:text-ink">Forgot password?</Link>} />
        <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full mt-2">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </AuthCard>
  );
}

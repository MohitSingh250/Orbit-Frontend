import { useContext, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import AuthCard from "../components/AuthCard";
import Field from "../components/ui/Field";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { errorMessage } from "../utils/errors";

export default function Login() {
  const { user, login, googleLogin } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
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
    <AuthCard title="Welcome back" description="Sign in to continue where you stopped." error={err} notice={location.state?.notice}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <div className="relative">
          <Field label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Link to="/forgot-password" className="absolute right-0 top-0 text-[13px] font-medium text-muted hover:text-ink">Forgot password?</Link>
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full">{busy ? "Signing in…" : "Sign in"}</button>
      </form>

      {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <>
          <div className="flex items-center gap-4 my-6 text-[13px] text-faint before:flex-1 before:h-px before:bg-line after:flex-1 after:h-px after:bg-line">or</div>
          <div className="flex justify-center min-h-[40px]">
            <GoogleLogin
              onSuccess={(cred) => run(() => googleLogin(cred.credential), "Google login failed")}
              onError={() => setErr("Google login failed")}
              theme={theme === "dark" ? "filled_black" : "outline"}
              shape="circle"
            />
          </div>
        </>
      )}
      <p className="mt-8 text-center text-sm text-muted">New to Orbit? <Link to="/signup" state={location.state} className="link">Create an account</Link></p>
    </AuthCard>
  );
}

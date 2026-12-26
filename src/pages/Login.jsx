import React, { useState, useContext } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import AuthCard, { authInput, authButton } from "../components/AuthCard";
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
    <AuthCard title="Sign in" error={err} notice={location.state?.notice}>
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
        <input
          type="password"
          required
          autoComplete="current-password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={authInput}
          placeholder="Password"
        />
        <button type="submit" disabled={busy} className={authButton}>
          {busy ? "Signing in..." : "Sign In"}
        </button>
        <div className="flex justify-between items-center text-xs">
          <Link to="/forgot-password" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Forgot Password?</Link>
          <Link to="/signup" state={location.state} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Sign Up</Link>
        </div>
      </form>

      {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-secondary)]"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[var(--bg-secondary)] px-2 text-[var(--text-tertiary)]">or</span>
            </div>
          </div>
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={(cred) => run(() => googleLogin(cred.credential), "Google login failed")}
              onError={() => setErr("Google login failed")}
              theme={theme === "dark" ? "filled_black" : "outline"}
              shape="circle"
            />
          </div>
        </>
      )}
    </AuthCard>
  );
}

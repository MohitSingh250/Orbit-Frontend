import { useContext, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import GoogleButton from "../components/GoogleButton";
import Field from "../components/ui/Field";
import PasswordField from "../components/ui/PasswordField";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";
import { passwordProblem, usernameProblem } from "../utils/account";
import { readInvite, rememberInvite } from "../utils/invite";

const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Chandigarh", "Ladakh", "Puducherry",
];
const CLASSES = ["9th", "10th", "11th", "12th", "Dropper", "College", "Other"];
const SKILLS = ["Beginner", "Intermediate", "Advanced"];
const GOALS = ["JEE Mains", "JEE Advanced", "Olympiads"];
const INTERESTS = ["Physics", "Chemistry", "Mathematics"];
const STEPS = [
  ["Create your account", "Free, and ready in a minute."],
  ["Where are you now?", "Only the state is needed."],
  ["What are you preparing for?", "You can skip this."],
];
const toggle = (value) => (list) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

function Chips({ label, options, isOn, onPick }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-2">{options.map((option) => <button key={option} type="button" aria-pressed={isOn(option)} onClick={() => onPick(option)} className="chip">{option}</button>)}</div>
    </fieldset>
  );
}

export default function Signup() {
  const { user, signup, googleLogin } = useContext(AuthContext);
  const { state } = useLocation();
  const [params] = useSearchParams();
  const invite = params.get("ref") || readInvite();
  useEffect(() => rememberInvite(invite), [invite]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [wrong, setWrong] = useState({}); // What is wrong with a field, by its name
  const [form, setForm] = useState({ username: "", email: "", password: "", location: "", userClass: "", skillLevel: "", referral: invite, coupon: "" });
  const [learningGoals, setLearningGoals] = useState([]);
  const [interests, setInterests] = useState([]);
  const [codes, setCodes] = useState(Boolean(invite)); // The two fields for codes are open

  const set = (name, value) => {
    setForm((old) => ({ ...old, [name]: value }));
    setWrong((old) => ({ ...old, [name]: null }));
  };
  const field = (name) => ({ value: form[name], error: wrong[name], onChange: (e) => set(name, e.target.value) });

  /** Runs one request, and shows why it did not work. */
  const send = async (action, fallback) => {
    setErr(null);
    setLoading(true);
    try {
      await action();
    } catch (error) {
      setErr(errorMessage(error, fallback));
    } finally {
      setLoading(false);
    }
  };

  const go = (to) => {
    setErr(null);
    setStep(to);
  };

  const submit = (e) => {
    e.preventDefault();
    const { username, email, password, location, userClass, skillLevel, referral, coupon } = form;
    const problems = step === 1
      ? { username: usernameProblem(username.trim()), email: email.trim() ? null : "Enter your email address", password: passwordProblem(password) }
      : step === 2 ? { location: location ? null : "Your state is missing" } : {};
    setWrong(problems);
    const first = Object.keys(problems).find((name) => problems[name]);
    if (first) return e.target.elements[first].focus();
    if (step < STEPS.length) return go(step + 1);
    return send(
      () => signup(username.trim(), email.trim(), password, { location, class: userClass, skillLevel, learningGoals, interests, referral: referral.trim(), coupon: coupon.trim() }),
      "Signup failed",
    );
  };

  if (user) return <Navigate to={state?.from || "/problems"} replace />;

  const [title, description] = STEPS[step - 1];
  return (
    <AuthCard
      title={title} description={description} error={err} step={[step, STEPS.length]}
      notice={invite && step === 1 && !err ? "A friend invited you. Solve 10 problems, and you both get 7 days of Premium." : null}
      footer={<>Already have an account? <Link to="/login" state={state} className="link">Sign in</Link></>}
    >
      {step === 1 && import.meta.env.VITE_GOOGLE_CLIENT_ID && <GoogleButton text="signup_with" onToken={(token) => send(() => googleLogin(token), "Google login failed")} onError={() => setErr("Google login failed")} />}
      <form onSubmit={submit}>
        <div key={step} className={`animate-fade ${step === 1 ? "space-y-4" : "space-y-5"}`}>
          {step === 1 && (
            <>
              <Field label="Username" name="username" autoComplete="username" {...field("username")} />
              <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" {...field("email")} />
              <PasswordField label="Password" name="password" autoComplete="new-password" placeholder="8 characters or more" {...field("password")} />
            </>
          )}
          {step === 2 && (
            <>
              <Field label="State" name="location" as="select" {...field("location")}>
                <option value="" disabled>Choose your state</option>
                {STATES.map((name) => <option key={name} value={name}>{name}</option>)}
              </Field>
              <Chips label="Class" options={CLASSES} isOn={(c) => form.userClass === c} onPick={(c) => set("userClass", c)} />
              <Chips label="Level" options={SKILLS} isOn={(s) => form.skillLevel === s.toLowerCase()} onPick={(s) => set("skillLevel", s.toLowerCase())} />
            </>
          )}
          {step === 3 && (
            <>
              <Chips label="Goals" options={GOALS} isOn={(g) => learningGoals.includes(g)} onPick={(g) => setLearningGoals(toggle(g))} />
              <Chips label="Subjects" options={INTERESTS} isOn={(i) => interests.includes(i)} onPick={(i) => setInterests(toggle(i))} />
              {codes ? (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Invite code" {...field("referral")} />
                  <Field label="Coupon code" {...field("coupon")} />
                </div>
              ) : <button type="button" onClick={() => setCodes(true)} className="link text-sm">I have a code</button>}
            </>
          )}
        </div>
        <div className="mt-6 flex gap-2">
          {step > 1 && <button type="button" onClick={() => go(step - 1)} className="btn btn-secondary btn-lg">Back</button>}
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg flex-1">{loading ? "Creating your account…" : step === STEPS.length ? "Create account" : "Continue"}</button>
        </div>
      </form>
    </AuthCard>
  );
}

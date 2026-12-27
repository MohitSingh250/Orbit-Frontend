import { useContext, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import AuthCard from "../components/AuthCard";
import Field from "../components/ui/Field";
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
const SKILLS = [["beginner", "Beginner", "Just starting out"], ["intermediate", "Intermediate", "I know the basics"], ["advanced", "Advanced", "Looking for a challenge"]];
const GOALS = ["JEE Mains", "JEE Advanced", "NEET", "Boards", "Olympiads"];
const INTERESTS = ["Physics", "Chemistry", "Mathematics", "Biology"];
const STEPS = [
  ["Create your account", "It is free, and your progress is saved from the first problem."],
  ["Where are you now?", "This helps us know our students. You can skip it."],
  ["What do you enjoy?", "Last step."],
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
  const { user, signup } = useContext(AuthContext);
  const { state } = useLocation();
  const [params] = useSearchParams();
  const invite = params.get("ref") || readInvite();
  useEffect(() => rememberInvite(invite), [invite]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  // Step 1: Basic Info
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("");

  // Step 2: Academic Info
  const [userClass, setUserClass] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [learningGoals, setLearningGoals] = useState([]);

  // Step 3: Interests & Referrals
  const [interests, setInterests] = useState([]);
  const [referral, setReferral] = useState(invite);
  const [coupon, setCoupon] = useState("");

  const nextStep = () => {
    if (step === 1) {
      const problem =
        (!username || !email || !password || !location) ? "Please fill all basic details"
        : usernameProblem(username.trim()) || passwordProblem(password);
      if (problem) return setErr(problem);
    }
    setErr(null);
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setErr(null);
    setStep(prev => prev - 1);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (step < 3) {
      nextStep();
      return;
    }
    
    setErr(null);

    try {
      setLoading(true);
      const onboardingData = {
        location,
        class: userClass,
        skillLevel,
        learningGoals,
        interests,
        referral: referral.trim(),
        coupon: coupon.trim()
      };
      await signup(username.trim(), email.trim(), password, onboardingData);
    } catch (error) {
      setErr(errorMessage(error, "Signup failed"));
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to={state?.from || "/problems"} replace />;

  const [title, description] = STEPS[step - 1];

  return (
    <AuthCard title={title} description={description} error={err} notice={invite && step === 1 && !err ? "A friend invited you. Solve 10 problems, and you both get 7 days of Premium." : null}>
      <ol className="flex items-center gap-2 mb-7" aria-label={`Step ${step} of ${STEPS.length}`}>
        {STEPS.map(([name], index) => {
          const number = index + 1;
          const look = number < step ? "!bg-success !border-success !text-canvas" : number === step ? "!bg-brand !border-brand !text-brand-ink" : "";
          return (
            <li key={name} className="flex items-center gap-2" aria-hidden="true">
              {index > 0 && <span className={`w-8 h-px ${number <= step ? "bg-ink" : "bg-line"}`} />}
              <span className={`bubble ${look}`}>{number < step ? <Check size={15} strokeWidth={3} /> : number}</span>
            </li>
          );
        })}
      </ol>

      <form onSubmit={submit}>
        <div key={step} className="animate-fade space-y-5">
          {step === 1 && (
            <>
              <Field label="Username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} hint="Letters, numbers, dot, dash or underscore" />
              <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <Field label="Password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint="8 characters or more" />
              <Field label="State" as="select" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="" disabled>Choose your state</option>
                {STATES.map((name) => <option key={name} value={name}>{name}</option>)}
              </Field>
            </>
          )}
          {step === 2 && (
            <>
              <Chips label="Class" options={CLASSES} isOn={(c) => userClass === c} onPick={setUserClass} />
              <fieldset>
                <legend className="label">Level</legend>
                <div className="space-y-2">
                  {SKILLS.map(([id, label, text]) => (
                    <label key={id} className="option !py-2.5" data-state={skillLevel === id ? "chosen" : undefined}>
                      <input type="radio" name="skill" checked={skillLevel === id} onChange={() => setSkillLevel(id)} className="sr-only" />
                      <span className="bubble !w-6 !h-6">{skillLevel === id && <Check size={14} strokeWidth={3} />}</span>
                      <span><span className="block text-sm font-semibold">{label}</span><span className="block text-[13px] text-muted">{text}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Chips label="Goals" options={GOALS} isOn={(g) => learningGoals.includes(g)} onPick={(g) => setLearningGoals(toggle(g))} />
            </>
          )}
          {step === 3 && (
            <>
              <Chips label="Subjects" options={INTERESTS} isOn={(i) => interests.includes(i)} onPick={(i) => setInterests(toggle(i))} />
              <Field label="Invite code (optional)" hint="From a friend who is on Orbit" value={referral} onChange={(e) => setReferral(e.target.value)} />
              <Field label="Coupon code (optional)" hint="Gives you OrbitCoins" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            </>
          )}
        </div>

        <div className="mt-8 flex gap-2">
          {step > 1 && <button type="button" onClick={prevStep} className="btn btn-secondary btn-lg">Back</button>}
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg flex-1">
            {loading ? "Creating your account…" : step === 3 ? "Create account" : <>Continue <ArrowRight size={18} /></>}
          </button>
        </div>
      </form>
      <p className="mt-8 text-center text-sm text-muted">Already have an account? <Link to="/login" state={state} className="link">Sign in</Link></p>
    </AuthCard>
  );
}

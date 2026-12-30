import "./auth.css";

/** The frame of the sign-in pages: one card in the middle. `step` is [number, of how many], and `footer` is the line at the bottom of the card. */
export default function AuthCard({ title, description, error, notice, step, footer, children }) {
  return (
    <main className="auth animate-page">
      <div className="auth-card">
        {step && <div role="img" aria-label={`Step ${step[0]} of ${step[1]}`} className="auth-steps">{Array.from({ length: step[1] }, (_, i) => <i key={i} data-on={i < step[0] || undefined} />)}</div>}
        <h1>{title}</h1>
        {description && <p className="auth-text">{description}</p>}
        <div className="mt-6">
          {error && <div role="alert" className="notice notice-error animate-pop mb-5">{error}</div>}
          {notice && <div role="status" className="notice notice-success animate-pop mb-5">{notice}</div>}
          {children}
        </div>
        {footer && <p className="auth-foot">{footer}</p>}
      </div>
    </main>
  );
}

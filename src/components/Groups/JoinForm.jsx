import { useState } from "react";
import { useNavigate } from "react-router-dom";

/** Opens the invitation behind a link or a code. */
export default function JoinForm() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const join = (e) => {
    e.preventDefault();
    // People paste the whole link as often as the code.
    const typed = code.trim().split(/[?#]/)[0].split("/").filter(Boolean).pop();
    if (typed) navigate(`/join/${encodeURIComponent(typed)}`);
  };
  return (
    <form onSubmit={join} className="gr-join">
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Link or code from a friend" aria-label="Link or code from a friend" autoComplete="off" className="input" />
      <button disabled={!code.trim()} className="btn btn-secondary">Join</button>
    </form>
  );
}

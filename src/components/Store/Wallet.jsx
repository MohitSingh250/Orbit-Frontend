import { Link } from "react-router-dom";
import { artOf } from "../../utils/store";
import Coins from "../ui/Coins";
import OrbitRing from "../ui/OrbitRing";

/** The coins of the student, the next item they will reach, and the place for a code. */
export default function Wallet({ user, balance, goal, onEarn, onOpen, code, onCode, onSendCode, sendingCode }) {
  return (
    <section aria-label="Your coins" className="card flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{user ? "Your coins" : "OrbitCoins"}</p>
          {user && <Link to="/points" title="Your coins" className="mt-0.5 inline-block"><Coins amount={balance} size={28} className="gap-2.5 text-[34px] leading-tight !font-bold tracking-tight" /></Link>}
        </div>
        {user && <button type="button" onClick={onEarn} className="btn btn-primary btn-sm">Earn more</button>}
      </div>
      {!user && <><p className="mt-1 text-xl font-semibold leading-snug text-balance">You earn them with problems, missions and contests.</p><Link to="/signup" className="btn btn-primary mt-5 self-start">Create free account</Link></>}

      {goal && (
        <button type="button" onClick={onOpen} className="group mt-5 pt-5 border-t border-line-soft flex items-center gap-4 text-left">
          <OrbitRing value={balance / goal.price} size={92} stroke={4.5} color="var(--color-medium)" label={`${balance} of ${goal.price} coins`}>
            <span data-tone={artOf(goal).tone} className="tone block w-[68px] h-[68px] rounded-full overflow-hidden"><img src={artOf(goal).still} alt="" className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110" /></span>
          </OrbitRing>
          <span className="min-w-0">
            <span className="block text-[13px] text-muted">Next in reach</span>
            <span className="block font-semibold leading-snug">{goal.name}</span>
            <span className="mt-0.5 block text-[13px] text-faint">{(goal.price - balance).toLocaleString("en-IN")} coins to go</span>
          </span>
        </button>
      )}

      <form onSubmit={onSendCode} className="mt-auto pt-5">
        <label htmlFor="store-code" className="text-sm font-medium">Have a code?</label>
        <div className="mt-2 flex gap-2">
          <input id="store-code" type="text" autoComplete="off" placeholder="Code" value={code} onChange={(e) => onCode(e.target.value)} required className="input min-w-0" />
          <button disabled={sendingCode} className="btn btn-secondary">{sendingCode ? "Checking…" : "Use code"}</button>
        </div>
      </form>
    </section>
  );
}

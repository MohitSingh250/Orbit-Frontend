import { coinSum } from "../../utils/coins";
import Coins from "./Coins";

/** The coins that something brought, and what they are for. Nothing when there were none. */
export default function Earned({ coins, className = "" }) {
  if (!coins?.length) return null;
  return (
    <span className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-normal text-muted ${className}`}>
      <Coins amount={coinSum(coins)} sign="+" size={15} spin className="text-ink" /> {coins.map((c) => c.description).join(", ")}
    </span>
  );
}

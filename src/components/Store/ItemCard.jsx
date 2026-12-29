import { Check } from "lucide-react";
import Bar from "../ui/Bar";
import Coins from "../ui/Coins";
import TurnPicture from "../ui/TurnPicture";

/** An item of the store. Its picture turns with the mouse. `balance` is null for visitors. */
export default function ItemCard({ item, balance, onOpen }) {
  const missing = item.price - balance;
  return (
    <button type="button" onClick={onOpen} className="group card card-link overflow-hidden flex flex-col text-left">
      <TurnPicture item={item} className="w-full aspect-square">
        {item.isNew && <span className="store-new">New</span>}
      </TurnPicture>
      <span className="flex-1 flex flex-col w-full p-3.5 sm:p-4">
        <span className="font-semibold leading-snug text-[15px] text-pretty">{item.name}</span>
        <Coins amount={item.price} from={item.price} size={16} className="mt-1.5 text-sm text-muted" />
        {balance !== null && (missing <= 0
          ? <span className="mt-auto pt-3 flex items-center gap-1.5 text-[13px] font-medium text-success"><Check size={14} strokeWidth={3} className="shrink-0" /> Enough coins</span>
          : (
            <span className="mt-auto pt-3 block">
              <Bar value={balance / item.price} color="var(--color-medium)" label={`${balance} of ${item.price} coins`} />
              <span className="mt-1.5 block text-[13px] text-faint">{missing.toLocaleString("en-IN")} more to go</span>
            </span>
          ))}
      </span>
    </button>
  );
}

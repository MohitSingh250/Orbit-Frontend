import { Link } from "react-router-dom";
import { Download, Truck, Zap } from "lucide-react";
import Bar from "../ui/Bar";
import Coins from "../ui/Coins";
import Modal from "../ui/Modal";
import TurnPicture from "../ui/TurnPicture";

const DELIVERY = {
  ship: [Truck, "Posted to your address after an admin confirms the order."],
  digital: [Download, "The download link appears on your Orders page after an admin confirms the order."],
  instant: [Zap, "Ready to use right away."],
};

/** What the coins of the student are before and after. */
function Sum({ price, balance }) {
  const left = balance - price;
  return (
    <div className="mt-5 rounded-xl border border-line p-4 text-sm">
      <p className="flex justify-between gap-3"><span className="text-muted">Your coins</span><Coins amount={balance} from={balance} size={15} /></p>
      <p className="mt-2 flex justify-between gap-3"><span className="text-muted">{left < 0 ? "Still missing" : "Left after this"}</span><Coins amount={Math.abs(left)} from={Math.abs(left)} size={15} /></p>
      {left < 0 && <div className="mt-3.5"><Bar value={balance / price} color="var(--color-medium)" label={`${balance} of ${price} coins`} /></div>}
    </div>
  );
}

/** One item with everything about it, and the way to get it. */
export default function ItemDialog({ item, user, balance, shipping, onShipping, redeeming, onRedeem, onClose }) {
  const missing = item ? item.price - balance : 0;
  const short = user && missing > 0;
  const [Icon, delivery] = DELIVERY[item?.delivery] || DELIVERY.ship;
  const field = (name) => ({ value: shipping[name], onChange: (e) => onShipping({ ...shipping, [name]: e.target.value }), className: "input", required: true });

  return (
    <Modal
      open={Boolean(item)} onClose={onClose} title={item?.name} description={item?.category} size="lg" bodyClassName="p-4 sm:p-6"
      footer={item && (
        <>
          <Coins amount={item.price} size={22} className="mr-auto text-lg" />
          {short
            ? <Link to="/earn" className="btn btn-secondary">You need {missing.toLocaleString("en-IN")} more. Earn coins</Link>
            : <button type="submit" form="redeem-form" disabled={redeeming} className="btn btn-primary">{redeeming ? "Redeeming…" : "Redeem"}</button>}
        </>
      )}
    >
      {item && (
        <div className="grid gap-5 sm:gap-7 sm:grid-cols-[320px_minmax(0,1fr)] items-start">
          <TurnPicture key={item.id} item={item} drag className="w-full aspect-square max-sm:aspect-[6/5] rounded-xl" />
          <form id="redeem-form" onSubmit={onRedeem}>
            <p className="text-pretty">{item.description}</p>
            <p className="mt-4 flex gap-2.5 text-sm text-muted"><Icon size={17} aria-hidden="true" className="shrink-0 mt-0.5 text-brand-text" /> {delivery}</p>
            {user && <Sum price={item.price} balance={balance} />}
            {item.delivery === "ship" && !short && (
              <div className="mt-5 grid gap-2.5">
                <input maxLength={100} autoComplete="name" aria-label="Full name" placeholder="Full name" {...field("name")} />
                <input type="tel" maxLength={20} autoComplete="tel" aria-label="Phone number" placeholder="Phone number" {...field("phone")} />
                <textarea minLength={10} maxLength={500} rows={3} autoComplete="street-address" aria-label="Delivery address" placeholder="Full address with PIN code" {...field("address")} className="input resize-none" />
              </div>
            )}
          </form>
        </div>
      )}
    </Modal>
  );
}

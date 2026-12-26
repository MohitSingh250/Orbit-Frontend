import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gift, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Missions from "../components/Missions";
import Coins from "../components/ui/Coins";
import Modal from "../components/ui/Modal";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";

const TABS = [["redeem", "Spend coins", ShoppingBag], ["earn", "Earn coins", Gift]];
const DELIVERY_TEXT = {
  ship: "Posted to your address after an admin confirms the order.",
  digital: "The download link appears on your Orders page after an admin confirms the order.",
  instant: "Ready to use right away.",
};
const EMPTY_SHIPPING = { name: "", phone: "", address: "" };

export default function Store() {
  const { user, refreshUser } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [shipping, setShipping] = useState(EMPTY_SHIPPING);
  const [redeeming, setRedeeming] = useState(false);
  const [code, setCode] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTab, setActiveTab] = useState("redeem"); // "redeem" | "earn"

  useEffect(() => {
    api.get("/store/items")
      .then((res) => setItems(res.data.items))
      .catch((err) => setError(errorMessage(err, "Could not load the store")));
  }, []);

  const categories = ["All", ...new Set((items || []).map((item) => item.category))];
  const filteredItems = (items || []).filter((item) => activeCategory === "All" || item.category === activeCategory);
  const balance = user?.orbitCoins || 0;
  const missing = selectedItem ? selectedItem.price - balance : 0;

  const handleRedeem = async (e) => {
    e.preventDefault();
    if (!requireLogin("Sign in to redeem items")) return;
    setRedeeming(true);
    try {
      const { data } = await api.post("/store/redeem", {
        itemId: selectedItem.id,
        ...(selectedItem.delivery === "ship" ? { shipping } : {}),
      });
      toast.success(data.message);
      setSelectedItem(null);
      setShipping(EMPTY_SHIPPING);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not redeem this item"));
    } finally {
      setRedeeming(false);
    }
  };

  const handleCode = async (e) => {
    e.preventDefault();
    if (!requireLogin("Sign in to use a code")) return;
    setSendingCode(true);
    try {
      const { data } = await api.post("/store/redeem-code", { code: code.trim() });
      toast.success(data.message);
      setCode("");
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not use this code"));
    } finally {
      setSendingCode(false);
    }
  };

  /** Beside the price: can the student pay it? Guests see the kind of item instead. */
  const affordable = ({ price, category }) => {
    if (!user) return <span className="text-[13px] text-faint">{category}</span>;
    if (price <= balance) return <span className="text-[13px] font-medium text-success">You have enough</span>;
    return <span className="text-[13px] text-faint">{(price - balance).toLocaleString("en-IN")} to go</span>;
  };

  const shippingField = (name) => ({ value: shipping[name], onChange: (e) => setShipping({ ...shipping, [name]: e.target.value }), className: "input", required: true });

  return (
    <Page
      title="Store" description="Spend the OrbitCoins you earn on study material and Orbit items."
      actions={(
        <>
          {user && <Link to="/points" title="Your coins" className="btn btn-secondary"><Coins amount={balance} /></Link>}
          <Link to="/premium" className="btn btn-secondary">Orbit Premium</Link>
        </>
      )}
    >
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} label="Store" className="-mx-3 mb-6" />

      {activeTab === "earn" ? <Missions /> : (
        <div className="animate-fade">
          {categories.length > 2 && (
            <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar scroll-fade -mx-4 px-4 sm:mx-0 sm:px-0">
              {categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className="chip">{category}</button>)}
            </div>
          )}
          {error && <EmptyState compact title="Store unavailable" text={error} />}
          {!items && !error && <CardsSkeleton height="h-[230px] sm:h-[300px]" className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-3" />}
          <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelectedItem(item)} className="card card-link overflow-hidden flex flex-col text-left">
                <span className="block w-full aspect-[16/10] bg-fill p-4"><img src={item.image} alt="" loading="lazy" className="w-full h-full object-contain" /></span>
                <span className="flex-1 flex flex-col w-full p-3.5 sm:p-5">
                  <span className="font-semibold leading-snug max-sm:text-sm max-sm:mb-3">{item.name}</span>
                  <span className="hidden sm:[display:-webkit-box] mt-1 mb-4 text-sm text-muted line-clamp-2">{item.description}</span>
                  <span className="mt-auto flex max-sm:flex-col sm:items-center justify-between gap-x-3 gap-y-1"><Coins amount={item.price} />{affordable(item)}</span>
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleCode} className="card mt-10 p-5 sm:p-6 flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex-1 min-w-[220px]">
              <h2 className="text-lg">Have a code?</h2>
              <p className="text-sm text-muted">Enter it to get your coins or item.</p>
            </div>
            <div className="flex w-full sm:w-auto gap-2">
              <input type="text" placeholder="Code" aria-label="Redeem code" value={code} onChange={(e) => setCode(e.target.value)} required className="input sm:!w-60" />
              <button disabled={sendingCode} className="btn btn-secondary">{sendingCode ? "Checking…" : "Use code"}</button>
            </div>
          </form>
        </div>
      )}

      <Modal
        open={Boolean(selectedItem)} onClose={() => setSelectedItem(null)} title={selectedItem?.name} description={selectedItem?.category}
        footer={selectedItem && (
          <>
            <Coins amount={selectedItem.price} size={22} className="mr-auto text-lg" />
            {user && missing > 0 ? (
              <Link to="/earn" className="btn btn-secondary">You need {missing.toLocaleString("en-IN")} more. Earn coins</Link>
            ) : (
              <button type="submit" form="redeem-form" disabled={redeeming} className="btn btn-primary">{redeeming ? "Redeeming…" : "Redeem"}</button>
            )}
          </>
        )}
      >
        {selectedItem && (
          <form id="redeem-form" onSubmit={handleRedeem}>
            <div className="rounded-xl bg-fill h-52 p-4"><img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-contain" /></div>
            <p className="mt-5 text-muted">{selectedItem.description}</p>
            <p className="mt-2 text-sm text-faint">{DELIVERY_TEXT[selectedItem.delivery]}</p>
            {selectedItem.delivery === "ship" && !(user && missing > 0) && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <input maxLength={100} autoComplete="name" aria-label="Full name" placeholder="Full name" {...shippingField("name")} />
                <input type="tel" maxLength={20} autoComplete="tel" aria-label="Phone number" placeholder="Phone number" {...shippingField("phone")} />
                <textarea minLength={10} maxLength={500} rows={3} autoComplete="street-address" aria-label="Delivery address" placeholder="Full address with PIN code" {...shippingField("address")} className="input sm:col-span-2 resize-none" />
              </div>
            )}
          </form>
        )}
      </Modal>
    </Page>
  );
}

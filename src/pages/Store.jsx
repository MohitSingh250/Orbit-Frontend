import { useContext, useEffect, useState } from "react";
import { Gift, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Missions from "../components/Missions";
import ItemCard from "../components/Store/ItemCard";
import ItemDialog from "../components/Store/ItemDialog";
import StoreStage from "../components/Store/StoreStage";
import Wallet from "../components/Store/Wallet";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import { AuthContext } from "../context/AuthContext";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";

const TABS = [["redeem", "Spend coins", ShoppingBag], ["earn", "Earn coins", Gift]];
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
  const [inReach, setInReach] = useState(false);
  const [activeTab, setActiveTab] = useState("redeem"); // "redeem" | "earn"

  useEffect(() => {
    api.get("/store/items")
      .then((res) => {
        setItems(res.data.items);
        const wanted = new URLSearchParams(window.location.search).get("item"); // A link can lead to one item
        if (wanted) setSelectedItem(res.data.items.find((item) => String(item.id) === wanted) || null);
      })
      .catch((err) => setError(errorMessage(err, "Could not load the store")));
  }, []);

  const categories = ["All", ...new Set((items || []).map((item) => item.category))];
  const balance = user?.orbitCoins || 0;
  const filteredItems = (items || []).filter((item) => (activeCategory === "All" || item.category === activeCategory) && (!inReach || item.price <= balance));
  const goal = user && (items || []).filter((item) => item.price > balance).sort((a, b) => a.price - b.price)[0];
  // On the orbit: what is new, then the dearest items, seven at most
  const shown = [...(items || [])].sort((a, b) => Boolean(b.isNew) - Boolean(a.isNew) || b.price - a.price).slice(0, 7);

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

  return (
    <Page title="Store" description="Spend the OrbitCoins you earn on study material and Orbit items.">
      <div className="mb-7 grid gap-4 desk:grid-cols-[minmax(0,1fr)_340px]">
        {shown.length > 0 ? <StoreStage items={shown} onOpen={setSelectedItem} /> : <div className={`h-[400px] rounded-card ${error ? "card" : "skeleton"}`} />}
        <Wallet user={user} balance={balance} goal={goal} onEarn={() => setActiveTab("earn")} onOpen={() => setSelectedItem(goal)} code={code} onCode={setCode} onSendCode={handleCode} sendingCode={sendingCode} />
      </div>
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} label="Store" className="-mx-3 mb-5" />

      {activeTab === "earn" ? <Missions /> : (
        <div className="animate-fade">
          {categories.length > 2 && (
            <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              {categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className="chip">{category}</button>)}
              {user && <button type="button" onClick={() => setInReach(!inReach)} aria-pressed={inReach} className="chip sm:ml-auto">I can afford</button>}
            </div>
          )}
          {error && <EmptyState compact title="Store unavailable" text={error} />}
          {!items && !error && <CardsSkeleton cards={8} className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 desk:grid-cols-4" height="h-[340px]" />}
          {items && filteredItems.length === 0 && (
            <EmptyState compact title="Nothing here for your coins yet" text="Complete a few missions and look again."><button type="button" onClick={() => setActiveTab("earn")} className="btn btn-secondary">Earn coins</button></EmptyState>
          )}
          <div key={`${activeCategory} ${inReach}`} className="stagger grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 desk:grid-cols-4">
            {filteredItems.map((item) => <ItemCard key={item.id} item={item} balance={user ? balance : null} onOpen={() => setSelectedItem(item)} />)}
          </div>
        </div>
      )}

      <ItemDialog item={selectedItem} user={user} balance={balance} shipping={shipping} onShipping={setShipping} redeeming={redeeming} onRedeem={handleRedeem} onClose={() => setSelectedItem(null)} />
    </Page>
  );
}

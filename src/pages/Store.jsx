import React, { useContext, useEffect, useState } from 'react';
import { ShoppingBag, Star, X, Plus, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import Missions from '../components/Missions';
import Spinner from '../components/Spinner';
import { AuthContext } from '../context/AuthContext';
import useLoginGuard from '../hooks/useLoginGuard';
import { errorMessage } from '../utils/errors';

const DELIVERY_TEXT = {
  ship: 'Posted to your address after an admin confirms the order.',
  digital: 'The download link appears on your Orders page after an admin confirms the order.',
  instant: 'Ready to use right away.',
};

const EMPTY_SHIPPING = { name: '', phone: '', address: '' };
const inputClass =
  'w-full px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-primary)] text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--brand-orange)]';

export default function Store() {
  const { user, refreshUser } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [shipping, setShipping] = useState(EMPTY_SHIPPING);
  const [redeeming, setRedeeming] = useState(false);
  const [code, setCode] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('redeem'); // 'redeem' | 'earn'

  useEffect(() => {
    api.get('/store/items')
      .then((res) => setItems(res.data.items))
      .catch((err) => setError(errorMessage(err, 'Could not load the store')));
  }, []);

  const categories = ['All', ...new Set((items || []).map((item) => item.category))];
  const filteredItems = (items || []).filter((item) => activeCategory === 'All' || item.category === activeCategory);
  const balance = user?.orbitCoins || 0;
  const missing = selectedItem ? selectedItem.price - balance : 0;

  const handleRedeem = async (e) => {
    e.preventDefault();
    if (!requireLogin('Sign in to redeem items')) return;
    setRedeeming(true);
    try {
      const { data } = await api.post('/store/redeem', {
        itemId: selectedItem.id,
        ...(selectedItem.delivery === 'ship' ? { shipping } : {}),
      });
      toast.success(data.message);
      setSelectedItem(null);
      setShipping(EMPTY_SHIPPING);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not redeem this item'));
    } finally {
      setRedeeming(false);
    }
  };

  const handleCode = async (e) => {
    e.preventDefault();
    if (!requireLogin('Sign in to use a code')) return;
    setSendingCode(true);
    try {
      const { data } = await api.post('/store/redeem-code', { code: code.trim() });
      toast.success(data.message);
      setCode('');
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not use this code'));
    } finally {
      setSendingCode(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-20">
      {/* Hero Section */}
      <div className="relative pt-24 pb-20 px-6 overflow-hidden bg-[var(--bg-primary)] border-b border-[var(--border-primary)]/50">
        <style>{`
          :root[data-theme="dark"] .store-hero-gradient {
            background: linear-gradient(to bottom, #282828, var(--bg-primary));
          }
        `}</style>
        <div className="absolute inset-0 store-hero-gradient opacity-100 dark:opacity-100"></div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center mb-8"
          >
            <div className="relative w-32 h-32 md:w-40 md:h-40">
               <div className="absolute inset-0 bg-[var(--brand-orange)]/10 blur-3xl rounded-full dark:bg-[var(--brand-orange)]/20"></div>
               <img 
                 src="/orbit.png" 
                 alt="Orbit Logo" 
                 className="relative w-full h-full object-contain brightness-110 dark:brightness-110"
               />
            </div>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 text-[var(--text-primary)]"
          >
            Orbit <span className="font-light text-[var(--text-secondary)]">Store</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[var(--text-tertiary)] text-sm md:text-base mb-12 max-w-xl mx-auto"
          >
            Spend the OrbitCoins you earn on Orbit items and study material.
            {user && <span className="block mt-2 text-[var(--text-primary)] font-semibold">Your balance: {balance.toLocaleString()} coins</span>}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
          >
            <button 
              onClick={() => setActiveTab('redeem')}
              className={`w-full sm:w-auto px-10 py-3.5 rounded-full font-bold text-base transition-all flex items-center justify-center gap-3 shadow-lg ${
                activeTab === 'redeem' 
                  ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] scale-105' 
                  : 'bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              <Trophy size={20} className={activeTab === 'redeem' ? "text-[var(--brand-orange)] fill-[var(--brand-orange)]" : "text-[var(--text-tertiary)]"} />
              Redeem
            </button>
            <button 
              onClick={() => setActiveTab('earn')}
              className={`w-full sm:w-auto px-10 py-3.5 rounded-full font-bold text-base transition-all flex items-center justify-center gap-3 shadow-lg ${
                activeTab === 'earn' 
                  ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] scale-105' 
                  : 'bg-[var(--bg-secondary)] border border-dashed border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              <Plus size={20} className={activeTab === 'earn' ? "text-[var(--brand-orange)]" : "text-[var(--text-tertiary)]"} />
              Earn <span className="text-[var(--brand-orange)]">OrbitCoin</span>
            </button>
            <button 
              onClick={() => navigate('/premium')}
              className="w-full sm:w-auto px-10 py-3.5 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] font-bold text-base hover:bg-[var(--bg-tertiary)] transition-all flex items-center justify-center gap-3 shadow-lg"
            >
              <Star size={20} className="text-[var(--text-tertiary)]" />
              Premium
            </button>
          </motion.div>
        </div>
      </div>

      {activeTab === 'redeem' ? (
        <>
          {/* Categories */}
          <div className="max-w-6xl mx-auto px-6 mt-12">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`
                    px-6 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all
                    ${activeCategory === cat 
                      ? 'bg-[#F7D49E] text-black shadow-lg' 
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-primary)] hover:border-[#F7D49E]/50'}
                  `}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Items Grid */}
          <div className="max-w-6xl mx-auto px-6 mt-12">
            {error && <p role="alert" className="text-center text-[var(--color-error)] py-10">{error}</p>}
            {!items && !error && <Spinner className="py-20" />}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group bg-[var(--bg-secondary)] rounded-[2.5rem] overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 border border-[var(--border-primary)] flex flex-col"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-primary)] p-4 flex items-center justify-center">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                    />
                    
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex-grow">
                      <h3 className="text-base font-medium text-[var(--text-primary)] mb-1">{item.name}</h3>
                      <p className="text-[var(--text-tertiary)] text-[10px] uppercase tracking-wider mb-4">
                        {item.category}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <p className="text-[var(--text-tertiary)] text-[10px] max-w-[150px] leading-tight">
                        {item.description.split('.')[0]}.
                      </p>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F7D49E] rounded-lg shadow-sm">
                        <span className="text-sm font-bold text-black">
                          {item.price.toLocaleString()}
                        </span>
                        <div className="w-4 h-4 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 border border-yellow-600 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-yellow-200/50"></div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="mt-5 w-full py-2.5 rounded-xl border border-[var(--border-primary)] text-sm font-semibold hover:border-[var(--brand-orange)] transition-colors"
                    >
                      View and redeem
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Redeem With Code Section */}
          <div className="max-w-4xl mx-auto px-6 mt-32 mb-20 text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-8 tracking-tight">Redeem With Code</h3>
            <form onSubmit={handleCode} className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-0 max-w-lg mx-auto group">
              <input 
                type="text" 
                placeholder="Enter Redeem Code"
                aria-label="Redeem code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full sm:w-80 px-8 py-4 rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-sm focus:outline-none focus:border-[#F7D49E] focus:ring-4 focus:ring-[#F7D49E]/10 transition-all text-[var(--text-primary)] placeholder-[var(--text-tertiary)]"
              />
              <button disabled={sendingCode} className="w-full sm:w-auto px-12 py-4 bg-[#F7D49E] text-black font-black text-sm rounded-b-2xl sm:rounded-r-2xl sm:rounded-bl-none hover:bg-[#f5c985] transition-all shadow-xl shadow-orange-500/10 active:scale-95 disabled:opacity-60">
                {sendingCode ? 'Checking...' : 'Redeem'}
              </button>
            </form>
          </div>
        </>
      ) : (
        <Missions />
      )}

      {/* Item Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-[var(--bg-secondary)] rounded-[2.5rem] border border-[var(--border-primary)] max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col md:flex-row"
            >
              <button 
                onClick={() => setSelectedItem(null)}
                aria-label="Close"
                className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-black/20 text-[var(--text-primary)] flex items-center justify-center hover:bg-black/40 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-[var(--bg-tertiary)]">
                <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" />
              </div>

              <form className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center" onSubmit={handleRedeem}>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7D49E]/10 text-[#F7D49E] text-[10px] font-bold uppercase tracking-widest mb-6 w-fit">
                  {selectedItem.category}
                </div>
                <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tighter text-[var(--text-primary)]">{selectedItem.name}</h2>
                <p className="text-[var(--text-secondary)] text-sm md:text-base font-light leading-relaxed mb-8">
                  {selectedItem.description}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] mb-6">{DELIVERY_TEXT[selectedItem.delivery]}</p>
                
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center gap-2 px-4 py-2 bg-[#F7D49E] rounded-2xl shadow-lg">
                    <span className="text-3xl font-black text-black">
                      {selectedItem.price.toLocaleString()}
                    </span>
                    <div className="w-6 h-6 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 border border-yellow-600 flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-yellow-200/50"></div>
                    </div>
                  </div>
                </div>

                {selectedItem.delivery === 'ship' && (
                  <div className="space-y-3 mb-6">
                    <input required maxLength={100} autoComplete="name" aria-label="Full name" placeholder="Full name" value={shipping.name}
                      onChange={(e) => setShipping({ ...shipping, name: e.target.value })} className={inputClass} />
                    <input required type="tel" maxLength={20} autoComplete="tel" aria-label="Phone number" placeholder="Phone number" value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} className={inputClass} />
                    <textarea required minLength={10} maxLength={500} rows={3} autoComplete="street-address" aria-label="Delivery address" placeholder="Full address with PIN code" value={shipping.address}
                      onChange={(e) => setShipping({ ...shipping, address: e.target.value })} className={inputClass} />
                  </div>
                )}

                {user && missing > 0 ? (
                  <Link to="/earn" className="w-full py-4 rounded-2xl border border-[var(--border-primary)] text-center font-bold text-[var(--text-secondary)]">
                    You need {missing.toLocaleString()} more coins. Earn coins
                  </Link>
                ) : (
                  <button
                    type="submit"
                    disabled={redeeming}
                    className="w-full py-4 bg-[#F7D49E] text-black rounded-2xl font-black text-lg hover:bg-[#f5c985] transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-60"
                  >
                    <ShoppingBag size={22} />
                    {redeeming ? 'Redeeming...' : `Redeem for ${selectedItem.price.toLocaleString()} coins`}
                  </button>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

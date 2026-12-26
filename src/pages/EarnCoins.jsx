import React from 'react';
import { motion } from 'framer-motion';
import { Star, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Missions from '../components/Missions';

export default function EarnCoins() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-20">
      {/* Hero Section */}
      <div className="relative pt-24 pb-12 px-6 bg-gradient-to-b from-[var(--bg-secondary)] to-[var(--bg-primary)] border-b border-[var(--border-primary)]/50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center mb-6"
          >
            <div className="relative w-24 h-24">
               <div className="absolute inset-0 bg-[var(--brand-orange)]/10 blur-2xl rounded-full"></div>
               <img 
                 src="/orbit.png" 
                 alt="Orbit Logo" 
                 className="relative w-full h-full object-contain brightness-110"
               />
            </div>
          </motion.div>
          <p className="text-[var(--text-tertiary)] text-sm mb-8">
            Complete missions to earn OrbitCoins, then spend them in the store.
          </p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={() => navigate('/store')}
              className="px-8 py-2.5 rounded-full bg-[#282828] border border-gray-600 text-white font-bold text-sm hover:bg-[#333] transition-all flex items-center gap-2"
            >
              <Trophy size={16} />
              Redeem
            </button>
            <button onClick={() => navigate('/premium')} className="px-8 py-2.5 rounded-full bg-[#282828] border border-gray-600 text-white font-bold text-sm hover:bg-[#333] transition-all flex items-center gap-2">
              <Star size={16} />
              Premium
            </button>
          </div>
        </div>
      </div>

      <Missions />
    </div>
  );
}

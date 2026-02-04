
import React, { useState, useEffect } from 'react';
import { Meal } from '../types';

interface NutritionDetailsProps {
  meal: Partial<Meal>;
  imageUrl: string;
  onClose: () => void;
  onAdd: (finalMeal: Meal) => void;
}

const NutritionDetails: React.FC<NutritionDetailsProps> = ({ meal, imageUrl, onClose, onAdd }) => {
  const [portion, setPortion] = useState(1);
  const [unit, setUnit] = useState('Serving');
  
  // Predict meal type based on current time
  const getInitialMealType = (): Meal['type'] => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 11) return 'Breakfast';
    if (hours >= 11 && hours < 16) return 'Lunch';
    if (hours >= 16 && hours < 22) return 'Dinner';
    return 'Snack';
  };

  const [mealType, setMealType] = useState<Meal['type']>(getInitialMealType());

  const handleAdd = () => {
    const now = new Date();
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      name: meal.name || 'Unknown Food',
      description: meal.description || '',
      calories: Math.round((meal.calories || 0) * portion),
      type: mealType,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      macros: {
        carbs: Math.round((meal.macros?.carbs || 0) * portion),
        protein: Math.round((meal.macros?.protein || 0) * portion),
        fat: Math.round((meal.macros?.fat || 0) * portion),
      },
      details: meal.details,
      imageUrl: imageUrl
    });
  };

  const mealTypes: Meal['type'][] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const typeIcons: Record<Meal['type'], string> = {
    Breakfast: 'sunny',
    Lunch: 'wb_twilight',
    Dinner: 'bedtime',
    Snack: 'cookie'
  };

  return (
    <div className="fixed inset-0 z-50 bg-background-dark flex flex-col h-screen overflow-y-auto no-scrollbar font-display">
      {/* Header */}
      <div className="flex items-center p-5 pt-14 pb-5 justify-between sticky top-0 z-40 bg-background-dark/80 backdrop-blur-2xl border-b border-white/5">
        <button 
          onClick={onClose} 
          className="flex size-11 items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 transition-all active:scale-90 border border-white/5"
        >
          <span className="material-symbols-outlined text-white text-[22px]">arrow_back</span>
        </button>
        <h2 className="text-white text-[11px] font-black tracking-[0.3em] uppercase flex-1 text-center opacity-60">Meal Analysis</h2>
        <div className="w-11"></div>
      </div>

      <div className="flex-1 flex flex-col">
        {/* Image Display */}
        <div className="px-5 py-6">
          <div className="relative group overflow-hidden rounded-[48px]">
            <div 
              className="w-full h-80 bg-center bg-no-repeat bg-cover shadow-2xl transition-transform duration-700 group-hover:scale-110" 
              style={{ backgroundImage: `url(${imageUrl})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background-dark/90 via-background-dark/20 to-transparent"></div>
            </div>
            {/* Visual indicator for AI focus */}
            <div className="absolute inset-10 border border-white/10 rounded-[32px] pointer-events-none group-hover:inset-8 transition-all duration-700"></div>
          </div>
        </div>

        {/* Content Card with Glassmorphism */}
        <div className="mx-5 mb-32 -mt-20 relative z-10 bg-white/[0.03] backdrop-blur-3xl rounded-[48px] border border-white/10 p-8 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
          <div className="text-center">
            <h1 className="text-white text-4xl font-black tracking-tight leading-tight mb-4">{meal.name}</h1>
            <div className="inline-flex items-baseline gap-2 py-2 px-6 bg-primary/10 rounded-2xl border border-primary/20">
              <span className="text-primary text-5xl font-black tracking-tighter tabular-nums leading-none">
                {Math.round((meal.calories || 0) * portion).toLocaleString()}
              </span>
              <span className="text-primary/60 text-[11px] font-black uppercase tracking-widest">kcal</span>
            </div>
          </div>

          {/* Category Picker */}
          <div className="mt-12">
            <p className="text-[#9db9a6] text-[10px] font-black uppercase tracking-[0.25em] mb-5 ml-4 opacity-50">Meal Type</p>
            <div className="grid grid-cols-4 gap-3">
              {mealTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => setMealType(t)}
                  className={`flex flex-col items-center gap-2.5 p-5 rounded-[28px] transition-all border group ${
                    mealType === t 
                      ? 'bg-primary border-primary text-black shadow-lg shadow-primary/20 scale-105' 
                      : 'bg-white/5 border-white/5 text-[#9db9a6] hover:bg-white/10 active:scale-95'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[20px] ${mealType === t ? 'text-black' : 'group-hover:scale-110 transition-transform'}`}>{typeIcons[t]}</span>
                  <span className="text-[9px] font-black uppercase tracking-[0.15em]">{t}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stats Grid - Sopisticated Palette */}
          <div className="grid grid-cols-3 gap-3 my-10">
            <div className="flex flex-col items-center justify-center p-5 rounded-[32px] bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
              <span className="material-symbols-outlined text-cyan-400 mb-3 text-[24px] opacity-80 group-hover:scale-110 transition-transform">egg_alt</span>
              <p className="text-2xl font-black text-white tabular-nums tracking-tight">{Math.round((meal.macros?.protein || 0) * portion)}g</p>
              <p className="text-[9px] font-black text-[#6b8c78] uppercase tracking-[0.2em] mt-1 opacity-50">Protein</p>
            </div>
            <div className="flex flex-col items-center justify-center p-5 rounded-[32px] bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
              <span className="material-symbols-outlined text-lime-400 mb-3 text-[24px] opacity-80 group-hover:scale-110 transition-transform">grain</span>
              <p className="text-2xl font-black text-white tabular-nums tracking-tight">{Math.round((meal.macros?.carbs || 0) * portion)}g</p>
              <p className="text-[9px] font-black text-[#6b8c78] uppercase tracking-[0.2em] mt-1 opacity-50">Carbs</p>
            </div>
            <div className="flex flex-col items-center justify-center p-5 rounded-[32px] bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
              <span className="material-symbols-outlined text-coral-400 mb-3 text-[24px] opacity-80 group-hover:scale-110 transition-transform" style={{ color: '#FF7F50' }}>water_drop</span>
              <p className="text-2xl font-black text-white tabular-nums tracking-tight">{Math.round((meal.macros?.fat || 0) * portion)}g</p>
              <p className="text-[9px] font-black text-[#6b8c78] uppercase tracking-[0.2em] mt-1 opacity-50">Fat</p>
            </div>
          </div>

          {/* Input Area */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="text-[#9db9a6] text-[10px] font-black uppercase tracking-[0.2em] ml-4 opacity-50">Quantity</p>
              <div className="relative group">
                <input 
                  type="number" 
                  value={portion}
                  onChange={(e) => setPortion(Math.max(0.1, parseFloat(e.target.value) || 0))}
                  className="w-full h-18 rounded-3xl border-white/5 bg-white/5 text-white p-5 font-black text-2xl focus:ring-primary focus:border-primary transition-all text-center group-hover:bg-white/10" 
                />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-[#9db9a6] text-[10px] font-black uppercase tracking-[0.2em] ml-4 opacity-50">Unit</p>
              <div className="relative group">
                <select 
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full h-18 rounded-3xl border-white/5 bg-white/5 text-white px-6 font-black text-sm focus:ring-primary focus:border-primary appearance-none text-center group-hover:bg-white/10 transition-all"
                >
                  <option>Serving</option>
                  <option>Grams (g)</option>
                  <option>Ounces (oz)</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                  <span className="material-symbols-outlined text-[18px]">unfold_more</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-background-dark/80 backdrop-blur-3xl border-t border-white/5 z-50">
        <button 
          onClick={handleAdd}
          className="relative group w-full h-20 bg-primary hover:bg-[#15ff63] active:scale-[0.98] transition-all rounded-[32px] text-black text-sm font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-[0_16px_40px_rgba(19,236,91,0.25)] overflow-hidden"
        >
          {/* Subtle inner glow animation */}
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <span className="material-symbols-outlined font-black text-[22px]">add_task</span>
          <span>Log to {mealType}</span>
        </button>
      </div>
      
      <style>{`
        .h-18 { height: 4.5rem; }
        .text-coral-400 { color: #FF7F50; }
        .bg-coral-400 { background-color: #FF7F50; }
      `}</style>
    </div>
  );
};

export default NutritionDetails;

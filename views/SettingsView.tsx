
import React, { useState } from 'react';
import { MacroStats } from '../types';

interface SettingsViewProps {
  calorieGoal: number;
  macroGoals: MacroStats;
  onSave: (newCalorieGoal: number, newMacroGoals: MacroStats) => void;
  onClose: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ calorieGoal, macroGoals, onSave, onClose }) => {
  const [cal, setCal] = useState(calorieGoal);
  const [carbs, setCarbs] = useState(macroGoals.carbs);
  const [prot, setProt] = useState(macroGoals.protein);
  const [fat, setFat] = useState(macroGoals.fat);

  const handleSave = () => {
    onSave(cal, { carbs, protein: prot, fat });
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto bg-background-dark min-h-screen font-display">
      {/* Header */}
      <div className="flex items-center p-5 pt-14 justify-between sticky top-0 z-30 bg-background-dark/95 backdrop-blur-xl border-b border-white/5 shadow-2xl">
        <button 
          onClick={onClose}
          className="flex size-11 items-center justify-center rounded-2xl bg-surface-dark/80 text-white hover:bg-border-dark transition-all active:scale-90 border border-white/5"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-xl font-black tracking-tight">Daily Goals</h2>
        <div className="w-11"></div>
      </div>

      <div className="p-6 flex flex-col gap-10 pb-32">
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-5 ml-4 opacity-70">Energy Intake Goal</h3>
          <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[32px] p-8 border border-white/10 shadow-xl group">
            <div className="flex items-end justify-between mb-6">
              <span className="text-[#9db9a6] text-[11px] font-black uppercase tracking-widest opacity-60">Daily Target</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-white group-hover:text-primary transition-colors duration-300 tabular-nums">{cal.toLocaleString()}</span>
                <span className="text-[#6b8c78] text-[11px] font-black uppercase tracking-widest">kcal</span>
              </div>
            </div>
            <div className="relative h-12 flex items-center">
              <input 
                type="range" 
                min="1000" 
                max="5000" 
                step="50"
                value={cal}
                onChange={(e) => setCal(parseInt(e.target.value))}
                className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-primary group-hover:bg-white/10 transition-colors"
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[9px] font-black text-[#6b8c78] uppercase">1,000</span>
              <span className="text-[9px] font-black text-[#6b8c78] uppercase">5,000</span>
            </div>
          </div>
        </section>

        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
          <h3 className="text-[#9db9a6] text-[10px] font-black uppercase tracking-[0.3em] mb-5 ml-4 opacity-70">Nutrient Breakdown</h3>
          <div className="flex flex-col gap-5">
            {/* Carbs */}
            <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[32px] p-6 border border-white/10 shadow-lg group hover:bg-white/[0.05] transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <span className="material-symbols-outlined text-[20px]">grain</span>
                  </div>
                  <span className="text-white font-bold text-sm tracking-tight">Carbohydrates</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white tabular-nums">{carbs}</span>
                  <span className="text-[#6b8c78] text-[10px] font-black uppercase tracking-widest">g</span>
                </div>
              </div>
              <input 
                type="range" min="50" max="600" step="5"
                value={carbs}
                onChange={(e) => setCarbs(parseInt(e.target.value))}
                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-primary group-hover:bg-white/10 transition-colors"
              />
            </div>

            {/* Protein */}
            <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[32px] p-6 border border-white/10 shadow-lg group hover:bg-white/[0.05] transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-blue-400/10 flex items-center justify-center text-blue-400 border border-blue-400/20">
                    <span className="material-symbols-outlined text-[20px]">egg_alt</span>
                  </div>
                  <span className="text-white font-bold text-sm tracking-tight">Protein</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white tabular-nums">{prot}</span>
                  <span className="text-[#6b8c78] text-[10px] font-black uppercase tracking-widest">g</span>
                </div>
              </div>
              <input 
                type="range" min="20" max="400" step="5"
                value={prot}
                onChange={(e) => setProt(parseInt(e.target.value))}
                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-blue-400 group-hover:bg-white/10 transition-colors"
              />
            </div>

            {/* Fat */}
            <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[32px] p-6 border border-white/10 shadow-lg group hover:bg-white/[0.05] transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-orange-400/10 flex items-center justify-center text-orange-400 border border-orange-400/20">
                    <span className="material-symbols-outlined text-[20px]">water_drop</span>
                  </div>
                  <span className="text-white font-bold text-sm tracking-tight">Dietary Fat</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white tabular-nums">{fat}</span>
                  <span className="text-[#6b8c78] text-[10px] font-black uppercase tracking-widest">g</span>
                </div>
              </div>
              <input 
                type="range" min="10" max="200" step="2"
                value={fat}
                onChange={(e) => setFat(parseInt(e.target.value))}
                className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-orange-400 group-hover:bg-white/10 transition-colors"
              />
            </div>
          </div>
        </section>

        <div className="bg-primary/5 rounded-[32px] p-6 border border-primary/10 flex gap-4 items-start animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <span className="material-symbols-outlined text-primary text-[24px]">lightbulb</span>
          <p className="text-[#9db9a6] text-xs font-medium leading-relaxed">
            Your daily targets are automatically reflected in your <span className="text-white font-black">AI Insights</span> to provide more accurate nutritional coaching.
          </p>
        </div>
      </div>

      {/* Action Area */}
      <div className="mt-auto p-6 bg-background-dark/80 backdrop-blur-3xl border-t border-white/5 z-40 fixed bottom-0 left-0 right-0 max-w-md mx-auto">
        <button 
          onClick={handleSave}
          className="w-full h-18 bg-primary hover:bg-[#0fdc53] active:scale-[0.98] transition-all rounded-[32px] text-black text-sm font-black uppercase tracking-[0.3em] flex items-center justify-center shadow-[0_12px_40px_rgba(19,236,91,0.25)] relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <span className="material-symbols-outlined font-black text-[22px] mr-2">save_as</span>
          Confirm Changes
        </button>
      </div>

      <style>{`
        .h-18 { height: 4.5rem; }
      `}</style>
    </div>
  );
};

export default SettingsView;

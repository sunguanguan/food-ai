import React, { useMemo, useState } from 'react';
import { DailyLog, MacroStats } from '../types';
import CircularProgress from '../components/CircularProgress';
import MacroCard from '../components/MacroCard';

interface DashboardProps {
  log: DailyLog;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onAddMeal: () => void;
  onSelectMeal: (mealId: string) => void;
  onOpenSettings: () => void;
  onOpenAnalysis: () => void;
  hasDataForDate: (date: string) => boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  log, 
  selectedDate, 
  onDateChange, 
  onAddMeal, 
  onSelectMeal, 
  onOpenSettings,
  onOpenAnalysis,
  hasDataForDate
}) => {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const totalMacros = useMemo(() => log.meals.reduce((acc, meal) => ({
    carbs: acc.carbs + meal.macros.carbs,
    protein: acc.protein + meal.macros.protein,
    fat: acc.fat + meal.macros.fat,
  }), { carbs: 0, protein: 0, fat: 0 } as MacroStats), [log.meals]);

  const mealOrder: Array<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'> = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  const getPercent = (value: number, goal: number) => goal > 0 ? Math.round((value / goal) * 100) : 0;

  const formatDateDisplay = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
  };

  const handleDateSelect = (date: string) => {
    onDateChange(date);
    setShowDatePicker(false);
  };

  const calendarDays = useMemo(() => {
    const date = new Date(selectedDate);
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }, [selectedDate]);

  const currentMonthYear = useMemo(() => {
    return new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [selectedDate]);

  return (
    <div className="flex flex-col min-h-full w-full max-w-md mx-auto bg-background-dark pb-32 font-display">
      {/* Header */}
      <div className="flex items-center p-5 pt-14 justify-between sticky top-0 z-30 bg-background-dark/95 backdrop-blur-xl border-b border-white/5 shadow-2xl">
        <button 
          onClick={onOpenSettings}
          className="flex size-11 items-center justify-center rounded-2xl bg-surface-dark/80 text-white hover:bg-border-dark transition-all active:scale-90 border border-white/5"
        >
          <span className="material-symbols-outlined text-[22px]">settings</span>
        </button>
        
        <button 
          onClick={() => setShowDatePicker(true)}
          className="flex flex-col items-center group active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black tracking-tight text-white">{formatDateDisplay(selectedDate)}</h2>
            <span className="material-symbols-outlined text-primary text-[20px] transition-transform group-hover:translate-y-0.5">expand_more</span>
          </div>
          <p className="text-[10px] text-primary/60 font-black uppercase tracking-[0.25em] -mt-1">Overview</p>
        </button>

        <button 
          onClick={onOpenAnalysis}
          className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary hover:bg-primary/20 transition-all active:scale-90 border border-primary/20 shadow-lg shadow-primary/5"
        >
          <span className="material-symbols-outlined text-[22px]">analytics</span>
        </button>
      </div>

      {/* Main Stats with Progress Ring */}
      <div className="flex flex-col items-center justify-center px-6 py-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <CircularProgress 
          value={log.eaten} 
          max={log.goal} 
          label="Remaining" 
          subLabel="kcal" 
        />
        
        <div className="mt-8 flex w-full gap-3 px-4">
          <div className="flex-1 bg-white/[0.03] p-3 rounded-[24px] border border-white/5 shadow-xl flex items-center gap-2.5 group">
             <div className="size-8 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 ring-1 ring-orange-500/20 transition-all group-hover:scale-110">
                <span className="material-symbols-outlined text-[16px]">local_fire_department</span>
             </div>
             <div>
                <p className="text-[8px] text-[#6b8c78] font-black uppercase tracking-[0.1em] opacity-40">Eaten</p>
                <p className="text-base font-black text-white tabular-nums leading-none">{log.eaten.toLocaleString()}</p>
             </div>
          </div>
          <div className="flex-1 bg-white/[0.03] p-3 rounded-[24px] border border-white/5 shadow-xl flex items-center gap-2.5 group">
             <div className="size-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary ring-1 ring-primary/20 transition-all group-hover:scale-110">
                <span className="material-symbols-outlined text-[16px]">flag</span>
             </div>
             <div>
                <p className="text-[8px] text-[#6b8c78] font-black uppercase tracking-[0.1em] opacity-40">Goal</p>
                <p className="text-base font-black text-white tabular-nums leading-none">{log.goal.toLocaleString()}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Macros Grid */}
      <div className="grid grid-cols-3 gap-2 px-6 py-2">
        <MacroCard 
          label="Carbs" 
          value={`${totalMacros.carbs}g`} 
          percent={getPercent(totalMacros.carbs, log.macroGoals.carbs)} 
          icon="grain" 
          colorClass="text-primary" 
        />
        <MacroCard 
          label="Protein" 
          value={`${totalMacros.protein}g`} 
          percent={getPercent(totalMacros.protein, log.macroGoals.protein)} 
          icon="egg_alt" 
          colorClass="text-blue-400" 
        />
        <MacroCard 
          label="Fat" 
          value={`${totalMacros.fat}g`} 
          percent={getPercent(totalMacros.fat, log.macroGoals.fat)} 
          icon="water_drop" 
          colorClass="text-orange-400" 
        />
      </div>

      {/* Timeline Section */}
      <div className="flex flex-col px-6 mt-10">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-white text-xl font-black tracking-tight">Timeline</h3>
          <button 
            onClick={onAddMeal}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-xl font-black uppercase tracking-widest text-[9px] shadow-[0_8px_24px_rgba(19,236,91,0.2)] hover:scale-105 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Log Meal
          </button>
        </div>

        <div className="flex flex-col">
          {mealOrder.map((type, index) => {
            const mealsOfType = log.meals.filter(m => m.type === type);
            const isLast = index === mealOrder.length - 1;
            
            const getIcon = () => {
              switch(type) {
                case 'Breakfast': return 'sunny';
                case 'Lunch': return 'wb_twilight';
                case 'Dinner': return 'bedtime';
                case 'Snack': return 'cookie';
                default: return 'restaurant';
              }
            };

            const getColor = () => {
               switch(type) {
                case 'Breakfast': return 'text-yellow-400 bg-yellow-400/5 border-yellow-400/10';
                case 'Lunch': return 'text-orange-400 bg-orange-400/5 border-orange-400/10';
                case 'Dinner': return 'text-indigo-400 bg-indigo-400/5 border-indigo-400/10';
                case 'Snack': return 'text-primary bg-primary/5 border-primary/10';
                default: return 'text-white bg-white/5 border-white/10';
              }
            };
            
            return (
              <div key={type} className="grid grid-cols-[40px_1fr] gap-x-4">
                <div className="flex flex-col items-center">
                  <div className={`size-9 rounded-xl flex items-center justify-center border transition-all ${getColor()}`}>
                    <span className="material-symbols-outlined text-[18px] leading-none">{getIcon()}</span>
                  </div>
                  {!isLast && <div className="w-[1px] bg-gradient-to-b from-white/10 to-transparent flex-1 my-2.5 rounded-full"></div>}
                </div>
                
                <div className="pb-8">
                  <div className="mb-2.5">
                    <h4 className="text-[#9db9a6] text-[9px] font-black uppercase tracking-[0.2em] opacity-30">{type}</h4>
                  </div>
                  {mealsOfType.length > 0 ? (
                    <div className="flex flex-col gap-2.5">
                      {mealsOfType.map(meal => (
                        <button 
                          key={meal.id}
                          onClick={() => onSelectMeal(meal.id)}
                          className="w-full flex flex-col bg-white/[0.03] backdrop-blur-xl p-4 rounded-[20px] border border-white/5 hover:bg-white/[0.06] transition-all duration-300 text-left group active:scale-[0.96] active:bg-white/[0.08]"
                        >
                          <div className="flex items-center justify-between gap-3 mb-1.5">
                            <p className="text-white text-[13px] font-bold tracking-tight truncate flex-1 opacity-90 transition-transform group-active:translate-x-1 duration-300">
                              {meal.name}
                            </p>
                            <div className="flex items-baseline gap-1 shrink-0 transition-transform group-active:-translate-x-1 duration-300">
                              <span className="text-white font-black text-base leading-none tabular-nums tracking-tighter">
                                {meal.calories}
                              </span>
                              <span className="text-[#6b8c78] text-[7px] uppercase font-black tracking-widest opacity-30">kcal</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-4 opacity-40">
                            <p className="text-[#6b8c78] text-[10px] font-medium truncate flex-1 leading-none">
                              {meal.description || "Auto-detected"}
                            </p>
                            <span className="text-[#6b8c78] text-[8px] font-black tracking-widest uppercase shrink-0">
                              {meal.time}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button 
                      onClick={onAddMeal}
                      className="w-full h-14 flex items-center justify-center bg-white/[0.01] rounded-[20px] border border-dashed border-white/5 hover:border-primary/20 hover:bg-primary/[0.02] transition-all duration-300 text-[#6b8c78] text-[8px] font-black uppercase tracking-[0.2em] gap-2 active:scale-[0.96]"
                    >
                      <span className="material-symbols-outlined text-[16px] opacity-20">add</span>
                      Log {type}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-8 sm:items-center">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300" 
            onClick={() => setShowDatePicker(false)}
          ></div>
          <div className="relative w-full max-w-sm bg-[#0d110f] rounded-[40px] border border-white/10 p-8 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom-24 duration-500 cubic-bezier(0.16, 1, 0.3, 1)">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-white font-black text-2xl tracking-tight leading-none mb-2">Calendar</h3>
                <p className="text-primary/70 text-[10px] font-black uppercase tracking-[0.2em]">{currentMonthYear}</p>
              </div>
              <button 
                onClick={() => setShowDatePicker(false)} 
                className="size-10 flex items-center justify-center rounded-xl bg-white/5 text-[#6b8c78] hover:text-white transition-all active:scale-90"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            
            <div className="grid grid-cols-7 gap-1 text-center mb-8">
              {['S','M','T','W','T','F','S'].map(d => (
                <span key={d} className="text-[10px] font-black text-white/10 uppercase py-2">{d}</span>
              ))}
              {calendarDays.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} className="p-1"></div>;
                const isSelected = day === selectedDate;
                const isToday = day === new Date().toISOString().split('T')[0];
                const hasData = hasDataForDate(day);
                
                return (
                  <button
                    key={day}
                    onClick={() => handleDateSelect(day)}
                    className={`relative p-2 aspect-square rounded-[14px] text-[13px] font-black transition-all flex flex-col items-center justify-center group ${
                      isSelected 
                        ? 'bg-primary text-black shadow-lg scale-110' 
                        : isToday 
                          ? 'text-primary border border-primary/20 bg-primary/5' 
                          : 'text-[#9db9a6] hover:bg-white/5 active:scale-90'
                    }`}
                  >
                    <span className="tabular-nums">{new Date(day).getDate()}</span>
                    {hasData && (
                      <div className={`absolute bottom-1 size-1 rounded-full ${isSelected ? 'bg-black/30' : 'bg-primary'}`}></div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleDateSelect(new Date().toISOString().split('T')[0])}
                className="py-4 rounded-2xl bg-white/5 border border-white/5 text-white text-[10px] font-black uppercase tracking-[0.1em] hover:bg-white/10 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                Today
              </button>
              <button 
                onClick={() => setShowDatePicker(false)}
                className="py-4 rounded-2xl bg-surface-dark text-white text-[10px] font-black uppercase tracking-[0.1em] hover:bg-white/10 transition-all active:scale-[0.98]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
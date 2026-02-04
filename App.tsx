
import React, { useState, useEffect, useMemo } from 'react';
import { AppView, DailyLog, Meal, MacroStats, MultiDayLogs } from './types';
import Dashboard from './views/Dashboard';
import CameraView from './views/CameraView';
import NutritionDetails from './views/NutritionDetails';
import SettingsView from './views/SettingsView';
import TextInputView from './views/TextInputView';
import WeeklyAnalysisView from './views/WeeklyAnalysisView';

const DEFAULT_GOAL = 2000;
const DEFAULT_MACRO_GOALS: MacroStats = { carbs: 250, protein: 150, fat: 65 };

const INITIAL_LOGS: MultiDayLogs = {
  [new Date().toISOString().split('T')[0]]: {
    goal: DEFAULT_GOAL,
    macroGoals: DEFAULT_MACRO_GOALS,
    eaten: 0,
    meals: []
  }
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [logs, setLogs] = useState<MultiDayLogs>(() => {
    const saved = localStorage.getItem('nutritrack_multiday_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [activeAnalysis, setActiveAnalysis] = useState<{ meal: Partial<Meal>, imageUrl: string } | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('nutritrack_multiday_logs', JSON.stringify(logs));
  }, [logs]);

  // Current day's log with fallback for new dates
  const currentLog: DailyLog = useMemo(() => {
    if (logs[selectedDate]) return logs[selectedDate];
    
    // Find most recent goal or use default
    const lastDate = Object.keys(logs).sort().reverse()[0];
    const baseLog = logs[lastDate] || { goal: DEFAULT_GOAL, macroGoals: DEFAULT_MACRO_GOALS };
    
    return {
      goal: baseLog.goal,
      macroGoals: baseLog.macroGoals,
      eaten: 0,
      meals: []
    };
  }, [logs, selectedDate]);

  const updateCurrentLog = (updatedLog: DailyLog) => {
    setLogs(prev => ({
      ...prev,
      [selectedDate]: updatedLog
    }));
  };

  const handleIdentified = (meal: Partial<Meal>, imageUrl: string) => {
    setActiveAnalysis({ meal, imageUrl });
    setCurrentView(AppView.DETAILS);
  };

  const handleTextAnalyzed = (meal: Partial<Meal>) => {
    setActiveAnalysis({ 
      meal, 
      imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=800' 
    });
    setCurrentView(AppView.DETAILS);
  };

  const handleAddMeal = (newMeal: Meal) => {
    const updatedMeals = [...currentLog.meals, newMeal];
    const totalEaten = updatedMeals.reduce((sum, m) => sum + m.calories, 0);
    
    updateCurrentLog({
      ...currentLog,
      meals: updatedMeals,
      eaten: totalEaten
    });
    
    setCurrentView(AppView.DASHBOARD);
    setActiveAnalysis(null);
  };

  const handleSelectMeal = (mealId: string) => {
    const meal = currentLog.meals.find(m => m.id === mealId);
    if (meal) {
      setActiveAnalysis({ 
        meal, 
        imageUrl: meal.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800' 
      });
      setCurrentView(AppView.DETAILS);
    }
  };

  const handleSaveGoals = (newCalorieGoal: number, newMacroGoals: MacroStats) => {
    updateCurrentLog({
      ...currentLog,
      goal: newCalorieGoal,
      macroGoals: newMacroGoals
    });
    setCurrentView(AppView.DASHBOARD);
  };

  const hasDataForDate = (date: string) => {
    return !!(logs[date] && logs[date].meals.length > 0);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-background-dark font-display text-white selection:bg-primary/30">
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth bg-background-dark h-full no-scrollbar">
        {currentView === AppView.DASHBOARD && (
          <Dashboard 
            log={currentLog}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onAddMeal={() => setCurrentView(AppView.CAMERA)}
            onSelectMeal={handleSelectMeal}
            onOpenSettings={() => setCurrentView(AppView.SETTINGS)}
            onOpenAnalysis={() => setCurrentView(AppView.WEEKLY_ANALYSIS)}
            hasDataForDate={hasDataForDate}
          />
        )}

        {currentView === AppView.CAMERA && (
          <CameraView 
            onClose={() => setCurrentView(AppView.DASHBOARD)} 
            onIdentified={handleIdentified}
          />
        )}

        {currentView === AppView.TEXT_INPUT && (
          <TextInputView 
            onClose={() => setCurrentView(AppView.DASHBOARD)}
            onAnalyzed={handleTextAnalyzed}
          />
        )}

        {currentView === AppView.DETAILS && activeAnalysis && (
          <NutritionDetails 
            meal={activeAnalysis.meal} 
            imageUrl={activeAnalysis.imageUrl}
            onClose={() => {
              setCurrentView(AppView.DASHBOARD);
              setActiveAnalysis(null);
            }}
            onAdd={handleAddMeal}
          />
        )}

        {currentView === AppView.SETTINGS && (
          <SettingsView 
            calorieGoal={currentLog.goal}
            macroGoals={currentLog.macroGoals}
            onSave={handleSaveGoals}
            onClose={() => setCurrentView(AppView.DASHBOARD)}
          />
        )}

        {currentView === AppView.WEEKLY_ANALYSIS && (
          <WeeklyAnalysisView 
            logs={logs}
            onClose={() => setCurrentView(AppView.DASHBOARD)}
          />
        )}
      </div>

      {currentView === AppView.DASHBOARD && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 p-2 bg-surface-dark/80 backdrop-blur-3xl rounded-[32px] shadow-[0_32px_80px_rgba(0,0,0,0.8)] border border-white/5 z-50 animate-in slide-in-from-bottom-12 duration-500">
          <button 
            onClick={() => setCurrentView(AppView.CAMERA)}
            className="size-16 rounded-[24px] bg-primary text-black flex items-center justify-center active:scale-90 transition-all shadow-[0_8px_20px_rgba(19,236,91,0.3)] group overflow-hidden relative"
            title="Scan Food"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="material-symbols-outlined font-black text-[28px]">photo_camera</span>
          </button>
          <button 
             onClick={() => setCurrentView(AppView.TEXT_INPUT)}
             className="size-16 rounded-[24px] bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-white active:scale-90"
             title="Text Input"
          >
            <span className="material-symbols-outlined text-[24px]">edit_note</span>
          </button>
          <button 
            className="size-16 rounded-[24px] bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-white active:scale-90"
            title="Barcode Scanner"
          >
            <span className="material-symbols-outlined text-[24px]">barcode_scanner</span>
          </button>
        </div>
      )}
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;

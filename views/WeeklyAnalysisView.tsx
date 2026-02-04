
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { MultiDayLogs, DailyLog } from '../types';

interface WeeklyAnalysisViewProps {
  logs: MultiDayLogs;
  onClose: () => void;
}

interface AnalysisResult {
  score: number;
  summary: string;
  insights: string[];
  recommendations: string[];
}

const WeeklyAnalysisView: React.FC<WeeklyAnalysisViewProps> = ({ logs, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  // Get last 7 days data for chart
  const weekData = useMemo(() => {
    const dates = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const log = logs[key] || { eaten: 0, goal: 2000, meals: [] };
      dates.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        eaten: log.eaten,
        goal: log.goal,
        date: key
      });
    }
    return dates;
  }, [logs]);

  useEffect(() => {
    const performAnalysis = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        
        // Prepare context from last 7 days
        const context = weekData.map(d => ({
          date: d.date,
          total_calories: d.eaten,
          goal: d.goal,
          meals: logs[d.date]?.meals.map(m => m.name).join(', ') || 'No record'
        }));

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Analyze the following 7-day diet log and provide a comprehensive nutritional review in JSON format. 
          Focus on balance, consistency, and goal alignment.
          Data: ${JSON.stringify(context)}`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER, description: "Health score from 0-100" },
                summary: { type: Type.STRING, description: "A high-end overall summary of the week's performance" },
                insights: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Expert pattern observations" },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable AI coaching tips" }
              },
              required: ["score", "summary", "insights", "recommendations"]
            }
          }
        });

        const result = JSON.parse(response.text || "{}");
        setAnalysis(result);
      } catch (err) {
        console.error("Analysis Error:", err);
      } finally {
        setLoading(false);
      }
    };

    performAnalysis();
  }, [weekData, logs]);

  const maxVal = Math.max(...weekData.map(d => Math.max(d.eaten, d.goal)), 2500);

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
        <h2 className="text-white text-[11px] font-black tracking-[0.3em] uppercase flex-1 text-center opacity-60">Diet Performance</h2>
        <div className="w-11"></div>
      </div>

      <div className="p-6 flex flex-col gap-10 pb-32">
        {/* Trend Chart Card */}
        <section className="bg-white/[0.03] backdrop-blur-3xl rounded-[48px] p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-white text-xl font-black tracking-tight flex items-center gap-3">
              <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl border border-primary/20">query_stats</span>
              Weekly Pattern
            </h3>
            <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
              <span className="size-1.5 bg-primary rounded-full"></span>
              <span className="text-[9px] font-black text-[#9db9a6] uppercase tracking-widest">Active</span>
            </div>
          </div>
          
          <div className="h-56 w-full flex items-end justify-between gap-3 px-2">
            {weekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-4 h-full justify-end group/bar">
                <div className="relative w-full flex items-end justify-center h-full">
                  {/* Goal Marker Line (Subtle) */}
                  <div 
                    className="absolute w-full border-t border-white/5 z-0 transition-opacity duration-300 group-hover/bar:opacity-40" 
                    style={{ bottom: `${(d.goal / maxVal) * 100}%` }}
                  ></div>
                  
                  {/* Eaten Bar - High End Gradient */}
                  <div 
                    className={`w-full max-w-[14px] rounded-full transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1) relative z-10 ${
                      d.eaten > d.goal 
                        ? 'bg-gradient-to-t from-orange-600 to-orange-400 shadow-[0_4px_16px_rgba(249,115,22,0.3)]' 
                        : 'bg-gradient-to-t from-primary/80 to-primary shadow-[0_4px_16px_rgba(19,236,91,0.3)]'
                    }`}
                    style={{ height: `${(d.eaten / maxVal) * 100}%` }}
                  >
                    {/* Hover Glow */}
                    <div className="absolute inset-0 rounded-full opacity-0 group-hover/bar:opacity-100 bg-white/20 transition-opacity"></div>
                  </div>
                </div>
                <span className="text-[9px] font-black text-[#6b8c78] uppercase tracking-widest transition-colors group-hover/bar:text-white">{d.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-8 pt-8 border-t border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="size-2 bg-primary rounded-full shadow-[0_0_8px_rgba(19,236,91,0.6)]"></div>
              <span className="text-[10px] text-[#9db9a6] font-black uppercase tracking-[0.15em] opacity-60">Balanced</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="size-2 bg-orange-400 rounded-full shadow-[0_0_8px_rgba(251,146,60,0.6)]"></div>
              <span className="text-[10px] text-[#9db9a6] font-black uppercase tracking-[0.15em] opacity-60">Over Goal</span>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative size-16">
              <div className="absolute inset-0 border-4 border-primary/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(19,236,91,0.2)]"></div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-white text-sm font-black uppercase tracking-[0.3em] animate-pulse">Running AI Synthesis</p>
              <p className="text-[#6b8c78] text-[10px] font-black uppercase tracking-widest opacity-60 italic">Reviewing last 7 days of performance...</p>
            </div>
          </div>
        ) : analysis ? (
          <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 cubic-bezier(0.16, 1, 0.3, 1)">
            {/* Health Score Component */}
            <div className="flex items-center justify-between p-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-[40px] border border-primary/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 transition-transform duration-700 group-hover:scale-125">
                 <span className="material-symbols-outlined text-[120px]">shield_with_heart</span>
              </div>
              <div className="relative z-10">
                <p className="text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-2 opacity-80">Weekly Vitality</p>
                <h4 className="text-white text-5xl font-black tracking-tighter tabular-nums leading-none">
                  {analysis.score}
                  <span className="text-xl opacity-40 ml-2 font-bold tracking-normal">/100</span>
                </h4>
              </div>
              <div className="size-20 rounded-3xl bg-primary/20 flex items-center justify-center shadow-lg backdrop-blur-xl border border-primary/20 relative z-10">
                <span className="material-symbols-outlined text-primary text-4xl font-bold">verified</span>
              </div>
            </div>

            {/* AI Diagnosis Summary */}
            <section className="space-y-5">
              <div className="flex items-center gap-3 ml-4">
                <span className="material-symbols-outlined text-primary text-[18px]">psychology</span>
                <h3 className="text-[#6b8c78] text-[10px] font-black uppercase tracking-[0.3em] opacity-70">AI Diagnosis</h3>
              </div>
              <div className="bg-white/[0.03] backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 relative">
                <div className="absolute top-4 left-4 text-primary opacity-20">
                   <span className="material-symbols-outlined text-4xl">format_quote</span>
                </div>
                <p className="text-white text-base leading-relaxed italic font-medium relative z-10 px-4">
                  "{analysis.summary}"
                </p>
              </div>
            </section>

            {/* Pattern Insights */}
            <section className="space-y-5">
              <div className="flex items-center gap-3 ml-4">
                <span className="material-symbols-outlined text-primary text-[18px]">visibility</span>
                <h3 className="text-[#6b8c78] text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Expert Patterns</h3>
              </div>
              <div className="grid gap-4">
                {analysis.insights.map((insight, idx) => (
                  <div key={idx} className="flex gap-5 p-6 bg-white/[0.02] hover:bg-white/[0.05] rounded-[32px] border border-white/5 items-center transition-all group">
                    <div className="size-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                       <span className="material-symbols-outlined text-[24px]">insights</span>
                    </div>
                    <p className="text-[#9db9a6] text-sm font-semibold leading-relaxed flex-1">{insight}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Actionable Advice */}
            <section className="space-y-5">
              <div className="flex items-center gap-3 ml-4">
                <span className="material-symbols-outlined text-primary text-[18px]">auto_fix_high</span>
                <h3 className="text-[#6b8c78] text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Coaching Protocol</h3>
              </div>
              <div className="grid gap-4">
                {analysis.recommendations.map((tip, idx) => (
                  <div key={idx} className="flex gap-5 p-6 bg-primary/[0.03] hover:bg-primary/[0.06] rounded-[32px] border border-primary/10 items-center transition-all group">
                    <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:rotate-12 transition-transform shadow-lg">
                       <span className="material-symbols-outlined text-[24px]">bolt</span>
                    </div>
                    <p className="text-white/90 text-sm font-bold leading-relaxed flex-1">{tip}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="p-10 text-center bg-red-500/10 rounded-[40px] border border-red-500/20 animate-in shake">
             <span className="material-symbols-outlined text-red-400 text-4xl mb-4">error</span>
            <p className="text-red-400 text-sm font-black uppercase tracking-widest">Protocol Sync Failure</p>
            <p className="text-[#6b8c78] text-[10px] font-medium mt-2">Unable to process weekly diagnostics. Check network connectivity.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeeklyAnalysisView;

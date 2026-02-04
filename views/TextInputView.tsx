
import React, { useState, useRef, useEffect } from 'react';
import { analyzeTextMeal } from '../services/geminiService';
import { Meal } from '../types';

interface TextInputViewProps {
  onClose: () => void;
  onAnalyzed: (meal: Partial<Meal>) => void;
}

const PRESET_MEALS = [
  "Grilled salmon with asparagus and brown rice",
  "Two scrambled eggs with whole wheat toast",
  "Avocado toast with a poached egg",
  "Chicken Caesar salad with croutons",
  "Beef stir-fry with broccoli and peppers",
  "Greek yogurt with blueberries and honey"
];

const TextInputView: React.FC<TextInputViewProps> = ({ onClose, onAnalyzed }) => {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [status, setStatus] = useState('Consulting AI Nutritionist...');
  const [isRecording, setIsRecording] = useState(false);
  const [inputMode, setInputMode] = useState<'keyboard' | 'voice'>('keyboard');
  
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setText(prev => (prev ? prev + ' ' : '') + finalTranscript);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setInputMode('voice');
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    
    setIsAnalyzing(true);
    const statuses = ["Breaking down ingredients...", "Estimating portions...", "Calculating macros...", "Finalizing analysis..."];
    let i = 0;
    const interval = setInterval(() => {
      setStatus(statuses[i % statuses.length]);
      i++;
    }, 1500);

    try {
      const mealData = await analyzeTextMeal(text);
      clearInterval(interval);
      onAnalyzed(mealData);
    } catch (err) {
      clearInterval(interval);
      alert("Analysis failed. Please try a different description.");
      setIsAnalyzing(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="fixed inset-0 z-50 bg-background-dark flex flex-col items-center justify-center p-8">
        <div className="relative size-32 mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <div className="absolute inset-4 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-4xl animate-pulse">nutrition</span>
          </div>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">{status}</h2>
        <p className="text-[#6b8c78] text-center max-w-xs">
          NutriTrack AI is analyzing your meal description to provide accurate nutrition data.
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-background-dark flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="flex items-center p-4 pt-12 justify-between bg-background-dark border-b border-border-dark/30">
        <button 
          onClick={onClose}
          className="flex size-12 items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="flex p-1 bg-surface-dark rounded-full border border-border-dark scale-90">
          <button 
            onClick={() => setInputMode('keyboard')}
            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'keyboard' ? 'bg-primary text-black' : 'text-white/50'}`}
          >
            Keyboard
          </button>
          <button 
            onClick={() => setInputMode('voice')}
            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'voice' ? 'bg-primary text-black' : 'text-white/50'}`}
          >
            Voice
          </button>
        </div>
        <div className="w-12"></div>
      </div>

      <div className="flex-1 p-6 flex flex-col overflow-y-auto no-scrollbar">
        <div className="flex flex-col gap-2 mb-6">
          <h3 className="text-[#9db9a6] text-xs font-black uppercase tracking-[0.2em]">
            {isRecording ? 'Listening...' : 'Quick Entry'}
          </h3>
        </div>

        <div className="relative flex-1 min-h-[160px] mb-8">
          <textarea
            autoFocus={inputMode === 'keyboard'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isRecording ? "Listening to your voice..." : "e.g. A medium bowl of Greek yogurt with blueberries..."}
            className={`w-full h-full bg-transparent border-none focus:ring-0 p-0 text-white placeholder:text-white/20 text-2xl font-bold resize-none transition-opacity ${isRecording ? 'opacity-60' : 'opacity-100'}`}
          />
        </div>

        {/* Voice Visualization */}
        {inputMode === 'voice' && (
          <div className="h-32 flex flex-col items-center justify-center gap-6 mt-4">
            {isRecording ? (
              <div className="flex items-end gap-1.5 h-12">
                {[...Array(12)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-primary rounded-full animate-voice-bar" 
                    style={{ 
                      height: '40%', 
                      animationDelay: `${i * 0.1}s`,
                    }}
                  ></div>
                ))}
              </div>
            ) : (
              <p className="text-[#6b8c78] text-[10px] font-black uppercase tracking-widest animate-pulse italic">Tap the microphone to start speaking</p>
            )}
            
            <button 
              onClick={toggleRecording}
              className={`relative size-20 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-500 scale-110 shadow-lg shadow-red-500/20' : 'bg-primary shadow-lg shadow-primary/20'}`}
            >
              {isRecording && (
                <>
                  <div className="absolute inset-0 rounded-full border-4 border-red-400/30 animate-ping-slow"></div>
                </>
              )}
              <span className={`material-symbols-outlined text-[32px] ${isRecording ? 'text-white' : 'text-black'}`}>
                {isRecording ? 'stop' : 'mic'}
              </span>
            </button>
          </div>
        )}

        {/* Presets Grid */}
        {!isRecording && inputMode === 'keyboard' && (
          <div className="mt-4 flex flex-col gap-4">
             <h4 className="text-[#6b8c78] text-[10px] font-black uppercase tracking-[0.2em]">Common Meals</h4>
             <div className="grid grid-cols-2 gap-3">
              {PRESET_MEALS.map((meal, index) => (
                <button 
                  key={index}
                  onClick={() => setText(meal)}
                  className="p-4 bg-surface-dark border border-border-dark/50 rounded-2xl text-[11px] font-bold text-[#9db9a6] hover:text-white hover:border-primary/30 text-left transition-all active:scale-95 leading-relaxed"
                >
                  "{meal.length > 35 ? meal.substring(0, 35) + '...' : meal}"
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-background-dark border-t border-border-dark/30 mb-8">
        <button 
          disabled={!text.trim() || isRecording}
          onClick={handleAnalyze}
          className="w-full h-16 bg-primary disabled:bg-primary/10 disabled:text-primary/30 hover:bg-[#15ff63] active:scale-[0.98] transition-all rounded-2xl text-black text-sm font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
        >
          <span className="material-symbols-outlined font-black">query_stats</span>
          {isRecording ? 'Finish Speaking to Analyze' : 'Analyze Meal'}
        </button>
      </div>

      <style>{`
        @keyframes voice-bar {
          0%, 100% { height: 20%; }
          50% { height: 100%; }
        }
        .animate-voice-bar {
          animation: voice-bar 0.6s ease-in-out infinite;
        }
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default TextInputView;

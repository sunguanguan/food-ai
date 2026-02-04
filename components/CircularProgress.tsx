import React from 'react';

interface CircularProgressProps {
  value: number;
  max: number;
  label: string;
  subLabel: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({ value, max, label, subLabel }) => {
  const radius = 15.9155;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min((value / max) * 100, 100);
  const dashArray = `${percentage}, 100`;
  
  const remaining = Math.max(0, max - value);
  const isOverGoal = value > max;

  return (
    <div className="relative size-64 flex items-center justify-center group">
      {/* Dynamic Glow Effect */}
      <div className={`absolute inset-0 rounded-full blur-[50px] opacity-10 transition-all duration-1000 ${isOverGoal ? 'bg-orange-500' : 'bg-primary scale-110'}`}></div>
      
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#13ec5b" />
            <stop offset="100%" stopColor="#0fdc53" />
          </linearGradient>
          <linearGradient id="warningGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        
        {/* Background Track */}
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.02)"
          strokeWidth="2.5"
        />
        
        {/* Progress Arc */}
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke={isOverGoal ? "url(#warningGradient)" : "url(#progressGradient)"}
          strokeWidth="2.5"
          strokeDasharray={dashArray}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          style={{ strokeDashoffset: 0 }}
        />
      </svg>
      
      {/* Content Center */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 z-10">
        <span className="text-[#9db9a6] text-[9px] font-black uppercase tracking-[0.3em] mb-1 opacity-50">
          {label}
        </span>
        <div className="flex flex-col items-center">
          <span className={`text-5xl font-[900] tracking-[-0.03em] tabular-nums transition-all duration-500 ${isOverGoal ? 'text-orange-400' : 'text-white'}`}>
            {remaining.toLocaleString()}
          </span>
          <span className="text-[#6b8c78] text-[10px] font-black uppercase tracking-[0.2em] mt-2 opacity-40">
            {subLabel}
          </span>
        </div>
        
        {isOverGoal && (
          <div className="absolute bottom-8 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full animate-pulse">
            <p className="text-orange-400 text-[7px] font-black uppercase tracking-widest">Limit Reached</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CircularProgress;
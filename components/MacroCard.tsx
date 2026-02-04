import React from 'react';

interface MacroCardProps {
  label: string;
  value: string;
  percent: number;
  icon: string;
  colorClass: string;
}

const MacroCard: React.FC<MacroCardProps> = ({ label, value, percent, icon, colorClass }) => {
  const shadowColor = colorClass.includes('primary') ? 'rgba(19, 236, 91, 0.15)' : 
                     colorClass.includes('blue') ? 'rgba(96, 165, 250, 0.15)' : 
                     'rgba(251, 146, 60, 0.15)';

  return (
    <div className="flex flex-col rounded-[24px] p-4 bg-white/[0.03] backdrop-blur-md border border-white/5 shadow-xl transition-all duration-300 hover:bg-white/[0.05] group">
      {/* Row 1: Icon and Name */}
      <div className="flex items-center gap-2 mb-3">
        <div className={`size-6 rounded-lg ${colorClass.replace('text-', 'bg-')}/10 flex items-center justify-center ${colorClass} ring-1 ring-current/10 group-hover:scale-110 transition-transform`}>
           <span className="material-symbols-outlined text-[14px]">{icon}</span>
        </div>
        <p className="text-[#9db9a6] text-[9px] font-black uppercase tracking-[0.1em] opacity-60 truncate">
          {label}
        </p>
      </div>
      
      {/* Row 2: Value Centered */}
      <div className="flex justify-center mb-4">
        <p className="text-white text-xl font-black tracking-tight tabular-nums leading-none">
          {value}
        </p>
      </div>

      {/* Row 3: Progress Bar */}
      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden relative mb-2">
        <div 
          className={`h-full rounded-full transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) ${colorClass.replace('text-', 'bg-')}`} 
          style={{ 
            width: `${Math.min(percent, 100)}%`,
            boxShadow: `0 0 8px ${shadowColor}`
          }}
        ></div>
      </div>

      {/* Row 4: Goal / Percent */}
      <div className="flex justify-between items-center px-0.5">
        <span className="text-[#6b8c78] text-[8px] font-black uppercase tracking-widest opacity-40">
          {percent}%
        </span>
        <span className="text-[#6b8c78] text-[8px] font-black uppercase tracking-widest opacity-40">
          Target
        </span>
      </div>
    </div>
  );
};

export default MacroCard;

import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, color }) => {
  return (
    <div className="glass-card p-6 rounded-[2rem] transition-all duration-300 group overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <div className={`w-16 h-16 rounded-full border-4 ${color.replace('text', 'border')}`}></div>
      </div>
      <h3 className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mb-4">{title}</h3>
      <div className="flex flex-col">
        <span className={`text-4xl font-light tracking-tighter ${color}`}>{value}</span>
        <span className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{subtitle}</span>
      </div>
    </div>
  );
};

export default StatCard;

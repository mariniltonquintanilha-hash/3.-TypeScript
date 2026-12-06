
import React, { useState } from 'react';
import { getProductivityInsight } from '../services/geminiService';
import { Task, Habit, WeeklyGoal, AIInsight } from '../types';
import { ICONS } from '../constants';

interface AIInsightPanelProps {
  tasks: Task[];
  habits: Habit[];
  goals: WeeklyGoal[];
}

const AIInsightPanel: React.FC<AIInsightPanelProps> = ({ tasks, habits, goals }) => {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);

  const generateInsight = async () => {
    setLoading(true);
    const result = await getProductivityInsight(tasks, habits, goals);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="relative glass-card rounded-[2.5rem] p-8 overflow-hidden group border-indigo-500/20">
      {loading && <div className="scan-line"></div>}
      
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8 relative z-10">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className={`p-4 bg-indigo-600 rounded-2xl shadow-[0_0_25px_rgba(79,70,229,0.5)] ${loading ? 'animate-pulse' : ''}`}>
              {ICONS.AI}
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#1e293b] animate-ping"></div>
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">Núcleo de Insights</h2>
            <p className="text-indigo-400/80 text-xs font-medium uppercase tracking-widest">Protocolo de Análise Preditiva</p>
          </div>
        </div>
        
        <button
          onClick={generateInsight}
          disabled={loading}
          className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl font-bold text-sm transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] flex items-center gap-3 active:scale-95"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processando Dados...
            </>
          ) : 'Executar Análise Inteligente'}
        </button>
      </div>

      <div className="relative z-10">
        {insight ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in zoom-in duration-500">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white/5 border border-white/5 p-6 rounded-3xl">
                <p className="text-slate-300 leading-relaxed font-light text-lg">
                   <span className="text-indigo-400 font-bold mr-2">// Resumo:</span>
                   {insight.summary}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {insight.suggestions.map((s, i) => (
                  <div key={i} className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl text-xs text-indigo-300 flex flex-col gap-2">
                    <span className="text-[10px] font-black opacity-30 italic">SUGESTÃO_{i+1}</span>
                    {s}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center text-center group">
              <div className="relative mb-4">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                  <circle 
                    cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" 
                    strokeDasharray={364.4}
                    strokeDashoffset={364.4 - (364.4 * insight.productivityScore) / 100}
                    className="text-indigo-500 transition-all duration-1000 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-light text-white">{insight.productivityScore}%</span>
                  <span className="text-[8px] font-black text-indigo-400 uppercase tracking-tighter">Pontuação</span>
                </div>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Eficiência Global</p>
            </div>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center opacity-40">
            <div className="w-12 h-12 border border-dashed border-white/20 rounded-full flex items-center justify-center mb-4">
              <span className="animate-pulse">?</span>
            </div>
            <p className="text-sm font-light text-slate-400 max-w-sm">Núcleo inativo. Aguardando sincronização do usuário para análise de padrões comportamentais.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightPanel;

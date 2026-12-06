
import React, { useMemo, useState } from 'react';
import { Person, AttendanceRecord, AttendanceSummary } from '../types';
import { getDatesForYear, formatDateKey } from '../utils/dateHelper';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import { GoogleGenAI } from "@google/genai";

interface Props {
  people: Person[];
  attendance: AttendanceRecord;
  year: number;
}

// Extender o sumário para o gráfico incluir porcentagem de faltas
interface ChartData extends AttendanceSummary {
  absentPercentage: number;
}

const Dashboard: React.FC<Props> = ({ people, attendance, year }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const allRelevantDates = useMemo(() => getDatesForYear(year), [year]);

  const summaries: ChartData[] = useMemo(() => {
    return people.map(p => {
      const records = attendance[p.id] || {};
      const attended = allRelevantDates.filter(d => records[formatDateKey(d)] === 1).length;
      const absent = allRelevantDates.filter(d => records[formatDateKey(d)] === 2).length;
      const total = allRelevantDates.length || 1;
      return {
        personId: p.id,
        name: p.name,
        totalClasses: total,
        attended,
        absent,
        percentage: (attended / total) * 100,
        absentPercentage: (absent / total) * 100
      };
    }).sort((a, b) => b.percentage - a.percentage);
  }, [people, attendance, allRelevantDates]);

  const avgAttendance = summaries.reduce((acc, curr) => acc + curr.percentage, 0) / (summaries.length || 1);

  const exportToPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text("Relatorio Chronos - Status de Presenca", 20, 20);
      doc.setFontSize(10);
      doc.text(`Ano: ${year} | Gerado em: ${new Date().toLocaleString()}`, 20, 30);

      const tableData = summaries.map(s => [
        s.name,
        s.attended,
        s.absent,
        s.totalClasses,
        `${s.percentage.toFixed(1)}%`
      ]);

      autoTable(doc, {
        startY: 40,
        head: [['Nome', 'Presencas', 'Faltas', 'Total', 'Freq. %']],
        body: tableData,
        headStyles: { fillColor: [34, 211, 238] }
      });

      doc.save(`Relatorio_Frequencia_${year}.pdf`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const getAiInsight = async () => {
    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
      const statsText = summaries.slice(0, 10).map(s => `${s.name}: ${s.percentage.toFixed(0)}% freq, ${s.absent} faltas`).join(', ');
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analise estatísticas de presença (Turma ${year}) e forneça um comentário inspirador e direto em português (máx 3 frases). Média: ${avgAttendance.toFixed(1)}%. Dados principais: ${statsText}`,
      });
      
      setAiInsight(response.text);
    } catch (e) {
      setAiInsight("Sincronização com IA falhou.");
    } finally {
      setLoadingAi(false);
    }
  };

  // Altura dinâmica do gráfico baseada no número de pessoas para não ficar espremido
  const chartHeight = Math.max(400, summaries.length * 35);

  return (
    <div className="space-y-6 md:space-y-8 animate-in zoom-in-95 duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="glass p-5 rounded-2xl border-l-4 border-cyan-500 shadow-lg">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Média Global</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-orbitron font-bold text-white">{avgAttendance.toFixed(1)}%</span>
            <span className="text-cyan-500 text-[10px] font-bold">ANUAL</span>
          </div>
        </div>
        <div className="glass p-5 rounded-2xl border-l-4 border-emerald-500 shadow-lg">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Total Aulas</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-orbitron font-bold text-white">{allRelevantDates.length}</span>
            <span className="text-emerald-500 text-[10px] font-bold">SESSOES</span>
          </div>
        </div>
        <div className="glass p-5 rounded-2xl border-l-4 border-purple-500 shadow-lg flex items-center">
          <button 
            onClick={exportToPdf}
            disabled={isGeneratingPdf}
            className="w-full bg-slate-900 border border-slate-700 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all text-[10px] md:text-xs font-bold text-white uppercase tracking-widest"
          >
            {isGeneratingPdf ? 'PROCESSANDO...' : 'BAIXAR PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-start">
        {/* Gráfico Ranking com Barras Paralelas - Agora mostrando TODOS os membros */}
        <div className="glass p-4 md:p-6 rounded-2xl border border-slate-800">
          <h3 className="font-orbitron text-[10px] text-cyan-400 mb-6 uppercase tracking-widest">Matriz de Performance Individual</h3>
          <div style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={summaries} 
                layout="vertical" 
                margin={{ left: 0, right: 30, top: 0, bottom: 0 }}
                barGap={2}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={100} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '10px', textTransform: 'uppercase' }}
                  formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name === 'percentage' ? 'Presença' : 'Faltas']}
                />
                <Legend 
                  verticalAlign="top" 
                  align="right" 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '10px', paddingTop: '0px', paddingBottom: '20px' }}
                  formatter={(value) => <span className="text-slate-400 uppercase font-bold tracking-tighter">{value === 'percentage' ? 'Presença' : 'Faltas'}</span>}
                />
                <Bar name="percentage" dataKey="percentage" radius={[0, 4, 4, 0]} barSize={10}>
                  {summaries.map((entry, index) => (
                    <Cell key={`cell-pres-${index}`} fill={entry.percentage > 75 ? '#10b981' : '#22d3ee'} />
                  ))}
                </Bar>
                <Bar name="absentPercentage" dataKey="absentPercentage" radius={[0, 4, 4, 0]} barSize={10}>
                  {summaries.map((entry, index) => (
                    <Cell key={`cell-abs-${index}`} fill="#f43f5e" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl border border-cyan-500/20 bg-cyan-950/5 flex flex-col items-center text-center justify-center sticky top-24">
          <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4 border border-cyan-500/30">
            <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-orbitron text-cyan-400 text-sm mb-3">SISTEMA COGNITIVO</h3>
          {aiInsight ? (
            <p className="text-slate-300 leading-relaxed italic text-xs md:text-sm px-4">"{aiInsight}"</p>
          ) : (
            <p className="text-slate-500 text-xs px-4">Clique para gerar uma análise automatizada baseada nos dados de todos os membros.</p>
          )}
          <button 
            onClick={getAiInsight}
            disabled={loadingAi}
            className="mt-6 px-6 py-2 bg-cyan-500 text-slate-900 rounded-lg text-[10px] font-bold glow-cyan transition-all hover:scale-105"
          >
            {loadingAi ? 'PROCESSANDO...' : 'SOLICITAR INSIGHT'}
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
        <div className="px-4 py-4 md:px-6 bg-slate-900/50 border-b border-slate-800">
          <h3 className="font-orbitron text-[10px] text-slate-400 tracking-widest">REGISTRO ANALITICO COMPLETO</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/30 text-[8px] md:text-[10px] text-slate-500 font-bold tracking-widest uppercase">
                <th className="px-4 py-3">Membro</th>
                <th className="px-4 py-3 text-center">Faltas</th>
                <th className="px-4 py-3 text-center">Freq %</th>
                <th className="px-4 py-3 hidden sm:table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {summaries.map(s => (
                <tr key={s.personId} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex flex-col min-w-0">
                      <span className="text-slate-200 font-bold text-xs md:text-sm truncate">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-xs md:text-sm font-mono text-rose-500 font-bold">{s.absent}</span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className={`text-xs md:text-sm font-orbitron ${s.percentage > 75 ? 'text-emerald-400' : s.percentage > 50 ? 'text-cyan-400' : 'text-rose-500'}`}>
                      {s.percentage.toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${s.percentage > 75 ? 'bg-emerald-500' : s.percentage > 50 ? 'bg-cyan-500' : 'bg-rose-500'}`}
                          style={{ width: `${s.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

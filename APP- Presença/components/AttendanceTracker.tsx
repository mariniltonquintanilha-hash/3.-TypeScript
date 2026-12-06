
import React, { useState, useMemo } from 'react';
import { Person, AttendanceRecord } from '../types';
import { MONTHS } from '../constants';
import { getMonthDates, formatDateKey } from '../utils/dateHelper';

interface Props {
  people: Person[];
  attendance: AttendanceRecord;
  toggleAttendance: (personId: string, dateKey: string) => void;
  year: number;
}

const AttendanceTracker: React.FC<Props> = ({ people, attendance, toggleAttendance, year }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  
  const monthDates = useMemo(() => getMonthDates(year, selectedMonth), [year, selectedMonth]);

  if (people.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 md:p-12 text-center animate-in fade-in zoom-in duration-300">
        <p className="text-slate-400 mb-4">Nenhuma pessoa cadastrada no sistema.</p>
        <p className="text-sm text-slate-500 italic">Acesse a aba "Membros" para iniciar o registro.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Month Selector - Scrollable on mobile */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2 md:pb-0">
          {MONTHS.map((month, idx) => (
            <button
              key={month}
              onClick={() => setSelectedMonth(idx)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all border shrink-0 ${
                selectedMonth === idx 
                  ? 'bg-cyan-500 border-cyan-400 text-slate-900 glow-cyan' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400'
              }`}
            >
              {month}
            </button>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="overflow-x-auto overflow-y-hidden">
          <table className="w-full text-left border-collapse table-fixed md:table-auto">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800">
                <th className="px-4 py-4 font-orbitron text-[10px] md:text-xs font-bold text-cyan-500 sticky left-0 z-20 glass w-[140px] md:w-[200px]">
                  MEMBRO
                </th>
                {monthDates.map(date => {
                  const dayName = date.getDay() === 0 ? 'DOM' : 'QUA';
                  return (
                    <th key={date.toISOString()} className="px-2 py-4 text-center min-w-[60px] md:min-w-[80px]">
                      <div className="flex flex-col items-center">
                        <span className="text-[8px] md:text-[10px] text-slate-500 font-bold uppercase">{dayName}</span>
                        <span className="text-base md:text-lg font-orbitron text-slate-200">{date.getDate()}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {people.map(person => (
                <tr key={person.id} className="hover:bg-cyan-500/5 transition-colors group">
                  <td className="px-4 py-4 sticky left-0 z-10 glass font-medium text-xs md:text-sm text-slate-200 group-hover:text-cyan-400 truncate">
                    {person.name}
                  </td>
                  {monthDates.map(date => {
                    const dKey = formatDateKey(date);
                    const status = attendance[person.id]?.[dKey]; // 1=P, 2=F, undefined=Unset

                    return (
                      <td key={dKey} className="px-2 py-4 text-center">
                        <button
                          onClick={() => toggleAttendance(person.id, dKey)}
                          className={`w-8 h-8 md:w-10 md:h-10 rounded-lg transition-all flex items-center justify-center border-2 ${
                            status === 1 
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-400 glow-cyan' 
                              : status === 2
                                ? 'bg-rose-500/20 border-rose-400 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                                : 'bg-slate-800/50 border-slate-700 text-slate-600 hover:border-slate-500'
                          }`}
                        >
                          {status === 1 && (
                            <svg className="w-4 h-4 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                          {status === 2 && (
                            <svg className="w-4 h-4 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          )}
                          {!status && <span className="text-[8px] md:text-[10px] font-bold">---</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 md:gap-6 text-[10px] font-bold font-orbitron tracking-widest uppercase text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-cyan-500/20 border border-cyan-400"></div>
          <span>Clique 1: Presente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-rose-500/20 border border-rose-400"></div>
          <span>Clique 2: Falta</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-slate-800 border border-slate-700"></div>
          <span>Clique 3: Limpar</span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTracker;

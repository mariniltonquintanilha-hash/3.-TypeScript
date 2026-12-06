
import React, { useState, useEffect } from 'react';
import { INITIAL_NAMES } from './constants';
import { Person, AttendanceRecord, AttendanceStatus } from './types';
import AttendanceTracker from './components/AttendanceTracker';
import PersonManagement from './components/PersonManagement';
import Dashboard from './components/Dashboard';
import { formatDateKey, getMonthDates } from './utils/dateHelper';

const App: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord>({});
  const [activeTab, setActiveTab] = useState<'tracker' | 'manage' | 'stats'>('tracker');
  const [currentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const savedPeople = localStorage.getItem('chronos_people');
    const savedAttendance = localStorage.getItem('chronos_attendance');

    if (savedPeople) {
      setPeople(JSON.parse(savedPeople));
    } else {
      const initialPeople: Person[] = INITIAL_NAMES.map(name => ({
        id: Math.random().toString(36).substr(2, 9),
        name,
        createdAt: Date.now()
      }));
      setPeople(initialPeople);
    }

    if (savedAttendance) {
      setAttendance(JSON.parse(savedAttendance));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chronos_people', JSON.stringify(people));
    localStorage.setItem('chronos_attendance', JSON.stringify(attendance));
  }, [people, attendance]);

  const addPerson = (name: string) => {
    const newPerson: Person = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      createdAt: Date.now()
    };
    setPeople(prev => [...prev, newPerson]);
  };

  const updatePerson = (id: string, name: string) => {
    setPeople(prev => prev.map(p => p.id === id ? { ...p, name } : p));
  };

  const deletePerson = (id: string) => {
    setPeople(prev => prev.filter(p => p.id !== id));
    setAttendance(prev => {
      const newAtt = { ...prev };
      delete newAtt[id];
      return newAtt;
    });
  };

  const toggleAttendance = (personId: string, dateKey: string) => {
    setAttendance(prev => {
      const personRecord = prev[personId] || {};
      const currentStatus = personRecord[dateKey];
      
      let nextStatus: AttendanceStatus;
      if (currentStatus === 1) nextStatus = 2;      // Present -> Absent
      else if (currentStatus === 2) nextStatus = undefined; // Absent -> Unset
      else nextStatus = 1;                         // Unset -> Present

      return {
        ...prev,
        [personId]: {
          ...personRecord,
          [dateKey]: nextStatus
        }
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-slate-50">
      <header className="glass sticky top-0 z-50 px-4 py-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-cyan-500/30">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center glow-cyan shrink-0">
            <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="font-orbitron text-lg md:text-xl font-bold text-cyan-400 tracking-wider leading-none">CHRONOS</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Attendance Matrix</p>
          </div>
        </div>

        <nav className="flex w-full md:w-auto overflow-x-auto no-scrollbar gap-1 p-1 bg-slate-900/50 rounded-xl border border-slate-800">
          <button 
            onClick={() => setActiveTab('tracker')}
            className={`flex-1 md:flex-none whitespace-nowrap px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${activeTab === 'tracker' ? 'bg-cyan-500 text-slate-900 glow-cyan' : 'text-slate-400 hover:text-white'}`}
          >
            Monitoramento
          </button>
          <button 
            onClick={() => setActiveTab('manage')}
            className={`flex-1 md:flex-none whitespace-nowrap px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${activeTab === 'manage' ? 'bg-cyan-500 text-slate-900 glow-cyan' : 'text-slate-400 hover:text-white'}`}
          >
            Membros
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex-1 md:flex-none whitespace-nowrap px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-cyan-500 text-slate-900 glow-cyan' : 'text-slate-400 hover:text-white'}`}
          >
            Relatórios
          </button>
        </nav>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full overflow-x-hidden">
        {activeTab === 'tracker' && (
          <AttendanceTracker 
            people={people} 
            attendance={attendance} 
            toggleAttendance={toggleAttendance} 
            year={currentYear}
          />
        )}
        {activeTab === 'manage' && (
          <PersonManagement 
            people={people} 
            addPerson={addPerson} 
            updatePerson={updatePerson} 
            deletePerson={deletePerson} 
          />
        )}
        {activeTab === 'stats' && (
          <Dashboard 
            people={people} 
            attendance={attendance} 
            year={currentYear}
          />
        )}
      </main>

      <footer className="p-6 text-center text-slate-600 text-[10px] md:text-xs uppercase tracking-widest">
        &copy; {currentYear} Chronos Futuristic Systems. Wed & Sun Track.
      </footer>
    </div>
  );
};

export default App;

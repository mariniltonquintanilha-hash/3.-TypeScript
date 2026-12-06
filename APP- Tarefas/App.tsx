
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import AIInsightPanel from './components/AIInsightPanel';
import { Task, Habit, WeeklyGoal, Category } from './types';
import { INITIAL_TASKS, INITIAL_HABITS, INITIAL_GOALS, ICONS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Inicialização do estado com carregamento do LocalStorage
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zenith_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('zenith_habits');
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });
  
  const [goals, setGoals] = useState<WeeklyGoal[]>(() => {
    const saved = localStorage.getItem('zenith_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });
  
  // Efeitos para salvar automaticamente sempre que houver mudanças
  useEffect(() => {
    localStorage.setItem('zenith_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('zenith_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('zenith_goals', JSON.stringify(goals));
  }, [goals]);

  // Estados para formulários
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Category>(Category.PERSONAL);
  
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitFreq, setNewHabitFreq] = useState('Diário');

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(10);
  const [newGoalUnit, setNewGoalUnit] = useState('un');

  // Gestão de Tarefas
  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearCompletedTasks = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      category: newTaskCategory,
      completed: false,
      priority: 'media'
    };
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  // Gestão de Hábitos
  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completedToday: !h.completedToday, streak: h.completedToday ? Math.max(0, h.streak - 1) : h.streak + 1 } : h));
  };

  const deleteHabit = (id: string) => {
    if (confirm('Deseja realmente excluir este hábito e todo o seu progresso?')) {
      setHabits(prev => prev.filter(h => h.id !== id));
    }
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    setHabits([{
      id: 'h' + Date.now().toString(),
      name: newHabitName,
      streak: 0,
      completedToday: false,
      frequency: newHabitFreq
    }, ...habits]);
    setNewHabitName('');
    setIsHabitModalOpen(false);
  };

  // Gestão de Metas
  const updateGoalProgress = (id: string, increment: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const newProgress = Math.min(g.target, Math.max(0, g.progress + increment));
        return { ...g, progress: newProgress };
      }
      return g;
    }));
  };

  const promptGoalProgress = (id: string) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    const value = prompt(`Insira o novo valor de progresso para "${goal.title}" (Máx: ${goal.target}):`, goal.progress.toString());
    if (value !== null) {
      const parsed = parseFloat(value);
      if (!isNaN(parsed)) {
        setGoals(prev => prev.map(g => g.id === id ? { ...g, progress: Math.min(g.target, Math.max(0, parsed)) } : g));
      }
    }
  };

  const deleteGoal = (id: string) => {
    if (confirm('Remover este vetor de meta do sistema?')) {
      setGoals(prev => prev.filter(g => g.id !== id));
    }
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    setGoals([{
      id: 'g' + Date.now().toString(),
      title: newGoalTitle,
      progress: 0,
      target: newGoalTarget,
      unit: newGoalUnit
    }, ...goals]);
    setNewGoalTitle('');
    setNewGoalTarget(10);
    setNewGoalUnit('un');
    setIsGoalModalOpen(false);
  };

  const renderDashboard = () => (
    <div className="space-y-10 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Tarefas Concluídas" value={tasks.filter(t => t.completed).length} subtitle={`Total: ${tasks.length} Nós`} color="text-indigo-400" />
        <StatCard title="Ritmo de Hábitos" value={Math.max(...habits.map(h => h.streak), 0)} subtitle="Dias Consecutivos" color="text-emerald-400" />
        <StatCard title="Progresso de Metas" value={`${goals.length > 0 ? Math.round((goals.reduce((acc, g) => acc + (g.progress / (g.target || 1)), 0) / (goals.length || 1)) * 100) : 0}%`} subtitle="Eficiência Semanal" color="text-amber-400" />
      </div>

      <AIInsightPanel tasks={tasks} habits={habits} goals={goals} />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 glass-card rounded-[2.5rem] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
              <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
              Foco do Dia
            </h2>
            <button onClick={() => setActiveTab('tasks')} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 tracking-widest uppercase">Ver Todas</button>
          </div>
          <div className="space-y-4">
            {tasks.slice(0, 5).map(task => (
              <div key={task.id} className="group flex items-center gap-4 p-5 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300">
                <button 
                  onClick={() => toggleTask(task.id)}
                  className={`w-7 h-7 rounded-xl border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
                    task.completed ? 'bg-indigo-600 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'border-slate-700 hover:border-indigo-500/50'
                  }`}
                >
                  {task.completed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-medium transition-all ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</p>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-400/60 mt-1 block">{task.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 glass-card rounded-[2.5rem] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
              <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
              Hábitos Ativos
            </h2>
            <button onClick={() => setActiveTab('habits')} className="text-xs font-bold text-emerald-400 tracking-widest uppercase">Gerenciar</button>
          </div>
          <div className="space-y-6">
            {habits.slice(0, 3).map(habit => (
              <div key={habit.id} className="flex items-center gap-5 group">
                <button 
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 relative ${
                    habit.completedToday 
                    ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] rotate-[360deg]' 
                    : 'bg-slate-800 text-slate-500 border border-white/5 hover:border-emerald-500/30'
                  }`}
                >
                  {ICONS.Habits}
                </button>
                <div className="flex-1">
                  <div className="flex justify-between items-baseline">
                    <p className="text-sm font-bold text-slate-200">{habit.name}</p>
                    <span className="text-[10px] font-black text-emerald-400">{habit.streak}d</span>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" 
                      style={{ width: `${Math.min(100, (habit.streak / 30) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#0f172a]">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 p-6 lg:p-12 pb-32 md:pb-12 overflow-x-hidden">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-light tracking-tighter text-white">
              Visão Geral do <span className="font-bold text-indigo-500">Sistema</span>
            </h1>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.3em] mt-1">Status: Operacional // Usuário: Verificado</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-2xl flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Conexão Global Ativa</span>
             </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          {activeTab === 'dashboard' && renderDashboard()}
          
          {activeTab === 'tasks' && (
            <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-500">
               <div className="glass-card p-8 rounded-[2.5rem] border-indigo-500/20">
                 <h2 className="text-lg font-bold text-white mb-6 tracking-tight flex items-center gap-3">
                   <div className="w-2 h-5 bg-indigo-500 rounded-full"></div>
                   Adicionar Nova Tarefa
                 </h2>
                 <form onSubmit={addTask} className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição da Tarefa</label>
                       <input 
                         type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)}
                         placeholder="O que precisa ser feito?"
                         className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-indigo-500 focus:outline-none text-slate-200 text-sm transition-all placeholder:text-slate-600"
                       />
                     </div>
                     <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Categoria</label>
                       <select 
                         value={newTaskCategory} onChange={(e) => setNewTaskCategory(e.target.value as Category)}
                         className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-indigo-500 focus:outline-none text-slate-200 text-sm transition-all appearance-none"
                       >
                         {Object.values(Category).map(c => <option key={c} value={c} className="bg-[#0f172a]">{c}</option>)}
                       </select>
                     </div>
                   </div>
                   <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-lg active:scale-[0.98]">
                     Salvar Tarefa
                   </button>
                 </form>
               </div>

               <div className="flex justify-between items-center mb-4">
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{tasks.length} Entradas no Sistema</p>
                 {tasks.some(t => t.completed) && (
                   <button 
                    onClick={clearCompletedTasks}
                    className="text-[10px] font-black text-rose-500 hover:text-rose-400 uppercase tracking-widest px-4 py-2 border border-rose-500/20 rounded-xl hover:bg-rose-500/5 transition-all"
                   >
                     Limpar Concluídas
                   </button>
                 )}
               </div>

               <div className="glass-card rounded-[2.5rem] overflow-hidden">
                 {tasks.length > 0 ? tasks.map(task => (
                   <div key={task.id} className="p-6 flex items-center gap-5 border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                     <button onClick={() => toggleTask(task.id)} className={`w-6 h-6 rounded-lg border flex-shrink-0 flex items-center justify-center transition-all ${task.completed ? 'bg-indigo-600 border-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.3)]' : 'border-slate-700'}`}>
                       {task.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                     </button>
                     <p className={`text-sm font-medium ${task.completed ? 'text-slate-600 line-through' : 'text-slate-300'}`}>{task.title}</p>
                     <div className="ml-auto flex items-center gap-4">
                       <span className="text-[9px] font-bold px-3 py-1 bg-white/5 rounded-full text-slate-500 uppercase tracking-tighter group-hover:text-indigo-400 transition-colors">{task.category}</span>
                       <button onClick={() => deleteTask(task.id)} className="text-slate-600 hover:text-rose-500 transition-colors p-1 opacity-0 group-hover:opacity-100">
                         {ICONS.Delete}
                       </button>
                     </div>
                   </div>
                 )) : (
                   <div className="p-12 text-center text-slate-600 italic">Nenhum protocolo ativo detectado.</div>
                 )}
               </div>
            </div>
          )}

          {activeTab === 'habits' && (
            <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-500">
               <div className="flex items-center justify-between">
                 <h1 className="text-2xl font-light tracking-tighter text-white">Reprogramação <span className="font-bold text-emerald-500">de Hábitos</span></h1>
                 <button onClick={() => setIsHabitModalOpen(true)} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.2)]">Criar Novo Ciclo</button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {habits.map(habit => (
                   <div key={habit.id} className="glass-card p-8 rounded-[2.5rem] border-white/5 hover:border-emerald-500/30 transition-all group relative overflow-hidden">
                     <button 
                        onClick={() => deleteHabit(habit.id)}
                        className="absolute top-6 right-6 text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 z-10"
                     >
                       {ICONS.Delete}
                     </button>
                     <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent"></div>
                     <div className="flex items-center gap-4 mb-8">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all duration-500 ${habit.completedToday ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-500'}`}>
                          {ICONS.Habits}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-200 tracking-tight">{habit.name}</h3>
                          <span className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em]">{habit.frequency}</span>
                        </div>
                     </div>
                     <div className="flex items-end justify-between">
                       <div>
                         <span className="text-4xl font-light text-white leading-none">{habit.streak}</span>
                         <span className="text-[10px] font-bold text-slate-500 uppercase block mt-1">Dias Seguidos</span>
                       </div>
                       <button onClick={() => toggleHabit(habit.id)} className={`px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${habit.completedToday ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                         {habit.completedToday ? 'Sincronizado' : 'Sincronizar'}
                       </button>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-500">
               <div className="flex items-center justify-between">
                 <h1 className="text-2xl font-light tracking-tighter text-white">Vetor de <span className="font-bold text-amber-500">Metas</span></h1>
                 <button onClick={() => setIsGoalModalOpen(true)} className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.2)]">Nova Meta de Performance</button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {goals.map(goal => (
                    <div key={goal.id} className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden border-amber-500/10 group">
                        <button 
                          onClick={() => deleteGoal(goal.id)}
                          className="absolute top-6 right-6 text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 z-10"
                        >
                          {ICONS.Delete}
                        </button>
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="font-bold text-xl text-white tracking-tight">{goal.title}</h3>
                            <p className="text-xs text-slate-500 font-medium mt-1 uppercase tracking-[0.1em]">Interface de Projeção de Metas</p>
                          </div>
                          <span className="text-xs font-black text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full whitespace-nowrap">{goal.progress}/{goal.target} {goal.unit}</span>
                        </div>
                        <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden p-1">
                          <div 
                            className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(245,158,11,0.5)]" 
                            style={{ width: `${(goal.progress / (goal.target || 1)) * 100}%` }}
                          ></div>
                        </div>
                        <div className="mt-8 flex gap-3">
                          <button 
                            onClick={() => promptGoalProgress(goal.id)}
                            className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                          >
                            Atualizar Valor
                          </button>
                          <button 
                            onClick={() => updateGoalProgress(goal.id, 1)}
                            className="w-12 h-12 flex items-center justify-center bg-amber-600 text-white rounded-2xl hover:bg-amber-500 transition-all shadow-lg active:scale-90"
                          >
                            +
                          </button>
                        </div>
                    </div>
                  ))}
                  {goals.length === 0 && (
                    <div className="md:col-span-2 py-20 text-center glass-card rounded-[2.5rem] border-dashed border-white/10 opacity-40">
                      <p className="text-slate-400 font-light italic">Nenhum vetor de meta configurado. Inicie uma nova projeção.</p>
                    </div>
                  )}
               </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal de Criação de Hábito */}
      {isHabitModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0f172a]/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-md rounded-[3rem] p-10 animate-in zoom-in-95 duration-300 border-emerald-500/20">
            <h2 className="text-2xl font-bold text-white mb-8 tracking-tighter">Nova <span className="text-emerald-500">Rotina</span></h2>
            <form onSubmit={addHabit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Hábito</label>
                <input autoFocus type="text" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} placeholder="Ex: Meditação Guiada" className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-emerald-500 focus:outline-none text-slate-200 text-sm transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Frequência</label>
                <select value={newHabitFreq} onChange={(e) => setNewHabitFreq(e.target.value)} className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-emerald-500 focus:outline-none text-slate-200 text-sm appearance-none">
                  <option className="bg-[#0f172a]">Diário</option>
                  <option className="bg-[#0f172a]">Semanal</option>
                  <option className="bg-[#0f172a]">Dias de semana</option>
                </select>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setIsHabitModalOpen(false)} className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10">Cancelar</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 shadow-lg shadow-emerald-500/20">Salvar Hábito</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Criação de Meta */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0f172a]/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-md rounded-[3rem] p-10 animate-in zoom-in-95 duration-300 border-amber-500/20">
            <h2 className="text-2xl font-bold text-white mb-8 tracking-tighter">Vetor de <span className="text-amber-500">Meta</span></h2>
            <form onSubmit={addGoal} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome da Meta</label>
                <input autoFocus type="text" value={newGoalTitle} onChange={(e) => setNewGoalTitle(e.target.value)} placeholder="Ex: Corrida Semanal" className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-amber-500 focus:outline-none text-slate-200 text-sm transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Alvo (Target)</label>
                  <input type="number" value={newGoalTarget} onChange={(e) => setNewGoalTarget(parseInt(e.target.value))} className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-amber-500 focus:outline-none text-slate-200 text-sm transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Unidade</label>
                  <input type="text" value={newGoalUnit} onChange={(e) => setNewGoalUnit(e.target.value)} placeholder="km, un, R$" className="w-full px-6 py-4 bg-[#0f172a]/50 border border-white/10 rounded-2xl focus:border-amber-500 focus:outline-none text-slate-200 text-sm transition-all" />
                </div>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setIsGoalModalOpen(false)} className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10">Cancelar</button>
                <button type="submit" className="flex-1 py-4 bg-amber-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-amber-500 shadow-lg shadow-amber-500/20">Init Vetor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Navegação Mobile Inferior */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 h-16 w-[90%] max-w-sm glass-card border-white/10 flex items-center justify-around md:hidden z-50 rounded-2xl px-4 shadow-2xl">
        {[
          { id: 'dashboard', icon: ICONS.Dashboard },
          { id: 'tasks', icon: ICONS.Tasks },
          { id: 'habits', icon: ICONS.Habits },
          { id: 'goals', icon: ICONS.Goals },
        ].map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id)} className={`p-3 rounded-xl transition-all ${activeTab === item.id ? 'text-indigo-400 bg-indigo-500/20 shadow-[0_0_10px_rgba(79,70,229,0.2)]' : 'text-slate-500'}`}>
            {item.icon}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;


import React from 'react';
import { ICONS } from '../constants';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Painel Geral', icon: ICONS.Dashboard },
    { id: 'tasks', label: 'Tarefas', icon: ICONS.Tasks },
    { id: 'habits', label: 'Hábitos', icon: ICONS.Habits },
    { id: 'goals', label: 'Metas', icon: ICONS.Goals },
  ];

  return (
    <aside className="hidden md:flex flex-col h-screen sticky top-0 w-20 lg:w-64 bg-[#0b1222] border-r border-white/5 p-4 lg:p-6 transition-all duration-500 z-40 shrink-0">
      <div className="flex items-center gap-3 mb-12 px-2">
        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] shrink-0">
          <span className="font-bold text-xl tracking-tighter">Z</span>
        </div>
        <h1 className="font-bold text-xl tracking-tight text-white hidden lg:block overflow-hidden whitespace-nowrap">
          ZENITH<span className="text-indigo-400 font-light text-xs ml-1">v2</span>
        </h1>
      </div>

      <nav className="flex-1 space-y-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center justify-center lg:justify-start gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
              activeTab === item.id
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(79,70,229,0.1)]'
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
            }`}
          >
            <span className={`transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'} shrink-0`}>
              {item.icon}
            </span>
            <span className="text-sm font-medium hidden lg:block overflow-hidden whitespace-nowrap">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="flex items-center gap-3 px-1">
          <div className="w-10 h-10 rounded-full border border-indigo-500/30 p-0.5 shrink-0">
            <img src="https://picsum.photos/100/100?random=1" alt="Avatar" className="w-full h-full object-cover rounded-full" />
          </div>
          <div className="hidden lg:block overflow-hidden">
            <p className="text-sm font-bold text-slate-200 truncate">Usuário Principal</p>
            <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold truncate">Conexão Neural Ativa</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

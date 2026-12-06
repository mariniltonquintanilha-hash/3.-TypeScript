
import React, { useState } from 'react';
import { Person } from '../types';

interface Props {
  people: Person[];
  addPerson: (name: string) => void;
  updatePerson: (id: string, name: string) => void;
  deletePerson: (id: string) => void;
}

const PersonManagement: React.FC<Props> = ({ people, addPerson, updatePerson, deletePerson }) => {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      addPerson(newName.trim());
      setNewName('');
    }
  };

  const startEditing = (person: Person) => {
    setEditingId(person.id);
    setEditName(person.name);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      updatePerson(editingId, editName.trim());
      setEditingId(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 md:space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="glass rounded-2xl p-4 md:p-6 border border-cyan-500/20 shadow-xl">
        <h2 className="font-orbitron text-base md:text-lg text-cyan-400 mb-4 md:mb-6 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          Cadastro de Membro
        </h2>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome completo..."
            className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600 text-sm"
          />
          <button 
            type="submit"
            className="w-full sm:w-auto bg-cyan-500 text-slate-900 px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 glow-cyan text-sm whitespace-nowrap"
          >
            ADICIONAR
          </button>
        </form>
      </div>

      <div className="glass rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
        <div className="px-4 py-4 md:px-6 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center">
          <h3 className="font-orbitron text-[10px] md:text-xs text-slate-300 tracking-wider">BANCO DE DADOS</h3>
          <span className="text-[10px] text-slate-500 font-bold bg-slate-800 px-2 py-1 rounded-md">{people.length} ATIVOS</span>
        </div>
        <div className="divide-y divide-slate-800">
          {people.map(person => (
            <div key={person.id} className="px-4 py-4 md:px-6 flex items-center justify-between group hover:bg-slate-800/30 transition-colors">
              {editingId === person.id ? (
                <div className="flex-1 flex flex-col sm:flex-row gap-2 mr-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 bg-slate-900 border border-cyan-500 rounded-lg px-3 py-1 text-slate-200 text-sm"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="text-emerald-400 hover:text-emerald-300 text-xs font-bold px-2 py-1">OK</button>
                    <button onClick={() => setEditingId(null)} className="text-slate-500 hover:text-slate-400 text-xs px-2 py-1">X</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-slate-200 font-semibold text-sm md:text-base truncate">{person.name}</span>
                    <span className="text-[9px] text-slate-600 font-mono">UID: {person.id}</span>
                  </div>
                  <div className="flex gap-3 ml-4">
                    <button 
                      onClick={() => startEditing(person)}
                      className="text-slate-400 hover:text-cyan-400 transition-colors"
                      title="Renomear"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => deletePerson(person.id)}
                      className="text-slate-400 hover:text-rose-500 transition-colors"
                      title="Excluir"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {people.length === 0 && (
            <div className="p-12 text-center text-slate-600 italic text-sm">
              Nenhum registro encontrado.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonManagement;
